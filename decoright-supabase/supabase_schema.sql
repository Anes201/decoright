-- DecoRight MVP Schema
-- Execute this in the Supabase SQL Editor

-- 1. Create Custom Types
create type user_role as enum ('customer', 'admin');
create type request_status as enum ('Submitted', 'Under Review', 'Waiting for Client Info', 'Approved', 'In Progress', 'Completed', 'Rejected');

-- 2. Create Profiles Table (extends auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  role user_role default 'customer',
  full_name text,
  phone text unique,
  created_at timestamptz default now()
);

-- Enable RLS on Profiles
alter table public.profiles enable row level security;

-- Profiles Policies
create policy "Public profiles are viewable by everyone" 
  on profiles for select 
  using ( true ); -- Changing to public read for simplicity in MVP (e.g. admin viewing), or restrict: 
                  -- using ( auth.uid() = id or exists (select 1 from profiles where id = auth.uid() and role = 'admin') )
                  -- Reverting to the safer policy defined in plan:

drop policy if exists "Public profiles are viewable by everyone" on profiles;

create policy "Users can see their own profile" 
  on profiles for select 
  using ( auth.uid() = id );

create policy "Admins can see all profiles" 
  on profiles for select 
  using ( 
    exists (
      select 1 from profiles 
      where id = auth.uid() and role = 'admin'
    ) 
  );

drop policy if exists "Users can update own profile" on profiles;
create policy "Users can update own profile" 
  on profiles for update 
  using ( auth.uid() = id )
  with check ( auth.uid() = id );

drop policy if exists "Users can insert own profile" on profiles;
create policy "Users can insert own profile" 
  on profiles for insert 
  with check ( auth.uid() = id );

-- 3. Create Trigger for New Users
-- This ensures a profile is created when a user signs up
create or replace function public.handle_new_user() 
returns trigger as $$
begin
  insert into public.profiles (id, full_name, phone, role)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'phone', 'customer');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 4. Create Service Requests Table
create table public.service_requests (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) not null,
  service_type text not null check (service_type in ('Interior Design', 'Fixed Design', 'Decor Consultation', 'طلب تاثيث', 'اعادة تهيئة')),
  description text,
  duration integer,
  status request_status default 'Submitted',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Enable RLS on Service Requests
alter table public.service_requests enable row level security;

-- Service Requests Policies
create policy "Customers can view their own requests"
  on service_requests for select
  using ( auth.uid() = user_id );

create policy "Customers can insert their own requests"
  on service_requests for insert
  with check ( auth.uid() = user_id );

create policy "Admins can view all requests"
  on service_requests for select
  using ( 
    exists (
      select 1 from profiles 
      where id = auth.uid() and role = 'admin'
    ) 
  );

create policy "Admins can update all requests"
  on service_requests for update
  using ( 
    exists (
      select 1 from profiles 
      where id = auth.uid() and role = 'admin'
    ) 
  );

-- 5. Create Messages Table
create table public.messages (
  id uuid default gen_random_uuid() primary key,
  request_id uuid references public.service_requests(id) not null,
  sender_id uuid references public.profiles(id) not null,
  content text not null,
  attachments jsonb default '[]'::jsonb,
  created_at timestamptz default now()
);

-- Enable RLS on Messages
alter table public.messages enable row level security;

-- Messages Policies
-- Policy: Participants (Sender or Request Owner) can select
-- We need to join with service_requests to check ownership
create policy "Participants and Admins can view messages"
  on messages for select
  using (
    auth.uid() = sender_id 
    or 
    exists (
      select 1 from service_requests 
      where id = messages.request_id and user_id = auth.uid()
    )
    or
    exists (
      select 1 from profiles 
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "Participants and Admins can insert messages"
  on messages for insert
  with check (
    auth.uid() = sender_id 
    and (
        exists (
          select 1 from service_requests 
          where id = request_id and user_id = auth.uid()
        )
        or
        exists (
          select 1 from profiles 
          where id = auth.uid() and role = 'admin'
        )
    )
  );

-- 6. Create Portfolio Items Table
create table public.portfolio_items (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text,
  media_url text not null,
  media_type text check (media_type in ('image', 'video')),
  is_public_guest boolean default false,
  created_at timestamptz default now()
);

-- Enable RLS on Portfolio
alter table public.portfolio_items enable row level security;

-- Portfolio Policies
create policy "Public view for public items"
  on portfolio_items for select
  using ( is_public_guest = true );

create policy "Authenticated users see all items"
  on portfolio_items for select
  using ( auth.role() = 'authenticated' );

create policy "Admins can insert/update/delete portfolio"
  on portfolio_items for all
  using ( 
    exists (
      select 1 from profiles 
      where id = auth.uid() and role = 'admin'
    ) 
  );

-- 7. Storage Bucket Setup (Note: API/SQL creation of buckets is possible but often done in UI. Here is SQL if supported)
insert into storage.buckets (id, name, public) 
values ('portfolio-media', 'portfolio-media', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public) 
values ('request-attachments', 'request-attachments', false)
on conflict (id) do nothing;

-- Storage Policies (Requires appropriate RLS on storage.objects)
-- Admin write access to portfolio
create policy "Admins can upload portfolio media"
on storage.objects for insert
with check (
  bucket_id = 'portfolio-media' and 
  exists ( select 1 from profiles where id = auth.uid() and role = 'admin' )
);

-- Public read access to portfolio
create policy "Public can view portfolio media"
on storage.objects for select
using ( bucket_id = 'portfolio-media' );

-- Customer upload to their request attachments (Simplified: Any auth user can upload to private bucket for now, 
-- ideally strictly linked to request, but filename usually contains request_id)
create policy "Users can upload attachments"
on storage.objects for insert
with check (
  bucket_id = 'request-attachments' and auth.role() = 'authenticated'
);

create policy "Users can read own attachments"
on storage.objects for select
using (
  bucket_id = 'request-attachments' and owner = auth.uid()
);
