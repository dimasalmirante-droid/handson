-- Handson · Learning · Course name "Passaporte Profissional" and certificate description
--
-- The work-readiness course is renamed from "Preparação para o Trabalho" to
-- "Passaporte Profissional"; the badge uses the same name. The address (slug),
-- content, version and completions are unchanged. Certificates issued before
-- this migration keep the title they were issued with.
--
-- Adds courses.certificate_description: a short paragraph printed under the
-- course name on certificates (optional; without it the certificate shows the
-- number of modules and the duration).
--
-- Requires 20261201000400_course_certificates.sql.

alter table public.courses
  add column certificate_description text check (char_length(certificate_description) between 10 and 300);
comment on column public.courses.certificate_description is 'Short paragraph printed under the course name on certificates.';

update public.courses
set title = 'Passaporte Profissional',
    badge_name = 'Passaporte Profissional',
    certificate_description = 'Programa de preparação para o mercado de trabalho, com seis módulos sobre autoconhecimento profissional, utilização responsável da inteligência artificial, elaboração do CV, candidatura, entrevista e integração no local de trabalho.'
where id = 'a1f0c0de-0000-4000-8000-000000000001';
