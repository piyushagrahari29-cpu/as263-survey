-- Jandiala (AC 14, SC) Round 3 survey. Runs in its OWN Supabase project (jandiala-r3-survey), so table names
-- carry no prefix. Same design as the AC 263 / Zafrabad surveys: interviewers log in with ID + 6-digit PIN through
-- security-definer functions; only admins (Supabase Auth users listed in public.admins) can read data.
create extension if not exists pgcrypto with schema extensions;

-- ---------- Admins ----------
create table if not exists public.admins (user_id uuid primary key references auth.users(id) on delete cascade, email text);
-- Emails allowed into the control room. A Supabase Auth user with one of these emails becomes an admin automatically.
create table if not exists public.admin_emails (email text primary key);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

create or replace function public._grant_admin_by_email() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from public.admin_emails where lower(email) = lower(new.email)) then
    insert into public.admins(user_id, email) values (new.id, new.email) on conflict do nothing;
  end if;
  return new;
end $$;
drop trigger if exists grant_admin_by_email on auth.users;
create trigger grant_admin_by_email after insert or update of email on auth.users
  for each row execute function public._grant_admin_by_email();

-- ---------- Field data ----------
create table if not exists public.interviewers (
  id text primary key check (id ~ '^[A-Z0-9-]{2,20}$'), name text not null, phone text,
  area text check (area is null or area ~ '^\d{1,2}$'),           -- surveyor number on the route plan (1-15)
  pin_hash text not null, active boolean not null default true,
  failed_attempts int not null default 0, created_at timestamptz not null default now());

create table if not exists public.interviews (
  uid text primary key, interviewer_id text not null references public.interviewers(id),
  status text not null check (status in ('complete','screenout')), screenout_code text,
  started_at timestamptz, ended_at timestamptz, duration_sec int,
  stop text, locality text, gender text, age int, mobile text,
  gps_lat float8, gps_lng float8, gps_acc int, gps_end_lat float8, gps_end_lng float8,
  audio_path text, audio_bytes int, audio_type text,
  answers jsonb not null default '{}'::jsonb, rotation jsonb, device text,
  qc_status text not null default 'pending' check (qc_status in ('pending','accepted','rejected')),
  qc_note text, qc_by text, qc_at timestamptz, flags_cleared boolean not null default false,
  received_at timestamptz not null default now());
create index if not exists interviews_int_idx on public.interviews(interviewer_id, started_at);
create index if not exists interviews_stop_idx on public.interviews(stop);
create index if not exists interviews_loc_idx on public.interviews(locality);

create table if not exists public.backchecks (
  id bigserial primary key, uid text not null unique references public.interviews(uid) on delete cascade,
  assigned_at timestamptz not null default now(),
  result text check (result in ('confirmed','mismatch','not_reached','refused')), note text, checked_by text, checked_at timestamptz);

create table if not exists public.config (key text primary key, value jsonb not null);

-- ---------- Security ----------
alter table public.admins       enable row level security;
alter table public.admin_emails enable row level security;
alter table public.interviewers enable row level security;
alter table public.interviews   enable row level security;
alter table public.backchecks   enable row level security;
alter table public.config       enable row level security;
revoke all on public.admins, public.admin_emails, public.interviewers, public.interviews, public.backchecks, public.config from anon, authenticated;
revoke all on sequence public.backchecks_id_seq from anon, authenticated;
grant select on public.interviews, public.config, public.backchecks, public.admins to authenticated;
grant select (id,name,phone,area,active,failed_attempts,created_at) on public.interviewers to authenticated;
grant update (qc_status,qc_note,qc_by,qc_at,flags_cleared) on public.interviews to authenticated;
grant update (result,note,checked_by,checked_at) on public.backchecks to authenticated;
drop policy if exists admin_read_admins on public.admins;
create policy admin_read_admins on public.admins for select to authenticated using (public.is_admin());
drop policy if exists admin_read_interviewers on public.interviewers;
create policy admin_read_interviewers on public.interviewers for select to authenticated using (public.is_admin());
drop policy if exists admin_read_interviews on public.interviews;
create policy admin_read_interviews on public.interviews for select to authenticated using (public.is_admin());
drop policy if exists admin_review_interviews on public.interviews;
create policy admin_review_interviews on public.interviews for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists admin_read_backchecks on public.backchecks;
create policy admin_read_backchecks on public.backchecks for select to authenticated using (public.is_admin());
drop policy if exists admin_update_backchecks on public.backchecks;
create policy admin_update_backchecks on public.backchecks for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists admin_read_config on public.config;
create policy admin_read_config on public.config for select to authenticated using (public.is_admin());

-- ---------- Functions used by the field app (ID + PIN) ----------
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

create or replace function public.check_interviewer(p_id text, p_pin text) returns json
language plpgsql security definer set search_path = public as $$
begin
  if not public._verify_pin(p_id, p_pin) then return null; end if;
  return (select json_build_object('id', id, 'name', name, 'area', area) from public.interviewers where id = upper(p_id));
end $$;

create or replace function public.submit_interview(p_id text, p_pin text, p_record jsonb) returns text
language plpgsql security definer set search_path = public as $$
declare a jsonb := coalesce(p_record->'answers', '{}'::jsonb);
begin
  if not public._verify_pin(p_id, p_pin) then return null; end if;
  if coalesce(p_record->>'uid','') !~ '^[A-Za-z0-9-]{4,60}$' then raise exception 'bad uid'; end if;
  insert into public.interviews (uid, interviewer_id, status, screenout_code, started_at, ended_at, duration_sec,
      stop, locality, gender, age, mobile, gps_lat, gps_lng, gps_acc, gps_end_lat, gps_end_lng,
      audio_path, audio_bytes, audio_type, answers, rotation, device)
  values (p_record->>'uid', upper(p_id), p_record->>'status', p_record->>'screenOutCode',
      (p_record->>'start')::timestamptz, (p_record->>'end')::timestamptz, (p_record->>'durationSec')::int,
      a->>'Q2a_stop', a->>'Q2a', a->>'Q2b',
      case when (a->>'Q2c') ~ '^\d{1,3}$' then (a->>'Q2c')::int end, nullif(a->>'Q2m',''),
      (p_record->'gpsStart'->>'lat')::float8, (p_record->'gpsStart'->>'lng')::float8, (p_record->'gpsStart'->>'acc')::int,
      (p_record->'gpsEnd'->>'lat')::float8, (p_record->'gpsEnd'->>'lng')::float8,
      p_record->>'audioPath', (p_record->>'audioBytes')::int, p_record->>'audioType',
      a, p_record->'order', left(p_record->>'device', 200))
  on conflict (uid) do nothing;
  return p_record->>'uid';
end $$;

-- Counts per route stop, for the surveyor's route screen.
create or replace function public.stop_progress(p_id text, p_pin text)
returns table(stop text, done int, women int) language plpgsql security definer set search_path = public as $$
begin
  if not public._verify_pin(p_id, p_pin) then return; end if;
  return query select i.stop, count(*)::int, (count(*) filter (where i.gender = 'F'))::int from public.interviews i
    where i.status = 'complete' and i.qc_status <> 'rejected' and i.stop is not null and i.interviewer_id not like 'TEST%' group by 1;
end $$;

-- ---------- Functions used by the control room ----------
create or replace function public.upsert_interviewer(p_id text, p_name text, p_phone text, p_area text, p_pin text, p_active boolean)
returns void language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.is_admin() then raise exception 'admins only' using errcode = '42501'; end if;
  if p_pin is not null and p_pin !~ '^\d{6}$' then raise exception 'PIN must be 6 digits'; end if;
  if p_pin is null and not exists (select 1 from public.interviewers where id = upper(p_id)) then
    raise exception 'A new interviewer needs a 6-digit PIN'; end if;
  insert into public.interviewers (id, name, phone, area, pin_hash, active)
  values (upper(p_id), p_name, p_phone, nullif(p_area,''), crypt(coalesce(p_pin, gen_random_uuid()::text), gen_salt('bf')), coalesce(p_active, true))
  on conflict (id) do update set name = excluded.name, phone = excluded.phone, area = excluded.area, active = excluded.active,
      failed_attempts = 0, pin_hash = case when p_pin is null then public.interviewers.pin_hash else excluded.pin_hash end;
end $$;

create or replace function public.draw_backchecks(p_share numeric) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not public.is_admin() then raise exception 'admins only' using errcode = '42501'; end if;
  insert into public.backchecks(uid)
  select i.uid from public.interviews i
   where i.status = 'complete' and i.qc_status <> 'rejected' and coalesce(i.mobile,'') ~ '^[6-9]\d{9}$'
     and i.interviewer_id not like 'TEST%' and not exists (select 1 from public.backchecks b where b.uid = i.uid)
   order by random()
   limit greatest(ceil(p_share * (select count(*) from public.interviews where status = 'complete' and interviewer_id not like 'TEST%'))::int
                  - (select count(*) from public.backchecks)::int, 0);
  get diagnostics n = row_count;
  return n;
end $$;

revoke all on function public._verify_pin(text,text), public._grant_admin_by_email() from public, anon, authenticated;
revoke all on function public.check_interviewer(text,text), public.submit_interview(text,text,jsonb), public.stop_progress(text,text),
  public.upsert_interviewer(text,text,text,text,text,boolean), public.draw_backchecks(numeric), public.is_admin() from public, anon, authenticated;
grant execute on function public.check_interviewer(text,text), public.submit_interview(text,text,jsonb), public.stop_progress(text,text) to anon, authenticated;
grant execute on function public.upsert_interviewer(text,text,text,text,text,boolean), public.draw_backchecks(numeric), public.is_admin() to authenticated;

-- ---------- Audio storage: private bucket, 25 MB per file, audio only ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('audio', 'audio', false, 26214400, array['audio/webm','audio/mp4','audio/ogg','audio/mpeg','audio/aac','audio/x-m4a'])
on conflict (id) do nothing;
drop policy if exists field_upload_audio on storage.objects;
create policy field_upload_audio on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'audio' and name ~ '^\d{4}-\d{2}-\d{2}/[A-Za-z0-9-]{4,60}\.(webm|m4a|ogg)$');
drop policy if exists admin_read_audio on storage.objects;
create policy admin_read_audio on storage.objects for select to authenticated
  using (bucket_id = 'audio' and public.is_admin());
