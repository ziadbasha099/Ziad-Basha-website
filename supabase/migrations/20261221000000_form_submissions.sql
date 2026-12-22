-- Project-data form: protected storage for submissions and uploaded files.
--
-- Security model
--   * Every table has Row Level Security ENABLED and NO policies, and anon /
--     authenticated have no privileges: the browser can never read or write them.
--   * Only the Vercel API (service-role key, server-side) touches the data.
--   * The storage bucket is PRIVATE with a size cap and a MIME allow-list.
--     The real content check (magic bytes + VirusTotal) runs in /api/finalize.

-- ---------------------------------------------------------------------------
-- submissions: one row per form submission
-- ---------------------------------------------------------------------------
create table if not exists public.submissions (
  id                   uuid primary key default gen_random_uuid(),
  created_at           timestamptz not null default now(),
  status               text not null default 'pending_upload'
                         check (status in ('pending_upload', 'received', 'rejected')),
  owner_name           text not null check (char_length(owner_name)   between 1 and 100),
  owner_email          text not null check (char_length(owner_email)  between 3 and 254),
  owner_phone          text          check (char_length(owner_phone)  <= 30),
  project_name         text not null check (char_length(project_name) between 1 and 150),
  site_type            text not null check (char_length(site_type)    <= 100),
  site_style           text not null check (site_style in ('عادي', '3D')),
  pages_count          smallint not null check (pages_count between 1 and 10),
  other_details        text          check (char_length(other_details) <= 2000),
  no_file_fields       text[] not null default '{}',
  finalize_token_hash  text not null check (char_length(finalize_token_hash) = 64),
  ip_hash              text not null check (char_length(ip_hash) = 64)
);

-- ---------------------------------------------------------------------------
-- submission_files: one row per uploaded file (object lives in Storage)
-- ---------------------------------------------------------------------------
create table if not exists public.submission_files (
  id             uuid primary key default gen_random_uuid(),
  submission_id  uuid not null references public.submissions (id) on delete cascade,
  field_key      text not null
                   check (field_key in ('logo', 'colors', 'videos', 'figma', 'content')),
  original_name  text not null check (char_length(original_name) <= 120),
  storage_path   text not null unique check (char_length(storage_path) <= 200),
  size_bytes     bigint check (size_bytes >= 0),
  detected_mime  text,
  sha256         text check (sha256 is null or char_length(sha256) = 64),
  scan_status    text not null default 'pending_upload'
                   check (scan_status in ('pending_upload', 'clean', 'rejected', 'scan_pending')),
  scan_detail    text check (char_length(scan_detail) <= 200),
  created_at     timestamptz not null default now(),
  unique (submission_id, field_key)
);

create index if not exists submission_files_submission_id_idx
  on public.submission_files (submission_id);
create index if not exists submissions_created_at_idx
  on public.submissions (created_at desc);

-- ---------------------------------------------------------------------------
-- rate_limits: fixed-window counters keyed by a HASH of the client IP
-- ---------------------------------------------------------------------------
create table if not exists public.rate_limits (
  bucket_key    text not null,
  window_start  timestamptz not null,
  hit_count     integer not null default 1,
  primary key (bucket_key, window_start)
);
create index if not exists rate_limits_window_start_idx
  on public.rate_limits (window_start);

-- ---------------------------------------------------------------------------
-- Lock the tables: RLS on, no policies, no grants for public roles
-- ---------------------------------------------------------------------------
alter table public.submissions      enable row level security;
alter table public.submission_files enable row level security;
alter table public.rate_limits      enable row level security;

revoke all on table public.submissions      from anon, authenticated;
revoke all on table public.submission_files from anon, authenticated;
revoke all on table public.rate_limits      from anon, authenticated;

-- ---------------------------------------------------------------------------
-- check_rate_limit: atomic counter. Returns true while the caller is under
-- the limit. Executable by the service role only.
-- ---------------------------------------------------------------------------
create or replace function public.check_rate_limit(
  p_bucket_key     text,
  p_limit          integer,
  p_window_seconds integer
) returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_window_start timestamptz;
  v_hits         integer;
begin
  if p_limit < 1 or p_window_seconds < 1 then
    raise exception 'invalid rate limit arguments';
  end if;

  v_window_start := to_timestamp(
    floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds
  );

  insert into public.rate_limits as r (bucket_key, window_start, hit_count)
  values (p_bucket_key, v_window_start, 1)
  on conflict (bucket_key, window_start)
  do update set hit_count = r.hit_count + 1
  returning r.hit_count into v_hits;

  -- Keep the table tiny: drop windows older than a day.
  delete from public.rate_limits where window_start < now() - interval '1 day';

  return v_hits <= p_limit;
end;
$$;

revoke all on function public.check_rate_limit(text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.check_rate_limit(text, integer, integer)
  to service_role;

-- ---------------------------------------------------------------------------
-- Private storage bucket (25 MB per object). No storage.objects policies are
-- created, so anon/authenticated cannot list, read, or write anything.
-- Uploads happen only through one-time signed upload URLs issued by the API.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'project-uploads',
  'project-uploads',
  false,
  26214400,
  array[
    'image/png', 'image/jpeg', 'image/webp', 'image/gif',
    'application/pdf',
    'text/plain', 'text/markdown',
    'video/mp4', 'video/quicktime', 'video/webm',
    'application/octet-stream'
  ]
)
on conflict (id) do update
  set public             = false,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
