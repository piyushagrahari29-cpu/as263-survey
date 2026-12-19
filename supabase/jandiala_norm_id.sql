-- Applied 2026-12-19 as migration normalize_interviewer_id on hndrspxvzjubmpqaukkz.
-- Logins accept JO2 / j 2 / 2 / J002 for J02 (letter O, spaces, missing J or zero).
-- _verify_pin, check_interviewer and submit_interview now look up public._norm_id(p_id).
create or replace function public._norm_id(p text) returns text language plpgsql immutable as $$
declare s text := upper(regexp_replace(coalesce(p,''), '[[:space:]._-]', '', 'g'));
begin
  if s ~ '^J?[0-9OIL]{1,3}$' then
    s := translate(regexp_replace(s, '^J', ''), 'OIL', '011');
    return 'J' || lpad((s::int)::text, 2, '0');
  end if;
  return s;
end $$;
