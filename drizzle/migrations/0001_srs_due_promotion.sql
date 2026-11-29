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