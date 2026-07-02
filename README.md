# Conferencia Bolsa Familia

Sistema em Google Apps Script para automatizar a conferencia de frequencia escolar dos alunos listados no formulario do Bolsa Familia.

O projeto foi criado para substituir uma rotina manual de busca em diarios de classe por um fluxo digital com leitura de PDF, busca nos diarios, calculo de frequencia por ciclo e organizacao de pendencias para revisao.

## O problema

O processo manual exigia abrir diversos diarios, procurar aluno por aluno, conferir turma, chamada, datas do ciclo, presencas, faltas e calcular percentuais. Alem de demorado, esse fluxo era sujeito a erros quando havia remanejamentos, nomes duplicados, diarios com cabecalhos divergentes ou dados incompletos.

## A solucao

A ferramenta processa a lista do Bolsa Familia, cruza os alunos com diarios armazenados no Google Drive e calcula a frequencia mensal de acordo com o ciclo selecionado.

O sistema organiza os resultados em listas operacionais:

- conferidos;
- abaixo do limite;
- nao encontrados;
- pendencias;
- para revisar;
- historico de ciclos.

## Principais recursos

- Processamento de formulario PDF do Bolsa Familia.
- Extracao de nome, data de nascimento, NIS e responsavel familiar.
- Busca automatica dos alunos nos diarios.
- Calculo de frequencia por mes do ciclo.
- Leitura das datas reais do cabecalho dos diarios.
- Contagem apenas de celulas com presenca ou falta registrada.
- Ignora celulas vazias no calculo.
- Revisao assistida para alunos pendentes ou nao encontrados.
- Correcao manual com atualizacao da aba oficial do ciclo.
- Edicao manual de presencas e faltas na lista abaixo do limite.
- Historico por ciclo e ano.
- Impressao da lista de alunos abaixo do limite.

## Tecnologias

- Google Apps Script
- Google Sheets
- Google Drive
- HTML Service
- JavaScript
- HTML/CSS
- clasp

## Estrutura principal

- `BACK_Config.gs`: configuracoes centrais.
- `BACK_Code.gs`: entrada principal da interface.
- `BACK_Diarios.gs`: leitura dos diarios.
- `BACK_Pdf.gs`: extracao do PDF.
- `BACK_Comparacao.gs`: comparacao de nomes.
- `BACK_Otimizacao.gs`: calculo sob demanda e cache.
- `BACK_ProcessamentoEtapas.gs`: processamento guiado em etapas.
- `BACK_Mvp2.gs`: consultas, revisao assistida e fluxos da interface.
- `DB_BancoDados.gs`: criacao e manutencao do banco em Google Sheets.
- `PAGE_Index.html`: interface web.

## Configuracao

Este repositorio nao inclui IDs reais de Apps Script, Drive, deploys, planilhas ou arquivos de exemplo.

Antes de usar em outro ambiente, configure as propriedades do Apps Script:

- `PASTA_DIARIOS_ID`: ID da pasta do Google Drive com os diarios.
- `APPS_SCRIPT_URL`: URL do editor do projeto, se desejar exibir atalho.
- `WEB_APP_URL`: URL do Web App publicado, se desejar registrar no banco.

Tambem e necessario criar o arquivo local `.clasp.json` para vincular o codigo ao projeto Apps Script desejado. Esse arquivo nao deve ser versionado.

## Observacao sobre dados

Os diarios e formularios usados em producao podem conter dados pessoais de alunos. Por isso, este repositorio nao inclui amostras reais, banco de dados, PDFs, planilhas processadas, credenciais ou contexto interno do projeto.

## Relatorio de portfolio

Um resumo narrativo do projeto esta disponivel em:

`docs/RELATORIO_PORTFOLIO_SISTEMA_BOLSA_FAMILIA.md`
