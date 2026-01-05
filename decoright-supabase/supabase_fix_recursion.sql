-- Fix Infinite Recursion by using a Security Definer function

-- 1. Create a helper function to check admin status safely
create or replace function public.is_admin()
returns boolean
language plpgsql
security definer -- Bypass RLS
as $$
begin
  return exists (
    select 1 
    from public.profiles 
    where id = auth.uid() 
    and role = 'admin'
  );
end;
$$;

-- 2. Update Profiles Policy
drop policy if exists "Admins can see all profiles" on profiles;
create policy "Admins can see all profiles" 
  on profiles for select 
  using ( public.is_admin() );

-- 3. Update Service Requests Policies
drop policy if exists "Admins can view all requests" on service_requests;
create policy "Admins can view all requests"
  on service_requests for select
  using ( public.is_admin() );

drop policy if exists "Admins can update all requests" on service_requests;
create policy "Admins can update all requests"
  on service_requests for update
  using ( public.is_admin() );

-- 4. Update Messages Policies
drop policy if exists "Participants and Admins can view messages" on messages;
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
    public.is_admin()
  );

drop policy if exists "Participants and Admins can insert messages" on messages;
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
        public.is_admin()
    )
  );

-- 5. Update Portfolio Policies
drop policy if exists "Admins can insert/update/delete portfolio" on portfolio_items;
create policy "Admins can insert/update/delete portfolio"
  on portfolio_items for all
  using ( public.is_admin() );
