-- =====================================================================
-- Sonevo – Thống kê khách vãng lai (người vào web chưa đăng nhập)
-- Chạy trong Supabase Dashboard → SQL Editor → New query → Run.
-- Chạy SAU database/admin-analytics.sql. An toàn nếu chạy lại nhiều lần.
--
-- Không lưu tên, email, địa chỉ IP hay nội dung người học nói.
-- Mỗi trình duyệt chỉ có một mã ngẫu nhiên. Dữ liệu tự xóa sau 12 tháng.
-- =====================================================================

create table if not exists public.visitor_events (
  id bigint generated always as identity primary key,
  visitor_id uuid not null,
  session_id uuid not null,
  name text not null,
  path text not null default '',
  detail text not null default '',
  seconds integer not null default 0,
  source text not null default '',
  device text not null default '',
  country text not null default '',
  city text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists visitor_events_created_idx on public.visitor_events (created_at);
create index if not exists visitor_events_visitor_idx on public.visitor_events (visitor_id, id);

-- Không ai đọc hay ghi bảng trực tiếp; mọi thứ đi qua hai hàm bên dưới.
alter table public.visitor_events enable row level security;
revoke all on public.visitor_events from public, anon, authenticated;
grant all on public.visitor_events to service_role;

-- 1. Ghi nhận. Máy chủ web gọi hàm này; giới hạn để không ai làm đầy bảng.
create or replace function public.track_visitor(
  p_visitor uuid,
  p_session uuid,
  p_events jsonb,
  p_source text default '',
  p_device text default '',
  p_country text default '',
  p_city text default ''
) returns void
language plpgsql security definer set search_path = public
as $$
declare
  v_today timestamptz := public.saigon_today()::timestamp at time zone 'Asia/Ho_Chi_Minh';
begin
  if p_visitor is null or p_session is null or jsonb_typeof(p_events) is distinct from 'array' then
    return;
  end if;
  if (select count(*) from (
        select 1 from visitor_events
        where visitor_id = p_visitor and created_at >= v_today limit 400) t) >= 400 then
    return;
  end if;
  if (select count(*) from (
        select 1 from visitor_events where created_at >= v_today limit 100000) t) >= 100000 then
    return;
  end if;

  insert into visitor_events
    (visitor_id, session_id, name, path, detail, seconds, source, device, country, city)
  select p_visitor, p_session,
    e->>'name',
    left(coalesce(e->>'path', ''), 120),
    left(coalesce(e->>'detail', ''), 60),
    case when coalesce(e->>'seconds', '') ~ '^[0-9]{1,5}$'
      then least((e->>'seconds')::integer, 3600) else 0 end,
    left(coalesce(p_source, ''), 60),
    case when p_device in ('phone', 'tablet', 'desktop') then p_device else '' end,
    left(coalesce(p_country, ''), 2),
    left(coalesce(p_city, ''), 80)
  from jsonb_array_elements(p_events) with ordinality as x(e, n)
  where n <= 30 and e->>'name' in (
    'view', 'leave', 'door', 'placement_start', 'placement_done', 'trial_start', 'trial_done',
    'speak_done', 'demo', 'story', 'signup', 'signin', 'lesson_done')
  order by n;

  if random() < 0.002 then
    delete from visitor_events where created_at < now() - interval '12 months';
  end if;
end;
$$;

revoke execute on function public.track_visitor(uuid, uuid, jsonb, text, text, text, text) from public;
grant execute on function public.track_visitor(uuid, uuid, jsonb, text, text, text, text)
  to anon, authenticated;

-- 2. Báo cáo cho trang quản trị. p_from = null nghĩa là từ đầu.
create or replace function public.admin_visitor_report(p_from date default null, p_to date default null)
returns jsonb
language plpgsql stable security definer set search_path = public
as $$
declare
  uid uuid := auth.uid();
  v_role text;
  v_status text;
  v_from timestamptz;
  v_to timestamptz;
  v_out jsonb;
begin
  if uid is null then raise exception 'Not authenticated' using errcode = '28000'; end if;
  select r.role, r.status into v_role, v_status from user_roles r where r.user_id = uid;
  if coalesce(v_status, 'active') <> 'active' or coalesce(v_role, 'user') not in ('admin', 'analyst') then
    raise exception 'Forbidden' using errcode = '42501';
  end if;
  v_from := coalesce(p_from, date '2000-01-01')::timestamp at time zone 'Asia/Ho_Chi_Minh';
  v_to := (coalesce(p_to, saigon_today()) + 1)::timestamp at time zone 'Asia/Ho_Chi_Minh';

  with
  -- Người đã có tài khoản từ trước chỉ ghé qua để đăng nhập: không phải khách mới, nên không tính.
  members as materialized (
    select visitor_id from visitor_events
    group by visitor_id
    having bool_or(name = 'signin') and not bool_or(name = 'signup')
  ),
  ev as materialized (
    select e.*, (e.created_at at time zone 'Asia/Ho_Chi_Minh')::date as day
    from visitor_events e
    where e.created_at >= v_from and e.created_at < v_to
      and not exists (select 1 from members m where m.visitor_id = e.visitor_id)
  ),
  per as materialized (
    select visitor_id,
      min(created_at) as first_at,
      max(created_at) as last_at,
      count(distinct session_id) as visits,
      count(*) filter (where name = 'view') as views,
      coalesce(sum(seconds) filter (where name = 'leave'), 0) as seconds,
      bool_or(name in ('door', 'placement_start', 'trial_start', 'speak_done', 'demo')) as tried,
      bool_or(name = 'view' and path = '/auth') as opened_signup,
      bool_or(name = 'signup') as signed_up,
      bool_or(name = 'lesson_done') as did_lesson
    from ev group by visitor_id
  ),
  -- Bước xa nhất: 1 vào web, 2 thử, 3 mở trang đăng ký, 4 có tài khoản, 5 xong bài đầu.
  reach as materialized (
    select *, case when did_lesson then 5 when signed_up then 4 when opened_signup then 3
      when tried then 2 else 1 end as step
    from per
  ),
  pages as (
    select path, count(*) as views, count(distinct visitor_id) as visitors
    from ev where name = 'view' group by path
  ),
  page_time as (
    select path, sum(seconds) as seconds from ev where name = 'leave' group by path
  ),
  exits as (
    select path, count(*) as exits from (
      select distinct on (session_id) session_id, path
      from ev where name = 'view' order by session_id, id desc) t
    group by path
  ),
  origin as materialized (
    select distinct on (visitor_id) visitor_id, source, device, country, city
    from ev order by visitor_id, id
  ),
  recent as (
    select * from reach order by last_at desc limit 60
  )
  select jsonb_build_object(
    'kpis', (select jsonb_build_object(
        'visitors', count(*),
        'newVisitors', count(*) filter (where not exists (
          select 1 from visitor_events o where o.visitor_id = r.visitor_id and o.created_at < v_from)),
        'visits', coalesce(sum(visits), 0),
        'seconds', coalesce(sum(seconds), 0),
        'left', count(*) filter (where step = 1),
        'triedOnly', count(*) filter (where step = 2),
        'signups', count(*) filter (where signed_up),
        'members', (select count(distinct e.visitor_id) from visitor_events e
          join members m using (visitor_id) where e.created_at >= v_from and e.created_at < v_to)
      ) from reach r),
    'funnel', (select jsonb_agg(jsonb_build_object('step', s,
        'visitors', (select count(*) from reach where step >= s)) order by s)
      from generate_series(1, 5) s),
    'tried', (select coalesce(jsonb_object_agg(name, visitors), '{}') from (
        select name, count(distinct visitor_id) as visitors from ev
        where name not in ('view', 'leave', 'story') group by name) t),
    'daily', (select coalesce(jsonb_agg(t order by t.day), '[]') from (
        select day::text as day, count(distinct visitor_id) as visitors,
          count(distinct visitor_id) filter (
            where name in ('door', 'placement_start', 'trial_start', 'speak_done', 'demo')) as tried,
          count(distinct visitor_id) filter (where name = 'signup') as signups
        from ev group by day) t),
    'pages', (select coalesce(jsonb_agg(t), '[]') from (
        select p.path, p.views, p.visitors, coalesce(x.exits, 0) as exits,
          round(coalesce(pt.seconds, 0)::numeric / p.views)::integer as "avgSeconds"
        from pages p left join page_time pt using (path) left join exits x using (path)
        order by p.visitors desc, p.views desc, p.path limit 60) t),
    'details', (select coalesce(jsonb_agg(t), '[]') from (
        select name, detail, count(distinct visitor_id) as visitors from ev
        where detail <> '' and name in ('door', 'story', 'trial_start', 'placement_done')
        group by name, detail order by visitors desc, detail limit 100) t),
    'sources', (select coalesce(jsonb_agg(t), '[]') from (
        select source as key, count(*) as visitors from origin group by source
        order by visitors desc, source limit 20) t),
    'devices', (select coalesce(jsonb_agg(t), '[]') from (
        select device as key, count(*) as visitors from origin group by device
        order by visitors desc, device) t),
    'places', (select coalesce(jsonb_agg(t), '[]') from (
        select country, city, count(*) as visitors from origin group by country, city
        order by visitors desc, country, city limit 30) t),
    'recent', (select coalesce(jsonb_agg(t order by t."lastAt" desc), '[]') from (
        select left(r.visitor_id::text, 4) as code, r.first_at as "firstAt", r.last_at as "lastAt",
          r.visits, r.views, r.seconds, r.step, o.source, o.device, o.country, o.city,
          (select coalesce(jsonb_agg(jsonb_build_object('name', j.name, 'path', j.path,
              'detail', j.detail, 'at', j.created_at) order by j.id), '[]')
            from (select * from ev where ev.visitor_id = r.visitor_id and ev.name <> 'leave'
              order by id desc limit 25) j) as steps
        from recent r join origin o using (visitor_id)) t)
  ) into v_out;
  return v_out;
end;
$$;

revoke execute on function public.admin_visitor_report(date, date) from public, anon;
grant execute on function public.admin_visitor_report(date, date) to authenticated;
