-- =====================================================================
-- Sonevo – Admin Dashboard, Active Usage Time & AI Usage Analytics
-- Chạy MỘT LẦN trong Supabase Dashboard → SQL Editor → New query → Run
-- (cho project Supabase riêng: oozgldubrddhcbhjinav).
--
-- Script idempotent (an toàn nếu chạy lại nhiều lần).
-- KHÔNG thay thế database/supabase-setup.sql — chạy SAU khi đã có bảng lõi.
-- =====================================================================

-- 1. Phân quyền Admin / Analyst, khóa tài khoản & giới hạn AI riêng
create table if not exists public.user_roles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  role text not null default 'user' check (role in ('user', 'analyst', 'admin')),
  status text not null default 'active' check (status in ('active', 'suspended')),
  ai_daily_limit integer check (ai_daily_limit is null or ai_daily_limit >= 0),
  note text not null default '',
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles(id) on delete set null
);

grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

drop policy if exists "Users read own role" on public.user_roles;
create policy "Users read own role"
  on public.user_roles for select to authenticated
  using ((select auth.uid()) = user_id);

-- 2. Thời gian sử dụng chủ động theo ngày & nền tảng (1 dòng / người / ngày / platform)
create table if not exists public.user_activity_daily (
  user_id uuid not null references public.profiles(id) on delete cascade,
  activity_date date not null default public.saigon_today(),
  platform text not null default 'web' check (platform in ('web', 'ios', 'android')),
  active_seconds integer not null default 0,
  pings_count integer not null default 0,
  last_seen_at timestamptz not null default now(),
  primary key (user_id, activity_date, platform)
);

create index if not exists user_activity_daily_date_idx
  on public.user_activity_daily(activity_date desc, platform);

grant select on public.user_activity_daily to authenticated;
grant all on public.user_activity_daily to service_role;
alter table public.user_activity_daily enable row level security;

drop policy if exists "Users read own activity daily" on public.user_activity_daily;
create policy "Users read own activity daily"
  on public.user_activity_daily for select to authenticated
  using ((select auth.uid()) = user_id);

-- 3. Nhật ký gọi Sona AI (chi phí, token, lỗi, độ trễ)
create table if not exists public.ai_usage_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  ip_hash text,
  action text not null,
  model text not null default '',
  prompt_tokens integer not null default 0,
  output_tokens integer not null default 0,
  latency_ms integer not null default 0,
  status_code integer not null default 200,
  platform text not null default 'web',
  created_at timestamptz not null default now()
);

create index if not exists ai_usage_logs_created_idx
  on public.ai_usage_logs(created_at desc);
create index if not exists ai_usage_logs_user_created_idx
  on public.ai_usage_logs(user_id, created_at desc);
create index if not exists ai_usage_logs_action_created_idx
  on public.ai_usage_logs(action, created_at desc);

grant all on public.ai_usage_logs to service_role;
alter table public.ai_usage_logs enable row level security;

-- 4. Nhật ký thao tác quản trị (Audit Log)
create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references public.profiles(id) on delete set null,
  action text not null,
  target_user_id uuid references public.profiles(id) on delete set null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists admin_audit_logs_created_idx
  on public.admin_audit_logs(created_at desc);

grant all on public.admin_audit_logs to service_role;
alter table public.admin_audit_logs enable row level security;

-- 5. Bổ sung cột đo thời lượng & nền tảng cho bảng có sẵn
alter table public.study_sessions
  add column if not exists duration_seconds integer not null default 0;
alter table public.study_sessions
  add column if not exists platform text not null default 'web';
create index if not exists study_sessions_created_idx
  on public.study_sessions(created_at desc);

alter table public.profiles
  add column if not exists last_active_at timestamptz;

-- 6. RPC heartbeat: ghi nhận thời gian sử dụng chủ động (Active Time)
create or replace function public.ping_activity(
  p_seconds integer default 60,
  p_platform text default 'web'
) returns void
language plpgsql security definer set search_path = public
as $$
declare
  uid uuid := auth.uid();
  today date := public.saigon_today();
  v_seconds integer := greatest(5, least(coalesce(p_seconds, 60), 180));
  v_platform text := case when p_platform in ('web', 'ios', 'android') then p_platform else 'web' end;
begin
  if uid is null then raise exception 'Not authenticated'; end if;

  insert into public.user_activity_daily as d (user_id, activity_date, platform, active_seconds, pings_count, last_seen_at)
  values (uid, today, v_platform, v_seconds, 1, now())
  on conflict (user_id, activity_date, platform) do update set
    -- Giới hạn tối đa 16 giờ/ngày/platform để chống spam heartbeat
    active_seconds = least(d.active_seconds + excluded.active_seconds, 57600),
    pings_count = d.pings_count + 1,
    last_seen_at = now();

  update public.profiles set last_active_at = now() where id = uid;
end;
$$;

revoke execute on function public.ping_activity(integer, text) from public, anon;
grant execute on function public.ping_activity(integer, text) to authenticated;

-- 7. Cập nhật record_session: giữ nguyên logic Leitner 0001_srs_due_promotion,
--    thêm p_duration_seconds & p_platform để đo thời lượng từng buổi học.
drop function if exists public.record_session(text, text, integer, integer, jsonb);

create or replace function public.record_session(
  p_mode text,
  p_label text,
  p_correct integer,
  p_total integer,
  p_words jsonb default '[]'::jsonb,
  p_duration_seconds integer default 0,
  p_platform text default 'web'
) returns jsonb
language plpgsql security definer set search_path = public
as $$
declare
  uid uuid := auth.uid();
  today date := public.saigon_today();
  v_total integer := greatest(0, least(coalesce(p_total, 0), 200));
  v_correct integer := greatest(0, least(coalesce(p_correct, 0), v_total));
  v_duration integer := greatest(0, least(coalesce(p_duration_seconds, 0), 3600));
  v_platform text := case when p_platform in ('web', 'ios', 'android') then p_platform else 'web' end;
  v_xp integer;
  v_new_mastered integer := 0;
  v_item jsonb;
  v_word text;
  v_ok boolean;
  v_old_box smallint;
  v_old_next date;
  v_new_box smallint;
  v_new_next date;
  v_intervals integer[] := array[0, 1, 3, 7, 14];
  v_prof public.profiles%rowtype;
  v_streak integer;
  v_total_mastered integer;
begin
  if uid is null then raise exception 'Not authenticated'; end if;

  for v_item in select * from jsonb_array_elements(coalesce(p_words, '[]'::jsonb)) limit 80 loop
    v_word := left(coalesce(v_item->>'id', ''), 80);
    if v_word = '' then continue; end if;
    v_ok := coalesce((v_item->>'correct')::boolean, false);
    v_old_box := null; v_old_next := null;
    select box, next_review into v_old_box, v_old_next from public.word_progress where user_id = uid and word_id = v_word;
    if v_ok then
      if v_old_box is null then
        v_new_box := 2; v_new_next := today + v_intervals[2];
      elsif v_old_next <= today then
        v_new_box := least(v_old_box + 1, 5); v_new_next := today + v_intervals[v_new_box];
      else
        v_new_box := v_old_box; v_new_next := v_old_next;
      end if;
    else
      v_new_box := 1; v_new_next := today;
    end if;
    insert into public.word_progress as wp (user_id, word_id, box, correct_count, wrong_count, next_review, last_reviewed_at)
    values (uid, v_word, v_new_box, case when v_ok then 1 else 0 end, case when v_ok then 0 else 1 end, v_new_next, now())
    on conflict (user_id, word_id) do update set
      box = excluded.box,
      correct_count = wp.correct_count + excluded.correct_count,
      wrong_count = wp.wrong_count + excluded.wrong_count,
      next_review = excluded.next_review,
      last_reviewed_at = now();
    if coalesce(v_old_box, 0) < 3 and v_new_box >= 3 then
      v_new_mastered := v_new_mastered + 1;
    end if;
  end loop;

  v_xp := v_correct * 10
    + case when v_total >= 5 and v_correct * 10 >= v_total * 9 then 20 else 0 end
    + v_new_mastered * 5;

  select * into v_prof from public.profiles where id = uid for update;
  if v_total > 0 then
    if v_prof.last_study_date = today then
      v_streak := greatest(v_prof.streak, 1);
    elsif v_prof.last_study_date = today - 1 then
      v_streak := v_prof.streak + 1;
    else
      v_streak := 1;
    end if;
  else
    v_streak := v_prof.streak;
  end if;

  update public.profiles set
    xp = xp + v_xp,
    level = floor(sqrt((xp + v_xp) / 100.0))::integer + 1,
    streak = v_streak,
    best_streak = greatest(best_streak, v_streak),
    last_study_date = case when v_total > 0 then today else last_study_date end,
    last_active_at = now(),
    total_correct = total_correct + v_correct,
    total_answered = total_answered + v_total,
    updated_at = now()
  where id = uid
  returning * into v_prof;

  insert into public.study_sessions (
    user_id, mode, label, correct, total, xp, newly_mastered, duration_seconds, platform
  )
  values (
    uid,
    left(coalesce(p_mode, 'practice'), 40),
    left(coalesce(p_label, ''), 120),
    v_correct,
    v_total,
    v_xp,
    v_new_mastered,
    v_duration,
    v_platform
  );

  select count(*) into v_total_mastered from public.word_progress where user_id = uid and box >= 3;

  return jsonb_build_object(
    'xp_gained', v_xp,
    'total_xp', v_prof.xp,
    'level', v_prof.level,
    'streak', v_prof.streak,
    'newly_mastered', v_new_mastered,
    'total_mastered', v_total_mastered
  );
end;
$$;

revoke execute on function public.record_session(text, text, integer, integer, jsonb, integer, text) from public, anon;
grant execute on function public.record_session(text, text, integer, integer, jsonb, integer, text) to authenticated;

-- 8. Loại trừ tài khoản Admin khỏi bảng xếp hạng học viên
create or replace function public.get_leaderboard()
returns table (
  display_name text, xp integer, level integer, words_mastered bigint,
  streak integer, accuracy integer, last_study_date date, is_me boolean
)
language sql stable security definer set search_path = public
as $$
  select p.display_name, p.xp, p.level,
    (select count(*) from public.word_progress w where w.user_id = p.id and w.box >= 3) as words_mastered,
    case when p.last_study_date >= public.saigon_today() - 1 then p.streak else 0 end as streak,
    case when p.total_answered > 0 then round(100.0 * p.total_correct / p.total_answered)::integer else 0 end as accuracy,
    p.last_study_date,
    p.id = auth.uid() as is_me
  from public.profiles p
  left join public.user_roles r on r.user_id = p.id
  where auth.uid() is not null
    and coalesce(r.role, 'user') <> 'admin'
    and coalesce(r.status, 'active') = 'active'
  order by p.xp desc, p.created_at asc
  limit 200
$$;
revoke execute on function public.get_leaderboard() from public, anon;
grant execute on function public.get_leaderboard() to authenticated;

-- 9. Admin RPCs (dùng được ngay bằng JWT của người gọi, không bắt buộc SUPABASE_SERVICE_ROLE_KEY trên Vercel)
create or replace function public.admin_check_me()
returns jsonb
language plpgsql stable security invoker set search_path = public
as $$
declare
  uid uuid := auth.uid();
  v_role text := 'user';
  v_status text := 'active';
begin
  if uid is null then
    return jsonb_build_object('isAdmin', false, 'role', 'user', 'status', 'active');
  end if;
  select r.role, r.status into v_role, v_status
  from public.user_roles r
  where r.user_id = uid;
  v_role := coalesce(v_role, 'user');
  v_status := coalesce(v_status, 'active');
  return jsonb_build_object(
    'isAdmin', (v_status = 'active' and v_role in ('admin', 'analyst')),
    'role', v_role,
    'status', v_status
  );
end;
$$;
revoke execute on function public.admin_check_me() from public, anon;
grant execute on function public.admin_check_me() to authenticated;

create or replace function public.admin_get_snapshot()
returns jsonb
language plpgsql stable security definer set search_path = public, auth
as $$
declare
  uid uuid := auth.uid();
  v_role text;
  v_status text;
  v_users jsonb;
  v_activity jsonb;
  v_sessions jsonb;
  v_ai jsonb;
  v_words_mastered bigint;
  v_missed jsonb;
begin
  if uid is null then raise exception 'Not authenticated' using errcode = '28000'; end if;
  select r.role, r.status into v_role, v_status from public.user_roles r where r.user_id = uid;
  if coalesce(v_status, 'active') <> 'active' or coalesce(v_role, 'user') not in ('admin', 'analyst') then
    raise exception 'Forbidden' using errcode = '42501';
  end if;

  select coalesce(jsonb_agg(row_to_json(t) order by t.created_at asc), '[]'::jsonb) into v_users
  from (
    select p.id, p.display_name, p.username, coalesce(u.email, '') as email,
      p.xp, p.level, p.streak, p.best_streak, p.last_study_date, p.total_correct, p.total_answered,
      p.created_at, p.last_active_at, u.last_sign_in_at,
      coalesce(u.raw_user_meta_data->'prefs', '{}'::jsonb) as prefs,
      coalesce(r.role, 'user') as role, coalesce(r.status, 'active') as status,
      r.ai_daily_limit, coalesce(r.note, '') as note
    from public.profiles p
    left join auth.users u on u.id = p.id
    left join public.user_roles r on r.user_id = p.id
  ) t;

  select coalesce(jsonb_agg(row_to_json(t)), '[]'::jsonb) into v_activity
  from (
    select a.user_id, a.activity_date, a.platform, a.active_seconds, a.last_seen_at
    from public.user_activity_daily a order by a.activity_date desc limit 50000
  ) t;

  select coalesce(jsonb_agg(row_to_json(t)), '[]'::jsonb) into v_sessions
  from (
    select s.user_id, s.mode, s.correct, s.total, s.duration_seconds, s.platform, s.created_at
    from public.study_sessions s order by s.created_at desc limit 50000
  ) t;

  select coalesce(jsonb_agg(row_to_json(t)), '[]'::jsonb) into v_ai
  from (
    select l.user_id, l.action, l.model, l.prompt_tokens, l.output_tokens, l.latency_ms, l.status_code, l.platform, l.created_at
    from public.ai_usage_logs l order by l.created_at desc limit 50000
  ) t;

  select count(*) into v_words_mastered
  from public.word_progress w left join public.user_roles r on r.user_id = w.user_id
  where w.box >= 3 and coalesce(r.role, 'user') <> 'admin';

  select coalesce(jsonb_agg(row_to_json(t)), '[]'::jsonb) into v_missed
  from (
    select w.word_id, sum(w.wrong_count)::integer as wrong_count, sum(w.correct_count)::integer as correct_count
    from public.word_progress w left join public.user_roles r on r.user_id = w.user_id
    where w.wrong_count > 0 and coalesce(r.role, 'user') <> 'admin'
    group by w.word_id order by sum(w.wrong_count) desc limit 10
  ) t;

  return jsonb_build_object(
    'users', v_users, 'activity', v_activity, 'sessions', v_sessions,
    'aiLogs', v_ai, 'wordsMasteredTotal', coalesce(v_words_mastered, 0), 'topMissedWords', v_missed
  );
end;
$$;
revoke execute on function public.admin_get_snapshot() from public, anon;
grant execute on function public.admin_get_snapshot() to authenticated;

create or replace function public.admin_get_user_detail(p_user_id uuid)
returns jsonb
language plpgsql stable security definer set search_path = public, auth
as $$
declare
  uid uuid := auth.uid();
  v_role text; v_status text; v_user jsonb; v_activity jsonb;
  v_total_sessions bigint; v_recent_sessions jsonb; v_ai_logs jsonb;
  v_grammar_ids jsonb; v_words_mastered bigint;
begin
  if uid is null then raise exception 'Not authenticated' using errcode = '28000'; end if;
  select r.role, r.status into v_role, v_status from public.user_roles r where r.user_id = uid;
  if coalesce(v_status, 'active') <> 'active' or coalesce(v_role, 'user') not in ('admin', 'analyst') then
    raise exception 'Forbidden' using errcode = '42501';
  end if;

  select row_to_json(t)::jsonb into v_user from (
    select p.id, p.display_name, p.username, coalesce(u.email, '') as email,
      p.xp, p.level, p.streak, p.best_streak, p.last_study_date, p.total_correct, p.total_answered,
      p.created_at, p.last_active_at, u.last_sign_in_at,
      coalesce(u.raw_user_meta_data->'prefs', '{}'::jsonb) as prefs,
      coalesce(r.role, 'user') as role, coalesce(r.status, 'active') as status,
      r.ai_daily_limit, coalesce(r.note, '') as note
    from public.profiles p
    left join auth.users u on u.id = p.id
    left join public.user_roles r on r.user_id = p.id
    where p.id = p_user_id
  ) t;
  if v_user is null then return null; end if;

  select coalesce(jsonb_agg(row_to_json(t)), '[]'::jsonb) into v_activity
  from (select activity_date, active_seconds, last_seen_at from public.user_activity_daily where user_id = p_user_id) t;
  select count(*) into v_total_sessions from public.study_sessions where user_id = p_user_id;
  select coalesce(jsonb_agg(row_to_json(t)), '[]'::jsonb) into v_recent_sessions
  from (select id, mode, label, correct, total, xp, duration_seconds, platform, created_at from public.study_sessions where user_id = p_user_id order by created_at desc limit 25) t;
  select coalesce(jsonb_agg(row_to_json(t)), '[]'::jsonb) into v_ai_logs
  from (select id, action, model, prompt_tokens, output_tokens, latency_ms, status_code, platform, created_at from public.ai_usage_logs where user_id = p_user_id order by created_at desc limit 200) t;
  select coalesce(jsonb_agg(lesson_id), '[]'::jsonb) into v_grammar_ids from public.grammar_scores where user_id = p_user_id;
  select count(*) into v_words_mastered from public.word_progress where user_id = p_user_id and box >= 3;

  return jsonb_build_object(
    'user', v_user, 'activity', v_activity, 'totalSessions', coalesce(v_total_sessions, 0),
    'recentSessions', v_recent_sessions, 'aiLogs', v_ai_logs,
    'grammarLessonIds', v_grammar_ids, 'wordsMastered', coalesce(v_words_mastered, 0)
  );
end;
$$;
revoke execute on function public.admin_get_user_detail(uuid) from public, anon;
grant execute on function public.admin_get_user_detail(uuid) to authenticated;

create or replace function public.admin_update_user(
  p_target_user_id uuid, p_role text default null, p_status text default null,
  p_ai_daily_limit integer default null, p_set_ai_limit boolean default false, p_note text default null
)
returns jsonb
language plpgsql security definer set search_path = public
as $$
declare
  uid uuid := auth.uid();
  v_actor_role text; v_actor_status text; v_existing public.user_roles%rowtype;
  v_next_role text; v_next_status text; v_next_limit integer; v_next_note text;
begin
  if uid is null then raise exception 'Not authenticated' using errcode = '28000'; end if;
  select r.role, r.status into v_actor_role, v_actor_status from public.user_roles r where r.user_id = uid;
  if coalesce(v_actor_status, 'active') <> 'active' or coalesce(v_actor_role, 'user') <> 'admin' then
    raise exception 'Forbidden' using errcode = '42501';
  end if;
  select * into v_existing from public.user_roles where user_id = p_target_user_id;
  v_next_role := coalesce(p_role, v_existing.role, 'user');
  v_next_status := coalesce(p_status, v_existing.status, 'active');
  v_next_limit := case when p_set_ai_limit then p_ai_daily_limit else v_existing.ai_daily_limit end;
  v_next_note := coalesce(left(p_note, 500), v_existing.note, '');
  if v_next_role not in ('user', 'analyst', 'admin') then raise exception 'Vai trò không hợp lệ.' using errcode = '22023'; end if;
  if v_next_status not in ('active', 'suspended') then raise exception 'Trạng thái không hợp lệ.' using errcode = '22023'; end if;
  if uid = p_target_user_id and v_next_role <> 'admin' then raise exception 'Bạn không thể tự hạ quyền admin của chính mình.' using errcode = '22023'; end if;
  if uid = p_target_user_id and v_next_status <> 'active' then raise exception 'Bạn không thể tự khóa tài khoản của chính mình.' using errcode = '22023'; end if;
  if v_next_limit is not null and (v_next_limit < 0 or v_next_limit > 5000) then raise exception 'Giới hạn AI/ngày phải từ 0 đến 5000.' using errcode = '22023'; end if;

  insert into public.user_roles (user_id, role, status, ai_daily_limit, note, updated_at, updated_by)
  values (p_target_user_id, v_next_role, v_next_status, v_next_limit, v_next_note, now(), uid)
  on conflict (user_id) do update set
    role = excluded.role, status = excluded.status, ai_daily_limit = excluded.ai_daily_limit,
    note = excluded.note, updated_at = now(), updated_by = uid;

  insert into public.admin_audit_logs (admin_id, action, target_user_id, details)
  values (uid, 'update_user_role', p_target_user_id, jsonb_build_object(
    'before', case when v_existing.user_id is null then null else jsonb_build_object('role', v_existing.role, 'status', v_existing.status, 'ai_daily_limit', v_existing.ai_daily_limit, 'note', v_existing.note) end,
    'after', jsonb_build_object('role', v_next_role, 'status', v_next_status, 'ai_daily_limit', v_next_limit, 'note', v_next_note)
  ));
  return jsonb_build_object('ok', true, 'user_id', p_target_user_id, 'role', v_next_role, 'status', v_next_status, 'ai_daily_limit', v_next_limit, 'note', v_next_note);
end;
$$;
revoke execute on function public.admin_update_user(uuid, text, text, integer, boolean, text) from public, anon;
grant execute on function public.admin_update_user(uuid, text, text, integer, boolean, text) to authenticated;

create or replace function public.log_ai_usage_auth(
  p_action text, p_model text, p_prompt_tokens integer default 0, p_output_tokens integer default 0,
  p_latency_ms integer default 0, p_status_code integer default 200, p_platform text default 'web'
)
returns void
language plpgsql security definer set search_path = public
as $$
declare
  uid uuid := auth.uid();
  v_platform text := case when p_platform in ('web', 'ios', 'android') then p_platform else 'web' end;
begin
  if uid is null then raise exception 'Not authenticated'; end if;
  insert into public.ai_usage_logs (user_id, action, model, prompt_tokens, output_tokens, latency_ms, status_code, platform)
  values (uid, left(coalesce(p_action, 'chat'), 40), left(coalesce(p_model, ''), 80),
    greatest(0, least(coalesce(p_prompt_tokens, 0), 500000)),
    greatest(0, least(coalesce(p_output_tokens, 0), 500000)),
    greatest(0, least(coalesce(p_latency_ms, 0), 300000)),
    greatest(100, least(coalesce(p_status_code, 200), 599)), v_platform);
end;
$$;
revoke execute on function public.log_ai_usage_auth(text, text, integer, integer, integer, integer, text) from public, anon;
grant execute on function public.log_ai_usage_auth(text, text, integer, integer, integer, integer, text) to authenticated;

-- =====================================================================
-- BƯỚC CUỐI: Cấp quyền Admin đầu tiên cho tài khoản của bạn
-- Thay email dưới đây bằng email tài khoản Sonevo đã đăng ký, bỏ comment rồi Run:
--
-- insert into public.user_roles (user_id, role, status, note)
-- select id, 'admin', 'active', 'Owner account'
-- from auth.users
-- where email = 'you@example.com'
-- on conflict (user_id) do update set
--   role = 'admin',
--   status = 'active',
--   updated_at = now();
-- =====================================================================
