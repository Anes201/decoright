-- Add duration column if it doesn't exist
do $$
begin
  if not exists (select 1 from information_schema.columns where table_name='service_requests' and column_name='duration') then
    alter table public.service_requests add column duration integer;
  end if;
end
$$;
