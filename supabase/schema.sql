-- =====================================================================
-- Allahabad South (AC 263) CAPI survey — Supabase database setup
-- Run once in Supabase: SQL Editor → New query → paste all → Run.
-- Safe to re-run: it creates what is missing and replaces functions.
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------- Tables ----------------------------------------------------

-- Field team. PINs are stored hashed, never in plain text.
create table if not exists public.interviewers (
  id               text primary key check (id ~ '^[A-Za-z0-9-]{2,20}$'),
  name             text not null,
  phone            text,
  area             text,
  pin_hash         text not null,
  active           boolean not null default true,
  failed_attempts  int not null default 0,
  created_at       timestamptz not null default now()
);

-- One row per interview (completes and screen-outs).
create table if not exists public.interviews (
  uid            text primary key,
  interviewer_id text not null references public.interviewers(id),
  status         text not null check (status in ('complete','screenout')),
  screenout_code text,
  started_at     timestamptz,
  ended_at       timestamptz,
  duration_sec   int,
  area           text,
  sector         text,
  booth          text,
  locality       text,
  gender         text,
  age            int,
  mobile         text,
  gps_lat        double precision,
  gps_lng        double precision,
  gps_acc        int,
  gps_end_lat    double precision,
  gps_end_lng    double precision,
  audio_path     text,
  audio_bytes    int,
  audio_type     text,
  answers        jsonb not null default '{}'::jsonb,
  rotation       jsonb,
  device         text,
  qc_status      text not null default 'pending' check (qc_status in ('pending','accepted','rejected')),
  qc_note        text,
  qc_by          text,
  qc_at          timestamptz,
  received_at    timestamptz not null default now()
);
create index if not exists interviews_area_idx on public.interviews(area, sector);
create index if not exists interviews_int_idx  on public.interviews(interviewer_id, started_at);

-- Back-check calls.
create table if not exists public.backchecks (
  id          bigserial primary key,
  uid         text not null unique references public.interviews(uid) on delete cascade,
  assigned_at timestamptz not null default now(),
  result      text check (result in ('confirmed','mismatch','not_reached','refused')),
  note        text,
  checked_by  text,
  checked_at  timestamptz
);

-- Who may open the admin dashboard (Supabase Auth users).
create table if not exists public.admins (
  user_id uuid primary key,
  email   text
);

-- ---------- Helpers ---------------------------------------------------

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- Internal: check an interviewer's PIN, with lockout after 10 wrong tries.
create or replace function public._verify_pin(p_id text, p_pin text) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
declare r public.interviewers;
begin
  select * into r from public.interviewers where id = upper(p_id);
  if not found or not r.active or r.failed_attempts >= 10 then return false; end if;
  if r.pin_hash = crypt(p_pin, r.pin_hash) then
    if r.failed_attempts > 0 then update public.interviewers set failed_attempts = 0 where id = r.id; end if;
    return true;
  end if;
  update public.interviewers set failed_attempts = failed_attempts + 1 where id = r.id;
  return false;
end $$;
revoke all on function public._verify_pin(text,text) from public, anon, authenticated;

-- ---------- Functions the field app calls ----------------------------

-- Login check. Returns the interviewer's name and area, or null.
create or replace function public.check_interviewer(p_id text, p_pin text) returns json
language plpgsql security definer set search_path = public as $$
begin
  if not public._verify_pin(p_id, p_pin) then return null; end if;
  return (select json_build_object('id', id, 'name', name, 'area', area) from public.interviewers where id = upper(p_id));
end $$;

-- Upload one interview. Returns its uid; null means wrong ID/PIN. Safe to call twice (second call is ignored).
create or replace function public.submit_interview(p_id text, p_pin text, p_record jsonb) returns text
language plpgsql security definer set search_path = public as $$
declare a jsonb := coalesce(p_record->'answers', '{}'::jsonb);
begin
  -- Wrong PIN returns null (not an error) so the failed-attempt counter is kept.
  if not public._verify_pin(p_id, p_pin) then return null; end if;
  if (p_record->>'uid') is null or (p_record->>'uid') !~ '^[A-Za-z0-9-]{4,60}$' then raise exception 'bad uid'; end if;
  insert into public.interviews (uid, interviewer_id, status, screenout_code, started_at, ended_at, duration_sec,
      area, sector, booth, locality, gender, age, mobile,
      gps_lat, gps_lng, gps_acc, gps_end_lat, gps_end_lng,
      audio_path, audio_bytes, audio_type, answers, rotation, device)
  values (p_record->>'uid', upper(p_id), p_record->>'status', p_record->>'screenOutCode',
      (p_record->>'start')::timestamptz, (p_record->>'end')::timestamptz, (p_record->>'durationSec')::int,
      case when a->>'Q2a' in ('KAR','BAZ','NAI') then a->>'Q2a' end, a->>'Q2a_sector', a->>'Q2a_booth',
      coalesce(a->>'Q2a_locality', case when a->>'Q2a' not in ('KAR','BAZ','NAI') then a->>'Q2a' end), a->>'Q2b',
      case when (a->>'Q2c') ~ '^\d{1,3}$' then (a->>'Q2c')::int end, a->>'Q15b',
      (p_record->'gpsStart'->>'lat')::float8, (p_record->'gpsStart'->>'lng')::float8, (p_record->'gpsStart'->>'acc')::int,
      (p_record->'gpsEnd'->>'lat')::float8, (p_record->'gpsEnd'->>'lng')::float8,
      p_record->>'audioPath', (p_record->>'audioBytes')::int, p_record->>'audioType',
      a, p_record->'order', left(p_record->>'device', 200))
  on conflict (uid) do nothing;
  return p_record->>'uid';
end $$;

-- ---------- Functions the admin dashboard calls ----------------------

-- Add or update an interviewer. Pass p_pin = null to keep the old PIN.
create or replace function public.upsert_interviewer(p_id text, p_name text, p_phone text, p_area text, p_pin text, p_active boolean)
returns void language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.is_admin() then raise exception 'admins only' using errcode = '42501'; end if;
  if p_pin is not null and p_pin !~ '^\d{6}$' then raise exception 'PIN must be 6 digits'; end if;
  if p_pin is null and not exists (select 1 from public.interviewers where id = upper(p_id)) then
    raise exception 'A new interviewer needs a 6-digit PIN';
  end if;
  insert into public.interviewers (id, name, phone, area, pin_hash, active)
  values (upper(p_id), p_name, p_phone, p_area, crypt(coalesce(p_pin, '000000'), gen_salt('bf')), coalesce(p_active, true))
  on conflict (id) do update set name = excluded.name, phone = excluded.phone, area = excluded.area,
      active = excluded.active, failed_attempts = 0,
      pin_hash = case when p_pin is null then public.interviewers.pin_hash else excluded.pin_hash end;
end $$;

-- Draw a random back-check sample: p_share of accepted/pending completes that agreed to re-contact (Q15 = 1) and gave a mobile.
create or replace function public.draw_backchecks(p_share numeric) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not public.is_admin() then raise exception 'admins only' using errcode = '42501'; end if;
  with pool as (
    select i.uid from public.interviews i
    where i.status = 'complete' and i.qc_status <> 'rejected'
      and i.answers->>'Q15' = '1' and coalesce(i.mobile,'') <> ''
      and not exists (select 1 from public.backchecks b where b.uid = i.uid)
  ), target as (
    select ceil(p_share * (select count(*) from public.interviews where status='complete'))::int
         - (select count(*) from public.backchecks) as k
  )
  insert into public.backchecks(uid)
  select uid from pool order by random() limit greatest((select k from target), 0);
  get diagnostics n = row_count;
  return n;
end $$;

-- ---------- Row-level security ---------------------------------------
-- The field app never reads tables directly; it only calls the two functions above.
-- Admins (listed in public.admins) can read and review everything.

alter table public.interviewers enable row level security;
alter table public.interviews   enable row level security;
alter table public.backchecks   enable row level security;
alter table public.admins       enable row level security;

drop policy if exists admin_read_interviewers on public.interviewers;
create policy admin_read_interviewers on public.interviewers for select to authenticated using (public.is_admin());

drop policy if exists admin_read_interviews on public.interviews;
create policy admin_read_interviews on public.interviews for select to authenticated using (public.is_admin());
drop policy if exists admin_review_interviews on public.interviews;
create policy admin_review_interviews on public.interviews for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists admin_all_backchecks on public.backchecks;
create policy admin_all_backchecks on public.backchecks for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists admin_read_admins on public.admins;
create policy admin_read_admins on public.admins for select to authenticated using (public.is_admin());

-- Admins may only change review fields, not answers.
revoke update on public.interviews from authenticated;
grant  update (qc_status, qc_note, qc_by, qc_at) on public.interviews to authenticated;
grant  select on public.interviews, public.interviewers, public.admins to authenticated;
grant  select, insert, update, delete on public.backchecks to authenticated;
grant  usage on sequence public.backchecks_id_seq to authenticated;
revoke all on public.interviews, public.interviewers, public.backchecks, public.admins from anon;

revoke execute on function public.is_admin() from anon, public;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.check_interviewer(text,text)        to anon, authenticated;
grant execute on function public.submit_interview(text,text,jsonb)   to anon, authenticated;
grant execute on function public.upsert_interviewer(text,text,text,text,text,boolean) to authenticated;
grant execute on function public.draw_backchecks(numeric)            to authenticated;
revoke execute on function public.upsert_interviewer(text,text,text,text,text,boolean) from anon, public;
revoke execute on function public.draw_backchecks(numeric) from anon, public;

-- ---------- Audio storage --------------------------------------------
-- Private bucket, 25 MB per file, audio only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('audio', 'audio', false, 26214400, array['audio/webm','audio/mp4','audio/ogg','audio/mpeg','audio/aac'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Phones may add new files (no reading, overwriting or deleting), only with the expected name pattern.
drop policy if exists field_upload_audio on storage.objects;
create policy field_upload_audio on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'audio' and name ~ '^\d{4}-\d{2}-\d{2}/[A-Za-z0-9-]{4,60}\.(webm|m4a|ogg)$');

drop policy if exists admin_read_audio on storage.objects;
create policy admin_read_audio on storage.objects for select to authenticated
  using (bucket_id = 'audio' and public.is_admin());

-- =====================================================================
-- AFTER RUNNING: make yourself an admin (create the user first under
-- Authentication → Users → Add user, then run this with your email):
--
--   insert into public.admins (user_id, email)
--   select id, email from auth.users where email = 'you@example.com'
--   on conflict do nothing;
-- =====================================================================

-- Team route: every surveyor sees how many valid interviews the whole team has done at each stop of a day.
create or replace function public.stop_progress(p_id text, p_pin text, p_date date)
returns table(stop text, done int) language plpgsql security definer set search_path = public as $$
begin
  if not public._verify_pin(p_id, p_pin) then return; end if;
  return query
    select i.answers->>'Q2a_stop', count(*)::int from public.interviews i
    where i.status = 'complete' and coalesce(i.qc_status, 'pending') <> 'rejected'
      and i.answers->>'Q2a_stop' is not null and (i.started_at at time zone 'Asia/Kolkata')::date = p_date
    group by 1;
end $$;
revoke all on function public.stop_progress(text,text,date) from public;
grant execute on function public.stop_progress(text,text,date) to anon, authenticated;
