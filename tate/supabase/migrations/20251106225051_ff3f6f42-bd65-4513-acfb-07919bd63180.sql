- Create app_role enum for user roles
create type public.app_role as enum ('admin', 'user');

-- Create profiles table
create table public.profiles (
  id uuid not null references auth.users on delete cascade,
  email text not null,
  created_at timestamp with time zone not null default now(),
  primary key (id)
);

alter table public.profiles enable row level security;

-- Create user_roles table
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);

alter table public.user_roles enable row level security;

-- Create security definer function to check roles
create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = _user_id
      and role = _role
  )
$$;

-- Create wheel_config table for prize configuration
create table public.wheel_config (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  color text not null,
  weight integer not null check (weight > 0),
  is_active boolean not null default true,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

alter table public.wheel_config enable row level security;

-- Create user_spins table to track spin history
create table public.user_spins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  prize_label text not null,
  prize_color text not null,
  created_at timestamp with time zone not null default now()
);

alter table public.user_spins enable row level security;

-- Profiles RLS policies
create policy "Users can view their own profile"
on public.profiles for select
using (auth.uid() = id);

create policy "Users can insert their own profile"
on public.profiles for insert
with check (auth.uid() = id);

-- User roles RLS policies
create policy "Users can view all roles"
on public.user_roles for select
to authenticated
using (true);

create policy "Only admins can manage roles"
on public.user_roles for all
using (public.has_role(auth.uid(), 'admin'));

-- Wheel config RLS policies
create policy "Everyone can view active wheel config"
on public.wheel_config for select
using (is_active = true);

create policy "Only admins can manage wheel config"
on public.wheel_config for all
using (public.has_role(auth.uid(), 'admin'));

-- User spins RLS policies
create policy "Users can view their own spins"
on public.user_spins for select
using (auth.uid() = user_id);

create policy "Users can insert their own spins"
on public.user_spins for insert
with check (auth.uid() = user_id);

create policy "Admins can view all spins"
on public.user_spins for select
using (public.has_role(auth.uid(), 'admin'));

-- Create function to automatically create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  
  insert into public.user_roles (user_id, role)
  values (new.id, 'user');
  
  return new;
end;
$$;

-- Trigger to create profile on user signup
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Function to update updated_at timestamp
create or replace function public.update_updated_at_column()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Trigger for wheel_config updated_at
create trigger update_wheel_config_updated_at
  before update on public.wheel_config
  for each row execute function public.update_updated_at_column();