# Sistema de Conferencia de Frequencia do Bolsa Familia

## Visao geral

O Sistema de Conferencia de Frequencia do Bolsa Familia foi desenvolvido para automatizar um processo que antes era feito manualmente: conferir a frequencia escolar dos alunos listados no formulario do Bolsa Familia, cruzando essas informacoes com os diarios de classe da escola.

Antes do sistema, a conferencia exigia abrir varios diarios, procurar aluno por aluno, verificar turma, chamada, datas do ciclo, presencas e faltas, calcular percentuais e separar manualmente os casos abaixo do limite. Esse fluxo era demorado, repetitivo e sujeito a erros, principalmente quando havia alunos remanejados, nomes duplicados, diarios com formatos diferentes ou informacoes incompletas.

O projeto transformou esse processo em uma ferramenta operacional dentro do ambiente Google, usando Google Apps Script, Google Drive, Google Sheets e uma interface web propria.

## Problema identificado

A rotina de conferencia do Bolsa Familia dependia de muitas etapas manuais:

- leitura do PDF ou formulario do Bolsa Familia;
- localizacao dos alunos nos diarios de classe;
- conferencia de nomes, turmas, serie e numero de chamada;
- verificacao das datas correspondentes ao ciclo do Bolsa Familia;
- contagem de presencas e faltas apenas nos dias letivos registrados;
- calculo do percentual mensal de frequencia;
- separacao de alunos encontrados, nao encontrados, abaixo do limite e casos para revisao;
- preparacao de listas para lancamento e conferencia futura.

Esse processo consumia muito tempo e podia gerar divergencias quando os diarios estavam preenchidos de formas diferentes, como abas com nomes variados, cabecalhos incorretos, alunos remanejados ou datas distribuidas entre bimestres.

## Solucao desenvolvida

Foi criado um sistema web para automatizar a conferencia de frequencia a partir do PDF do Bolsa Familia e dos diarios escolares armazenados no Google Drive.

O sistema le a lista de alunos do Bolsa Familia, identifica o ciclo selecionado, procura os alunos nos diarios, calcula a frequencia por mes e organiza os resultados em telas especificas para conferencia e tomada de decisao.

A ferramenta tambem permite revisao assistida dos casos em que o aluno nao foi encontrado automaticamente. Nessa revisao, o usuario informa ano, turma e numero de chamada, e o sistema faz uma nova busca direcionada no diario, recalculando a frequencia e movendo o aluno para a lista correta.

## Principais funcionalidades

- Processamento de PDF do Bolsa Familia.
- Extracao dos dados dos alunos: nome, data de nascimento, NIS e responsavel familiar.
- Busca automatica dos alunos nos diarios de classe.
- Calculo da frequencia por ciclo do Bolsa Familia.
- Separacao dos percentuais por mes, como Abril/2026 e Maio/2026.
- Contagem baseada apenas em celulas com frequencia registrada.
- Ignora celulas vazias, mesmo quando existe data no cabecalho.
- Identificacao de alunos encontrados, nao encontrados, abaixo do limite e casos para revisao.
- Revisao assistida por nome, ano/serie, turma e numero de chamada.
- Correcao manual de alunos pendentes.
- Edicao manual de presencas e faltas na lista de alunos abaixo do limite.
- Registro permanente dos dados por ciclo e ano.
- Consulta de ciclos anteriores.
- Geracao de lista aprovada para conferencia futura.
- Impressao da lista de alunos abaixo do limite.
- Interface com menu lateral e subtelas por fluxo operacional.

## Regras de negocio implementadas

O sistema foi construindo respeitando regras especificas do processo escolar e do Bolsa Familia:

- O calculo deve considerar apenas o ciclo selecionado, como Abril a Maio de 2026.
- As datas do cabecalho servem para localizar o periodo correto.
- A frequencia so e contabilizada quando a celula do aluno possui presenca ou falta registrada.
- Celulas vazias nao entram no denominador do percentual.
- O percentual e calculado por mes.
- O limite geral e de 75%.
- Para Educacao Infantil, o limite e de 60%.
- Alunos remanejados devem ter frequencia considerada na turma onde existem registros efetivos.
- Casos duvidosos nao sao aceitos automaticamente.
- Correcoes manuais devem atualizar a aba oficial do ciclo.
- Depois da revisao, o aluno deve voltar para a lista correta: conferidos, abaixo do limite ou para revisar.

## Organizacao dos dados

O sistema usa uma planilha unica como banco de dados:

`Banco de Dados - Conferencia Bolsa Familia`

Cada ciclo do Bolsa Familia gera uma aba oficial dentro dessa planilha, por exemplo:

- `FEV_MAR_2026`
- `ABR_MAI_2026`
- `JUN_JUL_2026`
- `AGO_SET_2026`
- `OUT_NOV_2026`

Essa aba concentra todos os dados do ciclo, incluindo alunos encontrados, abaixo do limite, nao encontrados, revisados e dados incompletos. As telas do sistema usam essa aba oficial como fonte principal, garantindo que as consultas sempre reflitam o estado atualizado do ciclo.

## Desafios tecnicos enfrentados

Durante o desenvolvimento, varios problemas reais dos diarios precisaram ser tratados:

- Abas de diarios com nomes diferentes, como bimestres ou meses.
- Cabecalhos de turma incorretos em algumas abas.
- Alunos presentes em mais de uma turma.
- Datas lancadas em formatos diferentes.
- Celulas vazias em dias que nao deveriam ser contados.
- Calculos antigos conflitanto com novos processamentos.
- Necessidade de melhorar desempenho para evitar lentidao.
- Reorganizacao da interface para reduzir confusao operacional.

Um exemplo importante foi o caso em que uma aluna estava corretamente registrada no diario, mas a aba do segundo bimestre tinha cabecalho interno de outra turma. O sistema foi ajustado para confiar na combinacao entre arquivo correto, linha da chamada, nome do aluno e datas reais do ciclo, em vez de depender apenas do cabecalho da aba.

## Interface e experiencia do usuario

A interface foi reorganizada para separar melhor os fluxos de trabalho:

- Painel inicial com status do sistema.
- Novo processamento para envio do PDF e selecao do ciclo.
- Resultados do ciclo com subtelas operacionais.
- Ciclos salvos para consulta historica.
- Diarios e base para manutencao do indice.
- Configuracoes do sistema.

Dentro de Resultados do ciclo, o usuario acessa listas como:

- Pendencias;
- Conferidos;
- Abaixo Limite;
- Nao Encontrados;
- Para Revisar;
- Revisados;
- Historico.

Essa organizacao permite que o usuario saiba exatamente o que precisa fazer: conferir os encontrados, corrigir pendencias, revisar alunos nao encontrados e preparar a lista final para lancamento.

## Tecnologias utilizadas

- Google Apps Script.
- Google Sheets como banco de dados.
- Google Drive como armazenamento dos diarios.
- HTML, CSS e JavaScript para a interface.
- Google Docs/Drive API para leitura e conversao de arquivos.
- `clasp` para versionamento e envio do projeto.

## Resultado alcancado

O sistema reduziu um processo manual, repetitivo e sujeito a erros para uma esteira operacional mais clara e confiavel.

Com ele, a escola consegue:

- localizar alunos com mais rapidez;
- calcular frequencia mensal automaticamente;
- identificar alunos abaixo do limite;
- revisar casos problematicos com apoio do sistema;
- guardar historico por ciclo;
- gerar listas para conferencia e lancamento;
- reduzir retrabalho e inconsistencias.

O projeto tambem evoluiu para lidar com situacoes reais de uso, como diarios com estrutura inconsistente, dados antigos no banco, alunos remanejados e necessidade de ajustes manuais controlados.

## Minha participacao no projeto

Atuei no desenvolvimento completo da solucao, desde a analise do processo manual ate a construcao do sistema em Google Apps Script.

As principais entregas envolveram:

- levantamento das regras do processo escolar;
- estruturacao do banco de dados;
- criacao do fluxo de leitura dos diarios;
- desenvolvimento do calculo de frequencia;
- construcao da interface web;
- criacao das telas operacionais;
- melhoria de desempenho;
- tratamento de excecoes reais encontradas nos diarios;
- refinamento da experiencia de uso;
- publicacao e versionamento do sistema.

## Resumo para portfolio

Desenvolvi um sistema web em Google Apps Script para automatizar a conferencia de frequencia escolar dos alunos do Bolsa Familia. A ferramenta processa o formulario do Bolsa, busca os alunos nos diarios de classe armazenados no Google Drive, calcula a frequencia mensal por ciclo, identifica alunos abaixo do limite e organiza pendencias para revisao assistida.

O sistema substitui uma rotina manual demorada por um fluxo operacional mais rapido, rastreavel e confiavel, com banco de dados por ciclo, historico de processamentos, revisao manual controlada e listas prontas para conferencia e lancamento.

## Texto curto para pagina do portfolio

Sistema desenvolvido para automatizar a conferencia de frequencia dos alunos do Bolsa Familia a partir dos diarios escolares. A solucao processa o formulario do Bolsa, localiza os alunos nos diarios, calcula a presenca por mes, separa pendencias e gera listas de conferencia. O projeto foi construido em Google Apps Script, com interface web propria, banco de dados em Google Sheets e integracao com arquivos do Google Drive.

O principal resultado foi transformar um processo manual, lento e sujeito a erros em uma ferramenta operacional capaz de orientar o usuario, registrar historico por ciclo e aumentar a confiabilidade dos dados usados no lancamento do Bolsa Familia.
