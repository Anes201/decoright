-- Update the service_type check constraint to include Arabic options
alter table public.service_requests drop constraint if exists service_requests_service_type_check;

alter table public.service_requests 
  add constraint service_requests_service_type_check 
  check (service_type in ('Interior Design', 'Fixed Design', 'Decor Consultation', 'طلب تاثيث', 'اعادة تهيئة'));
