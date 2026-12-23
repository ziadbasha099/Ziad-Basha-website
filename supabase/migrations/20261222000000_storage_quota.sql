-- Storage quota guard: usage lookup, "oldest first" purge candidates, alert cooldown.
-- Only the service role (the Vercel API) can run these functions.

-- A purge deletes the FILES of old submissions but keeps the row (name, e-mail,
-- project details), so no client contact is ever lost. This marks when it happened.
alter table public.submissions add column if not exists files_purged_at timestamptz;

-- One row per kind of alert, used to avoid e-mailing the same warning repeatedly.
create table if not exists public.alert_state (
  alert_key     text primary key,
  last_sent_at  timestamptz not null
);
alter table public.alert_state enable row level security;
revoke all on table public.alert_state from anon, authenticated;

-- Atomically "claims" an alert: true only if the cooldown since the last one has passed.
create or replace function public.claim_alert(p_alert_key text, p_cooldown_seconds integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_claimed boolean;
begin
  insert into public.alert_state as a (alert_key, last_sent_at)
  values (p_alert_key, now())
  on conflict (alert_key) do update set last_sent_at = now()
    where a.last_sent_at < now() - make_interval(secs => p_cooldown_seconds)
  returning true into v_claimed;
  return coalesce(v_claimed, false);
end;
$$;

-- Total bytes currently stored in the private bucket.
create or replace function public.storage_usage_bytes()
returns bigint
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(sum((metadata ->> 'size')::bigint), 0)::bigint
  from storage.objects
  where bucket_id = 'project-uploads';
$$;

-- Submissions that still have files, OLDEST first, only those older than p_older_than.
create or replace function public.list_purgeable_submissions(p_older_than timestamptz, p_limit integer)
returns table (
  out_submission_id uuid,
  out_created_at    timestamptz,
  out_owner_name    text,
  out_total_bytes   bigint,
  out_object_paths  text[]
)
language sql
stable
security definer
set search_path = ''
as $$
  select s.id,
         s.created_at,
         s.owner_name,
         sum((o.metadata ->> 'size')::bigint)::bigint,
         array_agg(o.name)
  from public.submissions s
  join storage.objects o
    on o.bucket_id = 'project-uploads'
   and o.name like s.id::text || '/%'
  where s.files_purged_at is null
    and s.created_at < p_older_than
  group by s.id
  order by s.created_at asc
  limit p_limit;
$$;

revoke all on function public.claim_alert(text, integer) from public, anon, authenticated;
revoke all on function public.storage_usage_bytes() from public, anon, authenticated;
revoke all on function public.list_purgeable_submissions(timestamptz, integer) from public, anon, authenticated;
grant execute on function public.claim_alert(text, integer) to service_role;
grant execute on function public.storage_usage_bytes() to service_role;
grant execute on function public.list_purgeable_submissions(timestamptz, integer) to service_role;
