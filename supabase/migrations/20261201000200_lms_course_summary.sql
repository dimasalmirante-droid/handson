-- Handson · Learning · Course summary for the whole course (content only)
--
-- "Preparação para o Trabalho" now has two modules; the summary describes the
-- course instead of module 1. Requires 20261201000100_lms_module_2_ai.sql.

update public.courses
set summary = $txt$Formação para a entrada no mercado de trabalho: autoconhecimento profissional, inteligência artificial, CV, candidaturas, entrevistas e integração no local de trabalho.
Disponíveis: Módulo 1 e Módulo 2.
Duração estimada: 30 a 45 minutos por módulo.$txt$
where id = 'a1f0c0de-0000-4000-8000-000000000001';
