-- Handson · Learning · Preparação para o Trabalho, Módulo 2 (content and completions)
--
-- Adds module 2, "Inteligência Artificial no Contexto Profissional": three
-- readings, a practical exercise and a 10-question case study (course pass
-- mark 80% = 8 of 10). The course becomes one badge for the whole course.
--
-- Course version 1 -> 2. Students who completed version 1 (module 1 only) keep
-- every lesson they finished; their completion record moves to
-- course_completion_history, so the course shows as in progress until they
-- finish module 2. Nothing is deleted without a copy.
--
-- Requires 20261130000100_lms_course_wording.sql.

-- 1. History of completions of earlier course versions (administrators only).
create table public.course_completion_history (
  user_id         uuid not null references auth.users (id) on delete cascade,
  course_id       uuid not null references public.courses (id) on delete cascade,
  course_version  integer not null,
  completed_at    timestamptz not null,
  archived_at     timestamptz not null default now(),
  primary key (user_id, course_id, course_version)
);
comment on table public.course_completion_history is 'Completions of earlier course versions, kept when a course gains content and its version is raised.';

alter table public.course_completion_history enable row level security;
revoke all on public.course_completion_history from anon, authenticated;
grant select on public.course_completion_history to authenticated;
create policy "Admins can read completion history" on public.course_completion_history
  for select to authenticated using (public.is_admin());

-- 2. Module 2.
insert into public.course_modules (id, course_id, position, title, objective)
values ('a1f0c0de-0000-4000-8000-000000000102', 'a1f0c0de-0000-4000-8000-000000000001', 2, 'Inteligência Artificial no Contexto Profissional',
$md$A maioria dos jovens já usa o ChatGPT ou ferramentas semelhantes, para tirar dúvidas, fazer trabalhos ou por curiosidade. Poucos sabem utilizá-las como ferramenta de trabalho. Este módulo explica porque é que essa diferença conta no mercado de trabalho, como a IA funciona, que ferramentas e licenças as empresas utilizam, o que são agentes de IA, onde a IA falha e como utilizá-la de forma eficaz e responsável.

Objectivos de aprendizagem. No final do módulo, o formando será capaz de:
– explicar porque é que saber utilizar a IA é hoje uma competência profissional;
– descrever o que a IA generativa faz e distinguir versões gratuitas, pagas e empresariais;
– explicar o que é um agente de IA e porque exige supervisão humana;
– identificar os principais limites e riscos da IA;
– formular instruções claras, verificar o conteúdo produzido e proteger a informação.

Estrutura: três leituras, um exercício prático e um estudo de caso com avaliação. Duração estimada: 45 minutos.$md$);

insert into public.course_lessons (id, module_id, position, title, lesson_type, body, duration_minutes)
values
('a1f0c0de-0000-4000-8000-000000000204', 'a1f0c0de-0000-4000-8000-000000000102', 1, 'Porque é que a IA Faz Parte da Sua Preparação Profissional', 'text',
$md$### Duas respostas, a mesma pergunta

São onze da noite. A Amina, finalista de Contabilidade, tem o ChatGPT aberto no telemóvel. Durante o dia, perguntou-lhe uma receita de matapa, pediu ajuda com um exercício de estatística e pediu-lhe uma legenda para uma fotografia. Usa-o todos os dias, como quem usa o WhatsApp.

Uma semana depois, numa entrevista para um estágio em auditoria, a recrutadora faz uma pergunta que ela não esperava:

— Como utiliza ferramentas de inteligência artificial no seu trabalho?

A Amina hesita.

— Uso o ChatGPT para tirar dúvidas.

A mesma pergunta foi feita ao candidato seguinte.

— Usei-o para preparar a primeira versão de um relatório da associação de estudantes. Depois, confirmei os números com os extractos bancários, porque a IA às vezes inventa dados. Nunca coloco lá informação dos membros.

Os dois candidatos usam a mesma ferramenta. Só um demonstrou que sabe trabalhar com ela.

### O trabalho já mudou antes

Não é a primeira vez que isto acontece. A calculadora, o computador, a internet e o e-mail mudaram a forma de trabalhar. Em cada mudança, quem aprendeu a usar bem a nova ferramenta passou a fazer mais, mais depressa e com mais qualidade. Saber usar o Excel deixou de ser uma vantagem e passou a ser um requisito.

Com a inteligência artificial está a acontecer o mesmo, mas mais depressa. Empresas e organizações, também em Moçambique, já a utilizam para redigir documentos, analisar informação, atender clientes e apoiar processos de recrutamento. Os recrutadores começam a perguntar por ela, tal como perguntam pelo Excel.

É por isso que este módulo faz parte do curso. Não se trata de tecnologia pela tecnologia. A IA é uma ferramenta que vai encontrar no local de trabalho, e é também a ferramenta que vai usar nos próximos módulos para melhorar o CV, analisar vagas e preparar entrevistas.

### O que é, na prática, a IA generativa

Imagine um assistente muito rápido, que leu milhões de textos e responde a qualquer pergunta em segundos. Escreve bem, organiza ideias e nunca se cansa. Mas tem um defeito importante: **nunca diz «não sei».** Quando não tem a resposta, produz a resposta que lhe parece mais provável, com a mesma confiança.

É assim que funcionam o ChatGPT, o Microsoft Copilot, o Google Gemini e o Claude. Aprenderam com grandes volumes de texto e prevêem a resposta mais provável. Não consultam uma base de factos verificados.

É útil para:

- **redigir** primeiras versões de e-mails, relatórios e resumos;
- **resumir** documentos longos;
- **explicar** temas técnicos em linguagem simples;
- **organizar** ideias e planos de trabalho;
- **praticar**, por exemplo simulando uma entrevista.

Na próxima lição, vê como estas ferramentas funcionam dentro das empresas. Na seguinte, onde falham e como utilizá-las com critério.$md$, 7),
('a1f0c0de-0000-4000-8000-000000000205', 'a1f0c0de-0000-4000-8000-000000000102', 2, 'A IA no Local de Trabalho: Ferramentas, Licenças e Agentes', 'text',
$md$### Da aplicação no telemóvel ao sistema da empresa

No primeiro dia de estágio numa empresa de telecomunicações, o Délcio recebe o computador de trabalho. Ao abrir o Word, aparece um botão que não conhecia: Copilot. No Teams, a reunião da manhã já tem um resumo automático, com as decisões e as tarefas de cada pessoa. O colega ao lado explica:

— Aqui usamos a IA da empresa. O ChatGPT pessoal não se usa para trabalho.

O Délcio percebe que a IA no trabalho não é a mesma coisa que a IA no telemóvel.

### Versões gratuitas, pagas e empresariais

As principais ferramentas existem em três níveis:

- **Gratuito.** Versões abertas a qualquer pessoa, como o ChatGPT, o Gemini, o Copilot ou o Claude, com limites de utilização. São adequadas para aprender e para uso pessoal. As conversas podem ser guardadas e usadas pelo fornecedor, conforme as definições da conta.
- **Pago individual.** Subscrições mensais, como o ChatGPT Plus, o Gemini Advanced ou o Claude Pro, com modelos mais capazes, mais utilizações, análise de ficheiros e criação de imagens. Dão mais controlo, mas continuam a ser contas pessoais.
- **Empresarial.** Licenças contratadas pela organização, como o Microsoft 365 Copilot, o ChatGPT Enterprise ou o Gemini para Google Workspace. Em regra, estes contratos garantem que a informação da empresa fica protegida e não é usada para treinar os modelos, e permitem à empresa controlar quem usa o quê.

A diferença mais importante não é a qualidade da resposta, é **onde vão parar os dados.** Uma conversa numa conta pessoal gratuita não tem as mesmas garantias que uma conta empresarial. Por isso, muitas organizações autorizam apenas as ferramentas que contrataram e proíbem as restantes para assuntos de trabalho.

### A IA dentro das ferramentas de todos os dias

Cada vez mais, a IA não está numa aplicação separada. Está dentro das ferramentas que já usa:

- no **Word** e no **Google Docs**, para redigir e rever;
- no **Excel**, para analisar dados e criar fórmulas;
- no **Outlook** e no **Gmail**, para resumir conversas e preparar respostas;
- no **Teams** e no **Google Meet**, para transcrever reuniões e listar tarefas;
- em **sistemas de recrutamento**, que ajudam a fazer a triagem de candidaturas, por exemplo comparando o CV com os requisitos da vaga.

Além do texto, há IA que transcreve áudio, traduz, cria imagens e apresentações e escreve código.

### Agentes: a IA que executa tarefas

Até aqui, a IA responde. Um **agente de IA** vai mais longe: recebe um objectivo e executa vários passos para o cumprir. Pode pesquisar informação, preencher formulários, enviar e-mails, organizar ficheiros ou actualizar uma folha de cálculo, ligando-se a outras aplicações.

Por exemplo, um agente pode receber a instrução «Prepare o relatório semanal de vendas e envie-o à equipa». Recolhe os dados, cria o documento e envia o e-mail.

Isto aumenta muito a produtividade, mas muda a responsabilidade. Um chat que erra produz um texto errado, que pode corrigir. Um agente que erra **pode enviar o e-mail errado à pessoa errada.** Por isso, no trabalho, os agentes funcionam com permissões definidas pela empresa e com supervisão humana, sobretudo antes de acções que não podem ser desfeitas.

### O que isto significa para si

Num processo de recrutamento, não lhe vão perguntar se conhece o ChatGPT. Vão perceber se sabe:

- que ferramentas são permitidas e porquê;
- usar a IA dentro das ferramentas de trabalho;
- supervisionar o que a IA faz em seu nome.

No primeiro dia de qualquer trabalho, pergunte: **«Que ferramentas de IA a empresa autoriza e quais são as regras?»** É uma pergunta que demonstra maturidade profissional.$md$, 8),
('a1f0c0de-0000-4000-8000-000000000206', 'a1f0c0de-0000-4000-8000-000000000102', 3, 'Utilizar a IA com Critério: Limites, Riscos e Boas Práticas', 'text',
$md$### O artigo que não existia

O Délcio pediu à IA a lei moçambicana sobre contratos de estágio e recebeu uma resposta detalhada, com o número da lei e do artigo. Copiou-a para um trabalho. O professor devolveu-o: o artigo citado não existia. A resposta parecia certa. Não estava.

### Os limites da IA

1. **Alucinações.** A IA pode inventar factos, leis, números ou fontes, com total confiança, como aconteceu ao Délcio.
2. **Conhecimento com data limite.** Cada modelo aprendeu até uma determinada data. Pode desconhecer leis recentes, preços actuais ou vagas abertas, a menos que esteja ligado à internet, e mesmo assim pode errar.
3. **Falta de contexto.** A IA não conhece a sua empresa, os seus clientes nem a realidade do seu bairro. Sem contexto, dá respostas genéricas.
4. **Enviesamentos.** A IA aprendeu com textos escritos por pessoas, incluindo os seus preconceitos. Pode reproduzir estereótipos sobre género, origem ou idade, por exemplo ao sugerir que certas funções são «para homens». As respostas devem ser lidas com sentido crítico.
5. **Direitos de autor e originalidade.** Texto ou imagens gerados podem reproduzir trabalho de outras pessoas. Apresentar conteúdo gerado como totalmente seu, num trabalho académico ou profissional, pode ser plágio.
6. **Dependência.** Quem entrega todo o pensamento à IA deixa de praticar a escrita, o cálculo e a análise. A IA deve acelerar o seu trabalho, não substituir o seu raciocínio.

### Um risco novo para quem procura emprego

A IA também é usada para enganar. Há anúncios de vagas falsas bem escritos, mensagens que imitam empresas conhecidas e até áudios e vídeos falsos que imitam pessoas reais (*deepfakes*). Um sinal de alerta clássico: **uma «vaga» que pede pagamento** para inscrição, formação ou exame médico. Desconfie sempre e confirme a vaga no site ou nos canais oficiais da empresa.

### A qualidade da resposta depende da qualidade da instrução

Quem pergunta «melhora o meu CV» recebe uma resposta genérica. Quem dá contexto recebe uma resposta útil. Uma boa instrução tem quatro elementos:

1. **Função:** «Actue como recrutador de um banco em Maputo.»
2. **Tarefa:** «Indique quais destas frases do meu CV são genéricas.»
3. **Contexto:** «Sou finalista de Contabilidade e procuro um estágio em auditoria.»
4. **Formato e limites:** «Responda em três pontos. Não acrescente experiência que eu não tenho.»

A diferença entre usar a IA e saber usá-la começa aqui.

### A lista de clientes

Num primeiro dia de estágio, uma colega do Délcio copiou a lista de clientes da empresa, com nomes e telefones, para uma ferramenta pública de IA, para a organizar mais depressa. Não sabia que o que se escreve nestas ferramentas pode ser guardado pelo fornecedor. A empresa considerou-o uma falha grave de confidencialidade.

### As regras da utilização responsável

1. **Use as ferramentas autorizadas.** No trabalho, use a IA que a empresa contratou e siga as suas regras.
2. **Proteja a informação.** Nunca introduza dados pessoais de terceiros, dados de clientes ou documentos internos numa conta pessoal ou numa ferramenta não autorizada.
3. **Verifique sempre** factos, números, nomes e fontes antes de usar uma resposta.
4. **Supervisione os agentes.** Confirme o que um agente vai fazer antes de acções que não podem ser desfeitas, como enviar, pagar ou apagar.
5. **Assuma a responsabilidade.** O que envia ou entrega é seu, mesmo que tenha sido a IA a escrever.

### A ideia a reter

Voltemos à entrevista da Amina. O outro candidato não sabia mais de tecnologia do que ela. Sabia três coisas: **orientar a ferramenta, verificar o resultado e proteger a informação.**

> **A IA não substitui o profissional. Mas o profissional que sabe usar a IA, com as ferramentas certas e com critério, tem vantagem sobre o que não sabe.**

Saber usar a IA com critério é hoje uma competência profissional, tal como saber escrever um e-mail ou usar o Excel. É essa competência que vai praticar no exercício seguinte e aplicar em todos os módulos deste curso.$md$, 8),
('a1f0c0de-0000-4000-8000-000000000207', 'a1f0c0de-0000-4000-8000-000000000102', 4, 'Exercício Prático: Análise do Mapa de Competências com IA', 'text',
$md$É agora a sua vez de responder à pergunta da recrutadora com um exemplo concreto. Neste exercício, utiliza uma ferramenta de IA gratuita para rever o mapa de competências do Módulo 1. Pode usar o ChatGPT, o Microsoft Copilot, o Google Gemini ou o Claude, no telemóvel ou no computador.

### Passo 1 — Prepare a informação (2 minutos)

Copie os seus três pontos fortes e as respectivas provas. Retire o seu nome, telefone e quaisquer dados de outras pessoas.

### Passo 2 — Escreva a instrução (3 minutos)

Use os quatro elementos da lição anterior. Pode partir deste modelo e adaptá-lo:

> Actue como recrutador de [sector] em Moçambique. Sou [curso ou situação] e procuro [tipo de oportunidade] na área de [área]. Analise estes três pontos fortes e as respectivas provas. Para cada um, indique se a prova convence um recrutador e o que falta. Não invente experiência. Responda em três parágrafos curtos.

### Passo 3 — Avalie a resposta (5 minutos)

Para cada sugestão, responda:

1. É verdadeira em relação à minha experiência?
2. É específica, ou podia aplicar-se a qualquer candidato?
3. Acrescentou algo que eu não fiz?

Rejeite qualquer sugestão que acrescente experiência, números ou responsabilidades que não tem.

### Passo 4 — Peça uma segunda versão (3 minutos)

Melhore a instrução com base no que faltou, por exemplo: «Seja mais directo» ou «Foque-se apenas no ponto forte 2». Compare as duas respostas.

### Passo 5 — Actualize o seu mapa (2 minutos)

Reescreva as provas com as suas palavras, mantendo apenas as melhorias verdadeiras.

### Critérios de qualidade

O exercício está concluído quando:

- a instrução tem função, tarefa, contexto, formato e limites;
- não partilhou dados pessoais seus nem de terceiros;
- rejeitou pelo menos uma sugestão inexacta ou genérica, ou confirmou que todas eram verdadeiras;
- o mapa final está escrito por si e contém apenas factos verificáveis.

Quando terminar, marque a lição como concluída e passe ao estudo de caso.$md$, 15),
('a1f0c0de-0000-4000-8000-000000000208', 'a1f0c0de-0000-4000-8000-000000000102', 5, 'Estudo de Caso e Avaliação', 'quiz', null, 7);

insert into public.quiz_questions (lesson_id, position, prompt, options, correct_index, explanation) values
('a1f0c0de-0000-4000-8000-000000000208', 1,
 'A Amina pediu à IA um resumo da lei laboral moçambicana sobre estágios. A resposta cita um artigo e um número de lei com precisão aparente. O que deve fazer antes de usar esta informação?',
 array['Usá-la, porque a resposta é detalhada.', 'Confirmar o artigo e a lei numa fonte oficial.', 'Pedir à IA que confirme a própria resposta.', 'Usá-la, desde que não a partilhe com ninguém.'],
 1, 'A IA pode inventar referências com total confiança. Pedir-lhe que se confirme não é verificação. Só uma fonte oficial confirma uma lei.'),

('a1f0c0de-0000-4000-8000-000000000208', 2,
 'Qual destas instruções produz a resposta mais útil?',
 array['«Melhora o meu CV.»', '«Escreve um CV profissional para mim.»', '«Actue como recrutador de um banco em Maputo. Indique quais destas frases do meu CV são genéricas e porquê. Não acrescente experiência.»', '«Diz-me se o meu CV está bom.»'],
 2, 'Tem função, tarefa, contexto e um limite claro. As outras deixam a IA adivinhar o que se pretende.'),

('a1f0c0de-0000-4000-8000-000000000208', 3,
 'O Délcio, estagiário numa empresa de tecnologia, quer organizar a lista de clientes da empresa, com nomes e contactos, numa ferramenta pública de IA. O que deve fazer?',
 array['Usar a ferramenta, porque poupa tempo.', 'Usar a ferramenta e apagar a conversa no fim.', 'Não introduzir estes dados e perguntar ao responsável que ferramentas a empresa autoriza.', 'Usar a ferramenta só para metade da lista.'],
 2, 'Dados de clientes são informação confidencial. O que é introduzido numa ferramenta pública pode ser guardado pelo fornecedor, e apagar a conversa não o garante.'),

('a1f0c0de-0000-4000-8000-000000000208', 4,
 'A IA sugeriu à Amina acrescentar ao CV «experiência em auditoria externa», que ela nunca teve. Qual é o risco principal?',
 array['O CV fica demasiado longo.', 'A informação falsa pode ser descoberta numa entrevista ou verificação e destruir a confiança do recrutador.', 'O recrutador pode não conhecer o termo.', 'Nenhum, se a frase estiver bem escrita.'],
 1, 'A responsabilidade pelo conteúdo é sempre do candidato. Uma afirmação falsa, mesmo sugerida pela IA, compromete toda a candidatura.'),

('a1f0c0de-0000-4000-8000-000000000208', 5,
 'Um recrutador recebe vinte cartas de apresentação quase iguais: «Sou uma pessoa dinâmica e apaixonada, pronta para novos desafios.» O que é mais provável?',
 array['Valoriza a boa escrita.', 'Reconhece texto genérico, provavelmente gerado sem revisão, e passa à candidatura seguinte.', 'Convoca todos para entrevista.', 'Escolhe a carta mais longa.'],
 1, 'Texto gerado sem adaptação é genérico e repetitivo. Só provas concretas e específicas distinguem um candidato.'),

('a1f0c0de-0000-4000-8000-000000000208', 6,
 'Na entrevista, a recrutadora perguntou à Amina como utiliza a IA no trabalho. Qual destas respostas demonstra melhor a competência profissional?',
 array['«Uso o ChatGPT para tirar dúvidas.»', '«Não uso, prefiro fazer tudo sozinha.»', '«Usei-a para preparar a primeira versão de um relatório, confirmei os números nos documentos originais e não introduzi dados pessoais.»', '«Uso-a para fazer os meus trabalhos mais depressa.»'],
 2, 'A competência não está em usar a ferramenta, mas em orientá-la, verificar o resultado e proteger a informação.'),

('a1f0c0de-0000-4000-8000-000000000208', 7,
 'A instituição de ensino do Délcio proíbe o uso de IA num trabalho de avaliação. Ele acha que ninguém vai notar. Qual é a atitude profissional?',
 array['Usar a IA, porque é difícil de detectar.', 'Usar a IA e reescrever algumas frases.', 'Respeitar a regra e usar a IA apenas onde é permitido, declarando-a quando exigido.', 'Usar a IA e pedir a um colega que reveja.'],
 2, 'Respeitar as regras sobre IA é uma questão de integridade. As empresas aplicam o mesmo princípio às suas próprias regras.'),

('a1f0c0de-0000-4000-8000-000000000208', 8,
 'A Amina usou a IA para preparar respostas para uma entrevista. Qual é a melhor forma de o fazer?',
 array['Memorizar as respostas da IA palavra por palavra.', 'Pedir à IA perguntas prováveis, responder com os seus próprios exemplos e pedir comentários.', 'Levar as respostas impressas para a entrevista.', 'Pedir à IA que invente exemplos mais impressionantes.'],
 1, 'Como simulador, a IA ajuda a praticar. As respostas têm de assentar nas suas experiências reais, porque o recrutador vai pedir pormenores.'),

('a1f0c0de-0000-4000-8000-000000000208', 9,
 'No estágio, o Délcio precisa de resumir um relatório interno. A empresa tem licença do Microsoft 365 Copilot. Ele prefere a sua conta pessoal do ChatGPT, porque já está habituado. O que deve fazer?',
 array['Usar a conta pessoal, porque a qualidade é semelhante.', 'Usar o Copilot da empresa, porque é a ferramenta autorizada e protege a informação interna.', 'Usar as duas e escolher o melhor resultado.', 'Copiar o relatório para a conta pessoal e apagar a conversa a seguir.'],
 1, 'A diferença está na protecção dos dados. Uma licença empresarial tem garantias que uma conta pessoal não oferece, e usar ferramentas não autorizadas pode violar as regras da empresa.'),

('a1f0c0de-0000-4000-8000-000000000208', 10,
 'Um agente de IA está configurado para responder automaticamente a e-mails de clientes. O que é mais importante?',
 array['Deixar o agente funcionar sem intervenção, para poupar tempo.', 'Definir limites claros e rever as respostas antes de acções sensíveis, como compromissos com clientes.', 'Desligar o agente sempre que houver muitos e-mails.', 'Pedir ao agente que avalie o seu próprio trabalho.'],
 1, 'Um agente executa acções reais. A supervisão humana e as permissões definidas evitam erros com consequências para a empresa e para os clientes.');

-- 3. One badge for the whole course; version 2.
update public.courses
set badge_name = 'Preparação para o Trabalho',
    version = version + 1
where id = 'a1f0c0de-0000-4000-8000-000000000001';

-- 4. Completions of the earlier version move to the history.
insert into public.course_completion_history (user_id, course_id, course_version, completed_at)
select cc.user_id, cc.course_id, cc.course_version, cc.completed_at
from public.course_completions cc
join public.courses c on c.id = cc.course_id
where cc.course_id = 'a1f0c0de-0000-4000-8000-000000000001' and cc.course_version < c.version;

delete from public.course_completions cc
using public.courses c
where c.id = cc.course_id and cc.course_id = 'a1f0c0de-0000-4000-8000-000000000001' and cc.course_version < c.version;
