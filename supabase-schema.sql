-- VANAIQUYLY.NOVEL — chạy toàn bộ trong Supabase SQL Editor.
-- Sau khi tạo tài khoản OWNER, thay email bên dưới bằng email của chính bạn rồi chạy câu UPDATE cuối.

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
  title text not null,
  category text not null,
  description text not null,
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
  chapter_number integer not null,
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

alter table public.profiles enable row level security;
alter table public.stories enable row level security;
alter table public.chapters enable row level security;
alter table public.ratings enable row level security;
alter table public.comments enable row level security;


-- Bảo vệ phân quyền: người dùng không thể tự nâng vai trò bằng API.
create or replace function public.protect_profile_role()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  if new.role is distinct from old.role and not public.is_owner() then
    raise exception 'Chỉ OWNER mới được thay đổi vai trò thành viên.';
  end if;
  return new;
end; $$;
drop trigger if exists protect_profile_role_trigger on public.profiles;
create trigger protect_profile_role_trigger before update on public.profiles
for each row execute procedure public.protect_profile_role();

-- Tác giả không thể tự chuyển truyện từ chờ duyệt sang công khai.
create or replace function public.protect_story_status()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  if new.status is distinct from old.status and not public.is_staff() then
    raise exception 'Chỉ quản trị viên mới được thay đổi trạng thái duyệt truyện.';
  end if;
  return new;
end; $$;
drop trigger if exists protect_story_status_trigger on public.stories;
create trigger protect_story_status_trigger before update on public.stories
for each row execute procedure public.protect_story_status();

-- Hồ sơ: thành viên xem được hồ sơ công khai; chỉ chính chủ sửa hồ sơ của mình.
create policy "profiles readable" on public.profiles for select using (true);
create policy "profile owner update" on public.profiles for update using (auth.uid()=id or public.is_owner()) with check (auth.uid()=id or public.is_owner());

-- Truyện: ai cũng xem truyện đã duyệt; tác giả chỉ tạo/sửa truyện của mình; staff kiểm duyệt.
create policy "published stories readable" on public.stories for select using (status='published' or author_id=auth.uid() or public.is_staff());
create policy "signed users submit stories" on public.stories for insert to authenticated with check (author_id=auth.uid() and status='pending');
create policy "authors edit own stories" on public.stories for update to authenticated using (author_id=auth.uid() or public.is_staff()) with check (author_id=auth.uid() or public.is_staff());
create policy "owner deletes stories" on public.stories for delete to authenticated using (public.is_owner());

-- Chương: công khai chương thuộc truyện đã duyệt; tác giả quản lý chương của mình; staff có quyền.
create policy "chapters readable" on public.chapters for select using (
  exists(select 1 from public.stories s where s.id=story_id and (s.status='published' or s.author_id=auth.uid() or public.is_staff()))
);
create policy "authors add chapters" on public.chapters for insert to authenticated with check (
  author_id=auth.uid() and exists(select 1 from public.stories s where s.id=story_id and s.author_id=auth.uid())
);
create policy "authors and staff update chapters" on public.chapters for update to authenticated using (author_id=auth.uid() or public.is_staff()) with check (author_id=auth.uid() or public.is_staff());
create policy "authors and staff delete chapters" on public.chapters for delete to authenticated using (author_id=auth.uid() or public.is_staff());

-- Đánh giá và bình luận.
create policy "ratings readable" on public.ratings for select using (true);
create policy "users rate" on public.ratings for insert to authenticated with check (user_id=auth.uid());
create policy "users update own rating" on public.ratings for update to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy "users delete own rating" on public.ratings for delete to authenticated using (user_id=auth.uid() or public.is_staff());

create policy "comments readable" on public.comments for select using (true);
create policy "users comment" on public.comments for insert to authenticated with check (user_id=auth.uid());
create policy "comment author or staff delete" on public.comments for delete to authenticated using (user_id=auth.uid() or public.is_staff());

-- Tạo tài khoản của bạn trước trên website, sau đó thay email và chạy lệnh này.
-- Không cấp quyền OWNER cho người khác. Không đưa service_role key lên website.
-- update public.profiles set role='owner' where email='EMAIL_CUA_BAN';
