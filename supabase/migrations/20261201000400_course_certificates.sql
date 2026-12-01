-- Handson · Learning · Certificates of completion
--
-- A student who has completed a course (a row in course_completions for the
-- current version) can issue one certificate for that course version. The
-- certificate keeps the name and course title as they were when issued, has a
-- public code (HS-YYYY-NNNNNN) that anyone can verify, and can be revoked by
-- an administrator. Certificates of earlier course versions stay valid.
--
-- Requires 20261123000100_lms_foundation.sql.

create sequence public.course_certificate_seq;

create table public.course_certificates (
  id              uuid primary key default gen_random_uuid(),
  code            text not null unique check (code ~ '^HS-[0-9]{4}-[0-9]{6}$'),
  user_id         uuid not null references auth.users (id) on delete cascade,
  course_id       uuid not null references public.courses (id) on delete cascade,
  course_version  integer not null,
  recipient_name  text not null check (char_length(recipient_name) between 2 and 200),
  course_title    text not null check (char_length(course_title) between 3 and 200),
  issued_at       timestamptz not null default now(),
  revoked_at      timestamptz,
  revoked_reason  text check (char_length(revoked_reason) <= 500),
  unique (user_id, course_id, course_version)
);
comment on table public.course_certificates is 'Certificates of completion. Issued by the student after completing a course; verified publicly by code; revoked only by administrators.';

create index course_certificates_course_idx on public.course_certificates (course_id, issued_at desc);

alter table public.course_certificates enable row level security;
revoke all on public.course_certificates from anon, authenticated;
grant select on public.course_certificates to authenticated;
create policy "Students can read own certificates" on public.course_certificates
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Admins can read certificates" on public.course_certificates
  for select to authenticated using (public.is_admin());

revoke all on sequence public.course_certificate_seq from public, anon, authenticated;

-- Issue (or return) the caller's certificate for the course version they completed.
create or replace function public.issue_course_certificate(p_course uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  v_version integer;
  v_name text;
  v_title text;
  cert public.course_certificates%rowtype;
begin
  if uid is null then
    raise exception 'Not signed in' using errcode = '42501';
  end if;

  select cc.course_version into v_version
  from public.course_completions cc
  where cc.user_id = uid and cc.course_id = p_course;
  if not found then
    raise exception 'Course not completed' using errcode = 'P0001';
  end if;

  select * into cert
  from public.course_certificates c
  where c.user_id = uid and c.course_id = p_course and c.course_version = v_version;

  if not found then
    select nullif(btrim(regexp_replace(concat_ws(' ', p.first_name, p.middle_name, p.surname), '\s+', ' ', 'g')), '')
      into v_name
    from public.profiles p
    where p.id = uid;
    if v_name is null or char_length(v_name) < 2 then
      raise exception 'Add your name to your profile' using errcode = 'P0001';
    end if;

    select c.title into v_title from public.courses c where c.id = p_course;

    insert into public.course_certificates (code, user_id, course_id, course_version, recipient_name, course_title)
    values (
      'HS-' || to_char(now() at time zone 'Africa/Maputo', 'YYYY') || '-' || lpad(nextval('public.course_certificate_seq')::text, 6, '0'),
      uid, p_course, v_version, left(v_name, 200), v_title
    )
    on conflict (user_id, course_id, course_version) do nothing;

    select * into cert
    from public.course_certificates c
    where c.user_id = uid and c.course_id = p_course and c.course_version = v_version;
  end if;

  return jsonb_build_object(
    'code', cert.code,
    'recipient_name', cert.recipient_name,
    'course_title', cert.course_title,
    -- Read through to_jsonb: the column is added by 20261201000500.
    'course_description', (select to_jsonb(c) ->> 'certificate_description' from public.courses c where c.id = p_course),
    'issued_at', cert.issued_at,
    'revoked', cert.revoked_at is not null
  );
end;
$$;

-- Public verification: only what a certificate itself shows, plus its status.
create or replace function public.verify_course_certificate(p_code text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'code', c.code,
    'recipient_name', c.recipient_name,
    'course_title', c.course_title,
    'issued_at', c.issued_at,
    'status', case when c.revoked_at is null then 'valid' else 'revoked' end
  )
  from public.course_certificates c
  where c.code = upper(btrim(p_code))
    and char_length(btrim(p_code)) <= 20;
$$;

-- Administrators (admin role or above) revoke a certificate, with a reason.
create or replace function public.admin_revoke_course_certificate(p_code text, p_reason text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if not public.has_admin_role('admin') then
    raise exception 'Not authorised' using errcode = '42501';
  end if;
  if p_reason is null or char_length(btrim(p_reason)) < 3 or char_length(p_reason) > 500 then
    raise exception 'Give a reason' using errcode = '22023';
  end if;
  update public.course_certificates
  set revoked_at = now(), revoked_reason = btrim(p_reason)
  where code = upper(btrim(p_code)) and revoked_at is null;
  if not found then
    raise exception 'Certificate not found or already revoked' using errcode = 'P0002';
  end if;
end;
$$;

revoke execute on function public.issue_course_certificate(uuid) from public, anon, authenticated;
grant execute on function public.issue_course_certificate(uuid) to authenticated;
revoke execute on function public.verify_course_certificate(text) from public, anon, authenticated;
grant execute on function public.verify_course_certificate(text) to anon, authenticated;
revoke execute on function public.admin_revoke_course_certificate(text, text) from public, anon, authenticated;
grant execute on function public.admin_revoke_course_certificate(text, text) to authenticated;
