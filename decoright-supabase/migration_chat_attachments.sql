-- Add attachments column to messages
alter table public.messages 
add column attachments jsonb default '[]'::jsonb;

-- Example structure for attachments:
-- [
--   { "name": "file.pdf", "url": "...", "type": "application/pdf", "size": 1024 }
-- ]

-- Ensure Storage RLS allows users to upload to request-attachments
-- (Already covered in initial schema, but reinforcing: bucket 'request-attachments' exists)

-- Note: No extra RLS needed for the column itself as the table RLS covers it.
