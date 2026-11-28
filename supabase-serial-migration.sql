-- ديوان تاريخ: رقم تسلسلي تلقائي لكل طلب تطوع
-- يتنفذ مرة واحدة من Supabase Dashboard > SQL Editor
-- الرقم بيتولد تلقائيًا لأي طلب جديد، والطلبات الموجودة بتترقم حسب تاريخ التقديم (الأقدم = 1)

-- 1) عمود الرقم التسلسلي
alter table public.volunteers
  add column if not exists serial_no bigint;

-- 2) ترقيم الطلبات الموجودة حسب تاريخ التقديم
with ordered as (
  select id, row_number() over (order by created_at, id) as rn
  from public.volunteers
  where serial_no is null
)
update public.volunteers v
set serial_no = o.rn
from ordered o
where v.id = o.id;

-- 3) عداد تلقائي للطلبات الجديدة، يبدأ من بعد آخر رقم مستخدم
create sequence if not exists public.volunteers_serial_seq;
select setval('public.volunteers_serial_seq', coalesce((select max(serial_no) from public.volunteers), 0));

alter table public.volunteers
  alter column serial_no set default nextval('public.volunteers_serial_seq'),
  alter column serial_no set not null;

-- 4) ضمان إن الرقم ميتكررش
create unique index if not exists volunteers_serial_no_key on public.volunteers(serial_no);
