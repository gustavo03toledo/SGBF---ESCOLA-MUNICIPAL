function verificarCicloBolsaParaInterface(dados) {
  var entrada = dados || {};
  var ano = Number(entrada.anoReferencia || entrada.ano || new Date().getFullYear());
  var periodoId = entrada.periodoId || (CONFIG.periodosBolsaFamilia[0] && CONFIG.periodosBolsaFamilia[0].id);
  var nomeAba = montarNomeAbaCicloBolsaMvp1(periodoId, ano);
  var spreadsheet = abrirBancoDadosExistenteMvp1();
  var sheet = spreadsheet.getSheetByName(nomeAba);

  return {
    ok: true,
    existe: !!sheet,
    nomeAba: nomeAba,
    totalRegistros: sheet ? Math.max(0, sheet.getLastRow() - 1) : 0,
    url: sheet ? spreadsheet.getUrl() + '#gid=' + sheet.getSheetId() : ''
  };
}

function obterDadosMvp2ParaInterface(parametros) {
  var spreadsheet = abrirBancoDadosExistenteMvp1();
  garantirEstruturaMinimaMvp2(spreadsheet);

  var abas = CONFIG.saida.abas;
  var ultimoProcessamento = obterUltimoProcessamentoMvp2(spreadsheet);
  var ciclosRegistrados = listarCiclosRegistradosMvp2(spreadsheet, 50);
  var cicloAtivo = resolverCicloAtivoMvp2(spreadsheet, parametros || {}, ultimoProcessamento, ciclosRegistrados);
  var cicloBolsaAtual = cicloAtivo.cicloBolsa || montarCicloBolsaMvp2(
    ultimoProcessamento.periodoId,
    ultimoProcessamento.periodoNome,
    ultimoProcessamento.ano,
    ''
  );
  var mesesCicloAtual = obterMesesCicloMvp2(cicloBolsaAtual);

  var visoes = cicloAtivo.nomeAba
    ? montarVisoesCicloBolsaMvp2(spreadsheet, cicloAtivo, 700)
    : null;

  if (!visoes) {
    var visoesAbaixoLimite = montarVisoesAbaixoLimiteMvp2(
      spreadsheet,
      ultimoProcessamento.processamentoId,
      700
    );
    sincronizarAbasAbaixoLimiteMvp2(spreadsheet, visoesAbaixoLimite);
    visoes = {
      geral: lerAbaComoObjetosMvp2(spreadsheet, abas.listaGeral, 700),
      porTurma: lerAbaComoObjetosMvp2(spreadsheet, abas.resultadoTurma, 700),
      abaixoLimite: visoesAbaixoLimite.abaixoLimite,
      abaixoInfantil: visoesAbaixoLimite.abaixoInfantil,
      abaixoFundamental: visoesAbaixoLimite.abaixoFundamental,
      naoEncontrados: lerAbaComoObjetosMvp2(spreadsheet, abas.naoEncontrados, 700),
      revisar: lerAbaComoObjetosMvp2(spreadsheet, abas.revisar, 700),
      correcoes: lerAbaComoObjetosMvp2(spreadsheet, 'Correcoes Manuais', 200, true),
      historico: lerAbaComoObjetosMvp2(spreadsheet, CONFIG.bancoDados.abas.processamentos, 100, true),
      diarios: montarAuditoriaDiariosMvp2(spreadsheet, 700)
    };
  } else {
    visoes.historico = lerAbaComoObjetosMvp2(spreadsheet, CONFIG.bancoDados.abas.processamentos, 100, true);
    visoes.diarios = montarAuditoriaDiariosMvp2(spreadsheet, 700);
  }

  if (!visoes.correcoes && !cicloAtivo.nomeAba) {
    visoes.correcoes = lerAbaComoObjetosMvp2(spreadsheet, 'Correcoes Manuais', 200, true);
  } else if (!visoes.correcoes) {
    visoes.correcoes = {
      nome: 'Revisados - ' + (cicloAtivo.nomeAba || ''),
      headers: [],
      rows: [],
      total: 0
    };
  }
  if (!visoes.historico) {
    visoes.historico = lerAbaComoObjetosMvp2(spreadsheet, CONFIG.bancoDados.abas.processamentos, 100, true);
  }
  if (!visoes.diarios) {
    visoes.diarios = montarAuditoriaDiariosMvp2(spreadsheet, 700);
  }

  anexarCicloBolsaNasVisoesMvp2(visoes, cicloBolsaAtual);

  return {
    ok: true,
    bancoDadosId: spreadsheet.getId(),
    bancoDadosUrl: spreadsheet.getUrl(),
    atualizadoEm: Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy HH:mm:ss'),
    ultimoProcessamento: ultimoProcessamento,
    cicloAtivo: cicloAtivo,
    ciclosRegistrados: ciclosRegistrados,
    cicloBolsaAtual: cicloBolsaAtual,
    mesesCicloAtual: mesesCicloAtual,
    listasAprovadas: listarListasAprovadasMvp2(spreadsheet, 30),
    configuracao: obterConfiguracaoMvp2ParaInterface(),
    resumo: resumirVisoesMvp2(visoes),
    visoes: visoes
  };
}

function garantirEstruturaMinimaMvp2(spreadsheet) {
  var abas = CONFIG.saida.abas;
  var nomesObrigatorios = [
    'Diarios',
    'Indice Alunos Diarios',
    'Frequencias Calculadas',
    'Bolsa Atual',
    'Correcoes Manuais',
    'Listas Aprovadas',
    'Processamento Etapas',
    CONFIG.bancoDados.abas.processamentos,
    CONFIG.bancoDados.abas.resultados,
    abas.resultadoTurma,
    abas.listaGeral,
    abas.listaAlfabetica,
    abas.revisar,
    abas.naoEncontrados,
    abas.abaixoLimite,
    abas.abaixoLimiteInfantil,
    abas.abaixoLimiteFundamental,
    abas.log
  ];

  var precisaReparar = nomesObrigatorios.some(function(nomeAba) {
    return nomeAba && !spreadsheet.getSheetByName(nomeAba);
  });

  if (precisaReparar) {
    verificarEstruturaBancoDadosMvp1(spreadsheet, true);
  }
}

function listarCiclosRegistradosMvp2(spreadsheet, limite) {
  var ordemPeriodos = {};
  CONFIG.periodosBolsaFamilia.forEach(function(periodo, index) {
    ordemPeriodos[periodo.id] = index + 1;
  });

  var ciclos = spreadsheet.getSheets().filter(function(sheet) {
    return ehNomeAbaCicloBolsaMvp1(sheet.getName());
  }).map(function(sheet) {
    var nome = sheet.getName();
    var match = /^(.+)_(\d{4})$/.exec(nome);
    var periodoId = match ? match[1] : '';
    var ano = match ? match[2] : '';
    var periodo = null;
    try {
      periodo = obterPeriodoBolsaFamilia(periodoId);
    } catch (erro) {
      periodo = { id: periodoId, nome: periodoId };
    }

    var meta = obterMetaAbaCicloBolsaMvp2(sheet);
    var cicloBolsa = montarCicloBolsaMvp2(periodoId, periodo.nome, ano, meta.cicloBolsa || '');
    return {
      nomeAba: nome,
      totalRegistros: Math.max(0, sheet.getLastRow() - 1),
      processamentoId: meta.processamentoId || '',
      atualizadoEm: meta.atualizadoEm || '',
      periodoId: periodoId,
      periodoNome: periodo.nome || periodoId,
      ano: ano,
      cicloBolsa: cicloBolsa,
      url: spreadsheet.getUrl() + '#gid=' + sheet.getSheetId(),
      ordemPeriodo: ordemPeriodos[periodoId] || 0
    };
  }).sort(function(a, b) {
    return Number(b.ano || 0) - Number(a.ano || 0) ||
      Number(b.ordemPeriodo || 0) - Number(a.ordemPeriodo || 0) ||
      ordenarTexto(a.nomeAba, b.nomeAba);
  });

  return ciclos.slice(0, Number(limite || 50));
}

function obterMetaAbaCicloBolsaMvp2(sheet) {
  if (!sheet || sheet.getLastRow() <= 1) {
    return {};
  }

  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0];
  var idx = indexarHeadersMvp2(headers);
  var display = sheet.getRange(2, 1, 1, sheet.getLastColumn()).getDisplayValues()[0];
  return {
    processamentoId: getValorHeaderMvp2(display, idx, 'Processamento ID'),
    cicloBolsa: getValorHeaderMvp2(display, idx, 'Ciclo Bolsa'),
    atualizadoEm: getValorHeaderMvp2(display, idx, 'Atualizado em') || getValorHeaderMvp2(display, idx, 'Data atualizacao')
  };
}

function resolverCicloAtivoMvp2(spreadsheet, parametros, ultimoProcessamento, ciclosRegistrados) {
  var entrada = parametros || {};
  var nomeAba = entrada.abaCiclo || entrada.nomeAba || '';
  if (!nomeAba && entrada.periodoId && entrada.anoReferencia) {
    nomeAba = montarNomeAbaCicloBolsaMvp1(entrada.periodoId, entrada.anoReferencia);
  }

  if (!nomeAba && ultimoProcessamento && ultimoProcessamento.periodoId && ultimoProcessamento.ano) {
    var nomeUltimo = montarNomeAbaCicloBolsaMvp1(ultimoProcessamento.periodoId, ultimoProcessamento.ano);
    if (spreadsheet.getSheetByName(nomeUltimo)) {
      nomeAba = nomeUltimo;
    }
  }

  if (!nomeAba && ciclosRegistrados && ciclosRegistrados.length) {
    nomeAba = ciclosRegistrados[0].nomeAba;
  }

  var ciclo = (ciclosRegistrados || []).filter(function(item) {
    return item.nomeAba === nomeAba;
  })[0];

  if (ciclo && spreadsheet.getSheetByName(ciclo.nomeAba)) {
    return ciclo;
  }

  return {
    nomeAba: '',
    cicloBolsa: null,
    totalRegistros: 0
  };
}

function montarVisoesCicloBolsaMvp2(spreadsheet, cicloAtivo, limite) {
  var sheet = spreadsheet.getSheetByName(cicloAtivo.nomeAba);
  if (!sheet || sheet.getLastRow() <= 1) {
    return null;
  }

  var base = lerAbaComoObjetosMvp2(spreadsheet, cicloAtivo.nomeAba, limite || 700);
  var rows = (base.rows || []).map(function(row) {
    return normalizarLinhaCicloBolsaParaVisaoMvp2(row, cicloAtivo);
  });
  var abaixo = montarVisoesAbaixoLimiteCicloMvp2(rows, limite);
  var revisados = rows.filter(function(row) {
    return linhaFoiRevisadaManualmenteMvp2(row) && !linhaRevisadaJaResolvidaMvp2(row);
  });

  return {
    geral: {
      nome: cicloAtivo.nomeAba,
      headers: base.headers,
      rows: rows,
      total: base.total
    },
    porTurma: {
      nome: 'Por Turma - ' + cicloAtivo.nomeAba,
      headers: base.headers,
      rows: rows.slice().sort(function(a, b) {
        return ordenarTexto(a.Turma, b.Turma) || ordenarTexto(a['Nome no Bolsa Familia'], b['Nome no Bolsa Familia']);
      }),
      total: rows.length
    },
    abaixoLimite: abaixo.abaixoLimite,
    abaixoInfantil: abaixo.abaixoInfantil,
    abaixoFundamental: abaixo.abaixoFundamental,
    naoEncontrados: {
      nome: 'Nao Encontrados - ' + cicloAtivo.nomeAba,
      headers: getHeadersNaoEncontrados(),
      rows: rows.filter(function(row) {
        return normalizarTexto(row['Situacao do processamento']) === normalizarTexto('Nao encontrado');
      }).map(function(row) {
        row.Situacao = row['Situacao do processamento'] || 'Nao encontrado';
        return row;
      }),
      total: rows.filter(function(row) {
        return normalizarTexto(row['Situacao do processamento']) === normalizarTexto('Nao encontrado');
      }).length
    },
    revisar: {
      nome: 'Revisar - ' + cicloAtivo.nomeAba,
      headers: getHeadersRevisar(),
      rows: rows.filter(function(row) {
        var situacao = normalizarTexto(row['Situacao do processamento']);
        return situacao && situacao !== normalizarTexto('Encontrado') && situacao !== normalizarTexto('Nao encontrado');
      }),
      total: rows.filter(function(row) {
        var situacao = normalizarTexto(row['Situacao do processamento']);
        return situacao && situacao !== normalizarTexto('Encontrado') && situacao !== normalizarTexto('Nao encontrado');
      }).length
    },
    correcoes: {
      nome: 'Revisados - ' + cicloAtivo.nomeAba,
      headers: base.headers,
      rows: revisados,
      total: revisados.length
    }
  };
}

function normalizarLinhaCicloBolsaParaVisaoMvp2(row, cicloAtivo) {
  row = row || {};
  var ciclo = cicloAtivo && cicloAtivo.cicloBolsa ? cicloAtivo.cicloBolsa : {};
  if (row['Ciclo Bolsa'] && typeof row['Ciclo Bolsa'] === 'object') {
    row['Ciclo Bolsa'] = row['Ciclo Bolsa'].rotulo || '';
  }
  row['Ciclo Bolsa'] = row['Ciclo Bolsa'] || ciclo.rotulo || '';
  row['Periodo ID Bolsa'] = row['Periodo ID Bolsa'] || row['Ciclo ID'] || ciclo.periodoId || '';
  row['Ano Ciclo Bolsa'] = row['Ano Ciclo Bolsa'] || row.Ano || ciclo.ano || '';
  row['Periodo calculado'] = row['Periodo calculado'] || row['Ciclo Bolsa'] || '';
  row['Ano referencia'] = row['Ano referencia'] || row.Ano || '';
  row['Presenca Mes 1'] = row['Presenca Mes 1'] || row['Percentual Mes 1'] || '';
  row['Presenca Mes 2'] = row['Presenca Mes 2'] || row['Percentual Mes 2'] || '';
  row['Percentual Mes 1'] = row['Percentual Mes 1'] || row['Presenca Mes 1'] || '';
  row['Percentual Mes 2'] = row['Percentual Mes 2'] || row['Presenca Mes 2'] || '';
  row.Observacao = row.Observacao || row.Observacoes || '';
  row.Situacao = row.Situacao || row['Situacao do processamento'] || '';
  var validacaoMensal = validarLinhaVisaoMesesCicloMvp2(row, ciclo);
  if (
    normalizarTexto(row['Situacao do processamento']) === normalizarTexto('Encontrado') &&
    !validacaoMensal.ok
  ) {
    row['Situacao do processamento'] = 'Dados incompletos';
    row['Status do percentual'] = 'Dados incompletos';
    row.Situacao = 'Dados incompletos';
    row.Observacao = juntarSemVazios([
      row.Observacao || '',
      'Mes(es) sem frequencia computavel: ' + validacaoMensal.mesesFaltantes.join(', ') + '.'
    ], ' ');
    row.Observacoes = row.Observacao;
  }
  return row;
}

function validarLinhaVisaoMesesCicloMvp2(row, ciclo) {
  var meses = obterMesesCicloMvp2(ciclo);
  var quantidade = meses.length || 0;
  var mesesFaltantes = [];
  if (!quantidade) {
    return {
      ok: true,
      mesesFaltantes: []
    };
  }

  for (var i = 1; i <= quantidade; i++) {
    var percentual = row['Presenca Mes ' + i] || row['Percentual Mes ' + i] || '';
    var presencas = numeroResultadoAbaixoLimiteMvp2(row['Presencas Mes ' + i]);
    var faltas = numeroResultadoAbaixoLimiteMvp2(row['Faltas Mes ' + i]);
    var total = presencas + faltas;
    if (!total || percentual === '') {
      mesesFaltantes.push((meses[i - 1] && meses[i - 1].rotulo) || row['Mes ' + i] || ('Mes ' + i));
    }
  }

  return {
    ok: mesesFaltantes.length === 0,
    mesesFaltantes: mesesFaltantes
  };
}

function linhaFoiRevisadaManualmenteMvp2(row) {
  var revisado = normalizarTexto(row && row['Revisado manualmente']);
  var observacoes = normalizarTexto(
    (row && (row.Observacoes || row.Observacao)) || ''
  );
  return revisado === 'SIM' || observacoes.indexOf('CORRIGIDO MANUALMENTE') !== -1;
}

function linhaRevisadaJaResolvidaMvp2(row) {
  var situacao = normalizarTexto(row && row['Situacao do processamento']);
  return situacao === normalizarTexto('Encontrado');
}

function montarVisoesAbaixoLimiteCicloMvp2(rows, limite) {
  var registros = (rows || []).filter(function(row) {
    return normalizarTexto(row['Status do percentual']) === normalizarTexto('Abaixo do limite');
  }).map(function(row) {
    return {
      etapa: obterEtapaAbaixoLimiteMvp2(row['Limite percentual']),
      row: montarLinhaAbaixoLimiteCicloMvp2(row)
    };
  }).sort(function(a, b) {
    return ordenarTexto(a.row['Nome no Bolsa Familia'], b.row['Nome no Bolsa Familia']) ||
      ordenarTexto(a.row.Turma, b.row.Turma);
  });

  return {
    abaixoLimite: montarVisaoAbaixoLimitePorEtapaMvp2(CONFIG.saida.abas.abaixoLimite, registros, '', limite),
    abaixoInfantil: montarVisaoAbaixoLimitePorEtapaMvp2(CONFIG.saida.abas.abaixoLimiteInfantil, registros, 'INFANTIL', limite),
    abaixoFundamental: montarVisaoAbaixoLimitePorEtapaMvp2(CONFIG.saida.abas.abaixoLimiteFundamental, registros, 'FUNDAMENTAL', limite)
  };
}

function montarLinhaAbaixoLimiteCicloMvp2(row) {
  return {
    'Chave aluno': row['Chave aluno'] || '',
    'Processamento ID': row['Processamento ID'] || '',
    'Ciclo ID': row['Ciclo ID'] || '',
    'Ano': row.Ano || '',
    'Ciclo': montarCicloSimplificadoResultadoMvp2(row['Mes 1'], row['Mes 2'], row['Ciclo Bolsa']),
    'Turma': row.Turma || '',
    'Nome no Bolsa Familia': row['Nome no Bolsa Familia'] || '',
    'NIS Bolsa Familia': row['NIS Bolsa Familia'] || '',
    'Ordem original': row['Ordem original'] || '',
    'Presenca Mes 1': row['Presenca Mes 1'] || row['Percentual Mes 1'] || '',
    'Presencas Mes 1': numeroResultadoAbaixoLimiteMvp2(row['Presencas Mes 1']),
    'Faltas Mes 1': numeroResultadoAbaixoLimiteMvp2(row['Faltas Mes 1']),
    'Faltas ajustadas Mes 1': numeroResultadoAbaixoLimiteMvp2(row['Faltas Mes 1']),
    'Presenca ajustada Mes 1': row['Presenca Mes 1'] || row['Percentual Mes 1'] || '',
    'Presenca Mes 2': row['Presenca Mes 2'] || row['Percentual Mes 2'] || '',
    'Presencas Mes 2': numeroResultadoAbaixoLimiteMvp2(row['Presencas Mes 2']),
    'Faltas Mes 2': numeroResultadoAbaixoLimiteMvp2(row['Faltas Mes 2']),
    'Faltas ajustadas Mes 2': numeroResultadoAbaixoLimiteMvp2(row['Faltas Mes 2']),
    'Presenca ajustada Mes 2': row['Presenca Mes 2'] || row['Percentual Mes 2'] || '',
    'Observacao': row.Observacao || row.Observacoes || ''
  };
}

function valorOuPadraoAjusteFaltasMvp2(valor, padrao) {
  return valor === '' || valor === null || typeof valor === 'undefined'
    ? numeroResultadoAbaixoLimiteMvp2(padrao)
    : numeroResultadoAbaixoLimiteMvp2(valor);
}

function aprovarListaAtualParaInterface(dados) {
  var spreadsheet = abrirBancoDadosExistenteMvp1();
  garantirEstruturaMinimaMvp2(spreadsheet);

  dados = dados || {};
  var ultimo = obterUltimoProcessamentoMvp2(spreadsheet);
  var ciclos = listarCiclosRegistradosMvp2(spreadsheet, 50);
  var cicloAtivo = resolverCicloAtivoMvp2(spreadsheet, { abaCiclo: dados.abaCiclo || '' }, ultimo, ciclos);
  if (!ultimo.processamentoId && !cicloAtivo.nomeAba) {
    throw new Error('Nenhum processamento encontrado para aprovar.');
  }

  var ciclo = cicloAtivo.cicloBolsa || montarCicloBolsaMvp2(
    ultimo.periodoId,
    ultimo.periodoNome,
    ultimo.ano,
    ''
  );
  dados.abaCiclo = cicloAtivo.nomeAba || dados.abaCiclo || '';
  var agora = new Date();
  var timestamp = Utilities.formatDate(agora, Session.getScriptTimeZone(), 'yyyyMMdd-HHmmss');
  var nomeArquivo = 'Lista aprovada Bolsa Familia - ' +
    sanitizarNomeArquivoAprovacaoMvp2(ciclo.rotulo || ultimo.processamentoId) +
    ' - ' +
    timestamp;
  var destino = SpreadsheetApp.create(nomeArquivo);
  preencherPlanilhaAprovadaMvp2(spreadsheet, destino, ultimo, ciclo, dados);
  moverPlanilhaParaPastaResultado(destino.getId(), CONFIG.pastaDiariosId);

  var resumo = contarResumoAprovacaoMvp2(spreadsheet, dados.abaCiclo);
  var aprovacaoId = gerarIdAprovacaoMvp2();
  var sheet = spreadsheet.getSheetByName('Listas Aprovadas') || spreadsheet.insertSheet('Listas Aprovadas');
  garantirCabecalhoBancoDadosMvp1(sheet, BANCO_DADOS_HEADERS.listasAprovadas, true);
  appendRowsBancoDadosMvp1(sheet, [[
    aprovacaoId,
    agora,
    obterUsuarioExecutor(),
    ultimo.processamentoId,
    ciclo.rotulo || '',
    ultimo.ano || '',
    nomeArquivo,
    destino.getId(),
    destino.getUrl(),
    resumo.total,
    resumo.abaixoLimite,
    resumo.naoEncontrados,
    resumo.revisao,
    dados && dados.observacao ? dados.observacao : ''
  ]]);
  formatarCabecalhoBancoDadosMvp1(sheet, BANCO_DADOS_HEADERS.listasAprovadas.length);
  if (sheet.getLastRow() > 1) {
    sheet.getRange(2, 2, sheet.getLastRow() - 1, 1).setNumberFormat('dd/MM/yyyy HH:mm');
  }

  return {
    ok: true,
    mensagem: 'Lista aprovada e salva para conferencia futura.',
    aprovacaoId: aprovacaoId,
    nomeArquivo: nomeArquivo,
    url: destino.getUrl(),
    listasAprovadas: listarListasAprovadasMvp2(spreadsheet, 30)
  };
}

function preencherPlanilhaAprovadaMvp2(origem, destino, ultimo, ciclo, dados) {
  var resumoSheet = destino.getSheets()[0];
  resumoSheet.setName('Resumo');
  var resumo = contarResumoAprovacaoMvp2(origem, dados && dados.abaCiclo);
  escreverTabela(resumoSheet, ['Campo', 'Valor'], [
    ['Aprovado em', new Date()],
    ['Usuario', obterUsuarioExecutor()],
    ['Processamento ID', ultimo.processamentoId || ''],
    ['Ciclo Bolsa', ciclo.rotulo || ''],
    ['Ano referencia', ultimo.ano || ''],
    ['Total de registros', resumo.total],
    ['Abaixo do limite', resumo.abaixoLimite],
    ['Nao encontrados', resumo.naoEncontrados],
    ['Revisao', resumo.revisao],
    ['Observacao', dados && dados.observacao ? dados.observacao : '']
  ]);
  resumoSheet.getRange(2, 2).setNumberFormat('dd/MM/yyyy HH:mm');

  if (dados && dados.abaCiclo) {
    var sourceCiclo = origem.getSheetByName(dados.abaCiclo);
    if (sourceCiclo) {
      var copiaCiclo = sourceCiclo.copyTo(destino);
      copiaCiclo.setName('Dados do Ciclo');
    }
  }

  [
    CONFIG.saida.abas.listaGeral,
    CONFIG.saida.abas.resultadoTurma,
    CONFIG.saida.abas.abaixoLimite,
    CONFIG.saida.abas.abaixoLimiteInfantil,
    CONFIG.saida.abas.abaixoLimiteFundamental,
    CONFIG.saida.abas.naoEncontrados,
    CONFIG.saida.abas.revisar,
    'Correcoes Manuais',
    CONFIG.saida.abas.log
  ].forEach(function(nomeAba) {
    var source = origem.getSheetByName(nomeAba);
    if (!source) {
      return;
    }
    var copia = source.copyTo(destino);
    copia.setName(nomeAba.substring(0, 99));
  });

  escreverAjustesAbaixoLimiteAprovacaoMvp2(destino, dados || {});
  destino.setActiveSheet(resumoSheet);
  SpreadsheetApp.flush();
}

function escreverAjustesAbaixoLimiteAprovacaoMvp2(destino, dados) {
  var ajustes = dados && dados.ajustesAbaixoLimite ? dados.ajustesAbaixoLimite : [];
  if (!ajustes.length) {
    return;
  }

  var headers = ['Lancado'].concat(getHeadersAbaixoLimite());
  var rows = ajustes.map(function(item) {
    return headers.map(function(header) {
      return item && typeof item[header] !== 'undefined' ? item[header] : '';
    });
  });
  var sheet = destino.insertSheet('Abaixo Limite Ajustado');
  escreverTabela(sheet, headers, rows);
  aplicarFormatacaoPercentual(sheet, 5, 0);
  aplicarFormatacaoPercentual(sheet, 8, 0);
}

function contarResumoAprovacaoMvp2(spreadsheet, abaCiclo) {
  if (abaCiclo && spreadsheet.getSheetByName(abaCiclo)) {
    var visoes = montarVisoesCicloBolsaMvp2(
      spreadsheet,
      resolverCicloAtivoMvp2(spreadsheet, { abaCiclo: abaCiclo }, obterUltimoProcessamentoMvp2(spreadsheet), listarCiclosRegistradosMvp2(spreadsheet, 50)),
      5000
    );
    return {
      total: visoes && visoes.geral ? visoes.geral.total : 0,
      abaixoLimite: visoes && visoes.abaixoLimite ? visoes.abaixoLimite.total : 0,
      naoEncontrados: visoes && visoes.naoEncontrados ? visoes.naoEncontrados.total : 0,
      revisao: visoes && visoes.revisar ? visoes.revisar.total : 0
    };
  }

  return {
    total: contarLinhasDadosAbaMvp2(spreadsheet, CONFIG.saida.abas.listaGeral),
    abaixoLimite: contarLinhasDadosAbaMvp2(spreadsheet, CONFIG.saida.abas.abaixoLimite),
    naoEncontrados: contarLinhasDadosAbaMvp2(spreadsheet, CONFIG.saida.abas.naoEncontrados),
    revisao: contarLinhasDadosAbaMvp2(spreadsheet, CONFIG.saida.abas.revisar)
  };
}

function contarLinhasDadosAbaMvp2(spreadsheet, nomeAba) {
  var sheet = spreadsheet.getSheetByName(nomeAba);
  return sheet ? Math.max(0, sheet.getLastRow() - 1) : 0;
}

function listarListasAprovadasMvp2(spreadsheet, limite) {
  var sheet = spreadsheet.getSheetByName('Listas Aprovadas');
  if (!sheet || sheet.getLastRow() <= 1) {
    return [];
  }

  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0];
  var quantidade = Math.min(Number(limite || 30), sheet.getLastRow() - 1);
  var values = sheet.getRange(sheet.getLastRow() - quantidade + 1, 1, quantidade, sheet.getLastColumn()).getDisplayValues();
  values.reverse();

  return values.map(function(row) {
    var item = {};
    headers.forEach(function(header, index) {
      item[header] = row[index];
    });
    return item;
  });
}

function gerarIdAprovacaoMvp2() {
  var data = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMdd-HHmmss');
  return 'APR-' + data + '-' + Utilities.getUuid().split('-')[0].toUpperCase();
}

function sanitizarNomeArquivoAprovacaoMvp2(nome) {
  return String(nome || '')
    .replace(/[\\/:*?"<>|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .substring(0, 80);
}

function obterConfiguracaoMvp2ParaInterface() {
  return {
    ok: true,
    similaridade: obterConfiguracaoSimilaridadeMvp2()
  };
}

function salvarConfiguracaoMvp2ParaInterface(dados) {
  var entrada = dados || {};
  var limite = Number(entrada.limiteSimilaridade);
  var maxCandidatos = Number(entrada.maxCandidatos);

  if (isNaN(limite) || limite < 0.5 || limite > 0.99) {
    throw new Error('O limite de similaridade deve ficar entre 0.50 e 0.99.');
  }

  if (isNaN(maxCandidatos) || maxCandidatos < 1 || maxCandidatos > 20) {
    throw new Error('O maximo de candidatos deve ficar entre 1 e 20.');
  }

  var props = PropertiesService.getScriptProperties();
  props.setProperty('MVP2_LIMITE_SIMILARIDADE', String(limite));
  props.setProperty('MVP2_MAX_CANDIDATOS_SIMILARIDADE', String(Math.round(maxCandidatos)));

  try {
    var spreadsheet = abrirBancoDadosExistenteMvp1();
    atualizarConfiguracaoBancoDadosMvp1(spreadsheet);
  } catch (erro) {
    Logger.log('Configuracao salva, mas banco nao foi atualizado: ' + erro.message);
  }

  return {
    ok: true,
    mensagem: 'Configuracao do MVP2 salva.',
    configuracao: obterConfiguracaoMvp2ParaInterface()
  };
}

function buscarAlunoRevisaoAssistidaParaInterface(dadosBusca) {
  var spreadsheet = abrirBancoDadosExistenteMvp1();
  garantirEstruturaMinimaMvp2(spreadsheet);

  var contexto = obterContextoBuscaRevisaoMvp2(spreadsheet, dadosBusca || {});
  var sheetIndice = spreadsheet.getSheetByName('Indice Alunos Diarios');
  var sheetCache = spreadsheet.getSheetByName('Frequencias Calculadas');
  if (!sheetCache) {
    sheetCache = spreadsheet.insertSheet('Frequencias Calculadas');
  }
  var indice = carregarIndiceAlunosDiariosMvp1(sheetIndice, contexto.intervalo.ano);
  var arquivosConhecidos = carregarArquivosDiariosConhecidosRevisaoMvp2(spreadsheet);
  var selecao = selecionarCandidatosRevisaoAssistidaMvp2(indice, dadosBusca || {}, contexto.intervalo);

  if (selecao.filtros && selecao.filtros.buscaEstruturadaCompleta) {
    var diretaEstruturada = buscarCandidatosRevisaoDiretaMvp2(dadosBusca || {}, contexto.intervalo, sheetCache, indice, arquivosConhecidos);
    if (diretaEstruturada.candidatos.length) {
      diretaEstruturada.candidatos = completarCandidatosRevisaoComAbasDoCicloMvp2(
        diretaEstruturada.candidatos,
        dadosBusca || {},
        contexto.intervalo
      );
      return montarRetornoBuscaDiretaRevisaoMvp2(diretaEstruturada, contexto);
    }
  }

  if (!selecao.candidatos.length) {
    var diretaSemIndice = buscarCandidatosRevisaoDiretaMvp2(dadosBusca || {}, contexto.intervalo, sheetCache, indice, arquivosConhecidos);
    if (diretaSemIndice.candidatos.length) {
      diretaSemIndice.candidatos = completarCandidatosRevisaoComAbasDoCicloMvp2(
        diretaSemIndice.candidatos,
        dadosBusca || {},
        contexto.intervalo
      );
      return montarRetornoBuscaDiretaRevisaoMvp2(diretaSemIndice, contexto);
    }

    return {
      ok: true,
      candidatos: [],
      mensagem: diretaSemIndice.avisos && diretaSemIndice.avisos.length
        ? diretaSemIndice.avisos.join(' ')
        : 'Nenhum candidato localizado no indice nem na varredura direta com os dados informados.',
      contexto: contexto.publico,
      filtros: diretaSemIndice.filtros || selecao.filtros,
      avisos: diretaSemIndice.avisos || []
    };
  }

  var calculo = calcularFrequenciasSelecionadasMvp1(
    selecao.candidatos,
    contexto.intervalo,
    sheetCache,
    '',
    new Date()
  );
  var frequencias = consolidarFrequenciasMesmoAlunoTurmaMvp1(calculo.alunos);
  var candidatos = montarCandidatosRevisaoMvp2(frequencias, selecao, contexto.intervalo);
  candidatos = completarCandidatosRevisaoComAbasDoCicloMvp2(
    candidatos,
    dadosBusca || {},
    contexto.intervalo
  );

  if (candidatos.length && deveBuscarDiretoParaCompletarRevisaoMvp2(candidatos, selecao.filtros, contexto.intervalo)) {
    var diretaParaCompletar = buscarCandidatosRevisaoDiretaMvp2(dadosBusca || {}, contexto.intervalo, sheetCache, indice, arquivosConhecidos);
    diretaParaCompletar.candidatos = completarCandidatosRevisaoComAbasDoCicloMvp2(
      diretaParaCompletar.candidatos,
      dadosBusca || {},
      contexto.intervalo
    );
    if (temCandidatoMensalCompletoMvp2(diretaParaCompletar.candidatos, contexto.intervalo)) {
      return montarRetornoBuscaDiretaRevisaoMvp2(diretaParaCompletar, contexto);
    }
  }

  if (!candidatos.length) {
    var diretaSemFrequencia = buscarCandidatosRevisaoDiretaMvp2(dadosBusca || {}, contexto.intervalo, sheetCache, indice, arquivosConhecidos);
    if (diretaSemFrequencia.candidatos.length) {
      diretaSemFrequencia.candidatos = completarCandidatosRevisaoComAbasDoCicloMvp2(
        diretaSemFrequencia.candidatos,
        dadosBusca || {},
        contexto.intervalo
      );
      return montarRetornoBuscaDiretaRevisaoMvp2(diretaSemFrequencia, contexto);
    }
  }

  return {
    ok: true,
    candidatos: candidatos,
    mensagem: candidatos.length
      ? 'Busca no indice concluida com ' +
        candidatos.length +
        ' candidato(s). ' +
        montarResumoEstatisticasBuscaRevisaoMvp2({
          localizacoesSelecionadas: selecao.candidatos.length,
          frequenciasCache: calculo.reutilizadasDoCache
        })
      : 'Candidatos localizados, mas sem frequencia calculavel para o periodo.',
    contexto: contexto.publico,
    filtros: selecao.filtros,
    estatisticas: {
      localizacoesSelecionadas: selecao.candidatos.length,
      frequenciasCalculadas: calculo.calculadasAgora,
      frequenciasCache: calculo.reutilizadasDoCache
    },
    avisos: calculo.avisos || []
  };
}

function montarRetornoBuscaDiretaRevisaoMvp2(resultadoDireto, contexto) {
  return {
    ok: true,
    candidatos: resultadoDireto.candidatos,
    mensagem: 'Busca direta nos diarios concluida com ' +
      resultadoDireto.candidatos.length +
      ' candidato(s). ' +
      montarResumoEstatisticasBuscaRevisaoMvp2(resultadoDireto.estatisticas),
    contexto: contexto.publico,
    filtros: resultadoDireto.filtros,
    estatisticas: resultadoDireto.estatisticas,
    avisos: resultadoDireto.avisos || []
  };
}

function deveBuscarDiretoParaCompletarRevisaoMvp2(candidatos, filtros, intervalo) {
  if (!filtros || !filtros.buscaDiretaPermitida || !(candidatos || []).length) {
    return false;
  }
  return !temCandidatoMensalCompletoMvp2(candidatos, intervalo);
}

function temCandidatoMensalCompletoMvp2(candidatos, intervalo) {
  return (candidatos || []).some(function(candidato) {
    return validarFrequenciaMensalCompletaMvp2(candidato, intervalo).ok;
  });
}

function completarCandidatosRevisaoComAbasDoCicloMvp2(candidatos, dadosBusca, intervalo) {
  var lista = candidatos || [];
  if (!lista.length || !intervalo) {
    return lista;
  }

  return lista.map(function(candidato) {
    if (validarFrequenciaMensalCompletaMvp2(candidato, intervalo).ok) {
      return candidato;
    }
    return completarCandidatoRevisaoComAbasDoCicloMvp2(candidato, dadosBusca || {}, intervalo);
  });
}

function completarCandidatoRevisaoComAbasDoCicloMvp2(candidato, dadosBusca, intervalo) {
  if (!candidato || !candidato.arquivoId) {
    return candidato;
  }

  var aberto = null;
  try {
    aberto = abrirPlanilhaParaLeitura({
      id: candidato.arquivoId,
      nome: candidato.nomeArquivo || candidato.diarioOrigem || '',
      url: candidato.arquivoUrl || '',
      mimeType: candidato.mimeType || MIME_GOOGLE_SHEETS,
      caminho: candidato.caminhoArquivo || ''
    });

    var registros = calcularRegistrosCandidatoEmAbasDoCicloMvp2(
      aberto.spreadsheet,
      candidato,
      dadosBusca || {},
      intervalo
    );
    if (!registros.length) {
      return candidato;
    }

    var consolidados = consolidarFrequenciasMesmoAlunoTurmaMvp1(registros);
    var selecao = {
      candidatos: registros.map(function(registro) {
        return {
          arquivoId: registro.arquivoId,
          turma: registro.turma,
          nomeNormalizado: registro.nomeNormalizado,
          numeroChamada: registro.numeroChamada,
          scoreRevisao: candidato.score || 0
        };
      })
    };
    var completos = montarCandidatosRevisaoMvp2(consolidados, selecao, intervalo);
    var melhor = escolherMelhorCandidatoConfirmacaoMvp2(
      completos,
      candidato,
      dadosBusca || {},
      intervalo
    );
    if (!melhor) {
      return candidato;
    }

    melhor.observacaoLeitura = juntarSemVazios([
      melhor.observacaoLeitura || '',
      'Frequencia consolidada por varredura das abas do ciclo no diario.'
    ], ' ');
    return melhor;
  } catch (erro) {
    candidato.observacaoLeitura = juntarSemVazios([
      candidato.observacaoLeitura || '',
      'Nao foi possivel consolidar abas do ciclo no diario: ' + erro.message
    ], ' ');
    return candidato;
  } finally {
    if (aberto && aberto.tempFileId) {
      try {
        DriveApp.getFileById(aberto.tempFileId).setTrashed(true);
      } catch (erroLimpeza) {}
    }
  }
}

function calcularRegistrosCandidatoEmAbasDoCicloMvp2(spreadsheet, candidato, dadosBusca, intervalo) {
  var filtros = montarFiltrosRevisaoMvp2(dadosBusca || {});
  var registros = [];
  var cacheColunas = {};
  var numeroBusca = filtros.numeroChamada || String(candidato.numeroChamada || '').replace(/\D/g, '');
  var nomeBusca = normalizarNome(
    dadosBusca.nomeBusca ||
    dadosBusca.nomeBolsa ||
    candidato.nomeAluno ||
    candidato.nomeEncontrado ||
    ''
  );
  var nomeCandidato = normalizarNome(candidato.nomeAluno || candidato.nomeEncontrado || '');
  var turmaCandidato = normalizarTextoTurmaAliasMvp2(candidato.turma || '');
  var fonteConfereTurma = fonteAtendeFiltrosTurmaRevisaoMvp2(candidato, filtros) || !!turmaCandidato;

  spreadsheet.getSheets().forEach(function(sheet) {
    var nomeAba = sheet.getName();
    if (ehAbaIgnorada(nomeAba)) {
      return;
    }

    var colunasPeriodo = identificarColunasDeDatas(sheet, intervalo);
    if (!colunasPeriodo.length) {
      return;
    }

    var serie = sheet.getRange(CONFIG.celulas.serie).getDisplayValue();
    var turmaOriginal = sheet.getRange(CONFIG.celulas.turma).getDisplayValue();
    var turma = formatarTurmaCompleta(serie, turmaOriginal);
    var cabecalhoConfereTurma = turmaPermiteConsolidacaoRevisaoMvp2(serie, turmaOriginal, turma, filtros, turmaCandidato);
    if (!cabecalhoConfereTurma && !fonteConfereTurma) {
      return;
    }

    var linhaAluno = localizarLinhaAlunoParaConsolidacaoRevisaoMvp2(
      sheet,
      numeroBusca,
      nomeBusca,
      nomeCandidato
    );
    if (!linhaAluno) {
      return;
    }

    var nomeAluno = sheet.getRange(linhaAluno, CONFIG.colunas.nomeAluno).getDisplayValue();
    var nomeNormalizado = normalizarNome(nomeAluno);
    var localizacao = {
      indiceId: montarIndiceIdDiarioMvp1(candidato.arquivoId, nomeAba, linhaAluno, nomeNormalizado),
      ano: intervalo.ano,
      nomeNormalizado: nomeNormalizado,
      nomeNormalizadoSecundario: normalizarNomeSecundario(nomeAluno),
      nomeAluno: nomeAluno,
      situacaoAluno: sheet.getRange(linhaAluno, CONFIG.colunas.situacaoAluno).getDisplayValue(),
      serie: cabecalhoConfereTurma ? (serie || candidato.serie || '') : (filtros.serieOriginal || candidato.serie || serie || ''),
      turma: cabecalhoConfereTurma ? (turma || candidato.turma || '') : (filtros.turmaCompletaOriginal || candidato.turma || turma || ''),
      numeroChamada: numeroBusca || String(linhaAluno - CONFIG.linhaInicialAlunos + 1),
      linhaAluno: linhaAluno,
      abaOrigem: nomeAba,
      nomeArquivo: candidato.nomeArquivo || candidato.diarioOrigem || '',
      arquivoId: candidato.arquivoId,
      arquivoUrl: candidato.arquivoUrl || '',
      caminhoArquivo: candidato.caminhoArquivo || '',
      mimeType: candidato.mimeType || MIME_GOOGLE_SHEETS
    };

    cacheColunas[nomeAba] = colunasPeriodo;
    var registro = calcularFrequenciaLocalizacaoMvp1(spreadsheet, localizacao, intervalo, cacheColunas);
    if (!cabecalhoConfereTurma) {
      registro.observacaoLeitura = juntarSemVazios([
        registro.observacaoLeitura || '',
        'Aba aceita pela revisao: cabecalho de turma divergente, mas arquivo, chamada e nome conferem.'
      ], ' ');
    }
    registros.push(registro);
  });

  return registros;
}

function turmaPermiteConsolidacaoRevisaoMvp2(serie, turmaOriginal, turmaCompleta, filtros, turmaCandidato) {
  if (turmaAtendeFiltrosRevisaoDiretaMvp2(serie, turmaOriginal, turmaCompleta, filtros)) {
    return true;
  }

  var texto = normalizarTextoTurmaAliasMvp2([serie, turmaOriginal, turmaCompleta].join(' '));
  if (!texto && turmaCandidato) {
    return true;
  }
  return !!turmaCandidato && (
    texto.indexOf(turmaCandidato) !== -1 ||
    turmaCandidato.indexOf(texto) !== -1
  );
}

function localizarLinhaAlunoParaConsolidacaoRevisaoMvp2(sheet, numeroBusca, nomeBusca, nomeCandidato) {
  if (numeroBusca) {
    var linhaNumero = CONFIG.linhaInicialAlunos + Number(numeroBusca) - 1;
    if (linhaNumero <= sheet.getLastRow()) {
      var nomeLinha = sheet.getRange(linhaNumero, CONFIG.colunas.nomeAluno).getDisplayValue();
      if (nomeLinha && nomeLinhaConfereConsolidacaoRevisaoMvp2(nomeLinha, nomeBusca, nomeCandidato)) {
        return linhaNumero;
      }
    }
  }

  var lastRow = sheet.getLastRow();
  if (lastRow < CONFIG.linhaInicialAlunos) {
    return 0;
  }
  var nomes = sheet.getRange(
    CONFIG.linhaInicialAlunos,
    CONFIG.colunas.nomeAluno,
    lastRow - CONFIG.linhaInicialAlunos + 1,
    1
  ).getDisplayValues();
  for (var i = 0; i < nomes.length; i++) {
    if (nomeLinhaConfereConsolidacaoRevisaoMvp2(nomes[i][0], nomeBusca, nomeCandidato)) {
      return CONFIG.linhaInicialAlunos + i;
    }
  }
  return 0;
}

function nomeLinhaConfereConsolidacaoRevisaoMvp2(nomeLinha, nomeBusca, nomeCandidato) {
  var nome = normalizarNome(nomeLinha);
  if (!nome) {
    return false;
  }
  if ((nomeBusca && nome === nomeBusca) || (nomeCandidato && nome === nomeCandidato)) {
    return true;
  }
  var alvo = nomeBusca || nomeCandidato;
  return alvo ? calcularSimilaridadeNome(alvo, nome) >= 0.92 : false;
}

function buscarCandidatosRevisaoDiretaMvp2(dadosBusca, intervalo, sheetCache, indice, arquivosConhecidos) {
  var filtros = montarFiltrosRevisaoMvp2(dadosBusca);
  if (!filtros.nomeNormalizado && !filtros.turmaNormalizada && !filtros.serieNormalizada && !filtros.numeroChamada) {
    return {
      candidatos: [],
      filtros: filtros,
      avisos: [],
      estatisticas: {
        fonte: 'VARREDURA_DIRETA',
        diariosVerificados: 0,
        localizacoesSelecionadas: 0,
        frequenciasCalculadas: 0,
        frequenciasCache: 0
      }
    };
  }

  if (!filtros.buscaDiretaPermitida) {
    return {
      candidatos: [],
      filtros: filtros,
      avisos: ['Para busca direta nos diarios, informe pelo menos nome e turma, ou ano/serie, turma e chamada.'],
      estatisticas: {
        fonte: 'VARREDURA_DIRETA',
        diariosVerificados: 0,
        localizacoesSelecionadas: 0,
        frequenciasCalculadas: 0,
        frequenciasCache: 0
      }
    };
  }

  garantirCabecalhoBancoDadosMvp1(sheetCache, BANCO_DADOS_HEADERS.frequenciasCalculadas, true);
  var inicio = new Date();
  var arquivosDoIndice = montarArquivosBuscaDiretaPorIndiceMvp2(indice || [], filtros);
  var arquivosDoBanco = [];
  var avisosIniciais = [];
  var listagem = null;
  var arquivos = [];
  var fonteBusca = arquivosDoIndice.length ? 'INDICE_TURMA' : 'VARREDURA_DIRETA';

  if (arquivosDoIndice.length) {
    arquivos = ordenarArquivosBuscaRevisaoMvp2(arquivosDoIndice, filtros);
  } else if ((arquivosConhecidos || []).length) {
    arquivosDoBanco = selecionarArquivosConhecidosBuscaRevisaoMvp2(arquivosConhecidos, filtros);
    fonteBusca = 'DIARIOS_BANCO';
    arquivos = ordenarArquivosBuscaRevisaoMvp2(arquivosDoBanco, filtros);
    if (!arquivos.length) {
      avisosIniciais.push('Nenhum diario conhecido no banco combinou com ano/serie, turma e chamada informados. Confira os campos ou atualize o indice.');
    }
  } else {
    listagem = listarDiariosDaPasta(CONFIG.pastaDiariosId);
    arquivos = ordenarArquivosBuscaRevisaoMvp2(listagem.arquivos || [], filtros);
  }

  var cache = carregarCacheFrequenciasMvp1(sheetCache, intervalo);
  var cacheIdsNovos = {};
  var todosRegistros = [];
  var todasLocalizacoes = [];
  var avisos = avisosIniciais.concat(listagem ? (listagem.erros || []) : []);
  var frequenciasCalculadas = 0;
  var frequenciasCache = 0;
  var diariosVerificados = 0;

  for (var arquivoIndex = 0; arquivoIndex < arquivos.length; arquivoIndex++) {
    var arquivo = arquivos[arquivoIndex];
    verificarTempoExecucaoMvp1(inicio, 'busca direta de revisao assistida');
    diariosVerificados += 1;
    var aberto = null;

    try {
      aberto = abrirPlanilhaParaLeitura(arquivo);
      var leitura = varrerPlanilhaRevisaoDiretaMvp2(
        aberto.spreadsheet,
        arquivo,
        intervalo,
        filtros,
        cache,
        cacheIdsNovos
      );

      if (leitura.linhasCache.length) {
        appendRowsBancoDadosMvp1(sheetCache, leitura.linhasCache);
      }

      todosRegistros = todosRegistros.concat(leitura.registros);
      todasLocalizacoes = todasLocalizacoes.concat(leitura.localizacoes);
      avisos = avisos.concat(leitura.avisos || []);
      frequenciasCalculadas += leitura.calculadasAgora || 0;
      frequenciasCache += leitura.reutilizadasDoCache || 0;
    } catch (erro) {
      avisos.push('Erro na busca direta em "' + arquivo.nome + '": ' + erro.message);
    } finally {
      if (aberto && aberto.tempFileId) {
        try {
          DriveApp.getFileById(aberto.tempFileId).setTrashed(true);
        } catch (erroLimpeza) {
          avisos.push('Nao foi possivel remover copia temporaria de "' + arquivo.nome + '".');
        }
      }
    }

    if (filtros.buscaEstruturadaCompleta && todasLocalizacoes.length) {
      break;
    }
  }

  var selecao = {
    candidatos: deduplicarPorChave(todasLocalizacoes, function(localizacao) {
      return localizacao.indiceId;
    }),
    filtros: filtros
  };
  var frequencias = consolidarFrequenciasMesmoAlunoTurmaMvp1(todosRegistros);
  var candidatos = montarCandidatosRevisaoMvp2(frequencias, selecao, intervalo).slice(0, filtros.maxCandidatosBusca || 20);

  return {
    candidatos: candidatos,
    filtros: filtros,
    avisos: avisos,
    estatisticas: {
      fonte: fonteBusca,
      diariosVerificados: diariosVerificados,
      diariosOrdenados: arquivos.length,
      localizacoesSelecionadas: selecao.candidatos.length,
      frequenciasCalculadas: frequenciasCalculadas,
      frequenciasCache: frequenciasCache
    }
  };
}

function montarArquivosBuscaDiretaPorIndiceMvp2(indice, filtros) {
  if (!filtros || !filtros.temFiltroEstruturado) {
    return [];
  }

  var porArquivo = {};
  (indice || []).forEach(function(localizacao) {
    if (!localizacao || !localizacao.arquivoId) {
      return;
    }

    if (!localizacaoAtendeFiltrosDeArquivoRevisaoMvp2(localizacao, filtros)) {
      return;
    }

    porArquivo[localizacao.arquivoId] = porArquivo[localizacao.arquivoId] || {
      id: localizacao.arquivoId,
      nome: localizacao.nomeArquivo,
      mimeType: localizacao.mimeType,
      url: localizacao.arquivoUrl,
      caminho: localizacao.caminhoArquivo
    };
  });

  return Object.keys(porArquivo).map(function(id) {
    return porArquivo[id];
  }).slice(0, 30);
}

function carregarArquivosDiariosConhecidosRevisaoMvp2(spreadsheet) {
  var sheet = spreadsheet.getSheetByName('Diarios');
  if (!sheet || sheet.getLastRow() <= 1) {
    return [];
  }

  var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, BANCO_DADOS_HEADERS.diarios.length).getValues();
  var porId = {};
  rows.forEach(function(row) {
    var arquivoId = row[0];
    var mimeType = row[4];
    var status = String(row[5] || '').toUpperCase();
    if (!arquivoId || porId[arquivoId] || status === 'IGNORADO') {
      return;
    }

    if (mimeType && !ehArquivoPlanilhaSuportado(mimeType)) {
      return;
    }

    porId[arquivoId] = {
      id: arquivoId,
      nome: row[1],
      caminho: row[2],
      url: row[3],
      mimeType: mimeType || MIME_GOOGLE_SHEETS,
      statusBanco: row[5] || '',
      origemBanco: true
    };
  });

  return Object.keys(porId).map(function(id) {
    return porId[id];
  });
}

function selecionarArquivosConhecidosBuscaRevisaoMvp2(arquivos, filtros) {
  var limite = filtros.buscaEstruturadaCompleta ? 8 : 25;
  return (arquivos || []).map(function(arquivo) {
    return {
      arquivo: arquivo,
      score: pontuarArquivoBuscaRevisaoMvp2(arquivo, filtros)
    };
  }).filter(function(item) {
    return item.score > 0;
  }).sort(function(a, b) {
    return b.score - a.score || ordenarTexto(a.arquivo.nome, b.arquivo.nome);
  }).slice(0, limite).map(function(item) {
    return item.arquivo;
  });
}

function localizacaoAtendeFiltrosDeArquivoRevisaoMvp2(localizacao, filtros) {
  var textoTurma = normalizarTextoTurmaAliasMvp2([
    localizacao.serie,
    localizacao.turma,
    localizacao.nomeArquivo,
    localizacao.caminhoArquivo
  ].join(' '));
  var numeroLocal = String(localizacao.numeroChamada || '').replace(/\D/g, '');

  if (filtros.serieNormalizada && textoTurma.indexOf(filtros.serieNormalizada) === -1) {
    return false;
  }

  if (filtros.turmaNormalizada && !textoContemFiltroTurmaRevisaoMvp2(textoTurma, filtros.turmaNormalizada)) {
    return false;
  }

  if (filtros.numeroChamada && numeroLocal && filtros.numeroChamada !== numeroLocal) {
    return false;
  }

  return true;
}

function varrerPlanilhaRevisaoDiretaMvp2(spreadsheet, arquivo, intervalo, filtros, cache, cacheIdsNovos) {
  var localizacoes = [];
  var registros = [];
  var linhasCache = [];
  var avisos = [];
  var calculadasAgora = 0;
  var reutilizadasDoCache = 0;

  spreadsheet.getSheets().forEach(function(sheet) {
    var nomeAba = sheet.getName();
    if (ehAbaIgnorada(nomeAba)) {
      return;
    }

    var colunasPeriodo = identificarColunasDeDatas(sheet, intervalo);
    if (!colunasPeriodo.length) {
      return;
    }

    var serie = sheet.getRange(CONFIG.celulas.serie).getDisplayValue();
    var turmaOriginal = sheet.getRange(CONFIG.celulas.turma).getDisplayValue();
    var turma = formatarTurmaCompleta(serie, turmaOriginal);
    var cabecalhoConfereTurma = turmaAtendeFiltrosRevisaoDiretaMvp2(serie, turmaOriginal, turma, filtros);
    var arquivoConfereTurma = fonteAtendeFiltrosTurmaRevisaoMvp2(arquivo, filtros);
    if (!cabecalhoConfereTurma && !arquivoConfereTurma) {
      return;
    }

    var lastRow = sheet.getLastRow();
    if (lastRow < CONFIG.linhaInicialAlunos) {
      return;
    }

    var lastCol = Math.max(CONFIG.colunas.nomeAluno, CONFIG.colunas.situacaoAluno);
    var linhaInicialBusca = CONFIG.linhaInicialAlunos;
    var numRows = lastRow - CONFIG.linhaInicialAlunos + 1;
    if (filtros.numeroChamada) {
      var numeroLinha = Number(filtros.numeroChamada);
      if (!isNaN(numeroLinha) && numeroLinha > 0) {
        linhaInicialBusca = CONFIG.linhaInicialAlunos + numeroLinha - 1;
        if (linhaInicialBusca > lastRow) {
          return;
        }
        numRows = 1;
      }
    }
    var range = sheet.getRange(linhaInicialBusca, 1, numRows, lastCol);
    var valores = range.getValues();
    var textos = range.getDisplayValues();
    var cacheColunas = {};
    cacheColunas[nomeAba] = colunasPeriodo;

    valores.forEach(function(row, offset) {
      var numeroChamada = String(textos[offset][0] || row[0] || offset + 1).trim();
      var numeroNormalizado = String(numeroChamada || '').replace(/\D/g, '');
      if (filtros.numeroChamada && filtros.numeroChamada !== numeroNormalizado) {
        return;
      }

      var nomeAluno = String(textos[offset][CONFIG.colunas.nomeAluno - 1] || row[CONFIG.colunas.nomeAluno - 1] || '').trim();
      if (!nomeAluno) {
        return;
      }

      var linhaAluno = linhaInicialBusca + offset;
      var nomeNormalizado = normalizarNome(nomeAluno);
      var localizacao = {
        indiceId: montarIndiceIdDiarioMvp1(arquivo.id, nomeAba, linhaAluno, nomeNormalizado),
        ano: intervalo.ano,
        nomeNormalizado: nomeNormalizado,
        nomeNormalizadoSecundario: normalizarNomeSecundario(nomeAluno),
        nomeAluno: nomeAluno,
        situacaoAluno: String(textos[offset][CONFIG.colunas.situacaoAluno - 1] || row[CONFIG.colunas.situacaoAluno - 1] || '').trim(),
        serie: cabecalhoConfereTurma ? serie : (filtros.serieOriginal || serie),
        turma: cabecalhoConfereTurma ? (turma || arquivo.nome) : (filtros.turmaCompletaOriginal || turma || arquivo.nome),
        numeroChamada: numeroChamada,
        linhaAluno: linhaAluno,
        abaOrigem: nomeAba,
        nomeArquivo: arquivo.nome,
        arquivoId: arquivo.id,
        arquivoUrl: arquivo.url,
        caminhoArquivo: arquivo.caminho,
        mimeType: arquivo.mimeType
      };

      if (!localizacaoAtendeFiltrosObrigatoriosRevisaoMvp2(localizacao, filtros)) {
        return;
      }

      var score = pontuarLocalizacaoRevisaoMvp2(localizacao, filtros);
      if (score < filtros.scoreMinimo) {
        return;
      }

      localizacao.scoreRevisao = score;
      var cacheId = montarCacheIdFrequenciaMvp1(localizacao, intervalo);
      var registro = cache[cacheId];
      if (registro && frequenciaCacheMensalCompletaMvp1(registro, intervalo)) {
        reutilizadasDoCache += 1;
      } else {
        if (registro) {
          delete cache[cacheId];
        }
        registro = calcularFrequenciaLocalizacaoMvp1(spreadsheet, localizacao, intervalo, cacheColunas);
        if (!cabecalhoConfereTurma) {
          registro.observacaoLeitura = juntarSemVazios([
            registro.observacaoLeitura || '',
            'Aba aceita pela revisao: cabecalho de turma divergente, mas arquivo, chamada e nome conferem.'
          ], ' ');
        }
        cache[cacheId] = registro;
        calculadasAgora += 1;
        if (!cacheIdsNovos[cacheId]) {
          cacheIdsNovos[cacheId] = true;
          linhasCache.push(montarLinhaFrequenciaCalculadaBancoMvp1(registro, intervalo, new Date()));
        }
      }

      localizacoes.push(localizacao);
      registros.push(registro);
    });
  });

  return {
    localizacoes: localizacoes,
    registros: registros,
    linhasCache: linhasCache,
    avisos: avisos,
    calculadasAgora: calculadasAgora,
    reutilizadasDoCache: reutilizadasDoCache
  };
}

function turmaAtendeFiltrosRevisaoDiretaMvp2(serie, turmaOriginal, turmaCompleta, filtros) {
  var texto = normalizarTextoTurmaAliasMvp2([serie, turmaOriginal, turmaCompleta].join(' '));
  if (
    filtros.serieNormalizada &&
    filtros.turmaNormalizada &&
    filtros.turmaCompletaNormalizada &&
    texto.indexOf(filtros.turmaCompletaNormalizada) === -1
  ) {
    return false;
  }
  if (filtros.serieNormalizada && texto.indexOf(filtros.serieNormalizada) === -1) {
    return false;
  }
  if (filtros.turmaNormalizada && !textoContemFiltroTurmaRevisaoMvp2(texto, filtros.turmaNormalizada)) {
    return false;
  }
  return true;
}

function textoContemFiltroTurmaRevisaoMvp2(textoNormalizado, turmaNormalizada) {
  if (!turmaNormalizada) {
    return true;
  }
  if (turmaNormalizada.length <= 2) {
    return textoNormalizado.split(' ').indexOf(turmaNormalizada) !== -1;
  }
  return textoNormalizado.indexOf(turmaNormalizada) !== -1;
}

function normalizarTextoTurmaAliasMvp2(valor) {
  return normalizarTexto(valor)
    .replace(/\bJD\b/g, 'JARDIM')
    .replace(/\s+/g, ' ')
    .trim();
}

function fonteAtendeFiltrosTurmaRevisaoMvp2(fonte, filtros) {
  if (!fonte || !filtros) {
    return false;
  }

  var texto = normalizarTextoTurmaAliasMvp2([
    fonte.nome,
    fonte.nomeArquivo,
    fonte.diarioOrigem,
    fonte.caminho,
    fonte.caminhoArquivo,
    fonte.turma
  ].join(' '));

  if (!texto) {
    return false;
  }

  if (filtros.turmaCompletaNormalizada && texto.indexOf(filtros.turmaCompletaNormalizada) !== -1) {
    return true;
  }

  if (filtros.serieNormalizada && filtros.turmaNormalizada) {
    return texto.indexOf(filtros.serieNormalizada) !== -1 &&
      textoContemFiltroTurmaRevisaoMvp2(texto, filtros.turmaNormalizada);
  }

  if (filtros.turmaNormalizada) {
    return textoContemFiltroTurmaRevisaoMvp2(texto, filtros.turmaNormalizada);
  }

  return false;
}

function ordenarArquivosBuscaRevisaoMvp2(arquivos, filtros) {
  return (arquivos || []).map(function(arquivo) {
    return {
      arquivo: arquivo,
      score: pontuarArquivoBuscaRevisaoMvp2(arquivo, filtros)
    };
  }).sort(function(a, b) {
    return b.score - a.score || ordenarTexto(a.arquivo.nome, b.arquivo.nome);
  }).map(function(item) {
    return item.arquivo;
  });
}

function pontuarArquivoBuscaRevisaoMvp2(arquivo, filtros) {
  var texto = normalizarTextoTurmaAliasMvp2([arquivo.nome, arquivo.caminho].join(' '));
  var score = 0;
  if (filtros.serieNormalizada && texto.indexOf(filtros.serieNormalizada) !== -1) {
    score += 30;
  }
  if (filtros.turmaNormalizada && textoContemFiltroTurmaRevisaoMvp2(texto, filtros.turmaNormalizada)) {
    score += 30;
  }
  if (filtros.turmaCompletaNormalizada && texto.indexOf(filtros.turmaCompletaNormalizada) !== -1) {
    score += 50;
  }
  return score;
}

function localizacaoAtendeFiltrosObrigatoriosRevisaoMvp2(localizacao, filtros) {
  var textoTurma = normalizarTextoTurmaAliasMvp2([
    localizacao.serie,
    localizacao.turma
  ].join(' '));
  var numeroLocal = String(localizacao.numeroChamada || '').replace(/\D/g, '');

  if (filtros.serieNormalizada && textoTurma.indexOf(filtros.serieNormalizada) === -1) {
    return false;
  }

  if (filtros.turmaNormalizada && !textoContemFiltroTurmaRevisaoMvp2(textoTurma, filtros.turmaNormalizada)) {
    return false;
  }

  if (filtros.numeroChamada && filtros.numeroChamada !== numeroLocal) {
    return false;
  }

  return true;
}

function montarResumoEstatisticasBuscaRevisaoMvp2(estatisticas) {
  if (!estatisticas) {
    return '';
  }

  var partes = [];
  if (estatisticas.fonte === 'VARREDURA_DIRETA' || estatisticas.fonte === 'INDICE_TURMA' || estatisticas.fonte === 'DIARIOS_BANCO') {
    partes.push('diarios verificados: ' + (estatisticas.diariosVerificados || 0));
  }
  if (typeof estatisticas.localizacoesSelecionadas !== 'undefined') {
    partes.push('localizacoes: ' + (estatisticas.localizacoesSelecionadas || 0));
  }
  if (Number(estatisticas.frequenciasCache || 0) > 0) {
    partes.push('cache: ' + estatisticas.frequenciasCache);
  }

  return partes.length ? '(' + partes.join(' | ') + ')' : '';
}

function obterCandidatoConfirmacaoRecalculadoMvp2(spreadsheet, dados, contexto, candidatoOriginal) {
  var intervalo = contexto && contexto.intervalo;
  var original = candidatoOriginal || {};
  var validacaoOriginal = validarFrequenciaMensalCompletaMvp2(original, intervalo);
  var sheetCache = spreadsheet.getSheetByName('Frequencias Calculadas');
  if (!sheetCache) {
    sheetCache = spreadsheet.insertSheet('Frequencias Calculadas');
  }

  var indice = carregarIndiceAlunosDiariosMvp1(
    spreadsheet.getSheetByName('Indice Alunos Diarios'),
    intervalo && intervalo.ano
  );
  var arquivosConhecidos = carregarArquivosDiariosConhecidosRevisaoMvp2(spreadsheet);
  var resultadoDireto = buscarCandidatosRevisaoDiretaMvp2(
    dados || {},
    intervalo,
    sheetCache,
    indice,
    arquivosConhecidos
  );
  resultadoDireto.candidatos = completarCandidatosRevisaoComAbasDoCicloMvp2(
    resultadoDireto.candidatos || [],
    dados || {},
    intervalo
  );
  var melhorDireto = escolherMelhorCandidatoConfirmacaoMvp2(
    resultadoDireto.candidatos || [],
    original,
    dados || {},
    intervalo
  );

  if (!melhorDireto) {
    return original;
  }

  var validacaoDireta = validarFrequenciaMensalCompletaMvp2(melhorDireto, intervalo);
  if (validacaoDireta.ok || !validacaoOriginal.ok) {
    melhorDireto.observacaoLeitura = juntarSemVazios([
      melhorDireto.observacaoLeitura || '',
      validacaoDireta.ok ? 'Frequencia recalculada diretamente no diario antes da confirmacao.' : ''
    ], ' ');
    return melhorDireto;
  }

  return original;
}

function escolherMelhorCandidatoConfirmacaoMvp2(candidatos, candidatoOriginal, dados, intervalo) {
  var lista = candidatos || [];
  if (!lista.length) {
    return null;
  }

  var filtros = montarFiltrosRevisaoMvp2(dados || {});
  var nomeOriginal = normalizarNome((candidatoOriginal && candidatoOriginal.nomeAluno) || '');
  var turmaOriginal = normalizarTextoTurmaAliasMvp2((candidatoOriginal && candidatoOriginal.turma) || '');
  var diarioOriginal = normalizarTexto((candidatoOriginal && (candidatoOriginal.nomeArquivo || candidatoOriginal.diarioOrigem)) || '');

  return lista.map(function(candidato) {
    var score = Number(candidato.score || 0);
    var validacao = validarFrequenciaMensalCompletaMvp2(candidato, intervalo);
    var nomeCandidato = normalizarNome(candidato.nomeAluno || candidato.nomeEncontrado || '');
    var turmaCandidato = normalizarTextoTurmaAliasMvp2(candidato.turma || '');
    var numeroCandidato = String(candidato.numeroChamada || '').replace(/\D/g, '');
    var diarioCandidato = normalizarTexto(candidato.nomeArquivo || candidato.diarioOrigem || '');

    if (validacao.ok) {
      score += 10000;
    }
    if (filtros.nomeNormalizado && filtros.nomeNormalizado === nomeCandidato) {
      score += 800;
    } else if (nomeOriginal && nomeOriginal === nomeCandidato) {
      score += 500;
    }
    if (filtros.turmaCompletaNormalizada && turmaCandidato.indexOf(filtros.turmaCompletaNormalizada) !== -1) {
      score += 500;
    } else if (turmaOriginal && turmaCandidato.indexOf(turmaOriginal) !== -1) {
      score += 250;
    }
    if (filtros.numeroChamada && filtros.numeroChamada === numeroCandidato) {
      score += 500;
    }
    if (diarioOriginal && diarioCandidato && diarioOriginal === diarioCandidato) {
      score += 100;
    }

    return {
      candidato: candidato,
      score: score
    };
  }).sort(function(a, b) {
    return b.score - a.score || ordenarTexto(a.candidato.nomeAluno, b.candidato.nomeAluno);
  })[0].candidato;
}

function confirmarCorrecaoManualParaInterface(dadosCorrecao) {
  var spreadsheet = abrirBancoDadosExistenteMvp1();
  garantirEstruturaMinimaMvp2(spreadsheet);

  var dados = dadosCorrecao || {};
  var aluno = dados.aluno || {};
  var contexto = obterContextoBuscaRevisaoMvp2(spreadsheet, dados);
  var candidato = obterCandidatoConfirmacaoRecalculadoMvp2(
    spreadsheet,
    dados,
    contexto,
    dados.candidato || {}
  );
  var validacaoMensal = normalizarCandidatoCorrecaoMensalMvp2(candidato, contexto.intervalo);
  var sheet = spreadsheet.getSheetByName('Correcoes Manuais');
  if (!sheet) {
    sheet = spreadsheet.insertSheet('Correcoes Manuais');
  }

  garantirCabecalhoBancoDadosMvp1(sheet, BANCO_DADOS_HEADERS.correcoesManuais, true);
  var camposUsados = montarCamposUsadosCorrecaoMvp2(dados);
  var row = [
    gerarIdCorrecaoMvp2(),
    new Date(),
    obterUsuarioExecutor(),
    contexto.publico.processamentoId || dados.processamentoId || '',
    aluno['Nome no Bolsa Familia'] || aluno.nomeBolsa || dados.nomeBolsa || '',
    aluno['Dt. Nasc. Bolsa Familia'] || aluno.dataNascimentoBolsa || '',
    aluno['NIS Bolsa Familia'] || aluno.nisBolsa || '',
    aluno['Responsavel familiar Bolsa Familia'] || aluno.responsavelFamiliarBolsa || '',
    candidato.nomeAluno || candidato.nomeEncontrado || '',
    dados.serie || '',
    dados.turma || '',
    dados.numeroChamada || '',
    candidato.turma || '',
    candidato.situacaoAluno || '',
    candidato.percentualPresenca === null || typeof candidato.percentualPresenca === 'undefined'
      ? ''
      : Number(candidato.percentualPresenca),
    candidato.statusPercentual || '',
    candidato.presencas || 0,
    candidato.faltas || 0
  ].concat(montarCamposMensaisLinhaMvp1(candidato, contexto.intervalo)).concat([
    candidato.limitePercentual || '',
    candidato.nomeArquivo || candidato.diarioOrigem || '',
    candidato.abaOrigem || '',
    candidato.arquivoUrl || '',
    camposUsados,
    dados.observacao || '',
    contexto.publico.periodoId || '',
    (contexto.publico.cicloBolsa && contexto.publico.cicloBolsa.rotulo) || contexto.publico.periodoReferencia || '',
    contexto.publico.ano || ''
  ]);

  appendRowsBancoDadosMvp1(sheet, [row]);
  formatarCabecalhoBancoDadosMvp1(sheet, BANCO_DADOS_HEADERS.correcoesManuais.length);
  if (sheet.getLastRow() > 1) {
    sheet.getRange(2, 2, sheet.getLastRow() - 1, 1).setNumberFormat('dd/MM/yyyy HH:mm');
    sheet.getRange(2, 15, sheet.getLastRow() - 1, 1).setNumberFormat('0.00%');
    sheet.getRange(2, 20, sheet.getLastRow() - 1, 1).setNumberFormat('0.00%');
    sheet.getRange(2, 25, sheet.getLastRow() - 1, 1).setNumberFormat('0.00%');
  }

  var atualizacaoResultado = atualizarResultadoComCorrecaoMvp2(
    spreadsheet,
    contexto.publico.processamentoId || dados.processamentoId || '',
    aluno,
    candidato,
    dados.observacao || '',
    contexto.intervalo
  );
  var atualizacaoCiclo = atualizarAbaCicloComCorrecaoMvp2(
    spreadsheet,
    contexto,
    aluno,
    candidato,
    dados.observacao || ''
  );

  return {
    ok: true,
    mensagem: validacaoMensal.ok
      ? 'Correcao manual registrada no banco.'
      : 'Correcao registrada, mas a frequencia mensal ficou incompleta.',
    bancoDadosUrl: spreadsheet.getUrl(),
    correcaoId: row[0],
    resultadoAtualizado: atualizacaoResultado.atualizado,
    cicloAtualizado: atualizacaoCiclo.atualizado,
    mensagemAtualizacaoResultado: atualizacaoResultado.mensagem,
    mensagemAtualizacaoCiclo: atualizacaoCiclo.mensagem
  };
}

function atualizarAbaCicloComCorrecaoMvp2(spreadsheet, contexto, aluno, candidato, observacao) {
  var intervalo = contexto && contexto.intervalo;
  var validacaoMensal = normalizarCandidatoCorrecaoMensalMvp2(candidato, intervalo);
  var nomeAba = montarNomeAbaCicloBolsaMvp1(intervalo && intervalo.id, intervalo && intervalo.ano);
  var sheet = spreadsheet.getSheetByName(nomeAba);
  if (!sheet || sheet.getLastRow() <= 1) {
    return {
      atualizado: false,
      mensagem: 'Aba do ciclo nao encontrada para atualizar.'
    };
  }

  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0];
  var idx = indexarHeadersMvp2(headers);
  var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn()).getValues();
  var display = sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn()).getDisplayValues();
  var alvo = {
    nis: normalizarTexto(aluno['NIS Bolsa Familia'] || aluno.nisBolsa || ''),
    ordem: String(aluno['Ordem original'] || aluno.ordemOriginal || '').trim(),
    nome: normalizarNome(aluno['Nome no Bolsa Familia'] || aluno.nomeBolsa || '')
  };
  var linhaIndex = -1;

  display.some(function(row, index) {
    var nisLinha = normalizarTexto(getValorHeaderMvp2(row, idx, 'NIS Bolsa Familia') || '');
    var ordemLinha = String(getValorHeaderMvp2(row, idx, 'Ordem original') || '').trim();
    var nomeLinha = normalizarNome(getValorHeaderMvp2(row, idx, 'Nome no Bolsa Familia') || '');
    var bateNis = alvo.nis && nisLinha === alvo.nis;
    var bateOrdem = alvo.ordem && ordemLinha === alvo.ordem;
    var bateNome = alvo.nome && nomeLinha === alvo.nome;

    if (bateNis || (bateNome && (bateOrdem || !alvo.ordem))) {
      linhaIndex = index;
      return true;
    }
    return false;
  });

  if (linhaIndex < 0) {
    return {
      atualizado: false,
      mensagem: 'Aba do ciclo localizada, mas o aluno nao foi encontrado nela.'
    };
  }

  var row = rows[linhaIndex];
  var camposMensais = montarCamposMensaisLinhaMvp1(candidato, intervalo);
  var faltasMes1 = Number(camposMensais[3] || 0);
  var faltasMes2 = Number(camposMensais[8] || 0);
  var situacaoProcessamento = validacaoMensal.ok ? 'Encontrado' : 'Dados incompletos';
  var statusPercentual = validacaoMensal.ok ? (candidato.statusPercentual || '') : 'Dados incompletos';

  setValorHeaderMvp2(row, idx, 'Nome encontrado no diario', candidato.nomeAluno || candidato.nomeEncontrado || '');
  setValorHeaderMvp2(row, idx, 'Turma', candidato.turma || '');
  setValorHeaderMvp2(row, idx, 'Serie', candidato.serie || '');
  setValorHeaderMvp2(row, idx, 'Situacao do aluno', candidato.situacaoAluno || '');
  setValorHeaderMvp2(row, idx, 'Situacao do processamento', situacaoProcessamento);
  setValorHeaderMvp2(row, idx, 'Status do percentual', statusPercentual);
  setValorHeaderMvp2(row, idx, 'Limite percentual', candidato.limitePercentual || '');
  setValorHeaderMvp2(row, idx, 'Presencas', Number(candidato.presencas || 0));
  setValorHeaderMvp2(row, idx, 'Faltas', Number(candidato.faltas || 0));
  setValorHeaderMvp2(row, idx, 'Percentual de Presenca', candidato.percentualPresenca === null ? '' : Number(candidato.percentualPresenca));
  setValorHeaderMvp2(row, idx, 'Mes 1', camposMensais[0]);
  setValorHeaderMvp2(row, idx, 'Presenca Mes 1', camposMensais[1]);
  setValorHeaderMvp2(row, idx, 'Presencas Mes 1', camposMensais[2]);
  setValorHeaderMvp2(row, idx, 'Faltas Mes 1', faltasMes1);
  setValorHeaderMvp2(row, idx, 'Faltas ajustadas Mes 1', faltasMes1);
  setValorHeaderMvp2(row, idx, 'Presenca ajustada Mes 1', camposMensais[1]);
  setValorHeaderMvp2(row, idx, 'Mes 2', camposMensais[5]);
  setValorHeaderMvp2(row, idx, 'Presenca Mes 2', camposMensais[6]);
  setValorHeaderMvp2(row, idx, 'Presencas Mes 2', camposMensais[7]);
  setValorHeaderMvp2(row, idx, 'Faltas Mes 2', faltasMes2);
  setValorHeaderMvp2(row, idx, 'Faltas ajustadas Mes 2', faltasMes2);
  setValorHeaderMvp2(row, idx, 'Presenca ajustada Mes 2', camposMensais[6]);
  setValorHeaderMvp2(row, idx, 'Percentuais mensais', camposMensais[10]);
  setValorHeaderMvp2(row, idx, 'Diario de origem', candidato.nomeArquivo || candidato.diarioOrigem || '');
  setValorHeaderMvp2(row, idx, 'Aba de origem', candidato.abaOrigem || '');
  setValorHeaderMvp2(row, idx, 'Arquivo URL', candidato.arquivoUrl || '');
  setValorHeaderMvp2(
    row,
    idx,
    'Observacoes',
    juntarSemVazios([
      'Corrigido manualmente no MVP2.',
      candidato.observacaoLeitura || '',
      validacaoMensal.ok ? '' : 'Mes(es) sem frequencia computavel: ' + validacaoMensal.mesesFaltantes.join(', ') + '.',
      observacao || ''
    ], ' ')
  );
  setValorHeaderMvp2(row, idx, 'Revisado manualmente', 'SIM');
  setValorHeaderMvp2(row, idx, 'Atualizado em', new Date());

  sheet.getRange(linhaIndex + 2, 1, 1, row.length).setValues([row]);
  formatarAbaCicloBolsaMvp1(sheet, headers);

  return {
    atualizado: true,
    mensagem: validacaoMensal.ok
      ? 'Aba oficial do ciclo atualizada.'
      : 'Aba oficial do ciclo atualizada como Dados incompletos: falta percentual em ' + validacaoMensal.mesesFaltantes.join(', ') + '.'
  };
}

function salvarAjusteFaltasAbaixoLimiteParaInterface(dados) {
  var entrada = dados || {};
  var mes = Number(entrada.mes || 0);
  if (mes !== 1 && mes !== 2) {
    throw new Error('Mes de ajuste invalido.');
  }
  var ajustes = {};
  ajustes[mes] = {
    faltas: typeof entrada.faltasAjustadas !== 'undefined' ? entrada.faltasAjustadas : entrada.faltas
  };
  entrada.ajustes = ajustes;
  return salvarFrequenciaManualAbaixoLimiteParaInterface(entrada);
}

function salvarAjustesFaltasAbaixoLimiteParaInterface(dados) {
  return salvarFrequenciaManualAbaixoLimiteParaInterface(dados);
}

function salvarFrequenciaManualAbaixoLimiteParaInterface(dados) {
  var spreadsheet = abrirBancoDadosExistenteMvp1();
  garantirEstruturaMinimaMvp2(spreadsheet);

  var entrada = dados || {};
  var rowEntrada = entrada.row || {};
  var ajustes = entrada.ajustes || {};
  var meses = [1, 2].filter(function(mes) {
    return typeof ajustes[mes] !== 'undefined' || typeof ajustes[String(mes)] !== 'undefined';
  });

  if (!meses.length) {
    throw new Error('Informe presencas e faltas dos meses.');
  }

  var nomeAba = entrada.abaCiclo ||
    montarNomeAbaCicloBolsaMvp1(rowEntrada['Ciclo ID'] || entrada.periodoId, rowEntrada.Ano || entrada.anoReferencia);
  var sheet = spreadsheet.getSheetByName(nomeAba);
  if (!sheet || sheet.getLastRow() <= 1) {
    throw new Error('Aba oficial do ciclo nao localizada.');
  }

  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0];
  var idx = indexarHeadersMvp2(headers);
  var display = sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn()).getDisplayValues();
  var values = sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn()).getValues();
  var linhaIndex = localizarLinhaCicloPorRowMvp2(display, idx, rowEntrada);
  if (linhaIndex < 0) {
    throw new Error('Aluno nao encontrado na aba oficial do ciclo.');
  }

  var row = values[linhaIndex];
  var retorno = {
    ok: true,
    mensagem: 'Frequencia manual salva na aba oficial do ciclo.',
    abaCiclo: nomeAba
  };

  meses.forEach(function(mes) {
    var entradaMes = typeof ajustes[mes] !== 'undefined' ? ajustes[mes] : ajustes[String(mes)];
    if (entradaMes === null || typeof entradaMes !== 'object') {
      entradaMes = { faltas: entradaMes };
    }
    var presencas = typeof entradaMes.presencas !== 'undefined'
      ? normalizarInteiroFrequenciaMvp2(entradaMes.presencas, 'presencas')
      : normalizarInteiroFrequenciaMvp2(getValorHeaderMvp2(row, idx, 'Presencas Mes ' + mes), 'presencas');
    var faltas = typeof entradaMes.faltas !== 'undefined'
      ? normalizarInteiroFrequenciaMvp2(entradaMes.faltas, 'faltas')
      : normalizarInteiroFrequenciaMvp2(getValorHeaderMvp2(row, idx, 'Faltas Mes ' + mes), 'faltas');
    var total = presencas + faltas;
    var percentual = total > 0 ? presencas / total : '';

    setValorHeaderMvp2(row, idx, 'Presencas Mes ' + mes, presencas);
    setValorHeaderMvp2(row, idx, 'Faltas Mes ' + mes, faltas);
    setValorHeaderMvp2(row, idx, 'Presenca Mes ' + mes, percentual);
    setValorHeaderMvp2(row, idx, 'Percentual Mes ' + mes, percentual);
    setValorHeaderMvp2(row, idx, 'Faltas ajustadas Mes ' + mes, faltas);
    setValorHeaderMvp2(row, idx, 'Presenca ajustada Mes ' + mes, percentual);
    retorno['presencasMes' + mes] = presencas;
    retorno['faltasMes' + mes] = faltas;
    retorno['presencaMes' + mes] = percentual;
    retorno['presencaMes' + mes + 'Texto'] = percentual === '' ? '' : formatarPercentualTexto(percentual);
  });

  var presencasTotal = normalizarInteiroFrequenciaMvp2(getValorHeaderMvp2(row, idx, 'Presencas Mes 1'), 'presencas') +
    normalizarInteiroFrequenciaMvp2(getValorHeaderMvp2(row, idx, 'Presencas Mes 2'), 'presencas');
  var faltasTotal = normalizarInteiroFrequenciaMvp2(getValorHeaderMvp2(row, idx, 'Faltas Mes 1'), 'faltas') +
    normalizarInteiroFrequenciaMvp2(getValorHeaderMvp2(row, idx, 'Faltas Mes 2'), 'faltas');
  var totalGeral = presencasTotal + faltasTotal;
  var percentualGeral = totalGeral > 0 ? presencasTotal / totalGeral : '';
  var limite = normalizarLimitePercentualMvp2(getValorHeaderMvp2(row, idx, 'Limite percentual'));
  var statusPercentual = percentualGeral === ''
    ? 'Dados incompletos'
    : (percentualGeral >= limite ? 'OK' : 'Abaixo do limite');

  setValorHeaderMvp2(row, idx, 'Presencas', presencasTotal);
  setValorHeaderMvp2(row, idx, 'Faltas', faltasTotal);
  setValorHeaderMvp2(row, idx, 'Percentual de Presenca', percentualGeral);
  setValorHeaderMvp2(row, idx, 'Status do percentual', statusPercentual);
  setValorHeaderMvp2(row, idx, 'Atualizado em', new Date());
  sheet.getRange(linhaIndex + 2, 1, 1, row.length).setValues([row]);
  formatarAbaCicloBolsaMvp1(sheet, headers);

  var objeto = montarObjetoLinhaCicloMvp2(headers, row, {
    nomeAba: nomeAba,
    cicloBolsa: montarCicloBolsaMvp2(
      getValorHeaderMvp2(row, idx, 'Ciclo ID'),
      '',
      getValorHeaderMvp2(row, idx, 'Ano'),
      getValorHeaderMvp2(row, idx, 'Ciclo Bolsa')
    )
  });
  retorno.row = objeto;
  retorno.abaixoLimiteRow = montarLinhaAbaixoLimiteCicloMvp2(objeto);
  retorno.statusPercentual = statusPercentual;
  retorno.percentualPresenca = percentualGeral;
  retorno.percentualPresencaTexto = percentualGeral === '' ? '' : formatarPercentualTexto(percentualGeral);

  return retorno;
}

function normalizarInteiroFrequenciaMvp2(valor, campo) {
  if (valor === null || typeof valor === 'undefined' || valor === '') {
    return 0;
  }
  var numero = Number(String(valor).replace(/\./g, '').replace(',', '.').replace(/[^\d.-]/g, ''));
  if (isNaN(numero)) {
    throw new Error('Informe uma quantidade valida de ' + campo + '.');
  }
  return Math.max(0, Math.round(numero));
}

function normalizarLimitePercentualMvp2(valor) {
  var numero = Number(String(valor || CONFIG.limitesPercentual.padrao).replace('%', '').replace(',', '.'));
  if (isNaN(numero) || numero <= 0) {
    numero = CONFIG.limitesPercentual.padrao;
  }
  return numero > 1 ? numero / 100 : numero;
}

function montarObjetoLinhaCicloMvp2(headers, row, cicloAtivo) {
  var objeto = {};
  headers.forEach(function(header, index) {
    if (!header) {
      return;
    }
    var valor = row[index];
    if (valor instanceof Date) {
      valor = Utilities.formatDate(valor, Session.getScriptTimeZone(), 'dd/MM/yyyy HH:mm');
    }
    objeto[header] = valor;
  });
  return normalizarLinhaCicloBolsaParaVisaoMvp2(objeto, cicloAtivo);
}

function localizarLinhaCicloPorRowMvp2(displayRows, idx, rowEntrada) {
  var chave = String(rowEntrada['Chave aluno'] || '').trim();
  var nis = normalizarTexto(rowEntrada['NIS Bolsa Familia'] || '');
  var ordem = String(rowEntrada['Ordem original'] || '').trim();
  var nome = normalizarNome(rowEntrada['Nome no Bolsa Familia'] || '');

  var encontrada = -1;
  displayRows.some(function(row, index) {
    if (chave && String(getValorHeaderMvp2(row, idx, 'Chave aluno') || '').trim() === chave) {
      encontrada = index;
      return true;
    }

    var nisLinha = normalizarTexto(getValorHeaderMvp2(row, idx, 'NIS Bolsa Familia') || '');
    var ordemLinha = String(getValorHeaderMvp2(row, idx, 'Ordem original') || '').trim();
    var nomeLinha = normalizarNome(getValorHeaderMvp2(row, idx, 'Nome no Bolsa Familia') || '');
    if ((nis && nisLinha === nis) || (nome && nomeLinha === nome && (!ordem || ordemLinha === ordem))) {
      encontrada = index;
      return true;
    }
    return false;
  });

  return encontrada;
}

function lerAbaComoObjetosMvp2(spreadsheet, nomeAba, limite, ultimosPrimeiro) {
  var sheet = spreadsheet.getSheetByName(nomeAba);
  if (!sheet || sheet.getLastRow() <= 1) {
    return {
      nome: nomeAba,
      headers: [],
      rows: [],
      total: 0
    };
  }

  var lastColumn = sheet.getLastColumn();
  var headers = sheet.getRange(1, 1, 1, lastColumn).getDisplayValues()[0].map(function(header) {
    return String(header || '').trim();
  });
  var totalDados = sheet.getLastRow() - 1;
  var quantidade = Math.min(Number(limite || 500), totalDados);
  var linhaInicial = ultimosPrimeiro
    ? Math.max(2, sheet.getLastRow() - quantidade + 1)
    : 2;
  var values = quantidade > 0
    ? sheet.getRange(linhaInicial, 1, quantidade, lastColumn).getDisplayValues()
    : [];
  if (ultimosPrimeiro) {
    values.reverse();
  }
  var rows = values.map(function(row) {
    var objeto = {};
    headers.forEach(function(header, index) {
      if (header) {
        objeto[header] = row[index];
      }
    });
    return objeto;
  });

  return {
    nome: nomeAba,
    headers: headers,
    rows: rows,
    total: sheet.getLastRow() - 1
  };
}

function montarVisoesAbaixoLimiteMvp2(spreadsheet, processamentoId, limite) {
  var registros = lerResultadosParaAbaixoLimiteMvp2(spreadsheet, processamentoId);

  return {
    abaixoLimite: montarVisaoAbaixoLimitePorEtapaMvp2(
      CONFIG.saida.abas.abaixoLimite,
      registros,
      '',
      limite
    ),
    abaixoInfantil: montarVisaoAbaixoLimitePorEtapaMvp2(
      CONFIG.saida.abas.abaixoLimiteInfantil,
      registros,
      'INFANTIL',
      limite
    ),
    abaixoFundamental: montarVisaoAbaixoLimitePorEtapaMvp2(
      CONFIG.saida.abas.abaixoLimiteFundamental,
      registros,
      'FUNDAMENTAL',
      limite
    )
  };
}

function lerResultadosParaAbaixoLimiteMvp2(spreadsheet, processamentoId) {
  var sheet = spreadsheet.getSheetByName(CONFIG.bancoDados.abas.resultados);
  if (!sheet || sheet.getLastRow() <= 1) {
    return [];
  }

  var lastColumn = sheet.getLastColumn();
  var headers = sheet.getRange(1, 1, 1, lastColumn).getDisplayValues()[0].map(function(header) {
    return String(header || '').trim();
  });
  var idx = indexarHeadersMvp2(headers);
  var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, lastColumn).getDisplayValues();
  var registros = [];

  rows.forEach(function(row) {
    var idLinha = String(row[0] || '').trim();
    if (processamentoId && idLinha !== String(processamentoId)) {
      return;
    }

    var registro = montarRegistroAbaixoLimiteResultadoMvp2(row, idx);
    if (!registro) {
      return;
    }

    if (normalizarTexto(registro.statusPercentual) !== normalizarTexto('Abaixo do limite')) {
      return;
    }

    registros.push(registro);
  });

  return registros.sort(function(a, b) {
    return ordenarTexto(a.row['Nome no Bolsa Familia'], b.row['Nome no Bolsa Familia']) ||
      ordenarTexto(a.row.Turma, b.row.Turma);
  });
}

function montarRegistroAbaixoLimiteResultadoMvp2(row, idx) {
  var temCompensacaoMensal = typeof idx['Faltas compensadas Mes 1'] !== 'undefined';
  var mes2PeloCabecalho = getValorHeaderMvp2(row, idx, 'Mes 2');
  var pareceLinhaLegada =
    !temCompensacaoMensal ||
    (!ehRotuloMesValidoMvp2(mes2PeloCabecalho) && ehRotuloMesValidoMvp2(row[26]));

  return pareceLinhaLegada
    ? montarRegistroAbaixoLimiteLegadoMvp2(row)
    : montarRegistroAbaixoLimiteAtualMvp2(row, idx);
}

function montarRegistroAbaixoLimiteAtualMvp2(row, idx) {
  var mes1 = getValorHeaderMvp2(row, idx, 'Mes 1');
  var mes2 = getValorHeaderMvp2(row, idx, 'Mes 2');
  var periodo = getValorHeaderMvp2(row, idx, 'Periodo calculado');
  var presencasMes1 = numeroResultadoAbaixoLimiteMvp2(getValorHeaderMvp2(row, idx, 'Presencas Mes 1'));
  var presencasMes2 = numeroResultadoAbaixoLimiteMvp2(getValorHeaderMvp2(row, idx, 'Presencas Mes 2'));
  var faltasMes1 = numeroResultadoAbaixoLimiteMvp2(getValorHeaderMvp2(row, idx, 'Faltas Mes 1'));
  var faltasMes2 = numeroResultadoAbaixoLimiteMvp2(getValorHeaderMvp2(row, idx, 'Faltas Mes 2'));
  var percentualMes1 = calcularPercentualTextoAbaixoLimiteMvp2(presencasMes1, faltasMes1) ||
    getValorHeaderMvp2(row, idx, 'Percentual Mes 1');
  var percentualMes2 = calcularPercentualTextoAbaixoLimiteMvp2(presencasMes2, faltasMes2) ||
    getValorHeaderMvp2(row, idx, 'Percentual Mes 2');

  return {
    statusPercentual: getValorHeaderMvp2(row, idx, 'Status do percentual'),
    etapa: obterEtapaAbaixoLimiteMvp2(getValorHeaderMvp2(row, idx, 'Limite percentual')),
    row: {
      'Ciclo': montarCicloSimplificadoResultadoMvp2(mes1, mes2, periodo),
      'Turma': getValorHeaderMvp2(row, idx, 'Turma'),
      'Nome no Bolsa Familia': getValorHeaderMvp2(row, idx, 'Nome no Bolsa Familia'),
      'Presenca Mes 1': percentualMes1,
      'Presencas Mes 1': presencasMes1,
      'Faltas Mes 1': faltasMes1,
      'Faltas ajustadas Mes 1': faltasMes1,
      'Presenca ajustada Mes 1': percentualMes1,
      'Presenca Mes 2': percentualMes2,
      'Presencas Mes 2': presencasMes2,
      'Faltas Mes 2': faltasMes2,
      'Faltas ajustadas Mes 2': faltasMes2,
      'Presenca ajustada Mes 2': percentualMes2,
      'Observacao': ''
    }
  };
}

function montarRegistroAbaixoLimiteLegadoMvp2(row) {
  var mes1 = row[22] || '';
  var mes2 = row[26] || '';

  return {
    statusPercentual: row[12] || '',
    etapa: obterEtapaAbaixoLimiteMvp2(row[15] || ''),
    row: {
      'Ciclo': montarCicloSimplificadoResultadoMvp2(mes1, mes2, row[20] || ''),
      'Turma': row[8] || '',
      'Nome no Bolsa Familia': row[3] || '',
      'Presenca Mes 1': row[23] || '',
      'Presencas Mes 1': row[24] || '',
      'Faltas Mes 1': row[25] || '',
      'Faltas ajustadas Mes 1': row[25] || '',
      'Presenca ajustada Mes 1': row[23] || '',
      'Presenca Mes 2': row[27] || '',
      'Presencas Mes 2': row[28] || '',
      'Faltas Mes 2': row[29] || '',
      'Faltas ajustadas Mes 2': row[29] || '',
      'Presenca ajustada Mes 2': row[27] || '',
      'Observacao': ''
    }
  };
}

function numeroResultadoAbaixoLimiteMvp2(valor) {
  if (valor === null || typeof valor === 'undefined' || valor === '') {
    return 0;
  }
  if (typeof valor === 'number') {
    return valor;
  }
  var texto = String(valor).replace(/\./g, '').replace(',', '.').replace(/[^\d.-]/g, '');
  var numero = Number(texto);
  return isNaN(numero) ? 0 : numero;
}

function calcularPercentualTextoAbaixoLimiteMvp2(presencas, faltas) {
  var total = Number(presencas || 0) + Number(faltas || 0);
  if (!total) {
    return '';
  }
  return formatarPercentualTexto(Number(presencas || 0) / total);
}

function montarVisaoAbaixoLimitePorEtapaMvp2(nomeAba, registros, etapa, limite) {
  var headers = getHeadersAbaixoLimite();
  var filtrados = (registros || []).filter(function(registro) {
    return !etapa || registro.etapa === etapa;
  });
  var rows = filtrados.map(function(registro) {
    return registro.row;
  });

  return {
    nome: nomeAba,
    headers: headers,
    rows: rows.slice(0, Number(limite || 700)),
    total: rows.length
  };
}

function sincronizarAbasAbaixoLimiteMvp2(spreadsheet, visoes) {
  [
    { nome: CONFIG.saida.abas.abaixoLimite, visao: visoes && visoes.abaixoLimite },
    { nome: CONFIG.saida.abas.abaixoLimiteInfantil, visao: visoes && visoes.abaixoInfantil },
    { nome: CONFIG.saida.abas.abaixoLimiteFundamental, visao: visoes && visoes.abaixoFundamental }
  ].forEach(function(item) {
    if (!item.visao || !abaAbaixoLimitePrecisaSincronizarMvp2(spreadsheet, item.nome, item.visao)) {
      return;
    }

    try {
      var sheet = spreadsheet.getSheetByName(item.nome) || spreadsheet.insertSheet(item.nome);
      var rows = item.visao.rows.map(function(row) {
        return item.visao.headers.map(function(header) {
          return row[header] || '';
        });
      });
      escreverTabela(sheet, item.visao.headers, rows);
      aplicarFormatacaoPercentual(sheet, 4, 0);
      aplicarFormatacaoPercentual(sheet, 7, 0);
    } catch (erro) {
      Logger.log('Nao foi possivel sincronizar "' + item.nome + '": ' + erro.message);
    }
  });
}

function abaAbaixoLimitePrecisaSincronizarMvp2(spreadsheet, nomeAba, visao) {
  var sheet = spreadsheet.getSheetByName(nomeAba);
  if (!sheet) {
    return true;
  }

  var headersEsperados = visao.headers || getHeadersAbaixoLimite();
  var lastColumn = Math.max(sheet.getLastColumn(), headersEsperados.length);
  var headersAtuais = sheet.getRange(1, 1, 1, lastColumn).getDisplayValues()[0].map(function(header) {
    return String(header || '').trim();
  });
  var cabecalhoOk = headersEsperados.every(function(header, index) {
    return headersAtuais[index] === header;
  });

  if (!cabecalhoOk) {
    return true;
  }

  var linhasAtuais = Math.max(0, sheet.getLastRow() - 1);
  if (linhasAtuais !== visao.rows.length) {
    return true;
  }

  if (linhasAtuais > 0) {
    var primeiraLinha = sheet.getRange(2, 1, 1, Math.min(sheet.getLastColumn(), headersEsperados.length)).getDisplayValues()[0];
    if (primeiraLinha[0] && !ehCicloSimplificadoAbaixoLimiteMvp2(primeiraLinha[0])) {
      return true;
    }
  }

  return false;
}

function ehCicloSimplificadoAbaixoLimiteMvp2(valor) {
  var texto = String(valor || '').trim();
  if (!texto) {
    return false;
  }
  if (/\/\d{4}/.test(texto)) {
    return true;
  }

  var normalizado = normalizarTexto(texto);
  return /(JANEIRO|FEVEREIRO|MARCO|ABRIL|MAIO|JUNHO|JULHO|AGOSTO|SETEMBRO|OUTUBRO|NOVEMBRO|DEZEMBRO)/.test(normalizado);
}

function montarCicloSimplificadoResultadoMvp2(mes1, mes2, periodo) {
  var primeiro = String(mes1 || '').trim();
  var segundo = String(mes2 || '').trim();
  if (ehRotuloMesValidoMvp2(primeiro) && ehRotuloMesValidoMvp2(segundo)) {
    return primeiro + ' a ' + segundo;
  }
  if (ehRotuloMesValidoMvp2(primeiro)) {
    return primeiro;
  }
  if (ehRotuloMesValidoMvp2(segundo)) {
    return segundo;
  }
  return String(periodo || '').trim();
}

function obterEtapaAbaixoLimiteMvp2(limitePercentual) {
  var texto = String(limitePercentual || '').replace('%', '').replace(',', '.').trim();
  var numero = Number(texto);
  return numero === CONFIG.limitesPercentual.educacaoInfantil ? 'INFANTIL' : 'FUNDAMENTAL';
}

function distribuirCompensadasLegadasPorMesMvp2(datasTexto, totalTexto, mes1, mes2) {
  var total = Number(String(totalTexto || '').replace(',', '.'));
  var retorno = {
    mes1: '0',
    mes2: '0'
  };
  var mesNumero1 = obterNumeroMesResultadoMvp2(mes1);
  var mesNumero2 = obterNumeroMesResultadoMvp2(mes2);
  var contagem = {};
  var texto = String(datasTexto || '');
  var regex = /(\d{1,2})[\/.-](\d{1,2})(?:[\/.-]\d{2,4})?/g;
  var match = null;

  while ((match = regex.exec(texto)) !== null) {
    var mes = Number(match[2]);
    if (!isNaN(mes)) {
      contagem[mes] = (contagem[mes] || 0) + 1;
    }
  }

  if (mesNumero1 && contagem[mesNumero1]) {
    retorno.mes1 = String(contagem[mesNumero1]);
  }
  if (mesNumero2 && contagem[mesNumero2]) {
    retorno.mes2 = String(contagem[mesNumero2]);
  }

  if (!Object.keys(contagem).length && total > 0) {
    retorno.mes1 = '';
    retorno.mes2 = '';
  }

  return retorno;
}

function obterNumeroMesResultadoMvp2(rotulo) {
  var texto = String(rotulo || '').split('/')[0].trim();
  if (!texto) {
    return 0;
  }
  try {
    return obterNumeroMesCompensacaoMvp1(texto);
  } catch (erro) {
    return 0;
  }
}

function anexarCicloBolsaNasVisoesMvp2(visoes, cicloPadrao) {
  Object.keys(visoes || {}).forEach(function(chave) {
    var visao = visoes[chave];
    if (!visao || !visao.rows) {
      return;
    }

    visao.rows.forEach(function(row) {
      var ciclo = obterCicloBolsaDaLinhaMvp2(row, cicloPadrao);
      row['Ciclo Bolsa'] = ciclo.rotulo || '';
      row['Periodo ID Bolsa'] = ciclo.periodoId || '';
      row['Ano Ciclo Bolsa'] = ciclo.ano || '';
      normalizarCamposMensaisLinhaMvp2(row, ciclo);
    });
  });
}

function normalizarCamposMensaisLinhaMvp2(row, ciclo) {
  var meses = obterMesesCicloMvp2(ciclo);
  var mes1Valido = ehRotuloMesValidoMvp2(row['Mes 1']);
  var mes2Valido = ehRotuloMesValidoMvp2(row['Mes 2']);

  if (!mes1Valido) {
    row['Mes 1'] = meses[0] && meses[0].rotulo || '';
  }
  if (!mes2Valido) {
    row['Mes 2'] = meses[1] && meses[1].rotulo || '';
  }

  return row;
}

function ehRotuloMesValidoMvp2(valor) {
  var texto = String(valor || '').trim();
  if (!texto || texto.indexOf('%') !== -1) {
    return false;
  }
  if (/^\d+([,.]\d+)?$/.test(texto)) {
    return false;
  }
  return /[A-Za-z]/.test(texto);
}

function obterMesesCicloMvp2(ciclo) {
  var alvo = ciclo || {};
  var periodoId = alvo.periodoId || '';
  var ano = Number(alvo.ano || 0);
  if (!periodoId || !ano) {
    return [];
  }

  try {
    return obterMesesDoIntervaloMvp1(criarIntervaloPeriodo(periodoId, ano)).map(function(mes) {
      return {
        indice: mes.indice,
        rotulo: mes.rotulo,
        nome: mes.nome,
        ano: mes.ano,
        mes: mes.mes
      };
    });
  } catch (erro) {
    return [];
  }
}

function obterCicloBolsaDaLinhaMvp2(row, cicloPadrao) {
  if (row['Ciclo Bolsa']) {
    return montarCicloBolsaMvp2(row['Periodo ID Bolsa'] || '', '', row['Ano Ciclo Bolsa'] || '', row['Ciclo Bolsa']);
  }

  if (row['Periodo calculado']) {
    return montarCicloBolsaMvp2('', '', row['Ano referencia'] || '', row['Periodo calculado']);
  }

  if (row['Periodo escolhido'] || row['Ano'] || row['Periodo ID']) {
    return montarCicloBolsaMvp2(row['Periodo ID'] || '', row['Periodo escolhido'] || '', row['Ano'] || '', '');
  }

  return cicloPadrao || {
    periodoId: '',
    periodoNome: '',
    ano: '',
    rotulo: ''
  };
}

function montarCicloBolsaMvp2(periodoId, periodoNome, ano, periodoReferencia) {
  var id = String(periodoId || '').trim();
  var nome = String(periodoNome || '').trim();
  var anoTexto = String(ano || '').trim();

  if (!nome && id) {
    try {
      nome = obterPeriodoBolsaFamilia(id).nome;
    } catch (erro) {
      nome = id;
    }
  }

  var rotulo = String(periodoReferencia || '').trim();
  if (!rotulo) {
    rotulo = [nome, anoTexto].filter(Boolean).join(' / ');
  }

  return {
    periodoId: id,
    periodoNome: nome,
    ano: anoTexto,
    rotulo: rotulo
  };
}

function obterUltimoProcessamentoMvp2(spreadsheet) {
  var sheet = spreadsheet.getSheetByName(CONFIG.bancoDados.abas.processamentos);
  if (!sheet || sheet.getLastRow() <= 1) {
    return {
      processamentoId: '',
      periodoId: '',
      periodoNome: '',
      ano: '',
      fim: '',
      status: ''
    };
  }

  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0];
  var display = sheet.getRange(sheet.getLastRow(), 1, 1, sheet.getLastColumn()).getDisplayValues()[0];
  var raw = sheet.getRange(sheet.getLastRow(), 1, 1, sheet.getLastColumn()).getValues()[0];
  var item = {};

  headers.forEach(function(header, index) {
    item[header] = display[index];
    item[header + ' RAW'] = raw[index];
  });

  return {
    processamentoId: item['Processamento ID'] || '',
    periodoId: item['Periodo ID'] || '',
    periodoNome: item['Periodo escolhido'] || '',
    ano: item['Ano'] || '',
    anoRaw: Number(item['Ano RAW'] || item['Ano'] || 0),
    fim: item['Fim'] || '',
    fonte: item['Fonte processada'] || '',
    totalEntrada: item['Quantidade de alunos na entrada'] || '',
    encontrados: item['Quantidade de encontrados'] || '',
    naoEncontrados: item['Quantidade de nao encontrados'] || '',
    revisar: item['Quantidade de casos para revisao'] || '',
    status: item['Status'] || '',
    cicloBolsa: montarCicloBolsaMvp2(
      item['Periodo ID'] || '',
      item['Periodo escolhido'] || '',
      item['Ano'] || '',
      ''
    )
  };
}

function resumirVisoesMvp2(visoes) {
  var geral = (visoes.geral && visoes.geral.rows) || [];
  var diarios = visoes.diarios || { resumo: {} };
  var resumo = {
    total: geral.length,
    encontrados: 0,
    revisar: 0,
    naoEncontrados: 0,
    abaixoLimite: (visoes.abaixoLimite && visoes.abaixoLimite.rows.length) || 0,
    abaixoInfantil: (visoes.abaixoInfantil && visoes.abaixoInfantil.rows.length) || 0,
    abaixoFundamental: (visoes.abaixoFundamental && visoes.abaixoFundamental.rows.length) || 0,
    correcoes: (visoes.correcoes && visoes.correcoes.rows.length) || 0,
    historico: (visoes.historico && visoes.historico.rows.length) || 0,
    diarios: diarios.resumo.total || 0,
    diariosComErro: diarios.resumo.erro || 0,
    diariosProcessados: diarios.resumo.processado || 0
  };

  geral.forEach(function(row) {
    var situacao = row['Situacao do processamento'];
    if (situacao === 'Encontrado') {
      resumo.encontrados += 1;
    } else if (situacao === 'Nao encontrado') {
      resumo.naoEncontrados += 1;
    } else {
      resumo.revisar += 1;
    }
  });

  return resumo;
}

function obterContextoBuscaRevisaoMvp2(spreadsheet, dados) {
  var ultimo = obterUltimoProcessamentoMvp2(spreadsheet);
  var periodoId = dados.periodoId || ultimo.periodoId || (CONFIG.periodosBolsaFamilia[0] && CONFIG.periodosBolsaFamilia[0].id);
  var ano = Number(dados.anoReferencia || ultimo.anoRaw || ultimo.ano || new Date().getFullYear());
  var intervalo = criarIntervaloPeriodo(periodoId, ano);

  return {
    intervalo: intervalo,
    publico: {
      processamentoId: dados.processamentoId || ultimo.processamentoId || '',
      periodoId: intervalo.id,
      periodoReferencia: montarPeriodoReferenciaMvp1(intervalo),
      cicloBolsa: montarCicloBolsaMvp2(intervalo.id, intervalo.nome, intervalo.ano, montarPeriodoReferenciaMvp1(intervalo)),
      ano: intervalo.ano
    }
  };
}

function selecionarCandidatosRevisaoAssistidaMvp2(indice, dadosBusca, intervalo) {
  var filtros = montarFiltrosRevisaoMvp2(dadosBusca);
  if (!filtros.nomeNormalizado && !filtros.turmaNormalizada && !filtros.serieNormalizada && !filtros.numeroChamada) {
    return {
      candidatos: [],
      filtros: filtros
    };
  }

  var pontuados = indice.filter(function(localizacao) {
    if (intervalo && localizacao.abaOrigem && !abaEstaNoCicloBolsaMvp1(localizacao.abaOrigem, intervalo)) {
      return false;
    }
    return localizacaoAtendeFiltrosObrigatoriosRevisaoMvp2(localizacao, filtros);
  }).map(function(localizacao) {
    return {
      localizacao: localizacao,
      score: pontuarLocalizacaoRevisaoMvp2(localizacao, filtros)
    };
  }).filter(function(item) {
    return item.score >= filtros.scoreMinimo;
  }).sort(function(a, b) {
    return b.score - a.score || ordenarTexto(a.localizacao.nomeAluno, b.localizacao.nomeAluno);
  });

  pontuados = reduzirPontuadosEstruturadosRevisaoMvp2(pontuados, filtros);
  var limiteCandidatos = filtros.buscaEstruturadaCompleta
    ? Math.max(filtros.maxCandidatosBusca || 5, 6)
    : (filtros.maxCandidatosBusca || 20);
  var candidatos = deduplicarPorChave(pontuados.map(function(item) {
    item.localizacao.scoreRevisao = item.score;
    return item.localizacao;
  }), function(localizacao) {
    return localizacao.indiceId;
  }).slice(0, limiteCandidatos);

  return {
    candidatos: candidatos,
    filtros: filtros
  };
}

function reduzirPontuadosEstruturadosRevisaoMvp2(pontuados, filtros) {
  if (!filtros.buscaEstruturadaCompleta || pontuados.length <= (filtros.maxCandidatosBusca || 5)) {
    return pontuados;
  }

  var grupos = {};
  pontuados.forEach(function(item) {
    var localizacao = item.localizacao;
    var chave = [
      localizacao.arquivoId,
      normalizarTextoTurmaAliasMvp2([localizacao.serie, localizacao.turma].join(' ')),
      String(localizacao.numeroChamada || '').replace(/\D/g, '')
    ].join('|');

    grupos[chave] = grupos[chave] || {
      chave: chave,
      items: [],
      score: 0,
      nomeExato: false,
      nomeAluno: localizacao.nomeAluno
    };
    grupos[chave].items.push(item);
    grupos[chave].score = Math.max(grupos[chave].score, item.score || 0);
    grupos[chave].nomeExato = grupos[chave].nomeExato || nomesRevisaoCorrespondemExatamenteMvp2(localizacao, filtros);
  });

  var ordenados = Object.keys(grupos).map(function(chave) {
    return grupos[chave];
  }).sort(function(a, b) {
    if (a.nomeExato !== b.nomeExato) {
      return a.nomeExato ? -1 : 1;
    }
    return b.score - a.score || b.items.length - a.items.length || ordenarTexto(a.nomeAluno, b.nomeAluno);
  });

  return ordenados.length ? ordenados[0].items : pontuados;
}

function nomesRevisaoCorrespondemExatamenteMvp2(localizacao, filtros) {
  if (!filtros.nomeNormalizado) {
    return false;
  }

  return filtros.nomeNormalizado === localizacao.nomeNormalizado ||
    (filtros.nomeSecundario && filtros.nomeSecundario === localizacao.nomeNormalizadoSecundario);
}

function montarFiltrosRevisaoMvp2(dadosBusca) {
  var aluno = dadosBusca.aluno || {};
  var nome = dadosBusca.nomeBusca ||
    dadosBusca.nomeBolsa ||
    aluno['Nome no Bolsa Familia'] ||
    aluno.nomeBolsa ||
    '';
  var serie = dadosBusca.serie || '';
  var turma = dadosBusca.turma || '';
  var turmaCompleta = formatarTurmaCompleta(serie, turma);
  var numero = String(dadosBusca.numeroChamada || '').replace(/\D/g, '');
  var temNome = !!normalizarNome(nome);
  var temSerie = !!normalizarTexto(serie);
  var temTurma = !!normalizarTexto(turma);
  var temNumero = !!numero;

  return {
    nomeOriginal: nome,
    nomeNormalizado: normalizarNome(nome),
    nomeSecundario: normalizarNomeSecundario(nome),
    serieOriginal: serie,
    turmaOriginal: turma,
    turmaCompletaOriginal: turmaCompleta,
    serieNormalizada: normalizarTextoTurmaAliasMvp2(serie),
    turmaNormalizada: normalizarTextoTurmaAliasMvp2(turma),
    turmaCompletaNormalizada: normalizarTextoTurmaAliasMvp2(turmaCompleta),
    numeroChamada: numero,
    temFiltroEstruturado: temSerie || temTurma || temNumero,
    buscaEstruturadaCompleta: temSerie && temTurma && temNumero,
    buscaDiretaPermitida: (temSerie && temTurma && temNumero) || (temNome && (temSerie || temTurma)),
    scoreMinimo: temSerie && temTurma && temNumero ? 50 : 45,
    maxCandidatosBusca: temSerie && temTurma && temNumero ? 5 : 20
  };
}

function pontuarLocalizacaoRevisaoMvp2(localizacao, filtros) {
  var score = 0;
  var configSimilaridade = obterConfiguracaoSimilaridadeMvp2();
  var turmaLocal = normalizarTextoTurmaAliasMvp2([localizacao.serie, localizacao.turma].join(' '));
  var numeroLocal = String(localizacao.numeroChamada || '').replace(/\D/g, '');

  if (filtros.nomeNormalizado) {
    var similaridade = calcularSimilaridadeNome(filtros.nomeNormalizado, localizacao.nomeNormalizado);
    if (similaridade === 1) {
      score += 70;
    } else if (similaridade >= configSimilaridade.limiteRevisao) {
      score += Math.round(similaridade * 55);
    } else if (filtros.nomeSecundario && filtros.nomeSecundario === localizacao.nomeNormalizadoSecundario) {
      score += 50;
    }
  }

  if (filtros.turmaCompletaNormalizada && turmaLocal.indexOf(filtros.turmaCompletaNormalizada) !== -1) {
    score += 45;
  } else {
    if (filtros.serieNormalizada && turmaLocal.indexOf(filtros.serieNormalizada) !== -1) {
      score += 20;
    }
    if (filtros.turmaNormalizada && textoContemFiltroTurmaRevisaoMvp2(turmaLocal, filtros.turmaNormalizada)) {
      score += filtros.turmaNormalizada.length <= 2 ? 18 : 25;
    }
  }

  if (filtros.numeroChamada) {
    score += filtros.numeroChamada === numeroLocal ? 55 : -35;
  }

  return score;
}

function montarCandidatosRevisaoMvp2(frequencias, selecao, intervalo) {
  var scorePorChave = {};
  var localizacaoPorChave = {};
  selecao.candidatos.forEach(function(localizacao) {
    var chave = [
      localizacao.arquivoId,
      normalizarNome(localizacao.turma),
      localizacao.nomeNormalizado
    ].join('|');
    scorePorChave[chave] = Math.max(scorePorChave[chave] || 0, localizacao.scoreRevisao || 0);
    localizacaoPorChave[chave] = localizacaoPorChave[chave] || localizacao;
  });

  return frequencias.map(function(registro) {
    var chave = [
      registro.arquivoId,
      normalizarNome(registro.turma),
      registro.nomeNormalizado
    ].join('|');

    var validacaoMensal = normalizarCandidatoCorrecaoMensalMvp2(registro, intervalo);
    return {
      score: scorePorChave[chave] || 0,
      nomeAluno: registro.nomeAluno,
      situacaoAluno: registro.situacaoAluno,
      serie: registro.serie,
      turma: registro.turma,
      numeroChamada: (localizacaoPorChave[chave] && localizacaoPorChave[chave].numeroChamada) || registro.numeroChamada || '',
      percentualPresenca: registro.percentualPresenca,
      percentualPresencaTexto: formatarPercentualTexto(registro.percentualPresenca),
      frequenciasMensais: registro.frequenciasMensais || [],
      percentuaisMensaisTexto: registro.percentuaisMensaisTexto || '',
      mes1: registro.mes1 || '',
      percentualMes1: registro.percentualMes1,
      percentualMes1Texto: formatarPercentualTexto(registro.percentualMes1),
      mes2: registro.mes2 || '',
      percentualMes2: registro.percentualMes2,
      percentualMes2Texto: formatarPercentualTexto(registro.percentualMes2),
      statusPercentual: registro.statusPercentual,
      presencas: registro.presencas,
      faltas: registro.faltas,
      limitePercentual: registro.limitePercentual,
      faltasCompensadas: registro.faltasCompensadas || 0,
      faltasAntesCompensacao: registro.faltasAntesCompensacao || '',
      percentualAntesCompensacao: registro.percentualAntesCompensacao,
      percentualAntesCompensacaoTexto: formatarPercentualTexto(registro.percentualAntesCompensacao),
      datasCompensadas: registro.datasCompensadas || '',
      resumoCompensacoes: registro.resumoCompensacoes || '',
      nomeArquivo: registro.nomeArquivo,
      arquivoId: registro.arquivoId,
      arquivoUrl: registro.arquivoUrl,
      abaOrigem: registro.abaOrigem,
      linhaAluno: registro.linhaAluno || '',
      datasConsideradas: registro.datasConsideradas || '',
      observacaoLeitura: registro.observacaoLeitura || '',
      validacaoMensal: validacaoMensal
    };
  }).sort(function(a, b) {
    return b.score - a.score || ordenarTexto(a.nomeAluno, b.nomeAluno);
  });
}

function montarCamposUsadosCorrecaoMvp2(dados) {
  var campos = [];
  if (dados.nomeBusca) {
    campos.push('nome=' + dados.nomeBusca);
  }
  if (dados.serie) {
    campos.push('serie=' + dados.serie);
  }
  if (dados.turma) {
    campos.push('turma=' + dados.turma);
  }
  if (dados.numeroChamada) {
    campos.push('numero=' + dados.numeroChamada);
  }
  return campos.join(' | ');
}

function gerarIdCorrecaoMvp2() {
  var data = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMdd-HHmmss');
  return 'CORR-' + data + '-' + Utilities.getUuid().split('-')[0].toUpperCase();
}

function normalizarCandidatoCorrecaoMensalMvp2(candidato, intervalo) {
  candidato = candidato || {};
  preencherCamposMensaisMvp1(candidato, intervalo);
  var validacao = validarFrequenciaMensalCompletaMvp2(candidato, intervalo);
  candidato.validacaoMensal = validacao;

  if (!validacao.ok) {
    var mensagemFaltante = 'Mes(es) sem frequencia computavel no ciclo: ' + validacao.mesesFaltantes.join(', ') + '.';
    candidato.statusPercentual = 'Dados incompletos';
    candidato.observacaoLeitura = juntarSemVazios([
      candidato.observacaoLeitura || '',
      normalizarTexto(candidato.observacaoLeitura || '').indexOf(normalizarTexto(mensagemFaltante)) === -1 ? mensagemFaltante : ''
    ], ' ');
  }

  return validacao;
}

function validarFrequenciaMensalCompletaMvp2(registro, intervalo) {
  var frequencias = normalizarFrequenciasMensaisMvp1((registro && registro.frequenciasMensais) || [], intervalo);
  var mesesEsperados = intervalo ? obterMesesDoIntervaloMvp1(intervalo) : frequencias;
  var mesesFaltantes = [];

  (mesesEsperados || []).forEach(function(mesEsperado, index) {
    var mes = frequencias.filter(function(item) {
      return item.chave === mesEsperado.chave;
    })[0] || frequencias[index] || {};
    var total = Number(mes.totalAulas || 0) || (Number(mes.presencas || 0) + Number(mes.faltas || 0));
    var percentualVazio = mes.percentualPresenca === null ||
      typeof mes.percentualPresenca === 'undefined' ||
      mes.percentualPresenca === '' ||
      isNaN(Number(mes.percentualPresenca));
    if (!total || percentualVazio) {
      mesesFaltantes.push(mesEsperado.rotulo || mes.rotulo || mesEsperado.nome || mes.chave || ('Mes ' + (index + 1)));
    }
  });

  return {
    ok: mesesFaltantes.length === 0,
    mesesFaltantes: mesesFaltantes
  };
}

function atualizarResultadoComCorrecaoMvp2(spreadsheet, processamentoId, aluno, candidato, observacao, intervalo) {
  var validacaoMensal = normalizarCandidatoCorrecaoMensalMvp2(candidato, intervalo);
  if (!processamentoId) {
    return {
      atualizado: false,
      mensagem: 'Processamento atual nao identificado; correcao registrada apenas no historico.'
    };
  }

  var sheet = spreadsheet.getSheetByName(CONFIG.bancoDados.abas.resultados);
  if (!sheet || sheet.getLastRow() <= 1) {
    return {
      atualizado: false,
      mensagem: 'Aba Resultados vazia.'
    };
  }

  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0];
  var idx = indexarHeadersMvp2(headers);
  var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn()).getValues();
  var nomeAlvo = normalizarNome(aluno['Nome no Bolsa Familia'] || aluno.nomeBolsa || '');
  var nisAlvo = normalizarTexto(aluno['NIS Bolsa Familia'] || aluno.nisBolsa || '');
  var ordemAlvo = Number(aluno['Ordem original'] || aluno.ordemOriginal || 0);
  var atualizados = 0;
  var linhasCandidatas = [];

  rows.forEach(function(row, index) {
    if (String(row[idx['Processamento ID']] || '') !== String(processamentoId)) {
      return;
    }

    var mesmoNome = normalizarNome(row[idx['Nome no Bolsa Familia']] || '') === nomeAlvo;
    var nisLinha = normalizarTexto(row[idx['NIS Bolsa Familia']] || '');
    var ordemLinha = Number(row[idx['Ordem original']] || 0);
    var mesmoNis = nisAlvo ? nisLinha === nisAlvo : true;
    var mesmaOrdem = ordemAlvo ? ordemLinha === ordemAlvo : true;
    if (!mesmoNome || !mesmoNis || !mesmaOrdem) {
      return;
    }

    linhasCandidatas.push({
      row: row,
      index: index
    });
  });

  if (!linhasCandidatas.length) {
    return {
      atualizado: false,
      mensagem: 'Correcao registrada, mas a linha do aluno nao foi encontrada em Resultados.'
    };
  }

  if (!ordemAlvo && !nisAlvo && linhasCandidatas.length > 1) {
    return {
      atualizado: false,
      mensagem: 'Correcao registrada, mas o resultado nao foi alterado porque ha nomes repetidos sem NIS/ordem original.'
    };
  }

  linhasCandidatas.forEach(function(item) {
    var row = item.row;

    setValorHeaderMvp2(row, idx, 'Nome encontrado no diario', candidato.nomeAluno || '');
    setValorHeaderMvp2(row, idx, 'Turma', candidato.turma || '');
    setValorHeaderMvp2(row, idx, 'Serie', candidato.serie || '');
    setValorHeaderMvp2(row, idx, 'Situacao do aluno', candidato.situacaoAluno || '');
    setValorHeaderMvp2(row, idx, 'Percentual de Presenca', candidato.percentualPresenca === null ? '' : Number(candidato.percentualPresenca));
    setValorHeaderMvp2(row, idx, 'Status do percentual', validacaoMensal.ok ? (candidato.statusPercentual || '') : 'Dados incompletos');
    setValorHeaderMvp2(row, idx, 'Presencas', Number(candidato.presencas || 0));
    setValorHeaderMvp2(row, idx, 'Faltas', Number(candidato.faltas || 0));
    setValorHeaderMvp2(row, idx, 'Limite percentual', candidato.limitePercentual || '');
    setValorHeaderMvp2(row, idx, 'Faltas compensadas', Number(candidato.faltasCompensadas || 0));
    setValorHeaderMvp2(row, idx, 'Faltas antes compensacao', candidato.faltasAntesCompensacao || '');
    setValorHeaderMvp2(
      row,
      idx,
      'Percentual antes compensacao',
      candidato.percentualAntesCompensacao === null ||
        candidato.percentualAntesCompensacao === '' ||
        typeof candidato.percentualAntesCompensacao === 'undefined'
        ? ''
        : Number(candidato.percentualAntesCompensacao)
    );
    setValorHeaderMvp2(row, idx, 'Datas compensadas', candidato.datasCompensadas || '');
    setValorHeaderMvp2(row, idx, 'Resumo compensacoes', candidato.resumoCompensacoes || '');
    setValorHeaderMvp2(row, idx, 'Diario de origem', candidato.nomeArquivo || candidato.diarioOrigem || '');
    setValorHeaderMvp2(row, idx, 'Aba de origem', candidato.abaOrigem || '');
    setValorHeaderMvp2(row, idx, 'Situacao do processamento', validacaoMensal.ok ? 'Encontrado' : 'Dados incompletos');
    var camposMensais = montarCamposMensaisLinhaMvp1(candidato, intervalo);
    setValorHeaderMvp2(row, idx, 'Mes 1', camposMensais[0]);
    setValorHeaderMvp2(row, idx, 'Percentual Mes 1', camposMensais[1]);
    setValorHeaderMvp2(row, idx, 'Presencas Mes 1', camposMensais[2]);
    setValorHeaderMvp2(row, idx, 'Faltas Mes 1', camposMensais[3]);
    setValorHeaderMvp2(row, idx, 'Faltas compensadas Mes 1', camposMensais[4]);
    setValorHeaderMvp2(row, idx, 'Mes 2', camposMensais[5]);
    setValorHeaderMvp2(row, idx, 'Percentual Mes 2', camposMensais[6]);
    setValorHeaderMvp2(row, idx, 'Presencas Mes 2', camposMensais[7]);
    setValorHeaderMvp2(row, idx, 'Faltas Mes 2', camposMensais[8]);
    setValorHeaderMvp2(row, idx, 'Faltas compensadas Mes 2', camposMensais[9]);
    setValorHeaderMvp2(row, idx, 'Percentuais mensais', camposMensais[10]);
    setValorHeaderMvp2(
      row,
      idx,
      'Observacoes',
      juntarSemVazios([
        'Corrigido manualmente no MVP2.',
        candidato.observacaoLeitura || '',
        validacaoMensal.ok ? '' : 'Mes(es) sem frequencia computavel: ' + validacaoMensal.mesesFaltantes.join(', ') + '.',
        observacao || ''
      ], ' ')
    );

    sheet.getRange(item.index + 2, 1, 1, row.length).setValues([row]);
    atualizados += 1;
  });

  if (atualizados) {
    aplicarFormatacaoPercentual(sheet, 12, 13);
    aplicarFormatacaoPercentual(sheet, 24, 0);
    aplicarFormatacaoPercentual(sheet, 29, 0);
    aplicarFormatacaoPercentual(sheet, 36, 0);
    atualizarAbasVisaoAtualMvp1(spreadsheet, {
      resultados: montarResultadosAtuaisDeLinhasMvp2(rows, idx, processamentoId)
    });
  }

  return {
    atualizado: atualizados > 0,
    mensagem: atualizados
      ? (validacaoMensal.ok
        ? 'Resultado atual atualizado e visoes recalculadas.'
        : 'Resultado atual atualizado como Dados incompletos: falta percentual em ' + validacaoMensal.mesesFaltantes.join(', ') + '.')
      : 'Correcao registrada, mas a linha do aluno nao foi encontrada em Resultados.'
  };
}

function indexarHeadersMvp2(headers) {
  var idx = {};
  headers.forEach(function(header, index) {
    idx[String(header || '').trim()] = index;
  });
  return idx;
}

function setValorHeaderMvp2(row, idx, header, valor) {
  if (typeof idx[header] !== 'undefined' && idx[header] >= 0) {
    row[idx[header]] = valor;
  }
}

function getValorHeaderMvp2(row, idx, header) {
  return typeof idx[header] !== 'undefined' && idx[header] >= 0
    ? row[idx[header]]
    : '';
}

function montarResultadosAtuaisDeLinhasMvp2(rows, idx, processamentoId) {
  return rows.filter(function(row) {
    return String(getValorHeaderMvp2(row, idx, 'Processamento ID') || '') === String(processamentoId);
  }).map(function(row) {
    return {
      ordemOriginal: Number(getValorHeaderMvp2(row, idx, 'Ordem original') || 0),
      nomeBolsa: getValorHeaderMvp2(row, idx, 'Nome no Bolsa Familia'),
      dataNascimentoBolsa: getValorHeaderMvp2(row, idx, 'Dt. Nasc. Bolsa Familia'),
      nisBolsa: getValorHeaderMvp2(row, idx, 'NIS Bolsa Familia'),
      responsavelFamiliarBolsa: getValorHeaderMvp2(row, idx, 'Responsavel familiar Bolsa Familia'),
      nomeEncontrado: getValorHeaderMvp2(row, idx, 'Nome encontrado no diario'),
      turma: getValorHeaderMvp2(row, idx, 'Turma'),
      serie: getValorHeaderMvp2(row, idx, 'Serie'),
      situacaoAluno: getValorHeaderMvp2(row, idx, 'Situacao do aluno'),
      percentualPresenca: normalizarPercentualRawMvp2(getValorHeaderMvp2(row, idx, 'Percentual de Presenca')),
      statusPercentual: getValorHeaderMvp2(row, idx, 'Status do percentual'),
      presencas: getValorHeaderMvp2(row, idx, 'Presencas'),
      faltas: getValorHeaderMvp2(row, idx, 'Faltas'),
      limitePercentual: getValorHeaderMvp2(row, idx, 'Limite percentual'),
      faltasCompensadas: Number(getValorHeaderMvp2(row, idx, 'Faltas compensadas') || 0),
      faltasAntesCompensacao: getValorHeaderMvp2(row, idx, 'Faltas antes compensacao'),
      percentualAntesCompensacao: normalizarPercentualRawMvp2(getValorHeaderMvp2(row, idx, 'Percentual antes compensacao')),
      datasCompensadas: getValorHeaderMvp2(row, idx, 'Datas compensadas'),
      resumoCompensacoes: getValorHeaderMvp2(row, idx, 'Resumo compensacoes'),
      diarioOrigem: getValorHeaderMvp2(row, idx, 'Diario de origem'),
      abaOrigem: getValorHeaderMvp2(row, idx, 'Aba de origem'),
      situacaoProcessamento: getValorHeaderMvp2(row, idx, 'Situacao do processamento'),
      observacoes: getValorHeaderMvp2(row, idx, 'Observacoes'),
      periodoReferencia: getValorHeaderMvp2(row, idx, 'Periodo calculado'),
      anoReferencia: getValorHeaderMvp2(row, idx, 'Ano referencia'),
      mes1: getValorHeaderMvp2(row, idx, 'Mes 1'),
      percentualMes1: normalizarPercentualRawMvp2(getValorHeaderMvp2(row, idx, 'Percentual Mes 1')),
      presencasMes1: Number(getValorHeaderMvp2(row, idx, 'Presencas Mes 1') || 0),
      faltasMes1: Number(getValorHeaderMvp2(row, idx, 'Faltas Mes 1') || 0),
      faltasCompensadasMes1: Number(getValorHeaderMvp2(row, idx, 'Faltas compensadas Mes 1') || 0),
      mes2: getValorHeaderMvp2(row, idx, 'Mes 2'),
      percentualMes2: normalizarPercentualRawMvp2(getValorHeaderMvp2(row, idx, 'Percentual Mes 2')),
      presencasMes2: Number(getValorHeaderMvp2(row, idx, 'Presencas Mes 2') || 0),
      faltasMes2: Number(getValorHeaderMvp2(row, idx, 'Faltas Mes 2') || 0),
      faltasCompensadasMes2: Number(getValorHeaderMvp2(row, idx, 'Faltas compensadas Mes 2') || 0),
      percentuaisMensaisTexto: getValorHeaderMvp2(row, idx, 'Percentuais mensais'),
      candidatos: []
    };
  });
}

function normalizarPercentualRawMvp2(valor) {
  if (valor === '' || valor === null || typeof valor === 'undefined') {
    return null;
  }
  if (typeof valor === 'number') {
    return valor;
  }

  var texto = String(valor).replace('%', '').replace(',', '.').trim();
  var numero = Number(texto);
  if (isNaN(numero)) {
    return null;
  }

  return numero > 1 ? numero / 100 : numero;
}

function montarAuditoriaDiariosMvp2(spreadsheet, limite) {
  var sheet = spreadsheet.getSheetByName('Diarios');
  if (!sheet || sheet.getLastRow() <= 1) {
    return {
      nome: 'Diarios',
      headers: ['Status', 'Nome', 'Mensagem', 'Atualizado em', 'Caminho', 'URL'],
      rows: [],
      total: 0,
      resumo: {
        total: 0,
        processado: 0,
        erro: 0,
        emProcessamento: 0,
        outros: 0
      }
    };
  }

  var lastRow = sheet.getLastRow();
  var rows = sheet.getRange(2, 1, lastRow - 1, BANCO_DADOS_HEADERS.diarios.length).getDisplayValues();
  var porArquivo = {};

  rows.forEach(function(row) {
    var arquivoId = row[0];
    if (!arquivoId) {
      return;
    }

    porArquivo[arquivoId] = {
      'Arquivo ID': arquivoId,
      'Nome': row[1],
      'Caminho': row[2],
      'URL': row[3],
      'MimeType': row[4],
      'Status': row[5],
      'Mensagem': row[6],
      'Atualizado em': row[7]
    };
  });

  var consolidados = Object.keys(porArquivo).map(function(id) {
    return porArquivo[id];
  }).sort(function(a, b) {
    return ordenarTexto(a.Status, b.Status) || ordenarTexto(a.Nome, b.Nome);
  });

  var resumo = {
    total: consolidados.length,
    processado: 0,
    erro: 0,
    emProcessamento: 0,
    outros: 0
  };

  consolidados.forEach(function(row) {
    if (row.Status === 'PROCESSADO') {
      resumo.processado += 1;
    } else if (row.Status === 'ERRO') {
      resumo.erro += 1;
    } else if (row.Status === 'EM_PROCESSAMENTO') {
      resumo.emProcessamento += 1;
    } else {
      resumo.outros += 1;
    }
  });

  return {
    nome: 'Diarios',
    headers: ['Status', 'Nome', 'Mensagem', 'Atualizado em', 'Caminho', 'URL'],
    rows: consolidados.slice(0, Number(limite || 700)),
    total: consolidados.length,
    resumo: resumo
  };
}
