# AC 263 Survey App — Setup Guide

About 30–40 minutes the first time. No coding needed.

## What's in this folder

| File | What it is |
|---|---|
| `app/index.html` | Field app that interviewers open on their phones |
| `app/admin.html` | Control room for you and your supervisors: progress, quality review, map, back-checks, results, team, exports |
| `app/config.js` | **The only file you must edit**: server address, key, targets, quality thresholds |
| `app/questionnaire.js` | Questions and answer lists (castes, occupations, issues, candidates) |
| `supabase/schema.sql` | Creates the database, audio storage and security rules. Run it once |

---

## Step 1: Set up the server (Supabase)

1. Log in at supabase.com and open your project (region **Mumbai**).
2. In the left menu, open **SQL Editor** and click **New query**.
3. Open `supabase/schema.sql` in Notepad, copy everything, paste it in, and click **Run**. It should say "Success". The script is safe to run again.
4. Go to **Authentication → Users → Add user → Create new user**. Enter your email and a strong password, and tick **Auto confirm user**.
5. Back in **SQL Editor**, run this with your own email in it:
   ```sql
   insert into public.admins (user_id, email)
   select id, email from auth.users where email = 'you@example.com'
   on conflict do nothing;
   ```
   Repeat steps 4–5 for each supervisor who needs the control room.
6. Go to **Authentication → Sign In / Providers** and turn **off** "Allow new users to sign up". Only people you add can then log in.
7. Go to **Project Settings → API** (or **API Keys**) and copy:
   - the **Project URL** (`https://xxxx.supabase.co`)
   - the **anon public** key, or the **publishable** key (`sb_publishable_…`)

   ⚠️ Never copy the `service_role` or secret key into the app.

## Step 2: Fill in config.js

Open `app/config.js` in Notepad:
- Paste the Project URL and the anon/publishable key.
- Set `targets`. They are set for Option A (1,100). For Option B, use `1100` for each area.
- Leave the other settings as they are until the pilot, then set `minInterviewSec` to about 60% of the median pilot interview length.

## Step 3: Put it online (Netlify)

1. Go to **app.netlify.com/drop**.
2. Drag the **`app` folder** (not the whole bundle) onto the page.
3. You get a link like `https://random-name-123.netlify.app`. Under **Site configuration → Change site name**, rename it to something neutral, for example `as263-survey`.
   - Field link (for interviewers): `https://as263-survey.netlify.app`
   - Control room (for you only): `https://as263-survey.netlify.app/admin.html`

**After any later change** (lists, wording, config): open `app/sw.js`, change `ac263-v1` to `ac263-v2` (then v3, and so on), and drag the `app` folder onto your site's **Deploys** page again. Phones pick up the new version the next time they open the app with internet.

## Step 4: Add the field team

1. Open the control room, log in, and go to the **Team** tab.
2. Add each interviewer with an ID (for example `KAR-07`), name, phone, area and a 6-digit PIN. **Random PIN** generates one for you.
3. Send each interviewer their ID and PIN privately.
   - 10 wrong PINs lock an ID. Saving the interviewer again in Team unlocks it.
   - Untick **Active** to block someone immediately.

## Step 5: Set up each phone (one time, with internet)

1. Open the field link in **Chrome** on an Android phone.
2. Log in with the ID and PIN. The first login must be online.
3. Allow **Location** and **Microphone** when Chrome asks.
4. Chrome menu (⋮) → **Add to Home screen**. After that, the app opens like a normal app and works without internet.
5. Do one practice interview, then check it appears in the control room.

## In the field

- With no signal, interviews save on the phone and upload by themselves when signal returns. **Upload now** forces an upload. Once a recording is uploaded, it's deleted from the phone to free up space.
- The screen must stay on during the interview, or some phones stop recording.
- Interviewers shouldn't log out or clear Chrome data while "waiting to upload" shows a number above 0.

## Daily routine for the supervisor

1. **Progress tab:** check valid interviews per area against target, women's share, and per-interviewer flag rate. Over 25% flagged is shown in red.
2. **Quality review:** listen to flagged interviews, then accept or reject each one with a reason. **Accept all unflagged shown** clears routine ones in bulk.
3. **Back-checks:** click **Draw** once a day, call the numbers, and record the result. A mismatch offers to reject the interview.
4. Rejected interviews count against the area target, so the progress figures show how many replacements are needed.

## Before fieldwork: what to replace

In `app/questionnaire.js`, the **castes, occupations, issues and candidates** lists are placeholders. Replace them with the final lists, and don't change their order once fieldwork starts, because answers are stored as list positions. Hindi wording that your requirements document didn't fix is a draft and needs a native review.

Optional: add polling-station coordinates to `boothLocations` in `config.js`. Interviews more than 1.5 km from the booth entered will then be flagged.

## Costs and limits

- **Supabase free plan:** 1 GB of file storage, which is enough for the pilot (about 300 interviews of audio). Free projects **pause after 7 days without use**. Upgrade to **Pro (about $25/month)** before main fieldwork: 1,100 interviews need about 4 GB, and 3,300 need about 12 GB.
- **Netlify:** the free plan is enough.
- **Backups:** Pro includes daily backups. Export the CSV from the Export tab at the end of each day as well.

## Quality flags explained

| Flag | Meaning |
|---|---|
| short | Interview shorter than `minInterviewSec` |
| no audio / audio too small | Recording missing, or much shorter than the interview |
| no GPS / weak GPS | No location, or accuracy worse than `maxGpsAccuracyM` |
| GPS cluster | 4+ interviews by one interviewer within 30 m on one day (possible sitting at one spot) |
| duplicate mobile | Same mobile number on more than one interview |
| odd hour | Started before 7 am or after 9 pm IST |
| far from booth | More than 1.5 km from the booth entered (needs `boothLocations`) |
| back-check mismatch | Back-check call didn't confirm the interview |

---

# Zafrabad (AC 371) survey

A separate app in `app/zafrabad/`, deployed as its **own** Cloudflare site: upload the contents of that folder by hand (Workers & Pages → Create → upload assets). Field link: the site address. Control room: the site address + `/admin` (same admin login as AC 263).

> Cloudflare is not connected to this repository; sites are uploaded by hand. On 15 Dec 2026 the live AC 263 app was at v58 while this repository had v49, so do not deploy AC 263 from here without bringing the repository up to date first.

- **Separate data:** tables and functions start with `zaf_` (`supabase/zafrabad_schema.sql`). Nothing is mixed with AC 263. Only the admin list, the private `audio` bucket and the transcriber are shared; Zafrabad recordings are named `ZAF-…`.
- **Sample:** 600 = 60 booths × 10, drawn by `tools/zafrabad_routes.py` from the 2027 draft roll, proportional to electors within each mandal. Four areas of 15 villages, one per surveyor, 6 field days. Do not redraw after fieldwork starts.
- **Targets:** per-stop gender, age, 2022 and 2024 vote targets come from the booth electoral profile workbook: `python3 tools/zafrabad_targets.py <workbook.xlsx> app/zafrabad/routes.js` (scaled so the 60 stops add up to the constituency). Caste targets are constituency-wide, in `zaf_config` (key `caste_reference`).
- **Test login:** IDs starting `TEST` never count in progress or results and are not transcribed.
- **After any change** in `app/zafrabad/`: raise `VERSION` in `app/zafrabad/sw.js` (ac371-v1 → v2).
- **Questions:** never re-use or change an answer code once fieldwork starts.
