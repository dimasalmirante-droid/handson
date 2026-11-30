-- Handson · Learning · Course wording (content only)
--
-- "Preparação para o Trabalho": drops "(piloto)" from the title and gives the
-- course, module 1 and its three lessons course-style wording. The address
-- (slug), the access code, the questions and the lesson bodies are unchanged.
--
-- Data only. Requires 20261123000200_lms_pilot_course.sql.

update public.courses
set
  title = 'Preparação para o Trabalho',
  summary = $txt$Módulo 1: Autoconhecimento Profissional
Competências, evidências e orientação de carreira. Inclui exercício prático e estudo de caso.
Duração estimada: 30 minutos.$txt$
where id = 'a1f0c0de-0000-4000-8000-000000000001';

update public.course_modules
set
  title = 'Autoconhecimento Profissional: Competências e Orientação de Carreira',
  objective = $txt$Este módulo introduz os fundamentos do autoconhecimento profissional. O formando aprende a identificar as suas competências, a sustentá-las com evidências concretas, incluindo experiência informal, e a relacioná-las com áreas de actuação no mercado de trabalho.

Objectivos de aprendizagem. No final do módulo, o formando será capaz de:
– identificar três competências pessoais e fundamentá-las com evidências verificáveis;
– distinguir afirmações genéricas de evidências relevantes para um recrutador;
– definir uma ou duas áreas profissionais coerentes com o seu perfil.

Estrutura: uma leitura, um exercício prático e um estudo de caso com avaliação. Duração estimada: 30 minutos.$txt$
where id = 'a1f0c0de-0000-4000-8000-000000000101';

update public.course_lessons set title = 'Competências e Evidências'
where id = 'a1f0c0de-0000-4000-8000-000000000201';

update public.course_lessons set title = 'Exercício Prático: Mapa de Competências'
where module_id = 'a1f0c0de-0000-4000-8000-000000000101' and position = 2;

update public.course_lessons set title = 'Estudo de Caso e Avaliação'
where module_id = 'a1f0c0de-0000-4000-8000-000000000101' and position = 3;
