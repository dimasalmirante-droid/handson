-- Handson · Learning · Required video viewing
--
-- A video lesson is completed only after the student has watched at least 90%
-- of it. The browser reports which seconds were actually played (a string of
-- 0/1, one character per second); the server merges reports with OR, so
-- skipping ahead never counts, rewatching never counts twice, and progress
-- survives between sessions. If the video cannot be played (YouTube error),
-- the browser records it and the student may complete by reading the text.
--
-- Text and quiz lessons are unchanged. A lesson already completed stays
-- completed if a video is added to it later.
--
-- Requires 20261123000100_lms_foundation.sql.

create table public.lesson_video_views (
  user_id           uuid not null references auth.users (id) on delete cascade,
  lesson_id         uuid not null references public.course_lessons (id) on delete cascade,
  watched           text not null default '' check (watched ~ '^[01]*$' and char_length(watched) <= 3600),
  watched_seconds   integer generated always as (char_length(replace(watched, '0', ''))) stored,
  duration_seconds  integer check (duration_seconds between 1 and 3600),
  unavailable_at    timestamptz,
  updated_at        timestamptz not null default now(),
  primary key (user_id, lesson_id)
);
comment on table public.lesson_video_views is 'Seconds of each video lesson a student has actually played (one 0/1 character per second), merged across sessions.';

create index lesson_video_views_lesson_idx on public.lesson_video_views (lesson_id);

alter table public.lesson_video_views enable row level security;
revoke all on public.lesson_video_views from anon, authenticated;
grant select on public.lesson_video_views to authenticated;
create policy "Students can read own video views" on public.lesson_video_views
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Admins can read video views" on public.lesson_video_views
  for select to authenticated using (public.is_admin());

-- Share of a video that must be watched before the lesson can be completed.
create or replace function public.lms_video_required_percent()
returns integer
language sql
immutable
set search_path = ''
as $$ select 90 $$;

-- Merge the seconds played in this session into the student's record.
create or replace function public.record_video_view(p_lesson uuid, p_watched text, p_duration integer)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  v_old text;
  v_duration integer;
  v_len integer;
  v_merged text;
  row_ public.lesson_video_views%rowtype;
begin
  perform public.lms_assert_can_progress(p_lesson);
  if (select l.lesson_type from public.course_lessons l where l.id = p_lesson) <> 'video' then
    raise exception 'Not a video lesson' using errcode = '22023';
  end if;
  if p_duration is null or p_duration < 1 or p_duration > 3600 then
    raise exception 'Invalid duration' using errcode = '22023';
  end if;
  if p_watched is null or p_watched !~ '^[01]*$' or char_length(p_watched) > 3600 then
    raise exception 'Invalid viewing data' using errcode = '22023';
  end if;

  select v.watched, v.duration_seconds into v_old, v_duration
  from public.lesson_video_views v
  where v.user_id = uid and v.lesson_id = p_lesson;
  v_duration := coalesce(v_duration, p_duration);
  v_old := coalesce(v_old, '');

  -- One character per second of the video; anything past the end is ignored.
  v_len := v_duration;
  v_merged := (
    rpad(left(v_old, v_len), v_len, '0')::varbit | rpad(left(p_watched, v_len), v_len, '0')::varbit
  )::text;

  insert into public.lesson_video_views (user_id, lesson_id, watched, duration_seconds, updated_at)
  values (uid, p_lesson, v_merged, v_duration, now())
  on conflict (user_id, lesson_id) do update
    set watched = excluded.watched, duration_seconds = excluded.duration_seconds, updated_at = now()
  returning * into row_;

  return jsonb_build_object(
    'watched', row_.watched,
    'watched_seconds', row_.watched_seconds,
    'duration_seconds', row_.duration_seconds,
    'percent', floor(100.0 * row_.watched_seconds / row_.duration_seconds),
    'can_complete', row_.watched_seconds * 100 >= row_.duration_seconds * public.lms_video_required_percent()
  );
end;
$$;

-- The video could not be played: the student may complete the lesson by reading.
create or replace function public.mark_video_unavailable(p_lesson uuid)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
begin
  perform public.lms_assert_can_progress(p_lesson);
  if (select l.lesson_type from public.course_lessons l where l.id = p_lesson) <> 'video' then
    raise exception 'Not a video lesson' using errcode = '22023';
  end if;
  insert into public.lesson_video_views (user_id, lesson_id, unavailable_at)
  values (uid, p_lesson, now())
  on conflict (user_id, lesson_id) do update set unavailable_at = now(), updated_at = now();
end;
$$;

-- Completing a lesson: video lessons now need 90% watched (or a recorded playback failure).
create or replace function public.complete_lesson(p_lesson uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  v_course uuid;
  v_type public.lesson_type;
begin
  v_course := public.lms_assert_can_progress(p_lesson);
  select l.lesson_type into v_type from public.course_lessons l where l.id = p_lesson;
  if v_type = 'quiz' then
    raise exception 'A quiz is completed by passing it' using errcode = '22023';
  end if;
  if v_type = 'video'
     and not exists (select 1 from public.lesson_progress p where p.user_id = uid and p.lesson_id = p_lesson and p.completed_at is not null)
     and not exists (
       select 1 from public.lesson_video_views v
       where v.user_id = uid and v.lesson_id = p_lesson
         and (v.unavailable_at is not null
              or (v.duration_seconds is not null and v.watched_seconds * 100 >= v.duration_seconds * public.lms_video_required_percent()))
     ) then
    raise exception 'Watch the video to the end' using errcode = 'P0001';
  end if;
  insert into public.lesson_progress (user_id, lesson_id, completed_at)
  values (uid, p_lesson, now())
  on conflict (user_id, lesson_id) do update set completed_at = coalesce(public.lesson_progress.completed_at, now());
  return public.lms_check_completion(uid, v_course);
end;
$$;

revoke execute on function public.lms_video_required_percent() from public, anon;
grant execute on function public.lms_video_required_percent() to authenticated;
revoke execute on function public.record_video_view(uuid, text, integer) from public, anon, authenticated;
grant execute on function public.record_video_view(uuid, text, integer) to authenticated;
revoke execute on function public.mark_video_unavailable(uuid) from public, anon, authenticated;
grant execute on function public.mark_video_unavailable(uuid) to authenticated;
revoke execute on function public.complete_lesson(uuid) from public, anon, authenticated;
grant execute on function public.complete_lesson(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Results page: per video lesson, how many students played it and how many
-- reached the required share. Security invoker: Row Level Security limits
-- the rows to administrators (all) or the caller (own).
-- ---------------------------------------------------------------------------
create or replace function public.admin_video_viewing(p_course uuid)
returns table (lesson_id uuid, viewers integer, reached integer)
language sql
stable
security invoker
set search_path = ''
as $$
  select v.lesson_id,
         count(*)::integer as viewers,
         count(*) filter (
           where v.watched_seconds * 100 >= v.duration_seconds * public.lms_video_required_percent()
         )::integer as reached
  from public.lesson_video_views v
  join public.course_lessons l on l.id = v.lesson_id
  join public.course_modules m on m.id = l.module_id
  where m.course_id = p_course
  group by v.lesson_id;
$$;

revoke all on function public.admin_video_viewing(uuid) from public, anon;
grant execute on function public.admin_video_viewing(uuid) to authenticated;
