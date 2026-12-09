// AC 263 — transcribes interview recordings with Sarvam AI (batch speech-to-text, Hindi, 2 speakers).
// Each call: (1) collects finished Sarvam jobs into public.transcripts, (2) sends up to 20 new recordings.
// Called every 10 minutes by pg_cron, and by the admin "Transcribe now" button. It returns only counts,
// and only ever processes recordings that have no transcript yet, so calling it more often costs nothing extra.
import { createClient } from "npm:@supabase/supabase-js@2";

const SARVAM = "https://api.sarvam.ai/speech-to-text/job/v1";
const KEY = Deno.env.get("SARVAM_API_KEY") ?? "";
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const BATCH = 20; // Sarvam allows up to 20 files per job

// Names and words the model should spell correctly (saaras:v4 keyterms, max 50 x 64 chars)
const KEYTERMS = ["नंदी","नंद गोपाल गुप्ता","अभिलाषा गुप्ता","गणेश केसरवानी","शशांक त्रिपाठी","विदुप अग्रहरि","नीरज त्रिपाठी",
  "रईस चंद्र शुक्ला","योगेश शुक्ला","कीर्तिका अग्रवाल","अवधेश चंद्र गुप्ता","परवेज़ अहमद टंकी","बब्बन दूबे","मोहम्मद शरीक",
  "संदीप गुप्ता अग्रहरि","तहज़ीब अली","तारिक अनवर अंसारी","विजय मिश्रा","समीर प्रताप सिंह","देवेन्द्र मिश्र नगरहा","सलामत उल्लाह",
  "भाजपा","समाजवादी पार्टी","सपा","बसपा","कांग्रेस","AIMIM","ओवैसी","आज़ाद समाज पार्टी","चंद्रशेखर","NDA","INDIA गठबंधन","नोटा",
  "इलाहाबाद दक्षिण","प्रयागराज","शाहगंज","विधायक","योगी","अखिलेश","मायावती","SIR","वोटर लिस्ट"];

const sv = async (path: string, body?: unknown, method = "POST") => {
  const r = await fetch(SARVAM + path, { method, headers: { "api-subscription-key": KEY, "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  const t = await r.text();
  if (!r.ok) throw new Error(`Sarvam ${path} ${r.status}: ${t.slice(0, 300)}`);
  return t ? JSON.parse(t) : {};
};
// every database write must succeed, otherwise stop loudly (a silent failure loses track of paid Sarvam jobs)
const must = async (q: PromiseLike<{ error: any }>) => { const { error } = await q; if (error) throw new Error("db: " + error.message); };
const stem = (n: string) => n.replace(/\.[^.]+$/, "");

async function collect() {
  const { data: rows, error: re } = await db.from("transcripts").select("job_id,audio_path,input_name").eq("status", "running").not("job_id", "like", "claim:%");
  if (re) throw new Error("db: " + re.message);
  const jobs = new Map<string, { audio_path: string; input_name: string }[]>();
  for (const r of rows ?? []) { if (!jobs.has(r.job_id)) jobs.set(r.job_id, []); jobs.get(r.job_id)!.push(r); }
  let done = 0, failed = 0;
  for (const [job, files] of jobs) {
    const st = await sv(`/${job}/status`, undefined, "GET");
    if (st.job_state !== "Completed" && st.job_state !== "Failed") continue;
    const byInput = new Map(files.map(f => [stem(f.input_name), f.audio_path]));
    const outName = new Map<string, string>(); // audio_path -> output file
    for (const d of st.job_details ?? []) {
      const inN = d.inputs?.[0]?.file_name, outN = d.outputs?.[0]?.file_name;
      const path = byInput.get(stem(inN ?? "")) ?? byInput.get(stem(outN ?? ""));
      if (path && outN && /success/i.test(d.state ?? "Success")) outName.set(path, outN);
    }
    let urls: Record<string, { file_url: string }> = {};
    if (outName.size) urls = (await sv("/download-files", { job_id: job, files: [...outName.values()] })).download_urls ?? {};
    for (const f of files) {
      const o = outName.get(f.audio_path), u = o && urls[o]?.file_url;
      if (u) {
        const j = await (await fetch(u)).json();
        const turns = (j.diarized_transcript?.entries ?? []).map((e: any) => ({ s: e.speaker_id, a: e.start_time_seconds, b: e.end_time_seconds, t: e.transcript }));
        await must(db.from("transcripts").update({ status: "done", transcript: j.transcript ?? turns.map((x: any) => x.t).join(" "), turns, language: j.language_code ?? null, error: null, updated_at: new Date().toISOString() }).eq("audio_path", f.audio_path));
        done++;
      } else {
        const err = (st.job_details ?? []).find((d: any) => stem(d.inputs?.[0]?.file_name ?? "") === stem(f.input_name))?.error_message ?? `job ${st.job_state}`;
        await must(db.from("transcripts").update({ status: "failed", error: String(err).slice(0, 500), updated_at: new Date().toISOString() }).eq("audio_path", f.audio_path));
        failed++;
      }
    }
  }
  return { done, failed, waiting: (rows?.length ?? 0) - done - failed };
}

async function submit() {
  const token = crypto.randomUUID();
  const { data: claimed, error } = await db.rpc("claim_audio", { p_limit: BATCH, p_token: token });
  if (error) throw new Error(error.message);
  const todo: string[] = (claimed ?? []).map((r: any) => r.name ?? r.audio_path ?? r);
  if (!todo.length) return 0;
  const fail = async (paths: string[], msg: string) => { if (paths.length) await db.from("transcripts").update({ status: "failed", error: msg.slice(0, 500), updated_at: new Date().toISOString() }).in("audio_path", paths); };
  try {
    const job = await sv("", { job_parameters: { model: "saaras:v4", mode: "transcribe", language_code: "hi-IN", with_diarization: true, num_speakers: 2, keyterms: KEYTERMS } });
    console.log("sarvam job", job.job_id, "files", JSON.stringify(todo));
    const names = todo.map((n, i) => `${i}.${(n.split(".").pop() || "webm").toLowerCase()}`);
    const up = await sv("/upload-files", { job_id: job.job_id, files: names });
    const sent: string[] = [], skipped: string[] = [];
    for (let i = 0; i < todo.length; i++) {
      const url = up.upload_urls?.[names[i]]?.file_url;
      const { data: blob, error: e } = url ? await db.storage.from("audio").download(todo[i]) : { data: null, error: "no upload url" } as any;
      if (!url || e || !blob) { skipped.push(todo[i]); continue; }
      const h: Record<string, string> = { "Content-Type": blob.type || "application/octet-stream" };
      if (/blob\.core\.windows\.net|[?&]sv=|[?&]sas=/i.test(url) || /azure/i.test(up.storage_container_type ?? "")) h["x-ms-blob-type"] = "BlockBlob";
      const r = await fetch(url, { method: "PUT", headers: h, body: blob });
      if (!r.ok) throw new Error(`upload ${todo[i]} ${r.status}: ${(await r.text()).slice(0, 200)}`);
      sent.push(todo[i]);
    }
    await fail(skipped, "could not read recording");
    if (!sent.length) return 0;
    // record the job BEFORE starting it, so a paid job is never lost
    for (const p of sent) await must(db.from("transcripts").update({ job_id: job.job_id, input_name: names[todo.indexOf(p)], updated_at: new Date().toISOString() }).eq("audio_path", p));
    await sv(`/${job.job_id}/start`, {});
    return sent.length;
  } catch (e) { await fail(todo, String((e as Error).message ?? e)); throw e; }
}

Deno.serve(async (req) => {
  const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type", "Content-Type": "application/json" };
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (!KEY) return new Response(JSON.stringify({ ok: false, error: "SARVAM_API_KEY is not set" }), { status: 200, headers: cors });
  try {
    const got = await collect();
    const sent = await submit();
    return new Response(JSON.stringify({ ok: true, ...got, sent }), { headers: cors });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: String((e as Error).message ?? e) }), { status: 200, headers: cors });
  }
});
