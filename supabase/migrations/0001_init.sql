-- Hire a DevRel · initial schema
-- Run in the Supabase SQL editor or with `supabase db push`.

create extension if not exists pgcrypto;

-- Who can curate. Add emails here; they log in by magic link like everyone else.
create table public.curators (
  email text primary key,
  created_at timestamptz not null default now()
);

create table public.candidates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users (id) on delete set null,
  email text not null unique,
  name text not null,
  headline text not null,
  current_company text not null,
  current_title text not null,
  roles text[] not null default '{}',
  seniority text not null,
  location_intent text[] not null default '{}',
  open_to_relocating boolean not null default false,
  current_city text not null,
  work_authorization text not null,
  focus_areas text[] not null default '{}',
  proof_of_work jsonb not null default '[]',
  socials jsonb not null default '{}',
  pay_min integer,
  pay_max integer,
  availability text not null default 'actively_looking',
  earliest_start text,
  note_to_curator text,
  consent boolean not null default false,
  status text not null default 'pending',
  tier text,
  curator_tags text[] not null default '{}',
  curator_notes text,
  listed boolean not null default true,
  anonymous boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  approved_at timestamptz,
  constraint candidates_status_check check (status in ('pending', 'approved', 'waitlist', 'declined')),
  constraint candidates_availability_check check (availability in ('actively_looking', 'open_to_offers', 'not_right_now')),
  constraint candidates_work_auth_check check (work_authorization in ('us_authorized', 'needs_sponsorship')),
  constraint candidates_tier_check check (tier is null or tier in ('A', 'B', 'C'))
);

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  website text not null,
  roles_hiring text[] not null default '{}',
  locations text[] not null default '{}',
  seniority text,
  pay_min integer,
  pay_max integer,
  job_link text not null,
  about text,
  status text not null default 'pending',
  intro_cap integer not null default 10,
  curator_notes text,
  created_at timestamptz not null default now(),
  approved_at timestamptz,
  constraint companies_status_check check (status in ('pending', 'approved', 'waitlist', 'declined'))
);

create table public.company_users (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  user_id uuid unique references auth.users (id) on delete set null,
  email text not null unique,
  name text not null,
  title text,
  created_at timestamptz not null default now()
);

create table public.intro_requests (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  company_user_id uuid not null references public.company_users (id) on delete cascade,
  candidate_id uuid not null references public.candidates (id) on delete cascade,
  role text not null,
  note text not null,
  status text not null default 'pending',
  token text not null unique default encode(gen_random_bytes(24), 'hex'),
  expires_at timestamptz not null default now() + interval '7 days',
  created_at timestamptz not null default now(),
  answered_at timestamptz,
  constraint intro_requests_status_check check (status in ('pending', 'accepted', 'declined', 'expired', 'cancelled'))
);

create index intro_requests_company_idx on public.intro_requests (company_id, status);
create index intro_requests_candidate_idx on public.intro_requests (candidate_id, status);
create index candidates_directory_idx on public.candidates (status, listed, approved_at desc);

-- updated_at
create or replace function public.set_updated_at() returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;
create trigger candidates_set_updated_at before update on public.candidates
  for each row execute function public.set_updated_at();

-- Helpers (security definer so RLS policies can call them)
create or replace function public.jwt_email() returns text
language sql stable as $$
  select lower(coalesce(auth.jwt() ->> 'email', ''));
$$;

create or replace function public.is_curator() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.curators c where lower(c.email) = public.jwt_email());
$$;

create or replace function public.my_company_id() returns uuid
language sql stable security definer set search_path = public as $$
  select cu.company_id
  from public.company_users cu
  join public.companies c on c.id = cu.company_id
  where (cu.user_id = auth.uid() or lower(cu.email) = public.jwt_email())
    and c.status = 'approved'
  limit 1;
$$;

create or replace function public.my_candidate_id() returns uuid
language sql stable security definer set search_path = public as $$
  select c.id from public.candidates c
  where c.user_id = auth.uid() or lower(c.email) = public.jwt_email()
  limit 1;
$$;

create or replace function public.initials(n text) returns text
language sql immutable as $$
  select coalesce(string_agg(upper(left(w, 1)), '. '), '') || '.'
  from regexp_split_to_table(trim(n), '\s+') as w
  where w <> '';
$$;

-- Row level security
alter table public.curators enable row level security;
alter table public.candidates enable row level security;
alter table public.companies enable row level security;
alter table public.company_users enable row level security;
alter table public.intro_requests enable row level security;

-- curators: readable only by curators
create policy curators_read on public.curators for select to authenticated using (public.is_curator());

-- candidates: own row, or curator
create policy candidates_self_select on public.candidates for select to authenticated
  using (user_id = auth.uid() or lower(email) = public.jwt_email() or public.is_curator());
create policy candidates_self_update on public.candidates for update to authenticated
  using (user_id = auth.uid() or lower(email) = public.jwt_email() or public.is_curator())
  with check (user_id = auth.uid() or lower(email) = public.jwt_email() or public.is_curator());
create policy candidates_self_delete on public.candidates for delete to authenticated
  using (user_id = auth.uid() or lower(email) = public.jwt_email() or public.is_curator());

-- companies: own company, or curator
create policy companies_select on public.companies for select to authenticated
  using (public.is_curator() or exists (
    select 1 from public.company_users cu where cu.company_id = id
      and (cu.user_id = auth.uid() or lower(cu.email) = public.jwt_email())));
create policy companies_curator_update on public.companies for update to authenticated
  using (public.is_curator()) with check (public.is_curator());

-- company users: own row, or curator
create policy company_users_select on public.company_users for select to authenticated
  using (user_id = auth.uid() or lower(email) = public.jwt_email() or public.is_curator());

-- intro requests: the company that sent it, the candidate it is for, or a curator
create policy intro_requests_select on public.intro_requests for select to authenticated
  using (company_id = public.my_company_id() or candidate_id = public.my_candidate_id() or public.is_curator());
create policy intro_requests_candidate_update on public.intro_requests for update to authenticated
  using (candidate_id = public.my_candidate_id() or public.is_curator())
  with check (candidate_id = public.my_candidate_id() or public.is_curator());

-- Inserts (applications, access requests, intro requests) go through the server with the
-- service role after the app's own checks. No insert policies for the anon or authenticated roles.

-- The directory: what an approved company sees. Runs as the view owner, so it bypasses
-- candidate RLS on purpose, and masks anonymous profiles itself.
create view public.directory_profiles with (security_barrier = true) as
  select
    c.id,
    c.anonymous,
    case when c.anonymous then public.initials(c.name) else c.name end as display_name,
    c.headline,
    case when c.anonymous then null else c.current_company end as current_company,
    case when c.anonymous then null else c.current_title end as current_title,
    c.roles,
    c.seniority,
    c.location_intent,
    c.open_to_relocating,
    c.current_city,
    c.work_authorization,
    c.focus_areas,
    c.proof_of_work,
    case when c.anonymous then '{}'::jsonb else c.socials end as socials,
    c.pay_min,
    c.pay_max,
    c.availability,
    c.earliest_start,
    c.approved_at
  from public.candidates c
  where c.status = 'approved' and c.listed and c.consent
    and (public.my_company_id() is not null or public.is_curator());

revoke all on public.directory_profiles from anon;
grant select on public.directory_profiles to authenticated;

-- Public counts for the landing page (no personal data)
create or replace function public.public_counts()
returns table (profiles bigint, companies bigint)
language sql stable security definer set search_path = public as $$
  select
    (select count(*) from public.candidates where status = 'approved' and listed and consent),
    (select count(*) from public.companies where status = 'approved');
$$;
grant execute on function public.public_counts() to anon, authenticated;

-- Column guards. RLS says who may update a row; these say which columns a signed-in
-- (non-curator) person may change. The service role carries no 'authenticated' claim, so
-- server-side writes are unaffected.
create or replace function public.is_end_user() returns boolean
language sql stable as $$
  select coalesce(auth.jwt() ->> 'role', '') = 'authenticated' and not public.is_curator();
$$;

create or replace function public.guard_candidate_update() returns trigger
language plpgsql as $$
begin
  if public.is_end_user() then
    new.status := old.status;
    new.tier := old.tier;
    new.curator_tags := old.curator_tags;
    new.curator_notes := old.curator_notes;
    new.approved_at := old.approved_at;
    new.user_id := old.user_id;
    new.email := old.email;
    new.consent := old.consent;
    new.created_at := old.created_at;
  end if;
  return new;
end $$;
create trigger candidates_guard before update on public.candidates
  for each row execute function public.guard_candidate_update();

create or replace function public.guard_intro_update() returns trigger
language plpgsql as $$
begin
  if public.is_end_user() then
    if old.status <> 'pending' or new.status not in ('accepted', 'declined') then
      raise exception 'This intro request can no longer be answered';
    end if;
    -- Only the answer may change.
    new.company_id := old.company_id;
    new.company_user_id := old.company_user_id;
    new.candidate_id := old.candidate_id;
    new.role := old.role;
    new.note := old.note;
    new.token := old.token;
    new.expires_at := old.expires_at;
    new.created_at := old.created_at;
    new.answered_at := now();
  end if;
  return new;
end $$;
create trigger intro_requests_guard before update on public.intro_requests
  for each row execute function public.guard_intro_update();

-- Explicit grants (Supabase's default privileges normally cover these; stated here so the
-- intent is in the file). RLS still decides which rows each role can touch.
grant usage on schema public to anon, authenticated;
grant select, update, delete on public.candidates to authenticated;
grant select on public.companies, public.company_users, public.curators to authenticated;
grant select, update on public.intro_requests to authenticated;
revoke all on public.candidates, public.companies, public.company_users, public.curators, public.intro_requests from anon;
