-- ديوان تاريخ: إضافة حالة القبول/الرفض لطلبات المتطوعين
-- يتنفذ مرة واحدة من Supabase Dashboard > SQL Editor

-- 1) عمود الحالة + وقت القرار
alter table public.volunteers
  add column if not exists status text not null default 'معلق'
    check (status in ('معلق', 'مقبول', 'مرفوض')),
  add column if not exists decided_at timestamptz;

-- 2) صلاحية التعديل: المستخدم المسجّل (authenticated) بس
--    نفس الدور اللي بيقرأ البيانات دلوقتي، فاللوحة تفضل شغالة بنفس تسجيل الدخول
create policy "admin can update volunteer status"
  on public.volunteers
  for update
  to authenticated
  using (true)
  with check (true);
