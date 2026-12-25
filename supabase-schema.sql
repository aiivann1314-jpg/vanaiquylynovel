-- VANAIQUYLY.NOVEL — chạy TOÀN BỘ file này trong Supabase SQL Editor.
-- Có thể chạy lại để cập nhật chính sách và bổ sung bảng yêu thích.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  email text,
  role text not null default 'reader' check (role in ('reader','author','admin','owner')),
  created_at timestamptz not null default now()
);

create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  category text not null,
  description text not null check (char_length(description) between 1 and 3000),
  cover_url text,
  tags text[] not null default '{}',
  status text not null default 'pending' check (status in ('pending','published','rejected')),
  views_count bigint not null default 0,
  likes_count bigint not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.chapters (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.stories(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  chapter_number integer not null check (chapter_number > 0),
  title text not null,
  content text not null,
  created_at timestamptz not null default now(),
  unique(story_id, chapter_number)
);

create table if not exists public.ratings (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.stories(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  created_at timestamptz not null default now(),
  unique(story_id,user_id)
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.stories(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  content text not null check (char_length(content) between 1 and 2000),
  created_at timestamptz not null default now()
);

create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.stories(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(story_id,user_id)
);

create index if not exists stories_status_created_idx on public.stories(status, created_at desc);
create index if not exists stories_author_idx on public.stories(author_id);
create index if not exists chapters_story_number_idx on public.chapters(story_id, chapter_number);
create index if not exists comments_story_created_idx on public.comments(story_id, created_at desc);
create index if not exists favorites_user_idx on public.favorites(user_id);

-- Tạo hồ sơ tự động sau khi đăng ký Auth.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into public.profiles(id,display_name,email,role)
  values(new.id,coalesce(new.raw_user_meta_data->>'display_name',split_part(new.email,'@',1)),new.email,'reader')
  on conflict (id) do nothing;
  return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path=public as $$
  select exists(select 1 from public.profiles where id=auth.uid() and role in ('admin','owner'));
$$;
create or replace function public.is_owner()
returns boolean language sql stable security definer set search_path=public as $$
  select exists(select 1 from public.profiles where id=auth.uid() and role='owner');
$$;

-- Chặn tự nâng quyền qua website. Câu lệnh chạy thủ công trong SQL Editor (auth.uid() null) vẫn dùng được.
create or replace function public.protect_profile_role()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  if new.role is distinct from old.role and auth.uid() is not null and not public.is_owner() then
    raise exception 'Chỉ OWNER mới được thay đổi vai trò thành viên.';
  end if;
  return new;
end; $$;
drop trigger if exists protect_profile_role_trigger on public.profiles;
create trigger protect_profile_role_trigger before update on public.profiles
for each row execute procedure public.protect_profile_role();

create or replace function public.protect_story_status()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  if new.status is distinct from old.status and auth.uid() is not null and not public.is_staff() then
    raise exception 'Chỉ quản trị viên mới được thay đổi trạng thái duyệt truyện.';
  end if;
  return new;
end; $$;
drop trigger if exists protect_story_status_trigger on public.stories;
create trigger protect_story_status_trigger before update on public.stories
for each row execute procedure public.protect_story_status();

-- RLS và chính sách: xóa tên chính sách cũ trước để script chạy lại không bị trùng.
alter table public.profiles enable row level security;
alter table public.stories enable row level security;
alter table public.chapters enable row level security;
alter table public.ratings enable row level security;
alter table public.comments enable row level security;
alter table public.favorites enable row level security;

drop policy if exists "profiles readable" on public.profiles;
drop policy if exists "profile owner update" on public.profiles;
drop policy if exists "published stories readable" on public.stories;
drop policy if exists "signed users submit stories" on public.stories;
drop policy if exists "authors edit own stories" on public.stories;
drop policy if exists "owner deletes stories" on public.stories;
drop policy if exists "chapters readable" on public.chapters;
drop policy if exists "authors add chapters" on public.chapters;
drop policy if exists "authors and staff update chapters" on public.chapters;
drop policy if exists "authors and staff delete chapters" on public.chapters;
drop policy if exists "ratings readable" on public.ratings;
drop policy if exists "users rate" on public.ratings;
drop policy if exists "users update own rating" on public.ratings;
drop policy if exists "users delete own rating" on public.ratings;
drop policy if exists "comments readable" on public.comments;
drop policy if exists "users comment" on public.comments;
drop policy if exists "comment author or staff delete" on public.comments;
drop policy if exists "favorites readable own" on public.favorites;
drop policy if exists "users add favorite" on public.favorites;
drop policy if exists "users remove favorite" on public.favorites;

create policy "profiles readable" on public.profiles for select using (true);
create policy "profile owner update" on public.profiles for update to authenticated using (auth.uid()=id or public.is_owner()) with check (auth.uid()=id or public.is_owner());
create policy "published stories readable" on public.stories for select using (status='published' or author_id=auth.uid() or public.is_staff());
create policy "signed users submit stories" on public.stories for insert to authenticated with check (author_id=auth.uid() and status='pending');
create policy "authors edit own stories" on public.stories for update to authenticated using (author_id=auth.uid() or public.is_staff()) with check (author_id=auth.uid() or public.is_staff());
create policy "owner deletes stories" on public.stories for delete to authenticated using (public.is_owner());

create policy "chapters readable" on public.chapters for select using (
  exists(select 1 from public.stories s where s.id=story_id and (s.status='published' or s.author_id=auth.uid() or public.is_staff()))
);
create policy "authors add chapters" on public.chapters for insert to authenticated with check (
  author_id=auth.uid() and exists(select 1 from public.stories s where s.id=story_id and s.author_id=auth.uid())
);
create policy "authors and staff update chapters" on public.chapters for update to authenticated using (author_id=auth.uid() or public.is_staff()) with check (author_id=auth.uid() or public.is_staff());
create policy "authors and staff delete chapters" on public.chapters for delete to authenticated using (author_id=auth.uid() or public.is_staff());

create policy "ratings readable" on public.ratings for select using (true);
create policy "users rate" on public.ratings for insert to authenticated with check (user_id=auth.uid());
create policy "users update own rating" on public.ratings for update to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy "users delete own rating" on public.ratings for delete to authenticated using (user_id=auth.uid() or public.is_staff());
create policy "comments readable" on public.comments for select using (true);
create policy "users comment" on public.comments for insert to authenticated with check (user_id=auth.uid());
create policy "comment author or staff delete" on public.comments for delete to authenticated using (user_id=auth.uid() or public.is_staff());
create policy "favorites readable own" on public.favorites for select to authenticated using (user_id=auth.uid());
create policy "users add favorite" on public.favorites for insert to authenticated with check (user_id=auth.uid());
create policy "users remove favorite" on public.favorites for delete to authenticated using (user_id=auth.uid());

-- Giữ bộ đếm yêu thích đồng bộ khi người đọc thêm/bỏ truyện.
create or replace function public.sync_story_likes()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  if tg_op = 'INSERT' then
    update public.stories set likes_count=(select count(*) from public.favorites where story_id=new.story_id) where id=new.story_id;
    return new;
  elsif tg_op = 'DELETE' then
    update public.stories set likes_count=(select count(*) from public.favorites where story_id=old.story_id) where id=old.story_id;
    return old;
  end if;
  return null;
end; $$;
drop trigger if exists favorites_sync_likes on public.favorites;
create trigger favorites_sync_likes after insert or delete on public.favorites for each row execute procedure public.sync_story_likes();

-- Tăng lượt đọc an toàn mà không cấp quyền UPDATE công khai lên bảng stories.
create or replace function public.increment_story_views(story_uuid uuid)
returns void language sql security definer set search_path=public as $$
  update public.stories set views_count=views_count+1 where id=story_uuid and status='published';
$$;
grant execute on function public.increment_story_views(uuid) to anon, authenticated;

-- Chỉ cấp quyền đọc các cột hồ sơ công khai; email không được đọc qua API trình duyệt.
revoke select on public.profiles from anon, authenticated;
grant select (id,display_name,role,created_at) on public.profiles to anon, authenticated;
grant update (display_name,role) on public.profiles to authenticated;

-- Sau khi đăng ký tài khoản của bạn, chạy lệnh dưới đây trong SQL Editor.
-- Thay email bằng email bạn vừa đăng ký. Không cấp OWNER cho người khác.
-- update public.profiles set role='owner' where id=(select id from auth.users where email='EMAIL_CUA_BAN');
-- Tuyệt đối không đưa service_role/secret key vào app.js hoặc GitHub.


-- AUDIO CHO CHƯƠNG TRUYỆN
alter table public.chapters add column if not exists audio_url text;

-- Bucket công khai để độc giả nghe audio; chỉ tài khoản đăng nhập mới được tải lên.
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
