-- Zafrabad (AC 371) survey: own tables and functions, fully separate from the AC 263 survey.
-- Shared on purpose: public.admins / is_admin() (same control-room login), the private "audio" bucket
-- and the transcripts table (Zafrabad recordings are the ones named ZAF-…).
create table if not exists public.zaf_interviewers (
  id text primary key check (id ~ '^[A-Z0-9-]{2,20}$'), name text not null, phone text,
  area text check (area in ('Z1','Z2','Z3','Z4')), pin_hash text not null, active boolean not null default true,
  failed_attempts int not null default 0, created_at timestamptz not null default now());

create table if not exists public.zaf_interviews (
  uid text primary key, interviewer_id text not null references public.zaf_interviewers(id),
  status text not null check (status in ('complete','screenout')), screenout_code text,
  started_at timestamptz, ended_at timestamptz, duration_sec int,
  stop text, booth text, locality text, gender text, age int, mobile text,
  gps_lat float8, gps_lng float8, gps_acc int, gps_end_lat float8, gps_end_lng float8,
  audio_path text, audio_bytes int, audio_type text,
  answers jsonb not null default '{}'::jsonb, rotation jsonb, device text,
  qc_status text not null default 'pending' check (qc_status in ('pending','accepted','rejected')),
  qc_note text, qc_by text, qc_at timestamptz, flags_cleared boolean not null default false,
  received_at timestamptz not null default now());
create index if not exists zaf_interviews_int_idx on public.zaf_interviews(interviewer_id, started_at);
create index if not exists zaf_interviews_stop_idx on public.zaf_interviews(stop);

create table if not exists public.zaf_backchecks (
  id bigserial primary key, uid text not null unique references public.zaf_interviews(uid) on delete cascade,
  assigned_at timestamptz not null default now(),
  result text check (result in ('confirmed','mismatch','not_reached','refused')), note text, checked_by text, checked_at timestamptz);

create table if not exists public.zaf_config (key text primary key, value jsonb not null);

alter table public.zaf_interviewers enable row level security;
alter table public.zaf_interviews   enable row level security;
alter table public.zaf_backchecks   enable row level security;
alter table public.zaf_config       enable row level security;
revoke all on public.zaf_interviewers, public.zaf_interviews, public.zaf_backchecks, public.zaf_config from anon, authenticated;
revoke all on sequence public.zaf_backchecks_id_seq from anon, authenticated;
grant select on public.zaf_interviews, public.zaf_config, public.zaf_backchecks to authenticated;
grant select (id,name,phone,area,active,failed_attempts,created_at) on public.zaf_interviewers to authenticated;
grant update (qc_status,qc_note,qc_by,qc_at,flags_cleared) on public.zaf_interviews to authenticated;
grant update (result,note,checked_by,checked_at) on public.zaf_backchecks to authenticated;
create policy zaf_admin_read_interviewers on public.zaf_interviewers for select to authenticated using (public.is_admin());
create policy zaf_admin_read_interviews on public.zaf_interviews for select to authenticated using (public.is_admin());
create policy zaf_admin_review_interviews on public.zaf_interviews for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy zaf_admin_read_backchecks on public.zaf_backchecks for select to authenticated using (public.is_admin());
create policy zaf_admin_update_backchecks on public.zaf_backchecks for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy zaf_admin_read_config on public.zaf_config for select to authenticated using (public.is_admin());

create or replace function public._zaf_verify_pin(p_id text, p_pin text) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
declare r public.zaf_interviewers;
begin
  select * into r from public.zaf_interviewers where id = upper(p_id);
  if not found or not r.active or r.failed_attempts >= 10 then return false; end if;
  if r.pin_hash = crypt(p_pin, r.pin_hash) then
    if r.failed_attempts > 0 then update public.zaf_interviewers set failed_attempts = 0 where id = r.id; end if;
    return true;
  end if;
  update public.zaf_interviewers set failed_attempts = failed_attempts + 1 where id = r.id;
  return false;
end $$;

create or replace function public.zaf_check_interviewer(p_id text, p_pin text) returns json
language plpgsql security definer set search_path = public as $$
begin
  if not public._zaf_verify_pin(p_id, p_pin) then return null; end if;
  return (select json_build_object('id', id, 'name', name, 'area', area) from public.zaf_interviewers where id = upper(p_id));
end $$;

create or replace function public.zaf_submit_interview(p_id text, p_pin text, p_record jsonb) returns text
language plpgsql security definer set search_path = public as $$
declare a jsonb := coalesce(p_record->'answers', '{}'::jsonb);
begin
  if not public._zaf_verify_pin(p_id, p_pin) then return null; end if;
  if coalesce(p_record->>'uid','') !~ '^[A-Za-z0-9-]{4,60}$' then raise exception 'bad uid'; end if;
  insert into public.zaf_interviews (uid, interviewer_id, status, screenout_code, started_at, ended_at, duration_sec,
      stop, booth, locality, gender, age, mobile, gps_lat, gps_lng, gps_acc, gps_end_lat, gps_end_lng,
      audio_path, audio_bytes, audio_type, answers, rotation, device)
  values (p_record->>'uid', upper(p_id), p_record->>'status', p_record->>'screenOutCode',
      (p_record->>'start')::timestamptz, (p_record->>'end')::timestamptz, (p_record->>'durationSec')::int,
      a->>'Q2a_stop', a->>'Q2a_booth', a->>'Q2a', a->>'Q2b',
      case when (a->>'Q2c') ~ '^\d{1,3}$' then (a->>'Q2c')::int end, a->>'Q15b',
      (p_record->'gpsStart'->>'lat')::float8, (p_record->'gpsStart'->>'lng')::float8, (p_record->'gpsStart'->>'acc')::int,
      (p_record->'gpsEnd'->>'lat')::float8, (p_record->'gpsEnd'->>'lng')::float8,
      p_record->>'audioPath', (p_record->>'audioBytes')::int, p_record->>'audioType',
      a, p_record->'order', left(p_record->>'device', 200))
  on conflict (uid) do nothing;
  return p_record->>'uid';
end $$;

create or replace function public.zaf_stop_progress(p_id text, p_pin text)
returns table(stop text, done int, women int) language plpgsql security definer set search_path = public as $$
begin
  if not public._zaf_verify_pin(p_id, p_pin) then return; end if;
  return query select i.stop, count(*)::int, (count(*) filter (where i.gender = 'F'))::int from public.zaf_interviews i
    where i.status = 'complete' and i.qc_status <> 'rejected' and i.stop is not null and i.interviewer_id not like 'TEST%' group by 1;
end $$;

create or replace function public.zaf_upsert_interviewer(p_id text, p_name text, p_phone text, p_area text, p_pin text, p_active boolean)
returns void language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.is_admin() then raise exception 'admins only' using errcode = '42501'; end if;
  if p_pin is not null and p_pin !~ '^\d{6}$' then raise exception 'PIN must be 6 digits'; end if;
  if p_pin is null and not exists (select 1 from public.zaf_interviewers where id = upper(p_id)) then
    raise exception 'A new interviewer needs a 6-digit PIN'; end if;
  insert into public.zaf_interviewers (id, name, phone, area, pin_hash, active)
  values (upper(p_id), p_name, p_phone, p_area, crypt(coalesce(p_pin, gen_random_uuid()::text), gen_salt('bf')), coalesce(p_active, true))
  on conflict (id) do update set name = excluded.name, phone = excluded.phone, area = excluded.area, active = excluded.active,
      failed_attempts = 0, pin_hash = case when p_pin is null then public.zaf_interviewers.pin_hash else excluded.pin_hash end;
end $$;

create or replace function public.zaf_draw_backchecks(p_share numeric) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not public.is_admin() then raise exception 'admins only' using errcode = '42501'; end if;
  insert into public.zaf_backchecks(uid)
  select i.uid from public.zaf_interviews i
   where i.status = 'complete' and i.qc_status <> 'rejected' and i.answers->>'Q15' = '1' and coalesce(i.mobile,'') <> ''
     and i.interviewer_id not like 'TEST%' and not exists (select 1 from public.zaf_backchecks b where b.uid = i.uid)
   order by random()
   limit greatest(ceil(p_share * (select count(*) from public.zaf_interviews where status = 'complete' and interviewer_id not like 'TEST%'))::int
                  - (select count(*) from public.zaf_backchecks)::int, 0);
  get diagnostics n = row_count;
  return n;
end $$;

revoke all on function public._zaf_verify_pin(text,text) from public, anon, authenticated;
revoke all on function public.zaf_check_interviewer(text,text), public.zaf_submit_interview(text,text,jsonb), public.zaf_stop_progress(text,text),
  public.zaf_upsert_interviewer(text,text,text,text,text,boolean), public.zaf_draw_backchecks(numeric) from public, anon, authenticated;
grant execute on function public.zaf_check_interviewer(text,text), public.zaf_submit_interview(text,text,jsonb), public.zaf_stop_progress(text,text) to anon, authenticated;
grant execute on function public.zaf_upsert_interviewer(text,text,text,text,text,boolean), public.zaf_draw_backchecks(numeric) to authenticated;
