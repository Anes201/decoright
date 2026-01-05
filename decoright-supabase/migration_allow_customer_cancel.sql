-- Allow customers to update their own requests (for cancellation/soft delete)
create policy "Customers can update their own requests"
  on service_requests for update
  using ( auth.uid() = user_id )
  with check ( auth.uid() = user_id );
