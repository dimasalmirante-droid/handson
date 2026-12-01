-- Handson · Learning · Preparação para o Trabalho, Módulos 3 a 6 (content and completions)
--
-- Adds modules 3 (CV), 4 (opportunities and applications), 5 (interview and
-- selection process) and 6 (starting work), each with a reading, a practical
-- exercise and a 10-question case study. Text as approved in the document
-- "Preparação para o Trabalho — Módulos 3 a 6".
--
-- Raises the course version; completions of earlier versions move to
-- course_completion_history (see 20261201000100). Lesson progress is kept.
--
-- Requires 20261201000200_lms_course_summary.sql.

insert into public.course_modules (id, course_id, position, title, objective)
values ('a1f0c0de-0000-4000-8000-000000000103', 'a1f0c0de-0000-4000-8000-000000000001', 3, 'Elaboração do Curriculum Vitae',
$md$O CV é o primeiro contacto entre o candidato e o recrutador, e é lido em menos de um minuto. Este módulo ensina a converter o mapa de competências do Módulo 1 num CV claro, verificável e adaptado a cada vaga, incluindo a experiência informal, e a utilizar a IA para o rever sem inventar informação.

Objectivos de aprendizagem. No final do módulo, o formando será capaz de:
– estruturar um CV de uma a duas páginas com as secções que um recrutador procura;
– descrever experiência, incluindo informal, com verbo de acção, contexto e resultado;
– adaptar o CV aos requisitos de uma vaga específica;
– utilizar a IA para rever o CV, mantendo apenas informação verdadeira.

Estrutura: uma leitura (10 min), um exercício prático (20 min) e um estudo de caso com avaliação (10 questões, 8 min). Duração estimada: 40 minutos.$md$);

insert into public.course_lessons (id, module_id, position, title, lesson_type, body, duration_minutes)
values
('a1f0c0de-0000-4000-8000-000000000209', 'a1f0c0de-0000-4000-8000-000000000103', 1, 'O CV que o Recrutador Lê', 'text',
$md$### Quarenta e sete CV, uma manhã

Numa segunda-feira, a responsável de recursos humanos de uma empresa de auditoria em Maputo abre a caixa de correio: 47 candidaturas para duas vagas de estágio. Tem a manhã para escolher dez candidatos para entrevista. Cada CV recebe, em média, menos de um minuto.

O primeiro CV tem quatro páginas, uma fotografia em pose de festa e começa com «Sou uma pessoa dinâmica, responsável e com vontade de aprender». Fica de lado. O CV da Amina tem uma página e meia. Na primeira linha da experiência lê-se: «Contabilidade da associação de estudantes durante dois anos: 120 membros, quotas e despesas reconciliadas todos os meses, sem diferenças por justificar.» A recrutadora sublinha a frase e coloca o CV na pilha das entrevistas.

### O que um recrutador procura em 60 segundos

1. **Quem é e o que procura:** nome, contactos e um título profissional claro.
2. **Formação:** curso, instituição e ano de conclusão, ou previsão.
3. **Provas:** experiência com resultados, mesmo que informal.
4. **Aderência à vaga:** as competências pedidas no anúncio, com as mesmas palavras.

### A estrutura recomendada

1. **Cabeçalho:** nome completo, telefone (+258), e-mail profissional, cidade, LinkedIn se existir.
2. **Título e resumo:** uma linha sobre o que estuda ou faz e o que procura. Por exemplo: «Finalista de Contabilidade · procura estágio em auditoria».
3. **Formação:** do mais recente para o mais antigo.
4. **Experiência:** profissional, estágios, associações, voluntariado e negócio familiar, do mais recente para o mais antigo.
5. **Competências:** técnicas (Excel, programas, línguas com nível) e comportamentais com prova.
6. **Formação complementar e certificados:** incluindo os cursos da Handson.

O que não deve constar: número do BI, estado civil, religião, fotografia informal, e-mail como «princesa2003» ou listas de qualidades sem prova.

### Como escrever uma linha de experiência

Cada linha segue a mesma fórmula: **verbo de acção + o que fez + resultado**.

- Fraco: «Responsável pelo atendimento na loja da família.»
- Forte: «Atendi uma média de 40 clientes por dia na loja da família e organizei o registo de vendas em Excel, o que reduziu as diferenças de caixa no fim do mês.»

O Délcio aplicou a fórmula à experiência que dizia não ter: «Reparei computadores e telemóveis de cerca de 30 clientes do bairro em dois anos; no estágio escolar, repus a rede da escola em duas horas durante a semana de exames.»

### Um CV para cada vaga

O mesmo CV enviado para todas as vagas tem menos hipóteses. Antes de cada candidatura, leia o anúncio, sublinhe as competências pedidas e garanta que o CV as mostra, com as mesmas palavras, quando forem verdadeiras. Muitas empresas usam sistemas que fazem a triagem automática de candidaturas por palavras-chave.

### Utilizar a IA neste passo

A IA é útil para rever o CV, não para o escrever por si. Modelo de instrução:

> Actue como recrutador de \[sector\] em Moçambique. Este é o meu CV para a vaga de \[função\], cujos requisitos são \[requisitos\]. Indique as três frases mais genéricas, as competências pedidas que não aparecem e erros de português. Não acrescente experiência nem números que eu não escrevi.

O limite: retire o seu telefone, e-mail e outros dados pessoais antes de colar o CV numa ferramenta pública. Rejeite qualquer sugestão que invente experiência. Um CV escrito inteiramente pela IA é fácil de reconhecer: frases genéricas, adjectivos e nenhuma prova.

### A ideia a reter

> **Um bom CV não descreve qualidades: prova-as.** Cada linha deve responder à pergunta do recrutador: «O que fez e que resultado teve?»$md$, 10),
('a1f0c0de-0000-4000-8000-000000000210', 'a1f0c0de-0000-4000-8000-000000000103', 2, 'Exercício Prático: O Seu CV Handson', 'text',
$md$Neste exercício, constrói o seu CV na Handson a partir do mapa de competências e revê-o com IA.

1. **Actualize o perfil (5 min).** Em *O meu perfil*, confirme o título profissional, a formação e as competências. Se carregou o seu CV no início, verifique o que foi preenchido.
2. **Escreva três linhas de experiência (6 min).** Use os três pontos fortes do mapa e a fórmula verbo + o que fez + resultado. Pelo menos duas linhas têm um número.
3. **Escolha uma vaga real (2 min).** Use um anúncio de estágio ou primeiro emprego na sua área e sublinhe cinco requisitos.
4. **Reveja com IA (5 min).** Use a instrução-modelo, sem dados pessoais. Aceite apenas sugestões verdadeiras.
5. **Descarregue o CV (2 min).** Em *O meu CV*, descarregue o CV Handson e confirme que cabe em duas páginas.

**Critérios de qualidade.** O CV está pronto quando: tem título profissional; cada experiência tem verbo, acção e resultado; pelo menos quatro dos cinco requisitos da vaga aparecem quando são verdadeiros; não tem adjectivos sem prova; e cabe em uma a duas páginas.$md$, 20),
('a1f0c0de-0000-4000-8000-000000000211', 'a1f0c0de-0000-4000-8000-000000000103', 3, 'Estudo de Caso e Avaliação', 'quiz', null, 8);

insert into public.quiz_questions (lesson_id, position, prompt, options, correct_index, explanation) values
('a1f0c0de-0000-4000-8000-000000000211', 1,
 'Quanto tempo dedica, em média, um recrutador à primeira leitura de um CV quando recebe muitas candidaturas?',
 array['Dez minutos.', 'Menos de um minuto.', 'Meia hora.', 'Depende do número de páginas.'],
 1, 'Com dezenas de candidaturas, a primeira triagem é rápida. Por isso, a informação mais forte tem de estar visível logo no início.'),

('a1f0c0de-0000-4000-8000-000000000211', 2,
 'Qual destas linhas de experiência é mais forte?',
 array['«Pessoa dinâmica e responsável.»', '«Ajudei na associação de estudantes.»', '«Reconciliei mensalmente as contas da associação de estudantes, com 120 membros, durante dois anos.»', '«Tenho experiência em contabilidade.»'],
 2, 'Tem verbo de acção, contexto e um resultado verificável.'),

('a1f0c0de-0000-4000-8000-000000000211', 3,
 'O Délcio diz que não tem experiência, mas repara telemóveis de vizinhos há dois anos. Deve incluir isso no CV?',
 array['Não, porque não foi um emprego formal.', 'Sim, descrevendo o que fez e com que resultado.', 'Só se tiver recibos.', 'Só na carta de apresentação.'],
 1, 'Experiência informal é experiência real, quando descrita com factos.'),

('a1f0c0de-0000-4000-8000-000000000211', 4,
 'O que não deve constar de um CV?',
 array['O título profissional.', 'O e-mail e o telefone.', 'O número do BI e o estado civil.', 'As línguas e o respectivo nível.'],
 2, 'Dados como o BI ou o estado civil não são relevantes para a selecção e expõem informação pessoal.'),

('a1f0c0de-0000-4000-8000-000000000211', 5,
 'A Amina candidata-se a uma vaga que pede «Excel avançado» e «reconciliações bancárias». O que deve fazer ao CV?',
 array['Enviar o mesmo CV de sempre.', 'Garantir que estas competências aparecem com as mesmas palavras, se forem verdadeiras, com provas.', 'Acrescentar as palavras, mesmo sem experiência.', 'Mudar apenas a cor do CV.'],
 1, 'Adaptar o CV aumenta a aderência à vaga, incluindo na triagem automática, mas só com informação verdadeira.'),

('a1f0c0de-0000-4000-8000-000000000211', 6,
 'Qual é a extensão recomendada para um CV de início de carreira?',
 array['Meia página.', 'Uma a duas páginas.', 'Três a quatro páginas.', 'Não há limite.'],
 1, 'Uma a duas páginas chegam para mostrar formação e provas, sem cansar o recrutador.'),

('a1f0c0de-0000-4000-8000-000000000211', 7,
 'Qual é o melhor e-mail para o cabeçalho do CV?',
 array['princesa2003@...', 'o e-mail da empresa onde faz part-time.', 'nome.apelido@..., criado para assuntos profissionais.', 'o e-mail de um familiar.'],
 2, 'Um e-mail profissional e pessoal transmite seriedade e garante que recebe as respostas.'),

('a1f0c0de-0000-4000-8000-000000000211', 8,
 'A IA reescreveu o CV do Délcio e acrescentou «gestão de redes empresariais com mais de 200 utilizadores». O que deve fazer?',
 array['Manter, porque soa bem.', 'Retirar, porque não é verdade.', 'Manter, mas não falar disso na entrevista.', 'Reduzir para 100 utilizadores.'],
 1, 'Informação inventada pode ser verificada e destrói a confiança. A responsabilidade é do candidato.'),

('a1f0c0de-0000-4000-8000-000000000211', 9,
 'Antes de colar o CV numa ferramenta pública de IA, o que deve fazer?',
 array['Nada, o CV não tem informação sensível.', 'Retirar telefone, e-mail e outros dados pessoais.', 'Acrescentar a palavra «confidencial».', 'Colar só metade do CV.'],
 1, 'Dados pessoais não são necessários para a revisão e podem ficar guardados pelo fornecedor.'),

('a1f0c0de-0000-4000-8000-000000000211', 10,
 'Que frase é mais adequada como título profissional?',
 array['«Curriculum Vitae».', '«Procuro qualquer oportunidade».', '«Finalista de Contabilidade · procura estágio em auditoria».', '«Pessoa trabalhadora e dedicada».'],
 2, 'Diz o que a pessoa estuda e o que procura, em poucas palavras.');

insert into public.course_modules (id, course_id, position, title, objective)
values ('a1f0c0de-0000-4000-8000-000000000104', 'a1f0c0de-0000-4000-8000-000000000001', 4, 'Pesquisa de Oportunidades e Candidatura',
$md$Enviar muitas candidaturas iguais raramente funciona. Este módulo ensina onde procurar estágios e primeiros empregos em Moçambique, como ler um anúncio, como reconhecer vagas falsas, como escrever uma carta de apresentação curta e como acompanhar uma candidatura, com a IA como apoio à análise e à redacção.

Objectivos de aprendizagem. No final do módulo, o formando será capaz de:
– identificar fontes fiáveis de oportunidades e organizar a sua pesquisa;
– analisar um anúncio e distinguir requisitos obrigatórios de desejáveis;
– reconhecer os sinais de uma vaga falsa;
– redigir uma carta de apresentação adaptada e acompanhar a candidatura.

Estrutura: uma leitura (10 min), um exercício prático (20 min) e um estudo de caso com avaliação (10 questões, 8 min). Duração estimada: 40 minutos.$md$);

insert into public.course_lessons (id, module_id, position, title, lesson_type, body, duration_minutes)
values
('a1f0c0de-0000-4000-8000-000000000212', 'a1f0c0de-0000-4000-8000-000000000104', 1, 'Encontrar a Vaga Certa e Candidatar-se Bem', 'text',
$md$### Trinta candidaturas, nenhuma resposta

Durante dois meses, um colega da Amina enviou o mesmo CV e a mesma mensagem para 30 vagas: auditoria, vendas, recepção, logística. Não recebeu nenhuma resposta. A Amina enviou cinco candidaturas, todas para estágios em contabilidade e auditoria, cada uma com o CV adaptado e uma carta curta. Foi chamada para duas entrevistas.

A diferença não foi a sorte. Foi a escolha das vagas e a qualidade de cada candidatura.

### Onde procurar

- **Sites e páginas oficiais das empresas**, na secção de carreiras ou recrutamento.
- **LinkedIn**, seguindo as empresas que lhe interessam e activando alertas de vagas.
- **Portais de emprego e anúncios em jornais**, como o jornal *Notícias*.
- **Gabinetes de estágio e de carreira** da sua universidade ou instituto.
- **Programas de estágio e de graduados** de bancos, operadoras, empresas de energia e organizações internacionais, que abrem em datas fixas.
- **A sua rede:** professores, antigos colegas e familiares. Muitas vagas são preenchidas por recomendação.
- **A Handson**, com perfis e oportunidades de empresas parceiras.

Registe cada candidatura numa tabela simples: empresa, função, data de envio, prazo, contacto e estado.

### Como ler um anúncio

Antes de se candidatar, responda a quatro perguntas:

1. **O que vou fazer?** As tarefas descritas.
2. **O que é obrigatório?** Formação, línguas, carta de condução, disponibilidade.
3. **O que é desejável?** Competências que contam, mas não eliminam.
4. **Como e até quando me candidato?** Canal, documentos e prazo.

Se cumpre todos os requisitos obrigatórios e parte dos desejáveis, candidate-se. Não é preciso cumprir tudo o que é desejável.

### Vagas falsas: os sinais de alerta

O Délcio recebeu no WhatsApp uma «oferta de estágio» numa empresa conhecida, com salário alto e entrevista dispensada. Para confirmar a vaga, pediam 1500 meticais para «material de formação». Era uma burla.

Desconfie quando:

- pedem **pagamento** para inscrição, formação, exame médico ou fardamento;
- a oferta chega sem candidatura e sem entrevista;
- o contacto usa um e-mail gratuito ou apenas WhatsApp, sem canal oficial;
- o salário é muito acima do normal para a função;
- pedem cópias do BI ou dados bancários antes de qualquer processo.

Confirme sempre a vaga no site ou nos canais oficiais da empresa. Uma empresa séria não cobra para contratar.

### A carta de apresentação

Curta, com três parágrafos, e escrita para aquela vaga:

1. **A vaga e porquê:** a que se candidata e porque lhe interessa aquela empresa.
2. **A prova:** duas competências pedidas no anúncio, cada uma com um exemplo concreto do seu mapa.
3. **O próximo passo:** disponibilidade para entrevista e contactos.

Quando a candidatura é por e-mail, o assunto indica a vaga e o nome («Candidatura — Estágio em Auditoria — Amina Macuácua»), o corpo do e-mail funciona como carta e o CV segue em PDF com um nome claro.

### Acompanhar a candidatura

Se não houver resposta depois do prazo indicado, ou após cerca de duas semanas, envie uma mensagem curta e educada a confirmar a recepção e o interesse. Uma vez é suficiente.

### Utilizar a IA neste passo

A IA ajuda a analisar o anúncio e a preparar a primeira versão da carta. Modelo de instrução:

> Analise este anúncio de \[função\]. Separe os requisitos obrigatórios dos desejáveis. Depois, com base nestes três pontos fortes e provas \[colar, sem dados pessoais\], indique os dois que melhor respondem à vaga e proponha uma carta de três parágrafos curtos, em português formal. Não invente experiência.

O limite: reescreva a carta com as suas palavras e confirme cada facto. Uma carta genérica, igual à de outros candidatos, tem o mesmo efeito que nenhuma carta. A IA também pode ajudar a avaliar se um anúncio tem sinais de burla, mas a confirmação tem de ser feita no canal oficial da empresa.

### A ideia a reter

> **Cinco candidaturas bem escolhidas e adaptadas valem mais do que trinta iguais.**$md$, 10),
('a1f0c0de-0000-4000-8000-000000000213', 'a1f0c0de-0000-4000-8000-000000000104', 2, 'Exercício Prático: Uma Candidatura Completa', 'text',
$md$1. **Crie o seu registo (3 min).** Numa folha ou no telemóvel, crie uma tabela com: empresa, função, fonte, prazo, data de envio, contacto, estado.
2. **Escolha três vagas reais (5 min).** Em pelo menos duas fontes diferentes, encontre três vagas na sua área e registe-as. Confirme que cada uma existe no canal oficial da empresa.
3. **Analise uma vaga (4 min).** Para a vaga mais adequada, liste os requisitos obrigatórios e desejáveis e marque os que cumpre.
4. **Redija a carta com IA (5 min).** Use a instrução-modelo, sem dados pessoais. Reescreva o resultado com as suas palavras.
5. **Prepare o envio (3 min).** Escreva o assunto do e-mail, nomeie o CV em PDF («CV\_Nome\_Apelido.pdf») e marque no registo a data para acompanhar a candidatura.

**Critérios de qualidade.** A candidatura está pronta quando: a vaga foi confirmada num canal oficial; cumpre todos os requisitos obrigatórios; a carta tem três parágrafos e duas provas concretas; o assunto identifica a vaga e o nome; e a data de acompanhamento está registada.$md$, 20),
('a1f0c0de-0000-4000-8000-000000000214', 'a1f0c0de-0000-4000-8000-000000000104', 3, 'Estudo de Caso e Avaliação', 'quiz', null, 8);

insert into public.quiz_questions (lesson_id, position, prompt, options, correct_index, explanation) values
('a1f0c0de-0000-4000-8000-000000000214', 1,
 'Porque teve a Amina mais resultados com cinco candidaturas do que o colega com trinta?',
 array['Teve sorte.', 'Escolheu vagas na sua área e adaptou cada candidatura.', 'Enviou as candidaturas mais cedo.', 'Usou um CV mais longo.'],
 1, 'Candidaturas escolhidas e adaptadas mostram aderência à vaga; candidaturas iguais não.'),

('a1f0c0de-0000-4000-8000-000000000214', 2,
 'Um anúncio pede «Licenciatura em Contabilidade (obrigatório)» e «conhecimentos de SAP (desejável)». A Amina não conhece o SAP. Deve candidatar-se?',
 array['Não, porque não cumpre tudo.', 'Sim, porque cumpre o obrigatório; o desejável não elimina.', 'Sim, e deve escrever que conhece o SAP.', 'Só depois de fazer um curso de SAP.'],
 1, 'Requisitos desejáveis contam, mas não eliminam. Nunca se declara uma competência que não se tem.'),

('a1f0c0de-0000-4000-8000-000000000214', 3,
 'Qual destes é um sinal claro de vaga falsa?',
 array['O anúncio está no site da empresa.', 'Pedem CV e carta de apresentação.', 'Pedem pagamento para confirmar a vaga.', 'Há um prazo de candidatura.'],
 2, 'Empresas sérias não cobram para contratar.'),

('a1f0c0de-0000-4000-8000-000000000214', 4,
 'O Délcio recebe no WhatsApp uma oferta de uma empresa conhecida, sem entrevista. O que deve fazer?',
 array['Aceitar rapidamente para não perder a vaga.', 'Enviar cópia do BI para garantir o lugar.', 'Confirmar a vaga no site ou nos contactos oficiais da empresa.', 'Pagar a inscrição e depois confirmar.'],
 2, 'A confirmação no canal oficial protege contra burlas e roubo de dados.'),

('a1f0c0de-0000-4000-8000-000000000214', 5,
 'Qual é a melhor estrutura para uma carta de apresentação?',
 array['Uma página sobre a história pessoal.', 'Três parágrafos: a vaga e porquê, duas provas, o próximo passo.', 'Uma lista de qualidades.', 'Uma cópia do CV.'],
 1, 'Uma carta curta e específica é lida; uma carta longa e genérica não.'),

('a1f0c0de-0000-4000-8000-000000000214', 6,
 'Qual é o assunto de e-mail mais adequado para uma candidatura?',
 array['«Olá».', '«CV».', '«Candidatura — Estágio em Auditoria — Amina Macuácua».', '«Urgente».'],
 2, 'O assunto identifica a vaga e o candidato, facilitando a organização pelo recrutador.'),

('a1f0c0de-0000-4000-8000-000000000214', 7,
 'Passaram duas semanas depois do prazo, sem resposta. O que é adequado?',
 array['Ligar todos os dias.', 'Enviar uma mensagem curta e educada a confirmar o interesse.', 'Reenviar a candidatura cinco vezes.', 'Publicar uma reclamação nas redes sociais.'],
 1, 'Um acompanhamento educado mostra interesse; a insistência excessiva prejudica.'),

('a1f0c0de-0000-4000-8000-000000000214', 8,
 'A IA escreveu uma carta para a Amina que começa com «Sou uma pessoa apaixonada por desafios». O que deve fazer?',
 array['Enviar tal como está.', 'Substituir por factos e exemplos concretos, com as suas palavras.', 'Acrescentar mais adjectivos.', 'Pedir à IA uma carta mais longa.'],
 1, 'Frases genéricas não distinguem o candidato. As provas sim.'),

('a1f0c0de-0000-4000-8000-000000000214', 9,
 'Porque deve registar as candidaturas numa tabela?',
 array['Para enviar o maior número possível.', 'Para controlar prazos, contactos e quando acompanhar cada candidatura.', 'Para mostrar ao recrutador.', 'Não é necessário.'],
 1, 'O registo evita prazos perdidos e permite um acompanhamento organizado.'),

('a1f0c0de-0000-4000-8000-000000000214', 10,
 'Qual destas fontes costuma ter vagas que não são publicadas em anúncios?',
 array['Grupos de WhatsApp desconhecidos.', 'A rede de contactos: professores, antigos colegas e profissionais da área.', 'Mensagens não solicitadas com ofertas.', 'Sites sem contactos da empresa.'],
 1, 'Muitas vagas são preenchidas por recomendação. As outras opções são fontes de risco.');

insert into public.course_modules (id, course_id, position, title, objective)
values ('a1f0c0de-0000-4000-8000-000000000105', 'a1f0c0de-0000-4000-8000-000000000001', 5, 'Preparação para a Entrevista e Processo Selectivo',
$md$Ser chamado para uma entrevista significa que o CV convenceu. A partir daqui, conta a forma como o candidato demonstra o que escreveu. Este módulo explica as etapas mais comuns de um processo selectivo, ensina a responder com exemplos concretos através do método STAR e mostra como usar a IA para praticar.

Objectivos de aprendizagem. No final do módulo, o formando será capaz de:
– descrever as etapas de um processo selectivo e o que é avaliado em cada uma;
– responder a perguntas comportamentais com o método STAR;
– preparar-se para a entrevista: pesquisa, apresentação e perguntas a fazer;
– utilizar a IA como simulador de entrevista, mantendo respostas próprias e verdadeiras.

Estrutura: uma leitura (10 min), um exercício prático (20 min) e um estudo de caso com avaliação (10 questões, 8 min). Duração estimada: 40 minutos.$md$);

insert into public.course_lessons (id, module_id, position, title, lesson_type, body, duration_minutes)
values
('a1f0c0de-0000-4000-8000-000000000215', 'a1f0c0de-0000-4000-8000-000000000105', 1, 'Demonstrar o que Escreveu', 'text',
$md$### «Fale-me de uma situação em que…»

A Amina está na segunda entrevista. A recrutadora pede:

— Fale-me de uma situação em que encontrou um erro num trabalho de equipa.

Na primeira entrevista, semanas antes, noutra empresa, a Amina respondeu: «Sou muito rigorosa, por isso encontro sempre os erros.» A conversa seguiu para outro tema e não foi chamada.

Desta vez, respondeu com uma história: «Na associação de estudantes, ao fechar as contas de Março, as quotas não batiam certo com o extracto. Era a responsável pela reconciliação. Comparei os recibos com a lista de membros, um a um, e encontrei 14 pagamentos registados em duplicado. Corrigimos o registo e criei uma folha de controlo em Excel. Nos meses seguintes, não houve diferenças.»

A recrutadora tomou notas. A Amina passou à fase seguinte.

### As etapas mais comuns

1. **Triagem de candidaturas:** análise do CV, por vezes com sistemas automáticos.
2. **Testes:** raciocínio, línguas, Excel ou conhecimentos técnicos, muitas vezes online.
3. **Dinâmica de grupo:** um exercício em equipa para observar comunicação, colaboração e liderança.
4. **Entrevista:** com recursos humanos, com o futuro responsável, ou ambos; presencial ou por vídeo.
5. **Decisão e proposta:** comunicação do resultado e das condições.

Cada empresa tem o seu processo. Pergunte sempre quais são as etapas seguintes.

### O método STAR

Perguntas como «fale-me de uma situação em que…» são perguntas comportamentais: o recrutador quer provas, não qualidades. O método STAR organiza a resposta em quatro partes:

| Parte | Pergunta a que responde | Na resposta da Amina |
| --- | --- | --- |
| **S**ituação | Onde e quando? | As contas de Março da associação de estudantes |
| **T**arefa | Qual era a sua responsabilidade? | Era a responsável pela reconciliação |
| **A**cção | O que fez, concretamente? | Comparou recibos e lista de membros, um a um |
| **R**esultado | O que mudou? | 14 duplicados corrigidos e nenhuma diferença nos meses seguintes |

Uma resposta STAR dura entre um e dois minutos. As provas do mapa de competências são a base das suas histórias.

### Antes, durante e depois

**Antes:** pesquise a empresa (o que faz, notícias recentes, valores), releia o anúncio e o seu CV, prepare cinco histórias STAR, confirme o local, a hora e o meio de transporte, ou teste a ligação e a câmara numa entrevista por vídeo.

**Durante:** chegue 10 a 15 minutos antes, vista-se de forma adequada ao sector, cumprimente, ouça a pergunta até ao fim e responda com exemplos. Se não souber uma resposta, diga-o e explique como a procuraria.

**Perguntas a fazer no fim:** «Como é um dia normal nesta função?», «Como será avaliado o desempenho no estágio?», «Quais são as próximas etapas?». Evite começar pelo salário na primeira entrevista; o tema surge na fase de proposta.

**Depois:** envie, no mesmo dia, uma mensagem curta de agradecimento.

### Utilizar a IA neste passo

A IA é um bom simulador de entrevista. Modelo de instrução:

> Actue como recrutador de \[empresa ou sector\] numa entrevista para \[função\]. Faça-me uma pergunta de cada vez, incluindo perguntas comportamentais. Depois de cada resposta, indique se usei o método STAR, o que faltou e como posso ser mais concreto. Não escreva as respostas por mim.

O limite: as respostas têm de ser suas e verdadeiras. Respostas memorizadas palavra por palavra soam artificiais, e o recrutador vai pedir pormenores. Saiba também que alguns testes online e entrevistas gravadas são analisados com apoio de sistemas automáticos: leia as instruções com atenção e responda com clareza. Usar IA durante um teste, quando não é permitido, é fraude e pode eliminar a candidatura.

### A ideia a reter

> **Na entrevista, uma história concreta vale mais do que dez adjectivos.** Prepare as suas provas como histórias STAR antes de entrar.$md$, 10),
('a1f0c0de-0000-4000-8000-000000000216', 'a1f0c0de-0000-4000-8000-000000000105', 2, 'Exercício Prático: Simulação de Entrevista', 'text',
$md$1. **Escolha a vaga (2 min).** Use a vaga analisada no Módulo 4.
2. **Prepare cinco histórias STAR (8 min).** Para cada um dos três pontos fortes do mapa, e para duas situações difíceis (um erro e um conflito em equipa), escreva Situação, Tarefa, Acção e Resultado em três a quatro linhas.
3. **Simule com IA (7 min).** Use a instrução-modelo e responda, por escrito ou em voz alta, a pelo menos quatro perguntas. Registe o que a IA indicou como em falta.
4. **Prepare três perguntas para o recrutador (2 min).**
5. **Grave uma resposta (1 min).** Grave no telemóvel a resposta à pergunta «Fale-me de si», em menos de dois minutos, e oiça-a.

**Critérios de qualidade.** A preparação está concluída quando: tem cinco histórias com as quatro partes do STAR; pelo menos três têm um resultado com número; respondeu a quatro perguntas simuladas; tem três perguntas para o recrutador; e a apresentação dura menos de dois minutos.$md$, 20),
('a1f0c0de-0000-4000-8000-000000000217', 'a1f0c0de-0000-4000-8000-000000000105', 3, 'Estudo de Caso e Avaliação', 'quiz', null, 8);

insert into public.quiz_questions (lesson_id, position, prompt, options, correct_index, explanation) values
('a1f0c0de-0000-4000-8000-000000000217', 1,
 'Porque teve a segunda resposta da Amina mais sucesso do que a primeira?',
 array['Era mais curta.', 'Descrevia uma situação real, a sua acção e o resultado.', 'Usava mais adjectivos.', 'Foi dita com mais confiança.'],
 1, 'O recrutador procura provas. Uma história com resultado demonstra a competência.'),

('a1f0c0de-0000-4000-8000-000000000217', 2,
 'O que significa a letra «A» no método STAR?',
 array['Avaliação.', 'Acção: o que o candidato fez, concretamente.', 'Ambiente.', 'Aprendizagem.'],
 1, 'Situação, Tarefa, Acção, Resultado. A acção é a parte que mostra a competência.'),

('a1f0c0de-0000-4000-8000-000000000217', 3,
 'Numa dinâmica de grupo, o que é normalmente avaliado?',
 array['Quem fala mais alto.', 'Comunicação, colaboração e forma de resolver o desafio em equipa.', 'Quem termina primeiro.', 'A roupa dos candidatos.'],
 1, 'A dinâmica observa comportamentos de equipa: ouvir, contribuir e ajudar o grupo a chegar a uma solução.'),

('a1f0c0de-0000-4000-8000-000000000217', 4,
 'O recrutador faz uma pergunta técnica a que o Délcio não sabe responder. O que deve fazer?',
 array['Inventar uma resposta.', 'Mudar de assunto.', 'Dizer que não sabe e explicar como procuraria a resposta.', 'Ficar em silêncio.'],
 2, 'Honestidade e capacidade de resolver problemas valem mais do que uma resposta inventada.'),

('a1f0c0de-0000-4000-8000-000000000217', 5,
 'Qual é a melhor preparação na véspera de uma entrevista?',
 array['Não preparar, para parecer natural.', 'Pesquisar a empresa, rever o CV e o anúncio e preparar histórias STAR.', 'Decorar respostas da internet.', 'Preparar apenas a pergunta sobre o salário.'],
 1, 'A preparação liga o que a empresa procura às provas do candidato.'),

('a1f0c0de-0000-4000-8000-000000000217', 6,
 'Que pergunta é mais adequada para fazer no fim da primeira entrevista?',
 array['«Quanto vou ganhar?»', '«Quantos dias de férias tenho?»', '«Quais são as próximas etapas do processo?»', '«Posso chegar mais tarde?»'],
 2, 'Mostra interesse no processo. As condições são discutidas na fase de proposta.'),

('a1f0c0de-0000-4000-8000-000000000217', 7,
 'Como deve usar a IA para preparar uma entrevista?',
 array['Pedir respostas e decorá-las palavra por palavra.', 'Usar a IA como simulador: responder com os seus exemplos e pedir comentários.', 'Pedir à IA exemplos mais impressionantes do que os seus.', 'Usar a IA durante um teste online não autorizado.'],
 1, 'A IA ajuda a praticar. As respostas têm de ser suas e verdadeiras.'),

('a1f0c0de-0000-4000-8000-000000000217', 8,
 'Durante um teste online de raciocínio, as instruções proíbem ferramentas externas. A Amina pensa usar a IA noutra janela. Qual é a consequência provável?',
 array['Nenhuma, ninguém nota.', 'É fraude e pode eliminar a candidatura.', 'Melhora a classificação sem riscos.', 'É permitido se for só numa pergunta.'],
 1, 'Respeitar as regras do teste é uma questão de integridade, e muitas plataformas detectam comportamentos irregulares.'),

('a1f0c0de-0000-4000-8000-000000000217', 9,
 'Quanto tempo deve durar, em geral, uma resposta STAR?',
 array['Dez segundos.', 'Entre um e dois minutos.', 'Cinco minutos.', 'O tempo que for preciso.'],
 1, 'Tempo suficiente para a situação, a acção e o resultado, sem perder a atenção do recrutador.'),

('a1f0c0de-0000-4000-8000-000000000217', 10,
 'O que deve fazer depois da entrevista?',
 array['Ligar no dia seguinte a pedir o resultado.', 'Enviar, no mesmo dia, uma mensagem curta de agradecimento.', 'Publicar nas redes sociais como correu.', 'Nada.'],
 1, 'Um agradecimento breve deixa uma boa última impressão.');

insert into public.course_modules (id, course_id, position, title, objective)
values ('a1f0c0de-0000-4000-8000-000000000106', 'a1f0c0de-0000-4000-8000-000000000001', 6, 'Integração no Local de Trabalho',
$md$Conseguir o estágio é o início, não o fim. As primeiras semanas definem a forma como o novo colaborador é visto e muitas vezes se o estágio se transforma em emprego. Este módulo cobre o que confirmar antes de começar, a comunicação profissional, a relação com o responsável, o feedback e as regras de utilização da IA na empresa.

Objectivos de aprendizagem. No final do módulo, o formando será capaz de:
– identificar as condições a confirmar antes de iniciar um estágio ou emprego;
– comunicar de forma profissional por e-mail, mensagem e em reuniões;
– gerir compromissos, pedir ajuda e receber feedback;
– aplicar as regras da empresa sobre a utilização de IA e a protecção de informação.

Estrutura: uma leitura (10 min), um exercício prático (15 min) e um estudo de caso com avaliação (10 questões, 8 min). Duração estimada: 35 minutos.$md$);

insert into public.course_lessons (id, module_id, position, title, lesson_type, body, duration_minutes)
values
('a1f0c0de-0000-4000-8000-000000000218', 'a1f0c0de-0000-4000-8000-000000000106', 1, 'Os Primeiros 30 Dias', 'text',
$md$### O estágio que virou contrato

O Délcio começou o estágio de seis meses na empresa de telecomunicações numa segunda-feira. Na primeira semana, apontou num caderno o nome de cada colega e o que fazia. Quando não percebia uma tarefa, perguntou no próprio dia, em vez de esperar. Na terceira semana, enganou-se na configuração de um equipamento; informou o responsável de imediato, ajudou a corrigir e escreveu os passos para não repetir o erro.

No fim do estágio, o responsável não destacou o conhecimento técnico. Destacou que o Délcio «cumpria o que dizia, avisava quando havia problemas e aprendia depressa». Recebeu uma proposta de contrato.

### Antes de começar: o que confirmar

Antes do primeiro dia, confirme por escrito:

- **função e tarefas** principais;
- **duração** do estágio ou do contrato e data de início;
- **horário** e local de trabalho;
- **subsídio ou salário**, data de pagamento e descontos;
- **responsável directo** ou supervisor;
- **documentos** a entregar no primeiro dia.

Leia o contrato ou o acordo de estágio antes de assinar e esclareça as dúvidas. Os direitos e deveres no trabalho estão definidos na Lei do Trabalho e no próprio contrato; em caso de dúvida, confirme junto dos recursos humanos ou de uma fonte oficial.

### Comunicação profissional

- **E-mail:** assunto claro, saudação, mensagem curta com o pedido ou a informação, despedida e nome. Releia antes de enviar.
- **Mensagens (Teams, WhatsApp de trabalho):** escrita completa, sem abreviaturas informais, dentro do horário de trabalho, salvo urgência.
- **Reuniões:** chegue a horas, tome notas e confirme no fim o que lhe cabe fazer e até quando.

### Compromissos, erros e pedidos de ajuda

Três hábitos constroem confiança rapidamente:

1. **Cumprir prazos, ou avisar antes.** Se um prazo está em risco, informe o responsável antes de o falhar, com uma proposta.
2. **Assumir erros cedo.** Um erro comunicado de imediato resolve-se; um erro escondido cresce.
3. **Perguntar bem.** Antes de perguntar, tente perceber sozinho durante algum tempo. Depois, pergunte com contexto: o que tentou e onde ficou bloqueado.

### Receber feedback

O feedback é informação para melhorar, não um ataque pessoal. Oiça até ao fim, agradeça, pergunte um exemplo concreto se não perceber e combine o que vai mudar. Peça feedback ao responsável ao fim de 30 dias, se ninguém o oferecer.

### Utilizar a IA neste passo

No local de trabalho, a pergunta já não é se pode usar IA, mas **qual e como**. Na primeira semana, pergunte: «Que ferramentas de IA a empresa autoriza e quais são as regras?» Depois:

- use apenas as ferramentas autorizadas para assuntos de trabalho;
- não introduza dados de clientes, colegas ou documentos internos em contas pessoais;
- reveja tudo o que a IA produzir antes de enviar, porque a responsabilidade é sua;
- declare o uso de IA quando a empresa o exigir.

Usada assim, a IA ajuda a aprender mais depressa: resumir documentos internos com a ferramenta da empresa, preparar a primeira versão de um e-mail ou explicar um termo técnico. Modelo de instrução, numa ferramenta autorizada:

> Sou estagiário na área de \[área\]. Explique, em linguagem simples, o que significa \[termo ou processo\] e dê um exemplo prático. Indique o que devo confirmar com o meu responsável.

### A ideia a reter

> **Nas primeiras semanas, a confiança conta mais do que o conhecimento.** Cumprir o que diz, avisar cedo e aprender depressa é o que transforma um estágio numa carreira.$md$, 10),
('a1f0c0de-0000-4000-8000-000000000219', 'a1f0c0de-0000-4000-8000-000000000106', 2, 'Exercício Prático: O Seu Plano para os Primeiros 30 Dias', 'text',
$md$1. **Lista de confirmação (3 min).** Escreva as seis condições a confirmar antes de começar e, para cada uma, a pergunta que faria aos recursos humanos.
2. **Plano semanal (5 min).** Para as semanas 1 a 4, escreva um objectivo: por exemplo, semana 1 — conhecer a equipa e as ferramentas; semana 2 — concluir a primeira tarefa sem ajuda; semana 3 — propor uma melhoria simples; semana 4 — pedir feedback.
3. **E-mail de apresentação (4 min).** Redija um e-mail curto a apresentar-se à equipa no primeiro dia. Pode usar a IA para a primeira versão e reescrevê-lo com as suas palavras.
4. **Regras de IA (3 min).** Escreva a pergunta que fará sobre as ferramentas de IA autorizadas e três regras que vai aplicar.

**Critérios de qualidade.** O plano está pronto quando: as seis condições têm uma pergunta associada; cada semana tem um objectivo concreto; o e-mail tem assunto, saudação, apresentação em até cinco linhas e despedida; e as três regras de IA referem ferramentas autorizadas, protecção de informação e revisão.$md$, 15),
('a1f0c0de-0000-4000-8000-000000000220', 'a1f0c0de-0000-4000-8000-000000000106', 3, 'Estudo de Caso e Avaliação', 'quiz', null, 8);

insert into public.quiz_questions (lesson_id, position, prompt, options, correct_index, explanation) values
('a1f0c0de-0000-4000-8000-000000000220', 1,
 'O que destacou o responsável do Délcio no fim do estágio?',
 array['O conhecimento técnico avançado.', 'Cumprir o que dizia, avisar quando havia problemas e aprender depressa.', 'Trabalhar sempre ao fim-de-semana.', 'Nunca fazer perguntas.'],
 1, 'No início da carreira, a fiabilidade e a capacidade de aprender pesam tanto como o conhecimento.'),

('a1f0c0de-0000-4000-8000-000000000220', 2,
 'Qual destes elementos deve confirmar por escrito antes de começar um estágio?',
 array['A cor da farda dos colegas.', 'O subsídio ou salário, o horário e a duração.', 'Os planos de férias do responsável.', 'Nada, confirma-se depois.'],
 1, 'Condições confirmadas por escrito evitam mal-entendidos.'),

('a1f0c0de-0000-4000-8000-000000000220', 3,
 'O Délcio percebe que não vai cumprir um prazo. O que deve fazer?',
 array['Esperar que ninguém repare.', 'Avisar o responsável antes do prazo, com uma proposta.', 'Entregar o trabalho incompleto sem dizer nada.', 'Pedir a um colega que o faça.'],
 1, 'Avisar cedo permite ajustar planos e mantém a confiança.'),

('a1f0c0de-0000-4000-8000-000000000220', 4,
 'Na terceira semana, a Amina comete um erro num relatório já enviado. Qual é a atitude certa?',
 array['Esconder o erro.', 'Culpar o sistema.', 'Informar de imediato, ajudar a corrigir e evitar que se repita.', 'Esperar que alguém o descubra.'],
 2, 'Um erro comunicado cedo resolve-se; escondido, cresce.'),

('a1f0c0de-0000-4000-8000-000000000220', 5,
 'Qual é a melhor forma de pedir ajuda?',
 array['Perguntar antes de tentar.', 'Explicar o que tentou e onde ficou bloqueado.', 'Nunca perguntar, para não parecer fraco.', 'Perguntar a toda a equipa ao mesmo tempo.'],
 1, 'Uma pergunta com contexto mostra esforço e poupa tempo a quem ajuda.'),

('a1f0c0de-0000-4000-8000-000000000220', 6,
 'O responsável diz à Amina que os relatórios dela têm demasiados pormenores. O que deve fazer?',
 array['Defender-se e explicar que está certa.', 'Ouvir, agradecer, pedir um exemplo e combinar o que vai mudar.', 'Ignorar o comentário.', 'Queixar-se aos colegas.'],
 1, 'Feedback é informação para melhorar. Pedir um exemplo ajuda a perceber o que mudar.'),

('a1f0c0de-0000-4000-8000-000000000220', 7,
 'Qual destas mensagens de trabalho é mais adequada?',
 array['«Bom dia, já mandei aquilo.»', '«Bom dia, Sr. Tembe. Enviei o relatório semanal por e-mail. Fico à disposição para qualquer dúvida.»', '«mandei ok»', 'Um áudio de cinco minutos.'],
 1, 'Clara, completa e identifica o que foi feito.'),

('a1f0c0de-0000-4000-8000-000000000220', 8,
 'No primeiro dia, o que deve perguntar sobre a IA?',
 array['Se pode usar o ChatGPT pessoal para tudo.', 'Que ferramentas de IA a empresa autoriza e quais são as regras.', 'Nada; a IA não é assunto de trabalho.', 'Se a IA pode fazer o seu trabalho.'],
 1, 'Conhecer as ferramentas autorizadas e as regras evita riscos para a informação da empresa.'),

('a1f0c0de-0000-4000-8000-000000000220', 9,
 'O Délcio quer usar a IA para resumir um documento interno. A empresa tem uma ferramenta aprovada. O que deve fazer?',
 array['Usar a sua conta pessoal, porque é mais rápida.', 'Usar a ferramenta aprovada e rever o resumo antes de o partilhar.', 'Copiar o documento para várias ferramentas e comparar.', 'Pedir a um amigo que o resuma.'],
 1, 'A ferramenta aprovada protege a informação; a revisão garante a qualidade.'),

('a1f0c0de-0000-4000-8000-000000000220', 10,
 'Ao fim de 30 dias, ninguém deu feedback ao Délcio. O que é adequado?',
 array['Assumir que está tudo bem.', 'Pedir ao responsável uma conversa curta sobre o que está a correr bem e o que melhorar.', 'Procurar outro estágio.', 'Perguntar aos colegas o que pensam dele.'],
 1, 'Pedir feedback mostra iniciativa e permite corrigir cedo.');

-- Summary and version.
update public.courses
set summary = $txt$Formação para a entrada no mercado de trabalho: autoconhecimento profissional, inteligência artificial, CV, candidaturas, entrevistas e integração no local de trabalho.
Disponíveis: Módulos 1 a 6.
Duração estimada: 30 a 45 minutos por módulo.$txt$,
    version = version + 1
where id = 'a1f0c0de-0000-4000-8000-000000000001';

insert into public.course_completion_history (user_id, course_id, course_version, completed_at)
select cc.user_id, cc.course_id, cc.course_version, cc.completed_at
from public.course_completions cc
join public.courses c on c.id = cc.course_id
where cc.course_id = 'a1f0c0de-0000-4000-8000-000000000001' and cc.course_version < c.version
on conflict (user_id, course_id, course_version) do nothing;

delete from public.course_completions cc
using public.courses c
where c.id = cc.course_id and cc.course_id = 'a1f0c0de-0000-4000-8000-000000000001' and cc.course_version < c.version;
