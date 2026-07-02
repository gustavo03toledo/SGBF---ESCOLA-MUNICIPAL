var BANCO_DADOS_HEADERS = {
  configuracao: ['Chave', 'Valor'],
  processamentos: [
    'Processamento ID',
    'Inicio',
    'Fim',
    'Usuario executor',
    'Fonte processada',
    'Pasta de diarios usada',
    'Periodo ID',
    'Periodo escolhido',
    'Ano',
    'Quantidade de alunos na entrada',
    'Quantidade de alunos nos diarios',
    'Quantidade de encontrados',
    'Quantidade de nao encontrados',
    'Quantidade de casos para revisao',
    'Quantidade de erros tecnicos',
    'Status',
    'Observacoes'
  ],
  resultados: [
    'Processamento ID',
    'Data do processamento',
    'Ordem original',
    'Nome no Bolsa Familia',
    'Dt. Nasc. Bolsa Familia',
    'NIS Bolsa Familia',
    'Responsavel familiar Bolsa Familia',
    'Nome encontrado no diario',
    'Turma',
    'Serie',
    'Situacao do aluno',
    'Percentual de Presenca',
    'Status do percentual',
    'Presencas',
    'Faltas',
    'Limite percentual',
    'Diario de origem',
    'Aba de origem',
    'Situacao do processamento',
    'Observacoes',
    'Periodo calculado',
    'Ano referencia',
    'Mes 1',
    'Percentual Mes 1',
    'Presencas Mes 1',
    'Faltas Mes 1',
    'Faltas compensadas Mes 1',
    'Mes 2',
    'Percentual Mes 2',
    'Presencas Mes 2',
    'Faltas Mes 2',
    'Faltas compensadas Mes 2',
    'Percentuais mensais',
    'Faltas compensadas',
    'Faltas antes compensacao',
    'Percentual antes compensacao',
    'Datas compensadas',
    'Resumo compensacoes'
  ],
  bolsaAtual: [
    'Processamento ID',
    'Data do processamento',
    'Fonte processada',
    'Periodo calculado',
    'Ano referencia',
    'Ordem original',
    'Nome no Bolsa Familia',
    'Dt. Nasc. Bolsa Familia',
    'NIS Bolsa Familia',
    'Responsavel familiar Bolsa Familia',
    'Nome normalizado',
    'Nome secundario'
  ],
  log: [
    'Processamento ID',
    'Data e hora',
    'Usuario executor',
    'Fonte processada',
    'Pasta de diarios usada',
    'Periodo escolhido',
    'Quantidade de alunos na entrada',
    'Quantidade de encontrados',
    'Quantidade de nao encontrados',
    'Quantidade de casos para revisao',
    'Quantidade de erros tecnicos',
    'Arquivos processados com sucesso',
    'Arquivos ignorados',
    'Pastas ignoradas',
    'Avisos',
    'Observacoes tecnicas'
  ],
  diarios: [
    'Arquivo ID',
    'Nome',
    'Caminho',
    'URL',
    'MimeType',
    'Status',
    'Mensagem',
    'Atualizado em'
  ],
  alunosDiarios: [
    'Periodo ID',
    'Periodo Nome',
    'Ano',
    'Nome normalizado',
    'Nome secundario',
    'Nome aluno',
    'Situacao',
    'Serie',
    'Turma',
    'Percentual Presenca',
    'Status Percentual',
    'Presencas',
    'Faltas',
    'Limite Percentual',
    'Diario origem',
    'Arquivo ID',
    'Arquivo URL',
    'Aba origem',
    'Observacao leitura',
    'Atualizado em'
  ],
  indiceAlunosDiarios: [
    'Indice ID',
    'Ano',
    'Nome normalizado',
    'Nome secundario',
    'Nome aluno',
    'Situacao',
    'Serie',
    'Turma',
    'Numero chamada',
    'Linha aluno',
    'Aba origem',
    'Diario origem',
    'Arquivo ID',
    'Arquivo URL',
    'Caminho arquivo',
    'MimeType',
    'Atualizado em'
  ],
  frequenciasCalculadas: [
    'Cache ID',
    'Periodo ID',
    'Periodo Nome',
    'Ano',
    'Indice ID',
    'Nome normalizado',
    'Nome secundario',
    'Nome aluno',
    'Situacao',
    'Serie',
    'Turma',
    'Percentual Presenca',
    'Status Percentual',
    'Presencas',
    'Faltas',
    'Limite Percentual',
    'Total Aulas',
    'Diario origem',
    'Arquivo ID',
    'Arquivo URL',
    'Aba origem',
    'Linha aluno',
    'Tem datas periodo',
    'Observacao leitura',
    'Atualizado em',
    'Datas consideradas',
    'Mes 1',
    'Percentual Mes 1',
    'Presencas Mes 1',
    'Faltas Mes 1',
    'Faltas compensadas Mes 1',
    'Mes 2',
    'Percentual Mes 2',
    'Presencas Mes 2',
    'Faltas Mes 2',
    'Faltas compensadas Mes 2',
    'Percentuais mensais',
    'Faltas compensadas',
    'Faltas antes compensacao',
    'Percentual antes compensacao',
    'Datas compensadas',
    'Resumo compensacoes'
  ],
  correcoesManuais: [
    'Correcao ID',
    'Data da correcao',
    'Usuario executor',
    'Processamento ID',
    'Nome no Bolsa Familia',
    'Dt. Nasc. Bolsa Familia',
    'NIS Bolsa Familia',
    'Responsavel familiar Bolsa Familia',
    'Nome confirmado no diario',
    'Serie informada',
    'Turma informada',
    'Numero chamada informado',
    'Turma encontrada',
    'Situacao do aluno',
    'Percentual de Presenca',
    'Status do percentual',
    'Presencas',
    'Faltas',
    'Mes 1',
    'Percentual Mes 1',
    'Presencas Mes 1',
    'Faltas Mes 1',
    'Faltas compensadas Mes 1',
    'Mes 2',
    'Percentual Mes 2',
    'Presencas Mes 2',
    'Faltas Mes 2',
    'Faltas compensadas Mes 2',
    'Percentuais mensais',
    'Limite percentual',
    'Diario de origem',
    'Aba de origem',
    'Arquivo URL',
    'Campos usados na busca',
    'Observacao',
    'Periodo ID',
    'Ciclo Bolsa',
    'Ano referencia'
  ],
  listasAprovadas: [
    'Aprovacao ID',
    'Data aprovacao',
    'Usuario executor',
    'Processamento ID',
    'Ciclo Bolsa',
    'Ano referencia',
    'Nome arquivo',
    'Arquivo ID',
    'URL',
    'Total registros',
    'Abaixo do limite',
    'Nao encontrados',
    'Revisao',
    'Observacao'
  ],
  processamentoEtapas: [
    'Processamento ID',
    'Criado em',
    'Atualizado em',
    'Status',
    'Etapa',
    'Periodo ID',
    'Periodo Nome',
    'Periodo Referencia',
    'Ano',
    'Fonte processada',
    'Pasta diarios ID',
    'Operacao ID',
    'Total alunos',
    'Localizacoes para calculo',
    'Localizacoes para revisao',
    'Frequencias pendentes',
    'Frequencias em cache',
    'Frequencias calculadas agora',
    'Resultado ID',
    'Mensagem',
    'Dados JSON'
  ]
};

function obterOuCriarBancoDadosMvp1() {
  return obterBancoDadosMvp1(true);
}

function abrirBancoDadosExistenteMvp1() {
  return obterBancoDadosMvp1(false);
}

function obterBancoDadosMvp1(criarSeNaoExistir) {
  var props = PropertiesService.getScriptProperties();
  var bancoId = props.getProperty(CONFIG.bancoDados.propriedadeSpreadsheetId);
  var spreadsheet = null;

  if (bancoId) {
    try {
      spreadsheet = SpreadsheetApp.openById(bancoId);
      verificarEstruturaBancoDadosMvp1(spreadsheet, true);
      return spreadsheet;
    } catch (erroPropriedade) {
      Logger.log('Banco de dados salvo nas propriedades nao abriu: ' + erroPropriedade.message);
      props.deleteProperty(CONFIG.bancoDados.propriedadeSpreadsheetId);
    }
  }

  spreadsheet = localizarBancoDadosPorNomeMvp1();
  if (spreadsheet) {
    props.setProperty(CONFIG.bancoDados.propriedadeSpreadsheetId, spreadsheet.getId());
    verificarEstruturaBancoDadosMvp1(spreadsheet, true);
    return spreadsheet;
  }

  if (!criarSeNaoExistir) {
    throw new Error('Planilha de banco de dados nao encontrada. Execute instalarMvp1 no editor do Apps Script antes de processar PDFs.');
  }

  spreadsheet = criarBancoDadosMvp1();
  props.setProperty(CONFIG.bancoDados.propriedadeSpreadsheetId, spreadsheet.getId());
  verificarEstruturaBancoDadosMvp1(spreadsheet, true);
  return spreadsheet;
}

function localizarBancoDadosPorNomeMvp1() {
  try {
    var pastaResultado = obterOuCriarPastaResultados(CONFIG.pastaDiariosId);
    var arquivos = pastaResultado.getFilesByName(CONFIG.bancoDados.nomePlanilha);

    while (arquivos.hasNext()) {
      var arquivo = arquivos.next();
      if (!arquivo.isTrashed() && arquivo.getMimeType() === MIME_GOOGLE_SHEETS) {
        return SpreadsheetApp.openById(arquivo.getId());
      }
    }
  } catch (erro) {
    Logger.log('Nao foi possivel localizar banco de dados por nome: ' + erro.message);
  }

  return null;
}

function criarBancoDadosMvp1() {
  var spreadsheet = SpreadsheetApp.create(CONFIG.bancoDados.nomePlanilha);
  spreadsheet.getSheets()[0].setName(CONFIG.bancoDados.abas.configuracao);
  moverPlanilhaParaPastaResultado(spreadsheet.getId(), CONFIG.pastaDiariosId);
  return SpreadsheetApp.openById(spreadsheet.getId());
}

function verificarEstruturaBancoDadosMvp1(spreadsheet, reparar) {
  var abas = CONFIG.saida.abas;
  var dbAbas = CONFIG.bancoDados.abas;
  var estrutura = [
    { nome: dbAbas.configuracao, headers: BANCO_DADOS_HEADERS.configuracao },
    { nome: 'Diarios', headers: BANCO_DADOS_HEADERS.diarios },
    { nome: 'Alunos Diarios', headers: BANCO_DADOS_HEADERS.alunosDiarios },
    { nome: 'Indice Alunos Diarios', headers: BANCO_DADOS_HEADERS.indiceAlunosDiarios },
    { nome: 'Frequencias Calculadas', headers: BANCO_DADOS_HEADERS.frequenciasCalculadas },
    { nome: 'Bolsa Atual', headers: BANCO_DADOS_HEADERS.bolsaAtual },
    { nome: 'Correcoes Manuais', headers: BANCO_DADOS_HEADERS.correcoesManuais },
    { nome: 'Listas Aprovadas', headers: BANCO_DADOS_HEADERS.listasAprovadas },
    { nome: 'Processamento Etapas', headers: BANCO_DADOS_HEADERS.processamentoEtapas },
    { nome: dbAbas.processamentos, headers: BANCO_DADOS_HEADERS.processamentos },
    { nome: dbAbas.resultados, headers: BANCO_DADOS_HEADERS.resultados },
    { nome: abas.resultadoTurma, headers: getHeadersResultadoPorTurma() },
    { nome: abas.listaGeral, headers: getHeadersListaGeral() },
    { nome: abas.listaAlfabetica, headers: getHeadersListaAlfabetica() },
    { nome: abas.revisar, headers: getHeadersRevisar() },
    { nome: abas.naoEncontrados, headers: getHeadersNaoEncontrados() },
    { nome: abas.abaixoLimite, headers: getHeadersAbaixoLimite() },
    { nome: abas.abaixoLimiteInfantil, headers: getHeadersAbaixoLimite() },
    { nome: abas.abaixoLimiteFundamental, headers: getHeadersAbaixoLimite() },
    { nome: abas.faltasCompensadas, headers: getHeadersFaltasCompensadas() },
    { nome: abas.log, headers: BANCO_DADOS_HEADERS.log }
  ];

  var status = estrutura.map(function(item) {
    var sheet = spreadsheet.getSheetByName(item.nome);
    var criado = false;

    if (!sheet) {
      if (!reparar) {
        return { aba: item.nome, ok: false, mensagem: 'Aba ausente.' };
      }
      sheet = spreadsheet.insertSheet(item.nome);
      criado = true;
    }

    var cabecalhoOk = garantirCabecalhoBancoDadosMvp1(sheet, item.headers, reparar);
    return {
      aba: item.nome,
      ok: cabecalhoOk,
      criada: criado,
      mensagem: cabecalhoOk ? 'Estrutura OK.' : 'Cabecalho divergente.'
    };
  });

  atualizarConfiguracaoBancoDadosMvp1(spreadsheet);
  organizarAbasBancoDadosMvp1(spreadsheet);
  return status;
}

function organizarAbasBancoDadosMvp1(spreadsheet) {
  spreadsheet = spreadsheet || obterOuCriarBancoDadosMvp1();
  var visiveis = {};
  [
    CONFIG.bancoDados.abas.configuracao,
    'Diarios'
  ].forEach(function(nome) {
    visiveis[nome] = true;
  });

  var ocultadas = [];
  var exibidas = [];
  spreadsheet.getSheets().forEach(function(sheet) {
    var nome = sheet.getName();
    var deveFicarVisivel = !!visiveis[nome] || ehNomeAbaCicloBolsaMvp1(nome);
    if (deveFicarVisivel) {
      sheet.showSheet();
      exibidas.push(nome);
      return;
    }

    try {
      sheet.hideSheet();
      ocultadas.push(nome);
    } catch (erro) {
      Logger.log('Nao foi possivel ocultar aba ' + nome + ': ' + erro.message);
    }
  });

  return {
    ok: true,
    mensagem: 'Banco organizado. Abas tecnicas foram ocultadas.',
    exibidas: exibidas,
    ocultadas: ocultadas,
    totalExibidas: exibidas.length,
    totalOcultadas: ocultadas.length,
    bancoDadosUrl: spreadsheet.getUrl()
  };
}

function atualizarBancoDiariosMvp1(anoReferencia, limiteArquivos, operacaoId, reiniciarBase, pastaDiariosId) {
  iniciarOperacaoMvp1(operacaoId, 'Atualizacao do banco de diarios iniciada.');
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    falharOperacaoMvp1(operacaoId, 'Ja existe uma atualizacao do banco em andamento.');
    throw new Error('Ja existe uma atualizacao do banco em andamento.');
  }

  try {
    var retorno = atualizarBancoDiariosMvp1Interno(anoReferencia, limiteArquivos, operacaoId, reiniciarBase, pastaDiariosId);
    concluirOperacaoMvp1(
      operacaoId,
      retorno.concluido ? 'Atualizacao do banco de diarios concluida.' : 'Atualizacao do banco de diarios concluida parcialmente.',
      retorno
    );
    return retorno;
  } catch (erro) {
    falharOperacaoMvp1(operacaoId, 'Falha ao atualizar banco de diarios: ' + erro.message);
    throw erro;
  } finally {
    lock.releaseLock();
  }
}

function atualizarBancoDiariosMvp1Interno(anoReferencia, limiteArquivos, operacaoId, reiniciarBase, pastaDiariosId) {
  var inicio = new Date();
  var ano = Number(anoReferencia || new Date().getFullYear());
  var pastaId = obterPastaDiariosIdOperacaoMvp1(pastaDiariosId);
  registrarLogOperacaoMvp1(operacaoId, 'info', 'Abrindo banco de dados unico.');
  var spreadsheet = obterOuCriarBancoDadosMvp1();
  verificarEstruturaBancoDadosMvp1(spreadsheet, true);

  var sheetDiarios = spreadsheet.getSheetByName('Diarios');
  var sheetAlunos = spreadsheet.getSheetByName('Alunos Diarios');
  var sheetIndice = spreadsheet.getSheetByName('Indice Alunos Diarios');
  var sheetCacheFrequencias = spreadsheet.getSheetByName('Frequencias Calculadas');

  if (reiniciarBase) {
    registrarLogOperacaoMvp1(operacaoId, 'warn', 'Reinicio solicitado: limpando base anterior de diarios.');
    limparDadosAbaixoDoCabecalhoMvp1(sheetDiarios);
    limparDadosAbaixoDoCabecalhoMvp1(sheetAlunos);
    limparDadosAbaixoDoCabecalhoMvp1(sheetIndice);
    limparDadosAbaixoDoCabecalhoMvp1(sheetCacheFrequencias);
  } else {
    registrarLogOperacaoMvp1(operacaoId, 'info', 'Modo retomada ativo: diarios ja confirmados serao ignorados.');
  }

  var statusArquivos = carregarStatusArquivosDiariosMvp1(sheetDiarios);
  var arquivosComIndice = carregarArquivosComIndiceAnoMvp1(sheetIndice, ano);

  registrarLogOperacaoMvp1(operacaoId, 'info', 'Listando arquivos da pasta de diarios.');
  var listagem = listarDiariosDaPasta(pastaId);
  salvarResumoListagemDiariosMvp1(pastaId, listagem);
  var todosArquivos = listagem.arquivos;
  var arquivosJaConfirmados = [];
  var arquivosPendentes = [];
  var arquivosComErroAnterior = [];

  todosArquivos.forEach(function(arquivo) {
    var statusAtual = statusArquivos[arquivo.id] && statusArquivos[arquivo.id].status;
    if (statusAtual === 'PROCESSADO' && arquivosComIndice[arquivo.id]) {
      arquivosJaConfirmados.push(arquivo);
    } else if (statusAtual === 'ERRO') {
      arquivosComErroAnterior.push(arquivo);
    } else {
      arquivosPendentes.push(arquivo);
    }
  });

  var arquivosParaProcessar = arquivosPendentes.concat(arquivosComErroAnterior);
  var limitePadrao = CONFIG.execucao && CONFIG.execucao.maxArquivosAtualizacaoDiarios
    ? Number(CONFIG.execucao.maxArquivosAtualizacaoDiarios)
    : arquivosParaProcessar.length;
  var limiteRodada = limiteArquivos ? Number(limiteArquivos) : limitePadrao;
  if (!limiteRodada || limiteRodada < 1) {
    limiteRodada = arquivosParaProcessar.length;
  }

  var arquivos = arquivosParaProcessar.slice(0, limiteRodada);

  registrarLogOperacaoMvp1(operacaoId, 'success', 'Listagem concluida: ' + listagem.arquivos.length + ' diario(s) encontrado(s).', {
    ignorados: listagem.arquivosIgnorados.length,
    pastasIgnoradas: listagem.pastasIgnoradas.length
  });
  registrarLogOperacaoMvp1(
    operacaoId,
    'info',
    'Retomada: ' +
      arquivosJaConfirmados.length +
      ' diario(s) ja confirmado(s), ' +
      arquivosPendentes.length +
      ' pendente(s), ' +
      arquivosComErroAnterior.length +
      ' com erro anterior. Nesta rodada serao lidos ate ' +
      arquivos.length +
      ' arquivo(s).'
  );

  var resumo = {
    ano: ano,
    pastaDiariosId: pastaId,
    totalArquivosEncontrados: listagem.arquivos.length,
    totalArquivosProcessar: arquivosParaProcessar.length,
    arquivosSelecionadosNestaRodada: arquivos.length,
    arquivosJaProcessados: arquivosJaConfirmados.length,
    arquivosPendentesAntes: arquivosPendentes.length,
    arquivosComErroAnterior: arquivosComErroAnterior.length,
    arquivosRestantesEstimados: arquivosParaProcessar.length,
    arquivosProcessados: 0,
    arquivosComErro: 0,
    alunosGravados: 0,
    registrosIndiceGravados: 0,
    arquivosIgnorados: listagem.arquivosIgnorados.length,
    pastasIgnoradas: listagem.pastasIgnoradas.length,
    errosListagem: listagem.erros,
    interrompido: false,
    mensagem: ''
  };

  if (!arquivos.length) {
    registrarLogOperacaoMvp1(operacaoId, 'success', 'Nao ha diarios pendentes para atualizar.');
  }

  arquivos.forEach(function(arquivo) {
    if (resumo.interrompido) {
      return;
    }

    var aberto = null;
    var status = 'PROCESSADO';
    var mensagem = '';
    var registrosIndiceArquivo = [];

    try {
      verificarTempoExecucaoMvp1(inicio, 'atualizacao do banco de diarios');
      registrarLogOperacaoMvp1(
        operacaoId,
        'info',
        'Lendo diario ' + (resumo.arquivosProcessados + resumo.arquivosComErro + 1) + '/' + arquivos.length + ': ' + arquivo.nome,
        {
          caminho: arquivo.caminho,
          tipo: arquivo.mimeType
        }
      );

      appendRowsBancoDadosMvp1(sheetDiarios, [[
        arquivo.id,
        arquivo.nome,
        arquivo.caminho,
        arquivo.url,
        arquivo.mimeType,
        'EM_PROCESSAMENTO',
        'Leitura iniciada nesta rodada.',
        new Date()
      ]]);
      SpreadsheetApp.flush();

      aberto = abrirPlanilhaParaLeitura(arquivo);
      removerLinhasPorValorMvp1(sheetIndice, 13, arquivo.id);
      removerLinhasPorValorMvp1(sheetCacheFrequencias, 19, arquivo.id);

      registrarLogOperacaoMvp1(operacaoId, 'info', 'Montando indice leve de alunos em ' + arquivo.nome + '.');
      var leituraIndice = lerIndiceDeUmaPlanilha(aberto.spreadsheet, arquivo, ano);
      leituraIndice.avisos.forEach(function(aviso) {
        registrarLogOperacaoMvp1(operacaoId, 'warn', aviso);
      });

      leituraIndice.registros.forEach(function(registro) {
        registrosIndiceArquivo.push(montarLinhaIndiceAlunoDiarioBancoMvp1(registro, new Date()));
      });

      if (registrosIndiceArquivo.length) {
        appendRowsBancoDadosMvp1(sheetIndice, registrosIndiceArquivo);
      }

      resumo.arquivosProcessados += 1;
      resumo.alunosGravados += registrosIndiceArquivo.length;
      resumo.registrosIndiceGravados += registrosIndiceArquivo.length;
      mensagem = registrosIndiceArquivo.length + ' registros de indice gravados.';
      registrarLogOperacaoMvp1(operacaoId, 'success', 'Diario confirmado: ' + arquivo.nome + ' (' + mensagem + ')');
    } catch (erro) {
      status = 'ERRO';
      mensagem = erro.message;
      resumo.arquivosComErro += 1;
      registrarLogOperacaoMvp1(operacaoId, 'error', 'Erro ao ler diario ' + arquivo.nome + ': ' + erro.message);
      if (String(erro.message || '').indexOf('tempo limite') !== -1) {
        resumo.interrompido = true;
        resumo.mensagem = erro.message;
      }
    } finally {
      if (aberto && aberto.tempFileId) {
        try {
          DriveApp.getFileById(aberto.tempFileId).setTrashed(true);
        } catch (erroLimpeza) {
          mensagem += ' Falha ao remover copia temporaria: ' + erroLimpeza.message;
        }
      }

      appendRowsBancoDadosMvp1(sheetDiarios, [[
        arquivo.id,
        arquivo.nome,
        arquivo.caminho,
        arquivo.url,
        arquivo.mimeType,
        status,
        mensagem,
        new Date()
      ]]);
    }
  });

  formatarAbaBancoDiariosMvp1(sheetDiarios, sheetAlunos, sheetIndice, sheetCacheFrequencias);
  atualizarConfiguracaoBancoDadosMvp1(spreadsheet);

  resumo.arquivosRestantesEstimados = Math.max(0, arquivosParaProcessar.length - resumo.arquivosProcessados);
  resumo.arquivosPendentesRestantesEstimados = Math.max(
    0,
    arquivosPendentes.length - resumo.arquivosProcessados - resumo.arquivosComErro
  );
  resumo.somenteErrosRestantes = resumo.arquivosRestantesEstimados > 0 &&
    resumo.arquivosPendentesRestantesEstimados === 0;
  resumo.concluido = !resumo.interrompido &&
    resumo.arquivosRestantesEstimados === 0 &&
    resumo.arquivosComErro === 0;
  resumo.bancoDadosUrl = spreadsheet.getUrl();
  registrarLogOperacaoMvp1(
    operacaoId,
    'info',
    'Resumo da atualizacao: ' +
      resumo.arquivosJaProcessados +
      ' ja confirmado(s), ' +
      resumo.arquivosProcessados +
      ' novo(s) processado(s), ' +
      resumo.arquivosComErro +
      ' erro(s), ' +
      resumo.alunosGravados +
      ' registro(s) de indice gravado(s), ' +
      resumo.arquivosRestantesEstimados +
      ' restante(s) estimado(s).'
  );
  Logger.log(JSON.stringify(resumo, null, 2));
  return resumo;
}

function reiniciarBancoDiariosMvp1(anoReferencia, operacaoId, pastaDiariosId) {
  return atualizarBancoDiariosMvp1(anoReferencia, null, operacaoId, true, pastaDiariosId);
}

function limparBancoDadosOperacionalMvp1(operacaoId) {
  iniciarOperacaoMvp1(operacaoId, 'Limpeza do banco de dados iniciada.');
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    falharOperacaoMvp1(operacaoId, 'Ja existe uma operacao do banco em andamento.');
    throw new Error('Ja existe uma operacao do banco em andamento.');
  }

  try {
    registrarLogOperacaoMvp1(operacaoId, 'info', 'Abrindo banco de dados unico.');
    var spreadsheet = obterOuCriarBancoDadosMvp1();
    verificarEstruturaBancoDadosMvp1(spreadsheet, true);

    var abasParaLimpar = obterAbasLimpezaBancoDadosOperacionalMvp1();
    var abasLimpas = [];
    abasParaLimpar.forEach(function(nomeAba) {
      var sheet = spreadsheet.getSheetByName(nomeAba);
      if (!sheet) {
        return;
      }
      limparDadosAbaixoDoCabecalhoMvp1(sheet);
      abasLimpas.push(nomeAba);
    });
    var abasCicloRemovidas = removerAbasCicloBolsaMvp1(spreadsheet);

    verificarEstruturaBancoDadosMvp1(spreadsheet, true);
    var retorno = {
      ok: true,
      mensagem: 'Banco de dados limpo. A estrutura foi mantida e os registros antigos foram removidos.',
      bancoDadosId: spreadsheet.getId(),
      bancoDadosUrl: spreadsheet.getUrl(),
      totalAbasLimpas: abasLimpas.length,
      totalAbasCicloRemovidas: abasCicloRemovidas.length,
      abasLimpas: abasLimpas
    };

    registrarLogOperacaoMvp1(
      operacaoId,
      'success',
      'Limpeza concluida: ' +
        abasLimpas.length +
        ' aba(s) limpa(s) e ' +
        abasCicloRemovidas.length +
        ' ciclo(s) removido(s).'
    );
    concluirOperacaoMvp1(operacaoId, retorno.mensagem, retorno);
    return retorno;
  } catch (erro) {
    falharOperacaoMvp1(operacaoId, 'Falha ao limpar banco de dados: ' + erro.message);
    throw erro;
  } finally {
    lock.releaseLock();
  }
}

function removerAbasCicloBolsaMvp1(spreadsheet) {
  var removidas = [];
  spreadsheet.getSheets().forEach(function(sheet) {
    var nome = sheet.getName();
    if (!ehNomeAbaCicloBolsaMvp1(nome)) {
      return;
    }

    spreadsheet.deleteSheet(sheet);
    removidas.push(nome);
  });
  return removidas;
}

function obterAbasLimpezaBancoDadosOperacionalMvp1() {
  var abas = CONFIG.saida.abas;
  var dbAbas = CONFIG.bancoDados.abas;
  return [
    'Diarios',
    'Alunos Diarios',
    'Indice Alunos Diarios',
    'Frequencias Calculadas',
    'Bolsa Atual',
    'Correcoes Manuais',
    'Processamento Etapas',
    dbAbas.processamentos,
    dbAbas.resultados,
    abas.resultadoTurma,
    abas.listaGeral,
    abas.listaAlfabetica,
    abas.revisar,
    abas.naoEncontrados,
    abas.abaixoLimite,
    abas.abaixoLimiteInfantil,
    abas.abaixoLimiteFundamental,
    abas.faltasCompensadas,
    abas.log
  ];
}

function carregarStatusArquivosDiariosMvp1(sheetDiarios) {
  var statusArquivos = {};
  var lastRow = sheetDiarios.getLastRow();
  if (lastRow <= 1) {
    return statusArquivos;
  }

  var rows = sheetDiarios.getRange(2, 1, lastRow - 1, BANCO_DADOS_HEADERS.diarios.length).getValues();
  rows.forEach(function(row) {
    var arquivoId = row[0];
    if (!arquivoId) {
      return;
    }

    statusArquivos[arquivoId] = {
      status: row[5],
      mensagem: row[6],
      atualizadoEm: row[7]
    };
  });

  return statusArquivos;
}

function carregarArquivosComIndiceAnoMvp1(sheetIndice, anoReferencia) {
  var arquivos = {};
  if (!sheetIndice || sheetIndice.getLastRow() <= 1) {
    return arquivos;
  }

  var total = sheetIndice.getLastRow() - 1;
  var rows = sheetIndice.getRange(2, 2, total, 12).getValues();
  var anoAlvo = Number(anoReferencia || new Date().getFullYear());

  rows.forEach(function(row) {
    if (Number(row[0]) === anoAlvo && row[11]) {
      arquivos[row[11]] = true;
    }
  });

  return arquivos;
}

function montarLinhaAlunoDiarioBancoMvp1(aluno, intervalo, atualizadoEm) {
  return [
    intervalo.id,
    intervalo.nome,
    intervalo.ano,
    aluno.nomeNormalizado,
    aluno.nomeNormalizadoSecundario,
    aluno.nomeAluno,
    aluno.situacaoAluno,
    aluno.serie,
    aluno.turma,
    formatarPercentualDecimal(aluno.percentualPresenca),
    aluno.statusPercentual,
    aluno.presencas,
    aluno.faltas,
    aluno.limitePercentual,
    aluno.nomeArquivo,
    aluno.arquivoId,
    aluno.arquivoUrl,
    aluno.abaOrigem,
    aluno.observacaoLeitura,
    atualizadoEm
  ];
}

function montarLinhaIndiceAlunoDiarioBancoMvp1(registro, atualizadoEm) {
  return [
    registro.indiceId,
    registro.ano,
    registro.nomeNormalizado,
    registro.nomeNormalizadoSecundario,
    registro.nomeAluno,
    registro.situacaoAluno,
    registro.serie,
    registro.turma,
    registro.numeroChamada,
    registro.linhaAluno,
    registro.abaOrigem,
    registro.nomeArquivo,
    registro.arquivoId,
    registro.arquivoUrl,
    registro.caminhoArquivo,
    registro.mimeType,
    atualizadoEm
  ];
}

function removerLinhasPorValorMvp1(sheet, coluna, valor) {
  if (!sheet || sheet.getLastRow() <= 1) {
    return;
  }

  var lastRow = sheet.getLastRow();
  var lastColumn = Math.max(sheet.getLastColumn(), 1);
  var rows = sheet.getRange(2, 1, lastRow - 1, lastColumn).getValues();
  var valorAlvo = String(valor || '');
  var mantidas = rows.filter(function(row) {
    return String(row[coluna - 1] || '') !== valorAlvo;
  });

  limparDadosAbaixoDoCabecalhoMvp1(sheet);
  if (mantidas.length) {
    sheet.getRange(2, 1, mantidas.length, lastColumn).setValues(mantidas);
  }
}

function carregarAlunosDiariosDoBancoMvp1(periodoId, anoReferencia) {
  var spreadsheet = abrirBancoDadosExistenteMvp1();
  var sheet = spreadsheet.getSheetByName('Alunos Diarios');
  if (!sheet || sheet.getLastRow() <= 1) {
    throw new Error('Banco de diarios vazio. Use o botao Atualizar Indice para preparar os diarios.');
  }

  var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, BANCO_DADOS_HEADERS.alunosDiarios.length).getValues();
  var periodoAlvo = String(periodoId || '');
  var anoAlvo = Number(anoReferencia || new Date().getFullYear());

  var alunos = rows.filter(function(row) {
    return String(row[0]) === periodoAlvo && Number(row[2]) === anoAlvo;
  }).map(function(row) {
    return {
      periodoId: row[0],
      periodoNome: row[1],
      ano: row[2],
      nomeNormalizado: row[3],
      nomeNormalizadoSecundario: row[4],
      nomeAluno: row[5],
      situacaoAluno: row[6],
      serie: row[7],
      turma: row[8],
      percentualPresenca: row[9] === '' ? null : Number(row[9]),
      statusPercentual: row[10],
      presencas: row[11],
      faltas: row[12],
      totalAulasComputadas: Number(row[11] || 0) + Number(row[12] || 0),
      limitePercentual: row[13],
      nomeArquivo: row[14],
      arquivoId: row[15],
      arquivoUrl: row[16],
      abaOrigem: row[17],
      observacaoLeitura: row[18]
    };
  });

  if (!alunos.length) {
    throw new Error('Nao ha registros de diarios no banco para o periodo/ano selecionado. Atualize o indice dos diarios para ' + anoAlvo + '.');
  }

  return alunos;
}

function obterStatusBancoMvp1(anoReferencia, pastaDiariosId) {
  var spreadsheet = abrirBancoDadosExistenteMvp1();
  var ano = Number(anoReferencia || new Date().getFullYear());
  var pastaId = obterPastaDiariosIdOperacaoMvp1(pastaDiariosId);
  var sheetAlunos = spreadsheet.getSheetByName('Alunos Diarios');
  var sheetIndice = spreadsheet.getSheetByName('Indice Alunos Diarios');
  var sheetCache = spreadsheet.getSheetByName('Frequencias Calculadas');
  var sheetDiarios = spreadsheet.getSheetByName('Diarios');
  var totalAlunos = sheetAlunos && sheetAlunos.getLastRow() > 1 ? sheetAlunos.getLastRow() - 1 : 0;
  var totalIndice = contarRegistrosIndiceAnoMvp1(sheetIndice, ano);
  var totalCache = contarRegistrosCacheFrequenciasMvp1(sheetCache, null, ano);
  var confirmacaoLeitura = confirmarLeituraDiariosMvp1(sheetDiarios, pastaId, sheetIndice, ano);
  var contagemPorPeriodo = {};

  CONFIG.periodosBolsaFamilia.forEach(function(periodo) {
    contagemPorPeriodo[periodo.id] = 0;
  });

  if (totalAlunos) {
    var rows = sheetAlunos.getRange(2, 1, totalAlunos, 3).getValues();
    rows.forEach(function(row) {
      if (Number(row[2]) === ano && contagemPorPeriodo.hasOwnProperty(row[0])) {
        contagemPorPeriodo[row[0]] += 1;
      }
    });
  }

  return {
    ok: true,
    bancoDadosId: spreadsheet.getId(),
    bancoDadosUrl: spreadsheet.getUrl(),
    ano: ano,
    pastaDiariosId: pastaId,
    totalDiariosIndexados: confirmacaoLeitura.totalRegistradosNoBanco,
    totalRegistrosAlunosDiarios: totalAlunos,
    totalRegistrosIndiceAlunosDiarios: totalIndice,
    totalFrequenciasCalculadas: totalCache,
    contagemPorPeriodo: contagemPorPeriodo,
    confirmacaoLeituraDiarios: confirmacaoLeitura
  };
}

function obterPainelOperacionalMvp1(anoReferencia, periodoId, pastaDiariosId) {
  var ano = Number(anoReferencia || new Date().getFullYear());
  var pastaId = obterPastaDiariosIdOperacaoMvp1(pastaDiariosId);
  var periodoAlvo = String(periodoId || (CONFIG.periodosBolsaFamilia[0] && CONFIG.periodosBolsaFamilia[0].id) || '');
  var spreadsheet;
  var resumoUltimaListagem = obterResumoListagemDiariosMvp1(pastaId);

  try {
    spreadsheet = abrirBancoDadosExistenteMvp1();
  } catch (erroBanco) {
    return {
      ok: false,
      estado: 'BANCO_NAO_ENCONTRADO',
      titulo: 'Banco de dados nao encontrado',
      mensagem: 'Prepare o sistema para criar ou localizar o banco de dados.',
      acaoPrimaria: 'PREPARAR_SISTEMA',
      podeProcessar: false,
      podeAtualizar: false,
      podeAuditar: false,
      ano: ano,
      periodoId: periodoAlvo,
      pastaDiariosId: pastaId,
      erro: erroBanco.message
    };
  }

  verificarEstruturaBancoDadosMvp1(spreadsheet, true);

  var sheetAlunos = spreadsheet.getSheetByName('Alunos Diarios');
  var sheetIndice = spreadsheet.getSheetByName('Indice Alunos Diarios');
  var sheetDiarios = spreadsheet.getSheetByName('Diarios');
  var totalAlunosLegado = sheetAlunos && sheetAlunos.getLastRow() > 1 ? sheetAlunos.getLastRow() - 1 : 0;
  var totalIndice = contarRegistrosIndiceAnoMvp1(sheetIndice, ano);
  var registrosPeriodoLegado = contarRegistrosAlunosPeriodoMvp1(sheetAlunos, periodoAlvo, ano);
  var registrosPeriodo = totalIndice;
  var totalAlunos = totalIndice;
  var baseIndiceDisponivel = totalIndice > 0;
  var resumoDiarios = resumirStatusDiariosConhecidosMvp1(sheetDiarios);
  var auditoriaValida = resumoUltimaListagem && resumoUltimaListagem.pastaDiariosId === pastaId;
  var totalSuportadosNaPasta = auditoriaValida ? Number(resumoUltimaListagem.totalDiariosSuportados || 0) : 0;
  var totalEsperadoConhecido = auditoriaValida && totalSuportadosNaPasta > 0;
  var diariosPendentesEstimados = totalEsperadoConhecido
    ? Math.max(0, totalSuportadosNaPasta - resumoDiarios.processados - resumoDiarios.comErro - resumoDiarios.emProcessamento)
    : 0;
  var avisosOperacionais = [];
  var usarFluxoDiretoDiarios = CONFIG.processamento && CONFIG.processamento.usarFluxoDiretoDiarios === true;

  if (usarFluxoDiretoDiarios) {
    var estadoDireto = auditoriaValida ? 'FLUXO_DIRETO_PRONTO' : 'FLUXO_DIRETO_SEM_AUDITORIA';
    var tituloDireto = auditoriaValida ? 'Pronto para processar direto' : 'Pronto para processar sem auditoria previa';
    var mensagemDireta = 'O sistema vai ler a lista do Bolsa primeiro e depois varrer os diarios, calculando apenas candidatos encontrados.';

    if (!auditoriaValida) {
      avisosOperacionais.push('A pasta sera listada durante o processamento. A auditoria previa continua opcional para conferencia.');
    }

    if (resumoDiarios.comErro > 0) {
      estadoDireto = 'FLUXO_DIRETO_COM_AVISOS';
      tituloDireto = 'Pronto para processar com avisos antigos';
      avisosOperacionais.push(
        resumoDiarios.comErro +
        ' diario(s) tem erro registrado de rodada anterior. A nova varredura tentara ler novamente.'
      );
    }

    if (diariosPendentesEstimados > 0) {
      avisosOperacionais.push(
        diariosPendentesEstimados +
        ' diario(s) aparecem como pendentes em registros antigos, mas o fluxo direto fara nova varredura da pasta.'
      );
    }

    return {
      ok: true,
      estado: estadoDireto,
      titulo: tituloDireto,
      mensagem: mensagemDireta,
      acaoPrimaria: 'PROCESSAR_LISTA',
      podeProcessar: true,
      podeAtualizar: true,
      podeAuditar: true,
      bancoDadosId: spreadsheet.getId(),
      bancoDadosUrl: spreadsheet.getUrl(),
      ano: ano,
      periodoId: periodoAlvo,
      pastaDiariosId: pastaId,
      totalRegistrosAlunosDiarios: totalIndice,
      totalRegistrosAlunosDiariosLegado: totalAlunosLegado,
      totalRegistrosIndiceAlunosDiarios: totalIndice,
      registrosPeriodo: totalIndice,
      registrosPeriodoLegado: registrosPeriodoLegado,
      baseIndiceDisponivel: baseIndiceDisponivel,
      rotuloMetricaRegistros: 'Indice',
      diariosConhecidos: resumoDiarios.totalConhecidos,
      diariosProcessados: resumoDiarios.processados,
      diariosSuportadosNaPasta: totalSuportadosNaPasta,
      diariosPendentesEstimados: diariosPendentesEstimados,
      auditoriaValida: auditoriaValida,
      ultimaAuditoriaEm: resumoUltimaListagem ? resumoUltimaListagem.atualizadoEm : '',
      arquivosIgnoradosUltimaAuditoria: resumoUltimaListagem ? resumoUltimaListagem.arquivosIgnorados : 0,
      pastasIgnoradasUltimaAuditoria: resumoUltimaListagem ? resumoUltimaListagem.pastasIgnoradas : 0,
      diariosComErro: resumoDiarios.comErro,
      diariosEmProcessamento: resumoDiarios.emProcessamento,
      diariosOutrosStatus: resumoDiarios.outros,
      avisosOperacionais: avisosOperacionais,
      podeProcessarComAvisos: avisosOperacionais.length > 0,
      fluxoDiretoDiarios: true,
      schema: CONFIG.bancoDados.versaoSchema
    };
  }

  var estado = 'BASE_PRONTA';
  var titulo = 'Base pronta para processar';
  var mensagem = baseIndiceDisponivel
    ? 'Indice leve dos diarios pronto. O processamento calculara frequencia somente dos alunos do PDF.'
    : 'Prepare o indice leve dos diarios antes de processar o PDF.';
  var acaoPrimaria = 'PROCESSAR_LISTA';
  var podeProcessar = baseIndiceDisponivel && resumoDiarios.emProcessamento === 0;

  if (!baseIndiceDisponivel && registrosPeriodoLegado > 0) {
    estado = 'INDICE_OBRIGATORIO';
    titulo = 'Indice dos diarios obrigatorio';
    mensagem = 'A base antiga foi bloqueada para garantir que o percentual seja calculado somente para o periodo informado.';
    acaoPrimaria = 'PREPARAR_BASE';
    podeProcessar = false;
  } else if (!totalAlunos || !resumoDiarios.totalConhecidos) {
    estado = 'BASE_VAZIA';
    titulo = 'Base de diarios vazia';
    mensagem = 'Prepare o indice dos diarios antes de processar o PDF.';
    acaoPrimaria = 'PREPARAR_BASE';
    podeProcessar = false;
  } else if (resumoDiarios.emProcessamento > 0) {
    estado = 'BASE_EM_PROCESSAMENTO';
    titulo = 'Atualizacao interrompida ou em andamento';
    mensagem = 'Continue a atualizacao para concluir os diarios em processamento.';
    acaoPrimaria = 'CONTINUAR_ATUALIZACAO';
    podeProcessar = false;
  } else if (!registrosPeriodo) {
    estado = 'BASE_SEM_PERIODO';
    titulo = 'Sem registros para o periodo selecionado';
    mensagem = 'Atualize o indice dos diarios ou escolha outro ano.';
    acaoPrimaria = 'PREPARAR_BASE';
    podeProcessar = false;
  } else if (totalEsperadoConhecido && diariosPendentesEstimados > 0) {
    estado = 'BASE_INCOMPLETA';
    titulo = 'Base de diarios incompleta';
    mensagem = 'Foram processados ' + resumoDiarios.processados + ' de ' + totalSuportadosNaPasta + ' diarios suportados; ainda ha diarios pendentes.';
    acaoPrimaria = 'PREPARAR_BASE';
    podeProcessar = false;
  } else if (resumoDiarios.comErro > 0) {
    estado = 'BASE_COM_ERROS';
    titulo = 'Base pronta com avisos';
    mensagem = 'Existem diarios com erro. O processamento pode continuar, mas os alunos desses diarios podem cair em revisao.';
    acaoPrimaria = 'PROCESSAR_LISTA';
    podeProcessar = true;
  } else if (!auditoriaValida) {
    estado = 'BASE_PRONTA_SEM_AUDITORIA';
    titulo = 'Base pronta sem auditoria recente';
    mensagem = 'Ha indice para processar. A auditoria da pasta continua recomendada quando houver mudanca nos diarios.';
    acaoPrimaria = 'PROCESSAR_LISTA';
    podeProcessar = true;
  }

  if (!auditoriaValida && baseIndiceDisponivel) {
    avisosOperacionais.push('A pasta ainda nao foi auditada nesta configuracao. Se os diarios mudaram, audite ou atualize o indice.');
  }

  if (resumoDiarios.comErro > 0) {
    avisosOperacionais.push(
      resumoDiarios.comErro +
      ' diario(s) estao com erro de leitura. O processamento segue com ressalva e esses casos podem exigir revisao.'
    );
  }

  if (diariosPendentesEstimados > 0) {
    avisosOperacionais.push(diariosPendentesEstimados + ' diario(s) ainda estao pendentes no indice.');
  }

  return {
    ok: true,
    estado: estado,
    titulo: titulo,
    mensagem: mensagem,
    acaoPrimaria: acaoPrimaria,
    podeProcessar: podeProcessar,
    podeAtualizar: true,
    podeAuditar: true,
    bancoDadosId: spreadsheet.getId(),
    bancoDadosUrl: spreadsheet.getUrl(),
    ano: ano,
    periodoId: periodoAlvo,
    pastaDiariosId: pastaId,
    totalRegistrosAlunosDiarios: totalAlunos,
    totalRegistrosAlunosDiariosLegado: totalAlunosLegado,
    totalRegistrosIndiceAlunosDiarios: totalIndice,
    registrosPeriodo: registrosPeriodo,
    registrosPeriodoLegado: registrosPeriodoLegado,
    baseIndiceDisponivel: baseIndiceDisponivel,
    rotuloMetricaRegistros: baseIndiceDisponivel ? 'Indice' : 'Periodo',
    diariosConhecidos: resumoDiarios.totalConhecidos,
    diariosProcessados: resumoDiarios.processados,
    diariosSuportadosNaPasta: totalSuportadosNaPasta,
    diariosPendentesEstimados: diariosPendentesEstimados,
    auditoriaValida: auditoriaValida,
    ultimaAuditoriaEm: resumoUltimaListagem ? resumoUltimaListagem.atualizadoEm : '',
    arquivosIgnoradosUltimaAuditoria: resumoUltimaListagem ? resumoUltimaListagem.arquivosIgnorados : 0,
    pastasIgnoradasUltimaAuditoria: resumoUltimaListagem ? resumoUltimaListagem.pastasIgnoradas : 0,
    diariosComErro: resumoDiarios.comErro,
    diariosEmProcessamento: resumoDiarios.emProcessamento,
    diariosOutrosStatus: resumoDiarios.outros,
    avisosOperacionais: avisosOperacionais,
    podeProcessarComAvisos: podeProcessar && avisosOperacionais.length > 0,
    schema: CONFIG.bancoDados.versaoSchema
  };
}

function contarRegistrosAlunosPeriodoMvp1(sheetAlunos, periodoId, anoReferencia) {
  if (!sheetAlunos || sheetAlunos.getLastRow() <= 1) {
    return 0;
  }

  var totalAlunos = sheetAlunos.getLastRow() - 1;
  var rows = sheetAlunos.getRange(2, 1, totalAlunos, 3).getValues();
  var total = 0;

  rows.forEach(function(row) {
    if (String(row[0]) === String(periodoId) && Number(row[2]) === Number(anoReferencia)) {
      total += 1;
    }
  });

  return total;
}

function contarRegistrosIndiceAnoMvp1(sheetIndice, anoReferencia) {
  if (!sheetIndice || sheetIndice.getLastRow() <= 1) {
    return 0;
  }

  var totalRegistros = sheetIndice.getLastRow() - 1;
  var rows = sheetIndice.getRange(2, 2, totalRegistros, 1).getValues();
  var anoAlvo = Number(anoReferencia || new Date().getFullYear());
  var total = 0;

  rows.forEach(function(row) {
    if (Number(row[0]) === anoAlvo) {
      total += 1;
    }
  });

  return total;
}

function contarRegistrosCacheFrequenciasMvp1(sheetCache, periodoId, anoReferencia) {
  if (!sheetCache || sheetCache.getLastRow() <= 1) {
    return 0;
  }

  var totalRegistros = sheetCache.getLastRow() - 1;
  var rows = sheetCache.getRange(2, 2, totalRegistros, 3).getValues();
  var periodoAlvo = periodoId ? String(periodoId) : '';
  var anoAlvo = Number(anoReferencia || new Date().getFullYear());
  var total = 0;

  rows.forEach(function(row) {
    if (periodoAlvo && String(row[0]) !== periodoAlvo) {
      return;
    }
    if (Number(row[2]) === anoAlvo) {
      total += 1;
    }
  });

  return total;
}

function resumirStatusDiariosConhecidosMvp1(sheetDiarios) {
  var resumo = {
    totalConhecidos: 0,
    processados: 0,
    comErro: 0,
    emProcessamento: 0,
    outros: 0
  };

  if (!sheetDiarios) {
    return resumo;
  }

  var statusArquivos = carregarStatusArquivosDiariosMvp1(sheetDiarios);
  Object.keys(statusArquivos).forEach(function(arquivoId) {
    var status = statusArquivos[arquivoId] && statusArquivos[arquivoId].status;
    resumo.totalConhecidos += 1;

    if (status === 'PROCESSADO') {
      resumo.processados += 1;
    } else if (status === 'ERRO') {
      resumo.comErro += 1;
    } else if (status === 'EM_PROCESSAMENTO') {
      resumo.emProcessamento += 1;
    } else {
      resumo.outros += 1;
    }
  });

  return resumo;
}

function obterPastaDiariosIdOperacaoMvp1(pastaDiariosId) {
  return extrairIdDrive(pastaDiariosId || CONFIG.pastaDiariosId);
}

function salvarResumoListagemDiariosMvp1(pastaDiariosId, listagem) {
  var props = PropertiesService.getScriptProperties();
  var prefixo = 'MVP1_ULTIMA_LISTAGEM_DIARIOS_';
  props.setProperty(prefixo + 'PASTA_ID', pastaDiariosId);
  props.setProperty(prefixo + 'TOTAL_SUPORTADOS', String((listagem.arquivos || []).length));
  props.setProperty(prefixo + 'ARQUIVOS_IGNORADOS', String((listagem.arquivosIgnorados || []).length));
  props.setProperty(prefixo + 'PASTAS_IGNORADAS', String((listagem.pastasIgnoradas || []).length));
  props.setProperty(prefixo + 'ERROS', String((listagem.erros || []).length));
  props.setProperty(prefixo + 'ATUALIZADO_EM', new Date().toISOString());
}

function obterResumoListagemDiariosMvp1(pastaDiariosId) {
  var props = PropertiesService.getScriptProperties();
  var prefixo = 'MVP1_ULTIMA_LISTAGEM_DIARIOS_';
  var pastaSalva = props.getProperty(prefixo + 'PASTA_ID');

  if (!pastaSalva || pastaSalva !== pastaDiariosId) {
    return null;
  }

  return {
    pastaDiariosId: pastaSalva,
    totalDiariosSuportados: Number(props.getProperty(prefixo + 'TOTAL_SUPORTADOS') || 0),
    arquivosIgnorados: Number(props.getProperty(prefixo + 'ARQUIVOS_IGNORADOS') || 0),
    pastasIgnoradas: Number(props.getProperty(prefixo + 'PASTAS_IGNORADAS') || 0),
    erros: Number(props.getProperty(prefixo + 'ERROS') || 0),
    atualizadoEm: props.getProperty(prefixo + 'ATUALIZADO_EM') || ''
  };
}

function confirmarLeituraDiariosMvp1(sheetDiarios, pastaDiariosId, sheetIndice, anoReferencia) {
  var pastaId = obterPastaDiariosIdOperacaoMvp1(pastaDiariosId);
  var statusArquivos = sheetDiarios
    ? carregarStatusArquivosDiariosMvp1(sheetDiarios)
    : {};
  var arquivosComIndice = sheetIndice
    ? carregarArquivosComIndiceAnoMvp1(sheetIndice, anoReferencia)
    : null;
  var totalRegistradosNoBanco = Object.keys(statusArquivos).length;
  var confirmacao = {
    leituraCompleta: false,
    totalDiariosNaPasta: 0,
    totalRegistradosNoBanco: totalRegistradosNoBanco,
    processados: 0,
    pendentes: 0,
    comErro: 0,
    emProcessamento: 0,
    ignorados: 0,
    pastasIgnoradas: 0,
    errosListagem: [],
    pendentesExemplos: [],
    errosExemplos: [],
    ignoradosExemplos: [],
    pastasIgnoradasExemplos: [],
    mensagem: ''
  };

  var listagem = listarDiariosDaPasta(pastaId);
  salvarResumoListagemDiariosMvp1(pastaId, listagem);
  confirmacao.pastaDiariosId = pastaId;
  confirmacao.totalDiariosNaPasta = listagem.arquivos.length;
  confirmacao.ignorados = listagem.arquivosIgnorados.length;
  confirmacao.pastasIgnoradas = listagem.pastasIgnoradas.length;
  confirmacao.errosListagem = listagem.erros || [];
  confirmacao.ignoradosExemplos = (listagem.arquivosIgnorados || []).slice(0, 12);
  confirmacao.pastasIgnoradasExemplos = (listagem.pastasIgnoradas || []).slice(0, 12);

  listagem.arquivos.forEach(function(arquivo) {
    var statusAtual = statusArquivos[arquivo.id] && statusArquivos[arquivo.id].status;
    if (statusAtual === 'PROCESSADO' && (!arquivosComIndice || arquivosComIndice[arquivo.id])) {
      confirmacao.processados += 1;
      return;
    }

    if (statusAtual === 'PROCESSADO' && arquivosComIndice && !arquivosComIndice[arquivo.id]) {
      confirmacao.pendentes += 1;
      if (confirmacao.pendentesExemplos.length < 8) {
        confirmacao.pendentesExemplos.push(arquivo.nome + ' (sem indice do ano selecionado)');
      }
      return;
    }

    if (statusAtual === 'ERRO') {
      confirmacao.comErro += 1;
      if (confirmacao.errosExemplos.length < 8) {
        confirmacao.errosExemplos.push(arquivo.nome);
      }
      return;
    }

    if (statusAtual === 'EM_PROCESSAMENTO') {
      confirmacao.emProcessamento += 1;
      if (confirmacao.pendentesExemplos.length < 8) {
        confirmacao.pendentesExemplos.push(arquivo.nome + ' (em processamento anterior)');
      }
      return;
    }

    confirmacao.pendentes += 1;
    if (confirmacao.pendentesExemplos.length < 8) {
      confirmacao.pendentesExemplos.push(arquivo.nome);
    }
  });

  confirmacao.leituraCompleta =
    confirmacao.totalDiariosNaPasta > 0 &&
    confirmacao.processados === confirmacao.totalDiariosNaPasta &&
    confirmacao.pendentes === 0 &&
    confirmacao.comErro === 0 &&
    confirmacao.emProcessamento === 0 &&
    confirmacao.errosListagem.length === 0;

  confirmacao.mensagem = confirmacao.leituraCompleta
    ? 'Confirmado: todos os diarios suportados da pasta foram lidos.'
    : 'Leitura ainda nao completa: existem diarios pendentes, com erro ou em processamento.';

  return confirmacao;
}

function limparDadosAbaixoDoCabecalhoMvp1(sheet) {
  var lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    sheet.getRange(2, 1, lastRow - 1, Math.max(sheet.getLastColumn(), 1)).clearContent().clearFormat();
  }
}

function formatarAbaBancoDiariosMvp1(sheetDiarios, sheetAlunos, sheetIndice, sheetCacheFrequencias) {
  formatarCabecalhoBancoDadosMvp1(sheetDiarios, BANCO_DADOS_HEADERS.diarios.length);
  formatarCabecalhoBancoDadosMvp1(sheetAlunos, BANCO_DADOS_HEADERS.alunosDiarios.length);
  if (sheetIndice) {
    formatarCabecalhoBancoDadosMvp1(sheetIndice, BANCO_DADOS_HEADERS.indiceAlunosDiarios.length);
  }
  if (sheetCacheFrequencias) {
    formatarCabecalhoBancoDadosMvp1(sheetCacheFrequencias, BANCO_DADOS_HEADERS.frequenciasCalculadas.length);
  }
  if (sheetAlunos.getLastRow() > 1) {
    sheetAlunos.getRange(2, 10, sheetAlunos.getLastRow() - 1, 1).setNumberFormat('0.00%');
  }
  if (sheetCacheFrequencias && sheetCacheFrequencias.getLastRow() > 1) {
    sheetCacheFrequencias.getRange(2, 12, sheetCacheFrequencias.getLastRow() - 1, 1).setNumberFormat('0.00%');
    sheetCacheFrequencias.getRange(2, 28, sheetCacheFrequencias.getLastRow() - 1, 1).setNumberFormat('0.00%');
    sheetCacheFrequencias.getRange(2, 33, sheetCacheFrequencias.getLastRow() - 1, 1).setNumberFormat('0.00%');
    sheetCacheFrequencias.getRange(2, 40, sheetCacheFrequencias.getLastRow() - 1, 1).setNumberFormat('0.00%');
  }
}

function garantirCabecalhoBancoDadosMvp1(sheet, headers, reparar) {
  var lastColumn = Math.max(sheet.getLastColumn(), headers.length);
  var valores = sheet.getRange(1, 1, 1, lastColumn).getValues()[0];
  var atual = valores.slice(0, headers.length).map(function(valor) {
    return String(valor || '').trim();
  });

  var vazio = atual.every(function(valor) {
    return !valor;
  });
  var igual = headers.every(function(header, indice) {
    return atual[indice] === header;
  });

  if (!igual && reparar) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    formatarCabecalhoBancoDadosMvp1(sheet, headers.length);
    return true;
  }

  if (vazio && reparar) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    formatarCabecalhoBancoDadosMvp1(sheet, headers.length);
    return true;
  }

  if (igual) {
    formatarCabecalhoBancoDadosMvp1(sheet, headers.length);
  }

  return igual || vazio;
}

function formatarCabecalhoBancoDadosMvp1(sheet, totalColunas) {
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, totalColunas)
    .setFontWeight('bold')
    .setBackground('#1f4e79')
    .setFontColor('#ffffff')
    .setWrap(true);
}

function atualizarConfiguracaoBancoDadosMvp1(spreadsheet) {
  var sheet = spreadsheet.getSheetByName(CONFIG.bancoDados.abas.configuracao);
  if (!sheet) {
    return;
  }

  var similaridade = obterConfiguracaoSimilaridadeMvp2();
  var linhas = [
    ['BANCO_DADOS_ID', spreadsheet.getId()],
    ['NOME', spreadsheet.getName()],
    ['VERSAO_SCHEMA', CONFIG.bancoDados.versaoSchema],
    ['PASTA_DIARIOS_ID', CONFIG.pastaDiariosId],
    ['PASTA_RESULTADOS_NOME', CONFIG.pastaResultadosNome],
    ['MVP2_LIMITE_SIMILARIDADE', similaridade.limiteRevisao],
    ['MVP2_MAX_CANDIDATOS_SIMILARIDADE', similaridade.maxCandidatos],
    ['ATUALIZADO_EM', new Date()],
    ['WEB_APP_URL', CONFIG.webAppUrl || '']
  ];

  sheet.clear();
  sheet.getRange(1, 1, 1, BANCO_DADOS_HEADERS.configuracao.length)
    .setValues([BANCO_DADOS_HEADERS.configuracao]);
  sheet.getRange(2, 1, linhas.length, 2).setValues(linhas);
  formatarCabecalhoBancoDadosMvp1(sheet, 2);
  sheet.autoResizeColumns(1, 2);
}

function salvarProcessamentoNoBancoDadosMvp1(processamento) {
  var spreadsheet = abrirBancoDadosExistenteMvp1();
  var processamentoId = processamento.processamentoId || gerarIdProcessamentoMvp1(processamento);
  processamento.processamentoId = processamentoId;
  validarSubstituicaoAbaCicloBolsaMvp1(
    spreadsheet,
    processamento,
    processamento.substituirCicloExistente === true
  );

  atualizarBolsaAtualBancoDadosMvp1(spreadsheet, processamento);
  adicionarProcessamentoBancoDadosMvp1(spreadsheet, processamento);
  adicionarResultadosBancoDadosMvp1(spreadsheet, processamento);
  var abaCiclo = salvarAbaCicloBolsaMvp1(
    spreadsheet,
    processamento,
    processamento.substituirCicloExistente === true
  );
  atualizarAbasVisaoAtualMvp1(spreadsheet, processamento);
  adicionarLogBancoDadosMvp1(spreadsheet, processamento);

  return {
    id: spreadsheet.getId(),
    url: spreadsheet.getUrl(),
    processamentoId: processamentoId,
    abaCiclo: abaCiclo.nome,
    abaCicloUrl: abaCiclo.url
  };
}

function validarSubstituicaoAbaCicloBolsaMvp1(spreadsheet, processamento, substituirExistente) {
  var nomeAba = montarNomeAbaCicloBolsaMvp1(
    processamento.periodo && processamento.periodo.id,
    processamento.periodo && processamento.periodo.ano
  );
  var existente = spreadsheet.getSheetByName(nomeAba);
  if (existente && !substituirExistente) {
    throw new Error(
      'Ja existe uma aba registrada para este ciclo (' +
        nomeAba +
        '). Confirme a substituicao antes de processar novamente.'
    );
  }
}

function getHeadersCicloBolsaMvp1() {
  return [
    'Chave aluno',
    'Processamento ID',
    'Data atualizacao',
    'Ciclo ID',
    'Ciclo Bolsa',
    'Ano',
    'Ordem original',
    'Nome no Bolsa Familia',
    'Dt. Nasc. Bolsa Familia',
    'NIS Bolsa Familia',
    'Responsavel familiar Bolsa Familia',
    'Nome encontrado no diario',
    'Turma',
    'Serie',
    'Situacao do aluno',
    'Situacao do processamento',
    'Status do percentual',
    'Limite percentual',
    'Presencas',
    'Faltas',
    'Percentual de Presenca',
    'Mes 1',
    'Presenca Mes 1',
    'Presencas Mes 1',
    'Faltas Mes 1',
    'Faltas ajustadas Mes 1',
    'Presenca ajustada Mes 1',
    'Mes 2',
    'Presenca Mes 2',
    'Presencas Mes 2',
    'Faltas Mes 2',
    'Faltas ajustadas Mes 2',
    'Presenca ajustada Mes 2',
    'Percentuais mensais',
    'Diario de origem',
    'Aba de origem',
    'Arquivo URL',
    'Observacoes',
    'Revisado manualmente',
    'Lancado',
    'Atualizado em'
  ];
}

function montarNomeAbaCicloBolsaMvp1(periodoId, ano) {
  var id = String(periodoId || '').trim().toUpperCase().replace(/[^A-Z0-9_]+/g, '_');
  var anoTexto = String(ano || '').replace(/\D/g, '').substring(0, 4);
  var nome = [id || 'CICLO', anoTexto || new Date().getFullYear()].join('_');
  return nome.substring(0, 99);
}

function ehNomeAbaCicloBolsaMvp1(nomeAba) {
  var nome = String(nomeAba || '').trim().toUpperCase();
  return CONFIG.periodosBolsaFamilia.some(function(periodo) {
    return new RegExp('^' + periodo.id + '_\\d{4}$').test(nome);
  });
}

function salvarAbaCicloBolsaMvp1(spreadsheet, processamento, substituirExistente) {
  var nomeAba = montarNomeAbaCicloBolsaMvp1(
    processamento.periodo && processamento.periodo.id,
    processamento.periodo && processamento.periodo.ano
  );
  var existente = spreadsheet.getSheetByName(nomeAba);
  if (existente && !substituirExistente) {
    throw new Error(
      'Ja existe uma aba registrada para este ciclo (' +
        nomeAba +
        '). Confirme a substituicao antes de processar novamente.'
    );
  }

  var sheet = existente || spreadsheet.insertSheet(nomeAba);
  var headers = getHeadersCicloBolsaMvp1();
  var rows = (processamento.resultados || []).map(function(resultado) {
    return montarLinhaCicloBolsaMvp1(resultado, processamento);
  });

  escreverTabela(sheet, headers, rows);
  formatarAbaCicloBolsaMvp1(sheet, headers);

  return {
    nome: nomeAba,
    url: spreadsheet.getUrl() + '#gid=' + sheet.getSheetId()
  };
}

function montarLinhaCicloBolsaMvp1(resultado, processamento) {
  var camposMensais = montarCamposMensaisLinhaMvp1(resultado, processamento.periodo);
  var faltasMes1 = Number(camposMensais[3] || 0);
  var faltasMes2 = Number(camposMensais[8] || 0);
  var agora = new Date();

  return [
    montarChaveAlunoCicloBolsaMvp1(resultado),
    processamento.processamentoId,
    processamento.fim || agora,
    processamento.periodo && processamento.periodo.id || '',
    processamento.periodoReferencia || '',
    processamento.periodo && processamento.periodo.ano || '',
    resultado.ordemOriginal || '',
    resultado.nomeBolsa || '',
    resultado.dataNascimentoBolsa || '',
    resultado.nisBolsa || '',
    resultado.responsavelFamiliarBolsa || '',
    resultado.nomeEncontrado || '',
    resultado.turma || '',
    resultado.serie || '',
    resultado.situacaoAluno || '',
    resultado.situacaoProcessamento || '',
    resultado.statusPercentual || '',
    resultado.limitePercentual || '',
    Number(resultado.presencas || 0),
    Number(resultado.faltas || 0),
    formatarPercentualDecimal(resultado.percentualPresenca),
    camposMensais[0],
    camposMensais[1],
    camposMensais[2],
    faltasMes1,
    faltasMes1,
    camposMensais[1],
    camposMensais[5],
    camposMensais[6],
    camposMensais[7],
    faltasMes2,
    faltasMes2,
    camposMensais[6],
    camposMensais[10],
    resultado.diarioOrigem || resultado.nomeArquivo || '',
    resultado.abaOrigem || '',
    resultado.arquivoUrl || resultado.urlArquivo || '',
    resultado.observacoes || '',
    '',
    '',
    agora
  ];
}

function montarChaveAlunoCicloBolsaMvp1(resultado) {
  var nis = normalizarTexto(resultado.nisBolsa || '');
  if (nis) {
    return 'NIS:' + nis;
  }

  var ordem = String(resultado.ordemOriginal || '').trim();
  if (ordem) {
    return 'ORDEM:' + ordem + ':' + normalizarNome(resultado.nomeBolsa || '');
  }

  return 'NOME:' + normalizarNome(resultado.nomeBolsa || '');
}

function formatarAbaCicloBolsaMvp1(sheet, headers) {
  if (sheet.getLastRow() <= 1) {
    return;
  }

  var idx = indexarHeadersCicloBolsaMvp1(headers);
  ['Data atualizacao', 'Atualizado em'].forEach(function(header) {
    if (idx[header] >= 0) {
      sheet.getRange(2, idx[header] + 1, sheet.getLastRow() - 1, 1).setNumberFormat('dd/MM/yyyy HH:mm');
    }
  });

  [
    'Percentual de Presenca',
    'Presenca Mes 1',
    'Presenca ajustada Mes 1',
    'Presenca Mes 2',
    'Presenca ajustada Mes 2'
  ].forEach(function(header) {
    if (idx[header] >= 0) {
      sheet.getRange(2, idx[header] + 1, sheet.getLastRow() - 1, 1).setNumberFormat('0.00%');
    }
  });
}

function indexarHeadersCicloBolsaMvp1(headers) {
  var idx = {};
  (headers || []).forEach(function(header, index) {
    idx[String(header || '').trim()] = index;
  });
  return idx;
}

function atualizarBolsaAtualBancoDadosMvp1(spreadsheet, processamento) {
  var sheet = spreadsheet.getSheetByName('Bolsa Atual');
  if (!sheet) {
    sheet = spreadsheet.insertSheet('Bolsa Atual');
  }

  garantirCabecalhoBancoDadosMvp1(sheet, BANCO_DADOS_HEADERS.bolsaAtual, true);
  limparDadosAbaixoDoCabecalhoMvp1(sheet);

  var rows = processamento.alunosEntrada.map(function(aluno) {
    return [
      processamento.processamentoId,
      processamento.fim,
      processamento.fonteEntrada,
      processamento.periodoReferencia,
      processamento.periodo.ano,
      aluno.ordemOriginal,
      aluno.nome,
      aluno.dataNascimento || '',
      aluno.nis || '',
      aluno.responsavelFamiliar || '',
      aluno.nomeNormalizado,
      aluno.nomeNormalizadoSecundario
    ];
  });

  appendRowsBancoDadosMvp1(sheet, rows);
  formatarCabecalhoBancoDadosMvp1(sheet, BANCO_DADOS_HEADERS.bolsaAtual.length);
  if (sheet.getLastRow() > 1) {
    sheet.getRange(2, 2, sheet.getLastRow() - 1, 1).setNumberFormat('dd/MM/yyyy HH:mm');
  }
}

function adicionarProcessamentoBancoDadosMvp1(spreadsheet, processamento) {
  var sheet = spreadsheet.getSheetByName(CONFIG.bancoDados.abas.processamentos);
  var row = [
    processamento.processamentoId,
    processamento.inicio,
    processamento.fim,
    processamento.usuario,
    processamento.fonteEntrada,
    processamento.pastaDiariosId,
    processamento.periodo.id,
    processamento.periodo.nome,
    processamento.periodo.ano,
    processamento.alunosEntrada.length,
    processamento.alunosDiarios.length,
    processamento.resumo.encontrados,
    processamento.resumo.naoEncontrados,
    processamento.resumo.revisar,
    processamento.erros.length,
    processamento.erros.length ? 'Concluido com erros' : 'Concluido',
    processamento.avisos.join(' | ')
  ];

  appendRowsBancoDadosMvp1(sheet, [row]);
}

function adicionarResultadosBancoDadosMvp1(spreadsheet, processamento) {
  var sheet = spreadsheet.getSheetByName(CONFIG.bancoDados.abas.resultados);
  var rows = processamento.resultados.map(function(resultado) {
    return [
      processamento.processamentoId,
      processamento.fim,
      resultado.ordemOriginal,
      resultado.nomeBolsa,
      resultado.dataNascimentoBolsa,
      resultado.nisBolsa,
      resultado.responsavelFamiliarBolsa,
      resultado.nomeEncontrado,
      resultado.turma,
      resultado.serie,
      resultado.situacaoAluno,
      formatarPercentualDecimal(resultado.percentualPresenca),
      resultado.statusPercentual,
      resultado.presencas,
      resultado.faltas,
      resultado.limitePercentual,
      resultado.diarioOrigem,
      resultado.abaOrigem,
      resultado.situacaoProcessamento,
      resultado.observacoes,
      resultado.periodoReferencia,
      resultado.anoReferencia
    ].concat(
      montarCamposMensaisLinhaMvp1(resultado, processamento.periodo),
      montarCamposCompensacaoLinhaMvp1(resultado)
    );
  });

  appendRowsBancoDadosMvp1(sheet, rows);
  aplicarFormatacaoPercentual(sheet, 12, 13);
  aplicarFormatacaoPercentual(sheet, 24, 0);
  aplicarFormatacaoPercentual(sheet, 29, 0);
  aplicarFormatacaoPercentual(sheet, 36, 0);
}

function atualizarAbasVisaoAtualMvp1(spreadsheet, processamento) {
  var abas = CONFIG.saida.abas;
  escreverResultadoPorTurma(spreadsheet.getSheetByName(abas.resultadoTurma), processamento.resultados);
  escreverListaGeral(spreadsheet.getSheetByName(abas.listaGeral), processamento.resultados);
  escreverListaAlfabetica(spreadsheet.getSheetByName(abas.listaAlfabetica), processamento.resultados);
  escreverRevisar(spreadsheet.getSheetByName(abas.revisar), processamento.resultados);
  escreverNaoEncontrados(spreadsheet.getSheetByName(abas.naoEncontrados), processamento.resultados);
  escreverAbaixoLimite(spreadsheet.getSheetByName(abas.abaixoLimite), processamento.resultados);
  escreverAbaixoLimite(
    spreadsheet.getSheetByName(abas.abaixoLimiteInfantil),
    processamento.resultados,
    'INFANTIL'
  );
  escreverAbaixoLimite(
    spreadsheet.getSheetByName(abas.abaixoLimiteFundamental),
    processamento.resultados,
    'FUNDAMENTAL'
  );
  escreverTabela(
    spreadsheet.getSheetByName(abas.faltasCompensadas),
    ['Funcionalidade', 'Status'],
    [['Abatimento automatico de compensacoes', 'Desativado a partir do MVP 2.16']]
  );
}

function adicionarLogBancoDadosMvp1(spreadsheet, processamento) {
  var sheet = spreadsheet.getSheetByName(CONFIG.saida.abas.log);
  var row = [
    processamento.processamentoId,
    processamento.fim,
    processamento.usuario,
    processamento.fonteEntrada,
    processamento.pastaDiariosId,
    processamento.periodoReferencia || (processamento.periodo.nome + ' / ' + processamento.periodo.ano),
    processamento.alunosEntrada.length,
    processamento.resumo.encontrados,
    processamento.resumo.naoEncontrados,
    processamento.resumo.revisar,
    processamento.erros.length,
    processamento.arquivosProcessados.join('\n'),
    processamento.arquivosIgnorados.join('\n'),
    processamento.pastasIgnoradas.join('\n'),
    processamento.avisos.join('\n'),
    processamento.erros.join('\n') || processamento.textoPdfAmostra
  ];

  appendRowsBancoDadosMvp1(sheet, [row]);
  sheet.getRange(2, 2, Math.max(sheet.getLastRow() - 1, 1), 1).setNumberFormat('dd/MM/yyyy HH:mm');
}

function appendRowsBancoDadosMvp1(sheet, rows) {
  if (!rows.length) {
    return;
  }

  var startRow = sheet.getLastRow() + 1;
  sheet.getRange(startRow, 1, rows.length, rows[0].length).setValues(rows);
}

function gerarIdProcessamentoMvp1(processamento) {
  var data = Utilities.formatDate(processamento.inicio, Session.getScriptTimeZone(), 'yyyyMMdd-HHmmss');
  var sufixo = Utilities.getUuid().split('-')[0].toUpperCase();
  return 'PROC-' + data + '-' + sufixo;
}

function getHeadersResultadoPorTurma() {
  return [
    'Turma',
    'Nome no Bolsa Familia',
    'Dt. Nasc. Bolsa Familia',
    'NIS Bolsa Familia',
    'Responsavel familiar Bolsa Familia',
    'Nome encontrado no diario',
    'Situacao do aluno',
    'Percentual de Presenca',
    'Status do percentual',
    'Diario de origem',
    'Aba de origem',
    'Situacao do processamento',
    'Observacoes',
    'Periodo calculado',
    'Mes 1',
    'Percentual Mes 1',
    'Mes 2',
    'Percentual Mes 2',
    'Faltas compensadas',
    'Faltas antes compensacao',
    'Percentual antes compensacao',
    'Datas compensadas',
    'Resumo compensacoes'
  ];
}

function getHeadersListaGeral() {
  return [
    'Ordem original',
    'Nome no Bolsa Familia',
    'Dt. Nasc. Bolsa Familia',
    'NIS Bolsa Familia',
    'Responsavel familiar Bolsa Familia',
    'Nome encontrado no diario',
    'Turma',
    'Situacao do aluno',
    'Percentual de Presenca',
    'Status do percentual',
    'Situacao do processamento',
    'Observacoes',
    'Periodo calculado',
    'Mes 1',
    'Percentual Mes 1',
    'Mes 2',
    'Percentual Mes 2',
    'Faltas compensadas',
    'Faltas antes compensacao',
    'Percentual antes compensacao',
    'Datas compensadas',
    'Resumo compensacoes'
  ];
}

function getHeadersListaAlfabetica() {
  return [
    'Nome no Bolsa Familia',
    'Dt. Nasc. Bolsa Familia',
    'NIS Bolsa Familia',
    'Responsavel familiar Bolsa Familia',
    'Turma',
    'Situacao do aluno',
    'Percentual de Presenca',
    'Situacao do processamento',
    'Observacoes',
    'Periodo calculado',
    'Mes 1',
    'Percentual Mes 1',
    'Mes 2',
    'Percentual Mes 2',
    'Faltas compensadas',
    'Faltas antes compensacao',
    'Percentual antes compensacao',
    'Datas compensadas',
    'Resumo compensacoes'
  ];
}

function getHeadersRevisar() {
  return [
    'Situacao do processamento',
    'Nome no Bolsa Familia',
    'Dt. Nasc. Bolsa Familia',
    'NIS Bolsa Familia',
    'Responsavel familiar Bolsa Familia',
    'Candidatos encontrados',
    'Turmas',
    'Percentuais mensais',
    'Diarios de origem',
    'Abas de origem',
    'Observacoes',
    'Periodo calculado'
  ];
}

function getHeadersNaoEncontrados() {
  return [
    'Ordem original',
    'Nome no Bolsa Familia',
    'Dt. Nasc. Bolsa Familia',
    'NIS Bolsa Familia',
    'Responsavel familiar Bolsa Familia',
    'Situacao',
    'Observacoes',
    'Periodo calculado'
  ];
}

function getHeadersAbaixoLimite() {
  return [
    'Ciclo',
    'Turma',
    'Nome no Bolsa Familia',
    'Presenca Mes 1',
    'Presencas Mes 1',
    'Faltas Mes 1',
    'Presenca Mes 2',
    'Presencas Mes 2',
    'Faltas Mes 2',
    'Observacao'
  ];
}

function getHeadersFaltasCompensadas() {
  return [
    'Turma',
    'Nome no Bolsa Familia',
    'Dt. Nasc. Bolsa Familia',
    'NIS Bolsa Familia',
    'Responsavel familiar Bolsa Familia',
    'Nome encontrado no diario',
    'Situacao do aluno',
    'Percentual de Presenca',
    'Percentual antes compensacao',
    'Faltas antes compensacao',
    'Faltas compensadas',
    'Faltas',
    'Status do percentual',
    'Diario de origem',
    'Aba de origem',
    'Datas compensadas',
    'Resumo compensacoes',
    'Observacoes',
    'Periodo calculado',
    'Mes 1',
    'Percentual Mes 1',
    'Mes 2',
    'Percentual Mes 2'
  ];
}
