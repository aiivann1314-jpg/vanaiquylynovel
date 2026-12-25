-- Chay mot lan trong Supabase > SQL Editor > New query
alter table public.chapters add column if not exists audio_url text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('story-audio', 'story-audio', true, 52428800,
        array['audio/mpeg','audio/mp4','audio/wav','audio/x-wav','audio/aac','audio/ogg','audio/webm'])
on conflict (id) do update set public = true, file_size_limit = 52428800,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can listen to story audio" on storage.objects;
create policy "Public can listen to story audio" on storage.objects
for select using (bucket_id = 'story-audio');

drop policy if exists "Users upload their own story audio" on storage.objects;
create policy "Users upload their own story audio" on storage.objects
for insert to authenticated
with check (bucket_id = 'story-audio' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Users update their own story audio" on storage.objects;
create policy "Users update their own story audio" on storage.objects
for update to authenticated
using (bucket_id = 'story-audio' and (storage.foldername(name))[1] = auth.uid()::text)
with check (bucket_id = 'story-audio' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Users delete their own story audio" on storage.objects;
create policy "Users delete their own story audio" on storage.objects
for delete to authenticated
using (bucket_id = 'story-audio' and (storage.foldername(name))[1] = auth.uid()::text);
