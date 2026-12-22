-- Blog Generator: initial schema with Row Level Security.

create extension if not exists "pgcrypto";

-- Profiles ---------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text,
  company text,
  industry text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles: owner can read" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles: owner can insert" on public.profiles
  for insert with check (auth.uid() = id);
create policy "profiles: owner can update" on public.profiles
  for update using (auth.uid() = id);

-- Create a profile row for every new user.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Blogs ------------------------------------------------------------------
create type public.blog_status as enum ('draft', 'in_review', 'approved', 'rejected', 'published');

create table public.blogs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  slug text not null unique,
  topic text not null,
  audience text,
  industry text,
  tone text,
  length text,
  language text default 'English',
  keywords text[] not null default '{}',
  content_md text not null default '',
  meta_description text,
  tags text[] not null default '{}',
  status public.blog_status not null default 'draft',
  seo_score int,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);

create index blogs_user_id_idx on public.blogs (user_id, updated_at desc);

alter table public.blogs enable row level security;

create policy "blogs: owner can read" on public.blogs
  for select using (auth.uid() = user_id);
create policy "blogs: anyone can read published" on public.blogs
  for select using (status = 'published');
create policy "blogs: owner can insert" on public.blogs
  for insert with check (auth.uid() = user_id);
create policy "blogs: owner can update" on public.blogs
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "blogs: owner can delete" on public.blogs
  for delete using (auth.uid() = user_id);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger blogs_touch_updated_at
  before update on public.blogs
  for each row execute function public.touch_updated_at();

-- Blog versions ----------------------------------------------------------
create table public.blog_versions (
  id uuid primary key default gen_random_uuid(),
  blog_id uuid not null references public.blogs (id) on delete cascade,
  content_md text not null,
  note text,
  created_at timestamptz not null default now()
);

create index blog_versions_blog_id_idx on public.blog_versions (blog_id, created_at desc);

alter table public.blog_versions enable row level security;

create policy "versions: owner can read" on public.blog_versions
  for select using (exists (select 1 from public.blogs b where b.id = blog_id and b.user_id = auth.uid()));
create policy "versions: owner can insert" on public.blog_versions
  for insert with check (exists (select 1 from public.blogs b where b.id = blog_id and b.user_id = auth.uid()));

-- Review comments --------------------------------------------------------
create table public.review_comments (
  id uuid primary key default gen_random_uuid(),
  blog_id uuid not null references public.blogs (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  comment text not null,
  created_at timestamptz not null default now()
);

alter table public.review_comments enable row level security;

create policy "comments: owner can read" on public.review_comments
  for select using (exists (select 1 from public.blogs b where b.id = blog_id and b.user_id = auth.uid()));
create policy "comments: owner can insert" on public.review_comments
  for insert with check (
    auth.uid() = user_id
    and exists (select 1 from public.blogs b where b.id = blog_id and b.user_id = auth.uid())
  );

-- Chat messages ----------------------------------------------------------
create table public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

create index chat_messages_user_id_idx on public.chat_messages (user_id, created_at);

alter table public.chat_messages enable row level security;

create policy "chat: owner can read" on public.chat_messages
  for select using (auth.uid() = user_id);
create policy "chat: owner can insert" on public.chat_messages
  for insert with check (auth.uid() = user_id);
create policy "chat: owner can delete" on public.chat_messages
  for delete using (auth.uid() = user_id);
