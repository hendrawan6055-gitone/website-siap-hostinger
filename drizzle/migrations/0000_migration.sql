create type public.app_role as enum ('admin', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create policy "Users read own roles" on public.user_roles for select to authenticated
using (user_id = (select auth.uid()));

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text not null default '',
  email text not null default '',
  created_at timestamptz not null default now()
);
grant select, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Read own profile or admin" on public.profiles for select to authenticated
using (id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Update own profile" on public.profiles for update to authenticated
using (id = (select auth.uid())) with check (id = (select auth.uid()));

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''),
          coalesce(new.raw_user_meta_data->>'phone', ''), coalesce(new.email, ''));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default ('SLO-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))),
  user_id uuid not null references auth.users(id) on delete cascade,
  installation_type text not null,
  service_type text not null,
  owner_name text not null,
  old_register_no text,
  has_nidi boolean not null default false,
  has_iuptls boolean not null default false,
  province text not null,
  city text not null,
  district text not null default '',
  village text not null default '',
  address text not null,
  latitude double precision,
  longitude double precision,
  units jsonb not null default '[]'::jsonb,
  cost_breakdown jsonb not null default '[]'::jsonb,
  total bigint not null default 0,
  npwp text,
  payment_status text not null default 'belum_bayar',
  payment_proof_path text,
  inspection_date date,
  stage int not null default 0,
  admin_note text,
  certificate_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index applications_user_created_idx on public.applications (user_id, created_at desc);
create index applications_inspection_date_idx on public.applications (inspection_date);
grant select on public.applications to authenticated;
grant all on public.applications to service_role;
alter table public.applications enable row level security;
create policy "Read own applications or admin" on public.applications for select to authenticated
using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));

create or replace function public.booked_inspection_counts(_from date, _to date)
returns table (inspection_date date, booked bigint)
language sql stable security definer set search_path = public
as $$ select inspection_date, count(*) from public.applications
      where inspection_date between _from and _to group by inspection_date $$;
revoke execute on function public.booked_inspection_counts(date, date) from public, anon;
grant execute on function public.booked_inspection_counts(date, date) to authenticated, service_role;