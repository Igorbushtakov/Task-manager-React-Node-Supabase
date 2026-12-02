-- Task manager schema: profiles + tasks, protected by row level security.
-- Run it in the Supabase SQL editor, or with `supabase db push`.

create type public.task_status as enum ('open', 'in_progress', 'done');
-- Declared low -> high so that ORDER BY priority sorts by importance.
create type public.task_priority as enum ('low', 'medium', 'high');

-- ---------------------------------------------------------------------------
-- profiles: public mirror of auth.users, one row per registered user
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  avatar_url text,
  created_at timestamptz not null default now()
);

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- tasks
-- ---------------------------------------------------------------------------
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 255),
  description text check (description is null or char_length(description) <= 5000),
  status public.task_status not null default 'open',
  priority public.task_priority not null default 'medium',
  due_at timestamptz not null,
  assignee_id uuid not null references public.profiles (id) on delete cascade,
  reporter_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz
);

create index tasks_assignee_id_idx on public.tasks (assignee_id);
create index tasks_reporter_id_idx on public.tasks (reporter_id);
create index tasks_status_due_at_idx on public.tasks (status, due_at);

-- Keeps updated_at and completed_at consistent however the row is changed.
create function public.tasks_set_timestamps()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    new.updated_at := now();
    new.created_at := old.created_at;
    new.reporter_id := old.reporter_id;
  end if;

  if new.status = 'done' then
    if tg_op = 'INSERT' or old.status <> 'done' then
      new.completed_at := now();
    else
      new.completed_at := old.completed_at;
    end if;
  else
    new.completed_at := null;
  end if;

  return new;
end;
$$;

create trigger tasks_set_timestamps
  before insert or update on public.tasks
  for each row execute function public.tasks_set_timestamps();

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.tasks enable row level security;

-- Every signed-in user can see the people list (needed to pick an assignee).
create policy "profiles: read for signed-in users"
  on public.profiles for select
  to authenticated
  using (true);

create policy "profiles: update own"
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- A task is visible to the person who created it and the person it is assigned to.
create policy "tasks: read own"
  on public.tasks for select
  to authenticated
  using (assignee_id = (select auth.uid()) or reporter_id = (select auth.uid()));

create policy "tasks: create as reporter"
  on public.tasks for insert
  to authenticated
  with check (reporter_id = (select auth.uid()));

create policy "tasks: update own"
  on public.tasks for update
  to authenticated
  using (assignee_id = (select auth.uid()) or reporter_id = (select auth.uid()))
  with check (assignee_id = (select auth.uid()) or reporter_id = (select auth.uid()));

create policy "tasks: delete as reporter"
  on public.tasks for delete
  to authenticated
  using (reporter_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Grants (explicit, so the schema does not depend on project defaults)
-- ---------------------------------------------------------------------------
revoke all on public.profiles from anon, authenticated;
revoke all on public.tasks from anon, authenticated;

grant select on public.profiles to authenticated;
grant update (full_name, avatar_url) on public.profiles to authenticated;
grant select, insert, update, delete on public.tasks to authenticated;
