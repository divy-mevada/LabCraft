-- LabCraft Relational Schema: User Profiles (1) -> Saved Templates (N)

create extension if not exists "pgcrypto";

-- 1. User Profiles (personal login & default student academic identity)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  roll_number text not null default '',
  department text not null default '',
  university_name text not null default '',
  city_line text not null default '',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Saved Templates (one user can own many templates; optional share_code for link sharing)
create table if not exists public.templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  mode text not null check (mode in ('lab', 'project', 'both')),
  share_code text unique,
  is_shared boolean not null default false,
  import_count integer not null default 0,
  cover_json jsonb not null,
  options_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_templates_user_id on public.templates(user_id);
create index if not exists idx_templates_share_code
  on public.templates(share_code)
  where is_shared = true;

-- Enable Row-Level Security
alter table public.profiles enable row level security;
alter table public.templates enable row level security;

-- Profiles RLS: only the signed-in user can read/update their own profile
drop policy if exists "Own profile access" on public.profiles;
create policy "Own profile access"
  on public.profiles
  for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Templates RLS: owners manage all their templates
drop policy if exists "Owner manages templates" on public.templates;
create policy "Owner manages templates"
  on public.templates
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Anyone can read templates explicitly shared via share_code
drop policy if exists "Anyone can view shared templates" on public.templates;
create policy "Anyone can view shared templates"
  on public.templates
  for select
  using (is_shared = true and share_code is not null);

-- Automatically create a profile row when a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Safely increment import_count when another student imports a shared template
create or replace function public.increment_template_import_count(target_share_code text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.templates
  set import_count = import_count + 1
  where share_code = target_share_code and is_shared = true;
end;
$$;
