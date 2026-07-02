var CONFIG = {
  appName: 'Conferencia Bolsa Familia',
  pastaDiariosId: (function() {
    try {
      return PropertiesService.getScriptProperties().getProperty('PASTA_DIARIOS_ID') || '';
    } catch (erro) {
      return '';
    }
  })(),
  appsScriptUrl: (function() {
    try {
      return PropertiesService.getScriptProperties().getProperty('APPS_SCRIPT_URL') || '';
    } catch (erro) {
      return '';
    }
  })(),
  webAppUrl: (function() {
    try {
      return PropertiesService.getScriptProperties().getProperty('WEB_APP_URL') || '';
    } catch (erro) {
      return '';
    }
  })(),
  buscarEmSubpastas: true,
  pastaResultadosNome: 'Resultados Bolsa Familia',

  bancoDados: {
    nomePlanilha: 'Banco de Dados - Conferencia Bolsa Familia',
    propriedadeSpreadsheetId: 'BANCO_DADOS_MVP1_SPREADSHEET_ID',
    versaoSchema: '2.21.11',
    abas: {
      configuracao: 'Configuracao',
      processamentos: 'Processamentos',
      resultados: 'Resultados'
    }
  },

  ignorarPastasComNome: ['AEE', 'Resultados Bolsa Familia'],
  ignorarArquivosComNome: ['EDUCACAO FISICA', 'Banco de Dados - Conferencia Bolsa Familia'],

  abasValidas: ['1o BIMESTRE', '2o BIMESTRE', '3o BIMESTRE', '4o BIMESTRE'],
  abasIgnoradas: ['REFERENCIA'],

  linhaInicialAlunos: 10,
  linhasCabecalhoDatas: 9,

  celulas: {
    serie: 'S4',
    turma: 'S5'
  },

  colunas: {
    nomeAluno: 2,
    situacaoAluno: 3,
    primeiraFrequencia: 5,
    ultimaFrequencia: 62,
    percentualBimestre: 66
  },

  periodosBolsaFamilia: [
    { id: 'FEV_MAR', nome: 'Fevereiro a marco', inicio: '02-01', fim: '03-31' },
    { id: 'ABR_MAI', nome: 'Abril a maio', inicio: '04-01', fim: '05-31' },
    { id: 'JUN_JUL', nome: 'Junho a julho', inicio: '06-01', fim: '07-31' },
    { id: 'AGO_SET', nome: 'Agosto a setembro', inicio: '08-01', fim: '09-30' },
    { id: 'OUT_NOV', nome: 'Outubro a novembro', inicio: '10-01', fim: '11-30' }
  ],

  limitesPercentual: {
    padrao: 75,
    educacaoInfantil: 60
  },

  termosEducacaoInfantil: [
    'JARDIM',
    'EDUCACAO INFANTIL',
    'INFANTIL',
    'PRE ESCOLA',
    'PRE-ESCOLA',
    'PRE I',
    'PRE II'
  ],

  similaridade: {
    limiteRevisao: 0.82,
    maxCandidatos: 5
  },

  pdf: {
    salvarTextoBrutoNoLog: false,
    maxCaracteresTextoLog: 1200,
    nomeTemporarioPrefixo: 'TEMP_BF_PDF_'
  },

  saida: {
    abas: {
      resultadoTurma: 'Resultado por Turma',
      listaGeral: 'Lista Geral',
      listaAlfabetica: 'Lista Alfabetica',
      revisar: 'Revisar Manualmente',
      naoEncontrados: 'Nao Encontrados',
      abaixoLimite: 'Abaixo do Limite',
      abaixoLimiteInfantil: 'Abaixo Limite - Infantil',
      abaixoLimiteFundamental: 'Abaixo Limite - Fundamental',
      faltasCompensadas: 'Faltas Compensadas',
      log: 'Log de Processamento'
    }
  },

  execucao: {
    maxMillis: 240000,
    maxArquivosAtualizacaoDiarios: 3,
    maxArquivosCalculoPorLote: 1,
    maxLocalizacoesCalculoPorLote: 30
  },

  processamento: {
    usarFluxoDiretoDiarios: true
  },

  compensacoes: {
    habilitarAbatimento: false,
    range: 'E68:AF72',
    maxDiasPorLancamento: 31
  }
};

function getConfigPublica() {
  return {
    appName: CONFIG.appName,
    pastaDiariosId: CONFIG.pastaDiariosId,
    periodosBolsaFamilia: CONFIG.periodosBolsaFamilia,
    anoAtual: new Date().getFullYear()
  };
}

function obterConfiguracaoSimilaridadeMvp2() {
  var props = PropertiesService.getScriptProperties();
  var limite = Number(props.getProperty('MVP2_LIMITE_SIMILARIDADE') || CONFIG.similaridade.limiteRevisao);
  var maxCandidatos = Number(props.getProperty('MVP2_MAX_CANDIDATOS_SIMILARIDADE') || CONFIG.similaridade.maxCandidatos);

  if (isNaN(limite) || limite < 0.5 || limite > 0.99) {
    limite = CONFIG.similaridade.limiteRevisao;
  }

  if (isNaN(maxCandidatos) || maxCandidatos < 1 || maxCandidatos > 20) {
    maxCandidatos = CONFIG.similaridade.maxCandidatos;
  }

  return {
    limiteRevisao: limite,
    maxCandidatos: Math.round(maxCandidatos)
  };
}

function obterPeriodoBolsaFamilia(periodoId) {
  var periodos = CONFIG.periodosBolsaFamilia;
  for (var i = 0; i < periodos.length; i++) {
    if (periodos[i].id === periodoId) {
      return periodos[i];
    }
  }
  throw new Error('Periodo do Bolsa Familia nao encontrado: ' + periodoId);
}

function criarIntervaloPeriodo(periodoId, anoReferencia) {
  var periodo = obterPeriodoBolsaFamilia(periodoId);
  var inicioPartes = periodo.inicio.split('-');
  var fimPartes = periodo.fim.split('-');
  var ano = Number(anoReferencia || new Date().getFullYear());

  return {
    id: periodo.id,
    nome: periodo.nome,
    ano: ano,
    inicio: new Date(ano, Number(inicioPartes[0]) - 1, Number(inicioPartes[1])),
    fim: new Date(ano, Number(fimPartes[0]) - 1, Number(fimPartes[1]))
  };
}
