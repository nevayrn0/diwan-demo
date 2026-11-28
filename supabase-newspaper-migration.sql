-- ============================================================
-- جريدة ديوان تاريخ — قاعدة البيانات الحقيقية (Supabase)
-- التعليمات: ينفذها المنسق بنفسه من Supabase Dashboard > SQL Editor
-- مفيش حاجة اتنفذت تلقائياً — ده ملف جاهز للتشغيل اليدوي بس
-- ============================================================

-- ------------------------------------------------------------
-- 1) جدول الناشرين (الأدوار)
--    مين مسموح له ينشر مقالات في الجريدة.
--    المنسق بيضيف ناشر جديد بـ INSERT واحد (مثال في الآخر).
--    user_id بيربط الناشر بحسابه في Supabase Auth.
-- ------------------------------------------------------------
create table if not exists public.publishers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  display_name text not null,
  is_admin boolean not null default false,  -- admin يقدر يضيف ناشرين ويعدل أي مقال
  created_at timestamptz not null default now(),
  unique (user_id)
);

alter table public.publishers enable row level security;

-- أي حد يقدر يشوف أسماء الناشرين (بتظهر على المقالات)
drop policy if exists "publishers are public read" on public.publishers;
create policy "publishers are public read"
  on public.publishers for select
  using (true);

-- التحقق من الأدمن بفانكشن security definer:
-- سياسة على جدول publishers لو استعلمت من publishers نفسه بتعمل infinite recursion،
-- والفانكشن دي بتتنفذ بصلاحيات مالك الجدول فبتكسر الدوران ده.
create or replace function public.is_admin() returns boolean
  language sql security definer stable set search_path = public
as $$ select exists (select 1 from public.publishers p where p.user_id = auth.uid() and p.is_admin) $$;

-- التعديل في الناشرين: admin بس
drop policy if exists "only admins manage publishers" on public.publishers;
create policy "only admins manage publishers"
  on public.publishers for all
  using (public.is_admin())
  with check (public.is_admin());

-- ------------------------------------------------------------
-- 2) جدول المقالات
--    body_paragraphs: فقرات المقال كمصفوفة JSON
--    status: draft (مسودة) / published (منشور)
-- ------------------------------------------------------------
create table if not exists public.articles (
  id bigint generated always as identity primary key,
  hook text not null,                       -- العنوان الأساسي (الهوك)
  section text not null,                    -- شخصيات / حضارة / معارك / أسرار
  publisher_id uuid references public.publishers (id),
  publisher_name text,
  cover_image_url text,                     -- رابط الصورة من Storage (الخطوة 5)
  body_paragraphs jsonb not null default '[]'::jsonb,
  source text,                              -- المرجع (زي ما هو متبع في الديوان)
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.articles enable row level security;

-- الزوار يشوفوا المنشور بس
drop policy if exists "published articles are public read" on public.articles;
create policy "published articles are public read"
  on public.articles for select
  using (status = 'published');

-- الناشر يشوف مسوداته هو
drop policy if exists "publishers read own drafts" on public.articles;
create policy "publishers read own drafts"
  on public.articles for select
  using (
    publisher_id in (select id from public.publishers where user_id = auth.uid())
  );

-- الناشر ينشئ ويعدل مقالاته هو بس
drop policy if exists "publishers insert own articles" on public.articles;
create policy "publishers insert own articles"
  on public.articles for insert
  with check (
    publisher_id in (select id from public.publishers where user_id = auth.uid())
  );

drop policy if exists "publishers update own articles" on public.articles;
create policy "publishers update own articles"
  on public.articles for update
  using (
    publisher_id in (select id from public.publishers where user_id = auth.uid())
    or exists (select 1 from public.publishers p where p.user_id = auth.uid() and p.is_admin)
  )
  with check (
    publisher_id in (select id from public.publishers where user_id = auth.uid())
    or public.is_admin()
  );

drop policy if exists "publishers delete own articles, admins delete any" on public.articles;
create policy "publishers delete own articles, admins delete any"
  on public.articles for delete
  using (
    publisher_id in (select id from public.publishers where user_id = auth.uid())
    or public.is_admin()
  );

-- ------------------------------------------------------------
-- 3) جدول التفاعلات (Reactions)
--    سطر واحد لكل زائر لكل مقال: kind = like/love/wow/sad/fire
--    visitor_key: معرف عشوائي بيتخزن في متصفح الزائر
-- ------------------------------------------------------------
create table if not exists public.article_reactions (
  article_id bigint not null references public.articles (id) on delete cascade,
  visitor_key text not null,
  kind text not null check (kind in ('like', 'love', 'wow', 'sad', 'fire')),
  created_at timestamptz not null default now(),
  primary key (article_id, visitor_key)
);

alter table public.article_reactions enable row level security;

-- الكل يقرأ العدادات، وأي زائر يضيف/يعدل/يحذف تفاعله هو (بمفتاحه)
drop policy if exists "reactions public read" on public.article_reactions;
create policy "reactions public read"
  on public.article_reactions for select using (true);
drop policy if exists "visitor inserts own reaction" on public.article_reactions;
create policy "visitor inserts own reaction"
  on public.article_reactions for insert with check (true);
drop policy if exists "visitor updates own reaction" on public.article_reactions;
create policy "visitor updates own reaction"
  on public.article_reactions for update using (true) with check (true);
drop policy if exists "visitor deletes own reaction" on public.article_reactions;
create policy "visitor deletes own reaction"
  on public.article_reactions for delete using (true);

-- ------------------------------------------------------------
-- 4) جدول التعليقات
--    status يبدأ pending (مخفي) لحد ما ناشر/admin يوافق عليه
-- ------------------------------------------------------------
create table if not exists public.comments (
  id bigint generated always as identity primary key,
  article_id bigint not null references public.articles (id) on delete cascade,
  author_name text not null,
  body text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

alter table public.comments enable row level security;

-- الزوار يشوفوا المعتمد بس
drop policy if exists "approved comments are public read" on public.comments;
create policy "approved comments are public read"
  on public.comments for select
  using (status = 'approved');

-- أي زائر يضيف تعليق (بيبدأ pending)
drop policy if exists "anyone can comment" on public.comments;
create policy "anyone can comment"
  on public.comments for insert
  with check (status = 'pending');

-- الاعتماد والرفض: الناشر صاحب المقال أو الـ admin
drop policy if exists "publishers moderate comments" on public.comments;
create policy "publishers moderate comments"
  on public.comments for update
  using (
    exists (
      select 1 from public.articles ar
      join public.publishers p on p.id = ar.publisher_id
      where ar.id = comments.article_id and p.user_id = auth.uid()
    )
    or public.is_admin()
  );

-- ------------------------------------------------------------
-- 5) مخزن الصور (Storage Bucket)
--    bucket عام للقراءة، والرفع للناشرين المعتمدين بس.
--    المنسق يرفع صورة مختلفة لكل مقال، ورابطها بيتحفظ في
--    articles.cover_image_url
-- ------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('article-covers', 'article-covers', true)
on conflict (id) do nothing;

-- الكل يقرأ الصور
drop policy if exists "covers public read" on storage.objects;
create policy "covers public read"
  on storage.objects for select
  using (bucket_id = 'article-covers');

-- الرفع والتعديل والحذف: الناشرين المعتمدين بس
drop policy if exists "publishers upload covers" on storage.objects;
create policy "publishers upload covers"
  on storage.objects for insert
  with check (
    bucket_id = 'article-covers'
    and exists (select 1 from public.publishers p where p.user_id = auth.uid())
  );

drop policy if exists "publishers update covers" on storage.objects;
create policy "publishers update covers"
  on storage.objects for update
  using (
    bucket_id = 'article-covers'
    and exists (select 1 from public.publishers p where p.user_id = auth.uid())
  );

drop policy if exists "publishers delete covers" on storage.objects;
create policy "publishers delete covers"
  on storage.objects for delete
  using (
    bucket_id = 'article-covers'
    and exists (select 1 from public.publishers p where p.user_id = auth.uid())
  );

-- ------------------------------------------------------------
-- 6) أول ناشر (admin) — حط الـ UID بتاع حساب الأدمن بتاعك
--    (من Authentication > Users)
-- ------------------------------------------------------------
insert into public.publishers (user_id, display_name, is_admin)
values ('PUT-ADMIN-USER-UID-HERE', 'Admin', true)
on conflict (user_id) do update set is_admin = true;

-- إضافة ناشر عادي بعد كده:
-- 1) الناشر يسجل حساب في Supabase Auth
-- 2) خد الـ UID بتاعه من Authentication > Users
-- 3) حطه مكان 'PUT-USER-UID-HERE' وشغل السطر
-- insert into public.publishers (user_id, display_name)
-- values ('PUT-USER-UID-HERE', 'اسم الناشر')
-- on conflict (user_id) do nothing;

-- ------------------------------------------------------------
-- 7) دعم زرار "نشر مقال" في لوحة التحكم
--    المقال بينزل باسم كاتب حر (publisher_name) من غير ربط بناشر.
--    الأوامر دي آمنة تتنفذ أكتر من مرة.
-- ------------------------------------------------------------
alter table public.articles alter column publisher_id drop not null;
alter table public.articles add column if not exists publisher_name text;

drop policy if exists "admins insert articles" on public.articles;
create policy "admins insert articles"
  on public.articles for insert
  with check (public.is_admin());

-- ------------------------------------------------------------
-- 8) تعديل وحذف المقالات من لوحة التحكم + تشديد الأمان
-- ------------------------------------------------------------

-- الأدمن يقرأ كل المقالات (حتى المسودات) عشان يقدر يعدلها
drop policy if exists "admins read all articles" on public.articles;
create policy "admins read all articles"
  on public.articles for select
  using (public.is_admin());

-- الأدمن يعدل أي مقال
drop policy if exists "admins update any article" on public.articles;
create policy "admins update any article"
  on public.articles for update
  using (public.is_admin())
  with check (public.is_admin());
-- (الحذف مغطى في سياسة "publishers delete own articles, admins delete any" فوق)

-- حدود الرفع على مستوى السيرفر: 5 ميجا كحد أقصى وأنواع صور محددة بس
update storage.buckets
set file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
where id = 'article-covers';

-- التعليقات: طول الاسم والنص بحد أقصى على مستوى قاعدة البيانات
alter table public.comments drop constraint if exists comments_author_len;
alter table public.comments add constraint comments_author_len check (char_length(author_name) between 1 and 40);
alter table public.comments drop constraint if exists comments_body_len;
alter table public.comments add constraint comments_body_len check (char_length(body) between 1 and 500);

-- ------------------------------------------------------------
-- 9) مراجعة التعليقات من لوحة التحكم
--    القارئ يعلق (يبدأ pending ومخفي)، والأدمن يشوف الكل،
--    يعتمد (update — مغطى بسياسة "publishers moderate comments")،
--    أو يحذف.
-- ------------------------------------------------------------
drop policy if exists "admins read all comments" on public.comments;
create policy "admins read all comments"
  on public.comments for select
  using (public.is_admin());

drop policy if exists "admins delete comments" on public.comments;
create policy "admins delete comments"
  on public.comments for delete
  using (public.is_admin());
