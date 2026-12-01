-- Handson · Learning · Course name "Passaporte Profissional" (content only)
--
-- The work-readiness course is renamed from "Preparação para o Trabalho" to
-- "Passaporte Profissional"; the badge uses the same name. The address (slug),
-- content, version and completions are unchanged. Certificates issued before
-- this migration keep the title they were issued with.
--
-- Requires 20261201000400_course_certificates.sql.

update public.courses
set title = 'Passaporte Profissional',
    badge_name = 'Passaporte Profissional'
where id = 'a1f0c0de-0000-4000-8000-000000000001';
