-- =====================================================================
-- Sonevo – khởi tạo cơ sở dữ liệu cho một Supabase project RIÊNG
-- (dùng khi tự host: Vercel/Netlify/Cloudflare + Supabase của bạn).
--
-- Chạy MỘT LẦN trong Supabase Dashboard → SQL Editor → New query → Run.
-- Nội dung = drizzle/migrations/0000 + 0001 (do Lovable quản lý), gộp lại.
-- KHÔNG chạy file này trên Lovable Cloud: ở đó schema do Lovable tự áp dụng.
-- =====================================================================

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  username text not null unique,
  xp integer not null default 0,
  level integer not null default 1,
  streak integer not null default 0,
  best_streak integer not null default 0,
  last_study_date date,
  total_correct integer not null default 0,
  total_answered integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Users read own profile" on public.profiles for select to authenticated using (auth.uid() = id);

create table public.word_progress (
  user_id uuid not null references public.profiles(id) on delete cascade,
  word_id text not null,
  box smallint not null default 1,
  correct_count integer not null default 0,
  wrong_count integer not null default 0,
  next_review date not null default current_date,
  last_reviewed_at timestamptz,
  primary key (user_id, word_id)
);
grant select on public.word_progress to authenticated;
grant all on public.word_progress to service_role;
alter table public.word_progress enable row level security;
create policy "Users read own word progress" on public.word_progress for select to authenticated using (auth.uid() = user_id);

create table public.grammar_scores (
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id text not null,
  best_score integer not null default 0,
  total integer not null default 0,
  attempts integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);
grant select on public.grammar_scores to authenticated;
grant all on public.grammar_scores to service_role;
alter table public.grammar_scores enable row level security;
create policy "Users read own grammar scores" on public.grammar_scores for select to authenticated using (auth.uid() = user_id);

create table public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  mode text not null,
  label text not null default '',
  correct integer not null default 0,
  total integer not null default 0,
  xp integer not null default 0,
  newly_mastered integer not null default 0,
  created_at timestamptz not null default now()
);
create index study_sessions_user_idx on public.study_sessions(user_id, created_at desc);
grant select on public.study_sessions to authenticated;
grant all on public.study_sessions to service_role;
alter table public.study_sessions enable row level security;
create policy "Users read own sessions" on public.study_sessions for select to authenticated using (auth.uid() = user_id);

-- Vietnam date helper
create or replace function public.saigon_today()
returns date language sql stable set search_path = public
as $$ select (now() at time zone 'Asia/Ho_Chi_Minh')::date $$;

-- Create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
declare
  v_display text;
  v_base_user text;
  v_username text;
  v_suffix text := substr(replace(new.id::text, '-', ''), 1, 6);
begin
  v_display := coalesce(
    nullif(trim(new.raw_user_meta_data->>'display_name'), ''),
    nullif(trim(new.raw_user_meta_data->>'full_name'), ''),
    nullif(trim(new.raw_user_meta_data->>'name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'Học viên'
  );

  v_base_user := coalesce(
    nullif(trim(new.raw_user_meta_data->>'username'), ''),
    nullif(regexp_replace(lower(split_part(coalesce(new.email, ''), '@', 1)), '[^a-z0-9]+', '-', 'g'), ''),
    'user'
  );
  v_base_user := left(trim(both '-' from v_base_user), 32);
  if v_base_user = '' then v_base_user := 'user'; end if;

  if exists (select 1 from public.profiles where username = v_base_user)
     or nullif(trim(new.raw_user_meta_data->>'username'), '') is null then
    v_username := v_base_user || '-' || v_suffix;
  else
    v_username := v_base_user;
  end if;

  insert into public.profiles (id, display_name, username)
  values (new.id, left(v_display, 60), v_username)
  on conflict (id) do nothing;

  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- Record a finished study session: XP, streak, Leitner boxes
create or replace function public.record_session(
  p_mode text, p_label text, p_correct integer, p_total integer, p_words jsonb default '[]'::jsonb
) returns jsonb
language plpgsql security definer set search_path = public
as $$
declare
  uid uuid := auth.uid();
  today date := public.saigon_today();
  v_total integer := greatest(0, least(coalesce(p_total, 0), 200));
  v_correct integer := greatest(0, least(coalesce(p_correct, 0), v_total));
  v_xp integer;
  v_new_mastered integer := 0;
  v_item jsonb;
  v_word text;
  v_ok boolean;
  v_old_box smallint;
  v_new_box smallint;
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
    select box into v_old_box from public.word_progress where user_id = uid and word_id = v_word;
    if v_ok then
      v_new_box := least(coalesce(v_old_box, 1) + 1, 5);
    else
      v_new_box := 1;
    end if;
    insert into public.word_progress as wp (user_id, word_id, box, correct_count, wrong_count, next_review, last_reviewed_at)
    values (uid, v_word, v_new_box, case when v_ok then 1 else 0 end, case when v_ok then 0 else 1 end,
            today + v_intervals[v_new_box], now())
    on conflict (user_id, word_id) do update set
      box = excluded.box,
      correct_count = wp.correct_count + excluded.correct_count,
      wrong_count = wp.wrong_count + excluded.wrong_count,
      next_review = excluded.next_review,
      last_reviewed_at = now();
    if coalesce(v_old_box, 0) < 4 and v_new_box >= 4 then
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
    total_correct = total_correct + v_correct,
    total_answered = total_answered + v_total,
    updated_at = now()
  where id = uid
  returning * into v_prof;

  insert into public.study_sessions (user_id, mode, label, correct, total, xp, newly_mastered)
  values (uid, left(coalesce(p_mode, 'practice'), 40), left(coalesce(p_label, ''), 120), v_correct, v_total, v_xp, v_new_mastered);

  select count(*) into v_total_mastered from public.word_progress where user_id = uid and box >= 4;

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

create or replace function public.save_grammar_score(p_lesson text, p_score integer, p_total integer)
returns void language plpgsql security definer set search_path = public
as $$
declare uid uuid := auth.uid();
declare v_total integer := greatest(0, least(coalesce(p_total, 0), 50));
declare v_score integer := greatest(0, least(coalesce(p_score, 0), v_total));
begin
  if uid is null then raise exception 'Not authenticated'; end if;
  insert into public.grammar_scores as g (user_id, lesson_id, best_score, total, attempts, updated_at)
  values (uid, left(p_lesson, 60), v_score, v_total, 1, now())
  on conflict (user_id, lesson_id) do update set
    best_score = greatest(g.best_score, excluded.best_score),
    total = greatest(g.total, excluded.total),
    attempts = g.attempts + 1,
    updated_at = now();
end;
$$;

create or replace function public.get_leaderboard()
returns table (
  display_name text, xp integer, level integer, words_mastered bigint,
  streak integer, accuracy integer, last_study_date date, is_me boolean
)
language sql stable security definer set search_path = public
as $$
  select p.display_name, p.xp, p.level,
    (select count(*) from public.word_progress w where w.user_id = p.id and w.box >= 4) as words_mastered,
    case when p.last_study_date >= public.saigon_today() - 1 then p.streak else 0 end as streak,
    case when p.total_answered > 0 then round(100.0 * p.total_correct / p.total_answered)::integer else 0 end as accuracy,
    p.last_study_date,
    p.id = auth.uid() as is_me
  from public.profiles p
  where auth.uid() is not null
  order by p.xp desc, p.created_at asc
  limit 200
$$;

revoke execute on function public.record_session(text, text, integer, integer, jsonb) from public, anon;
revoke execute on function public.save_grammar_score(text, integer, integer) from public, anon;
revoke execute on function public.get_leaderboard() from public, anon;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
grant execute on function public.record_session(text, text, integer, integer, jsonb) to authenticated;
grant execute on function public.save_grammar_score(text, integer, integer) to authenticated;
grant execute on function public.get_leaderboard() to authenticated;
grant execute on function public.saigon_today() to authenticated;

-- ---- 0001_srs_due_promotion ----

create or replace function public.record_session(
  p_mode text, p_label text, p_correct integer, p_total integer, p_words jsonb default '[]'::jsonb
) returns jsonb
language plpgsql security definer set search_path = public
as $$
declare
  uid uuid := auth.uid();
  today date := public.saigon_today();
  v_total integer := greatest(0, least(coalesce(p_total, 0), 200));
  v_correct integer := greatest(0, least(coalesce(p_correct, 0), v_total));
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
    total_correct = total_correct + v_correct,
    total_answered = total_answered + v_total,
    updated_at = now()
  where id = uid
  returning * into v_prof;

  insert into public.study_sessions (user_id, mode, label, correct, total, xp, newly_mastered)
  values (uid, left(coalesce(p_mode, 'practice'), 40), left(coalesce(p_label, ''), 120), v_correct, v_total, v_xp, v_new_mastered);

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
  where auth.uid() is not null
  order by p.xp desc, p.created_at asc
  limit 200
$$;

revoke execute on function public.record_session(text, text, integer, integer, jsonb) from public, anon;
revoke execute on function public.get_leaderboard() from public, anon;
grant execute on function public.record_session(text, text, integer, integer, jsonb) to authenticated;
grant execute on function public.get_leaderboard() to authenticated;