-- Handson · Learning · Passaporte Profissional open to every student
--
-- The course was restricted to holders of the pilot code. It is free and now
-- open to all students: it appears in every student's catalogue and on the
-- dashboard as the first course. Existing access grants and the pilot code
-- stay valid; nothing else changes.
--
-- Data only. Requires 20261201000500_lms_course_name.sql.

update public.courses
set audience = 'all_students'
where id = 'a1f0c0de-0000-4000-8000-000000000001'
  and price_mzn = 0;
