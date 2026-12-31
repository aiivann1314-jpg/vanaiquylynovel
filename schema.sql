-- VANAIQUYLY.NOVEL: chạy toàn bộ trong Supabase SQL Editor
create extension if not exists pgcrypto;
create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text, role text not null default 'reader' check (role in ('reader','author','owner','moderator')),
 created_at timestamptz not null default now()
);
create table if not exists public.works (
 id uuid primary key default gen_random_uuid(), author_id uuid not null references public.profiles(id) on delete cascade,
 title text not null, description text default '', cover_url text, work_type text not null default 'novel' check(work_type in ('novel','audio','comic')),
 status text not null default 'draft' check(status in ('draft','published','hidden')),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.chapters (
 id uuid primary key default gen_random_uuid(), work_id uuid not null references public.works(id) on delete cascade,
 title text not null, chapter_number int not null, body text default '', media_url text, media_kind text check(media_kind in ('audio','image')),
 created_at timestamptz not null default now(), unique(work_id, chapter_number)
);
create table if not exists public.reviews (
 id uuid primary key default gen_random_uuid(), work_id uuid not null references public.works(id) on delete cascade,
 user_id uuid not null references public.profiles(id) on delete cascade, rating int not null check(rating between 1 and 5),
 comment text default '', created_at timestamptz not null default now(), unique(work_id,user_id)
);
create table if not exists public.comments (
 id uuid primary key default gen_random_uuid(), work_id uuid not null references public.works(id) on delete cascade,
 user_id uuid not null references public.profiles(id) on delete cascade, content text not null check(length(content) between 1 and 3000),
 created_at timestamptz not null default now()
);
create or replace function public.is_owner() returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from profiles where id=auth.uid() and role='owner') $$;
create or replace function public.is_work_author(wid uuid) returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from works where id=wid and author_id=auth.uid()) $$;
alter table profiles enable row level security; alter table works enable row level security; alter table chapters enable row level security; alter table reviews enable row level security; alter table comments enable row level security;
create policy "profiles readable" on profiles for select using (true);
create policy "profile self insert" on profiles for insert with check (id=auth.uid());
create policy "profile self update" on profiles for update using (id=auth.uid() and role not in ('owner','moderator')) with check (id=auth.uid() and role not in ('owner','moderator'));
create policy "published works visible" on works for select using (status='published' or author_id=auth.uid() or is_owner());
create policy "authors create works" on works for insert with check (author_id=auth.uid() and exists(select 1 from profiles where id=auth.uid() and role in ('author','owner')));
create policy "authors update own works" on works for update using (author_id=auth.uid() or is_owner()) with check (author_id=auth.uid() or is_owner());
create policy "authors delete own works" on works for delete using (author_id=auth.uid() or is_owner());
create policy "chapters visible" on chapters for select using (exists(select 1 from works w where w.id=work_id and (w.status='published' or w.author_id=auth.uid() or is_owner())));
create policy "authors manage chapters" on chapters for all using (is_work_author(work_id) or is_owner()) with check (is_work_author(work_id) or is_owner());
create policy "reviews visible" on reviews for select using (true);
create policy "users manage own reviews" on reviews for all using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy "comments visible" on comments for select using (true);
create policy "users add comments" on comments for insert with check (user_id=auth.uid());
create policy "users or owner delete comments" on comments for delete using (user_id=auth.uid() or is_owner());
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values
 ('novel-media','novel-media',true,52428800,array['image/jpeg','image/png','image/webp','audio/mpeg','audio/mp4','audio/wav','audio/ogg'])
on conflict(id) do nothing;
create policy "public read novel media" on storage.objects for select using(bucket_id='novel-media');
create policy "signed-in upload media" on storage.objects for insert to authenticated with check(bucket_id='novel-media');
create policy "owner or uploader update media" on storage.objects for update to authenticated using(bucket_id='novel-media' and owner_id=auth.uid()::text);
create policy "owner or uploader delete media" on storage.objects for delete to authenticated using(bucket_id='novel-media' and (owner_id=auth.uid()::text or public.is_owner()));
-- Sau khi tài khoản của bạn đăng ký, chạy câu dưới với email của bạn để cấp quyền chủ web:
-- update public.profiles set role='owner' where id=(select id from auth.users where email='EMAIL_CUA_BAN');
-- Tự tạo hồ sơ khi người dùng đăng ký và cho phép độc giả bật chế độ tác giả.
create or replace function public.create_profile_for_user() returns trigger language plpgsql security definer set search_path=public as $$
begin insert into public.profiles(id,display_name) values(new.id,coalesce(new.raw_user_meta_data->>'name',split_part(coalesce(new.email,''),'@',1))) on conflict(id) do nothing; return new; end $$;
drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile after insert on auth.users for each row execute procedure public.create_profile_for_user();
create or replace function public.enable_author_mode() returns void language plpgsql security definer set search_path=public as $$
begin insert into profiles(id,role) values(auth.uid(),'author') on conflict(id) do update set role=case when profiles.role='reader' then 'author' else profiles.role end; end $$;
grant execute on function public.enable_author_mode() to authenticated;
