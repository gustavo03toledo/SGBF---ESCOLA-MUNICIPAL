function gerarPlanilhaResultado(processamento) {
  return salvarProcessamentoNoBancoDadosMvp1(processamento);
}

function escreverResultadoPorTurma(sheet, resultados) {
  var headers = [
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

  var rows = resultados.slice().sort(function(a, b) {
    return ordenarTexto(a.nomeBolsa, b.nomeBolsa) || ordenarTexto(a.turma, b.turma);
  }).map(function(resultado) {
    return [
      resultado.turma,
      resultado.nomeBolsa,
      resultado.dataNascimentoBolsa,
      resultado.nisBolsa,
      resultado.responsavelFamiliarBolsa,
      resultado.nomeEncontrado,
      resultado.situacaoAluno,
      formatarPercentualDecimal(resultado.percentualPresenca),
      resultado.statusPercentual,
      resultado.diarioOrigem,
      resultado.abaOrigem,
      resultado.situacaoProcessamento,
      resultado.observacoes,
      resultado.periodoReferencia,
      resultado.mes1 || '',
      formatarPercentualDecimal(resultado.percentualMes1),
      resultado.mes2 || '',
      formatarPercentualDecimal(resultado.percentualMes2)
    ].concat(montarCamposCompensacaoLinhaMvp1(resultado));
  });

  escreverTabela(sheet, headers, rows);
  aplicarFormatacaoPercentual(sheet, 8, 9);
  aplicarFormatacaoPercentual(sheet, 16, 0);
  aplicarFormatacaoPercentual(sheet, 18, 0);
  aplicarFormatacaoPercentual(sheet, 21, 0);
}

function escreverListaGeral(sheet, resultados) {
  var headers = [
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

  var rows = resultados.slice().sort(function(a, b) {
    return ordenarTexto(a.nomeBolsa, b.nomeBolsa) || (a.ordemOriginal - b.ordemOriginal);
  }).map(function(resultado) {
    return [
      resultado.ordemOriginal,
      resultado.nomeBolsa,
      resultado.dataNascimentoBolsa,
      resultado.nisBolsa,
      resultado.responsavelFamiliarBolsa,
      resultado.nomeEncontrado,
      resultado.turma,
      resultado.situacaoAluno,
      formatarPercentualDecimal(resultado.percentualPresenca),
      resultado.statusPercentual,
      resultado.situacaoProcessamento,
      resultado.observacoes,
      resultado.periodoReferencia,
      resultado.mes1 || '',
      formatarPercentualDecimal(resultado.percentualMes1),
      resultado.mes2 || '',
      formatarPercentualDecimal(resultado.percentualMes2)
    ].concat(montarCamposCompensacaoLinhaMvp1(resultado));
  });

  escreverTabela(sheet, headers, rows);
  aplicarFormatacaoPercentual(sheet, 9, 10);
  aplicarFormatacaoPercentual(sheet, 15, 0);
  aplicarFormatacaoPercentual(sheet, 17, 0);
  aplicarFormatacaoPercentual(sheet, 20, 0);
}

function escreverListaAlfabetica(sheet, resultados) {
  var headers = [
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

  var rows = resultados.slice().sort(function(a, b) {
    return ordenarTexto(a.nomeBolsa, b.nomeBolsa);
  }).map(function(resultado) {
    return [
      resultado.nomeBolsa,
      resultado.dataNascimentoBolsa,
      resultado.nisBolsa,
      resultado.responsavelFamiliarBolsa,
      resultado.turma,
      resultado.situacaoAluno,
      formatarPercentualDecimal(resultado.percentualPresenca),
      resultado.situacaoProcessamento,
      resultado.observacoes,
      resultado.periodoReferencia,
      resultado.mes1 || '',
      formatarPercentualDecimal(resultado.percentualMes1),
      resultado.mes2 || '',
      formatarPercentualDecimal(resultado.percentualMes2)
    ].concat(montarCamposCompensacaoLinhaMvp1(resultado));
  });

  escreverTabela(sheet, headers, rows);
  aplicarFormatacaoPercentual(sheet, 7, 0);
  aplicarFormatacaoPercentual(sheet, 12, 0);
  aplicarFormatacaoPercentual(sheet, 14, 0);
  aplicarFormatacaoPercentual(sheet, 17, 0);
}

function escreverRevisar(sheet, resultados) {
  var headers = [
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

  var rows = resultados.filter(function(resultado) {
    return ['Possivel correspondencia', 'Nome duplicado', 'Dados incompletos'].indexOf(resultado.situacaoProcessamento) !== -1;
  }).sort(function(a, b) {
    return ordenarTexto(a.nomeBolsa, b.nomeBolsa) || ordenarTexto(a.turma, b.turma);
  }).map(function(resultado) {
    return [
      resultado.situacaoProcessamento,
      resultado.nomeBolsa,
      resultado.dataNascimentoBolsa,
      resultado.nisBolsa,
      resultado.responsavelFamiliarBolsa,
      resultado.nomeEncontrado,
      resultado.turma,
      resultado.candidatos.map(function(candidato) {
        return candidato.percentuaisMensaisTexto || montarTextoPercentuaisMensaisMvp1(candidato.frequenciasMensais || []);
      }).filter(Boolean).join(' | '),
      resultado.diarioOrigem,
      resultado.abaOrigem,
      resultado.observacoes,
      resultado.periodoReferencia
    ];
  });

  escreverTabela(sheet, headers, rows);
}

function escreverNaoEncontrados(sheet, resultados) {
  var headers = [
    'Ordem original',
    'Nome no Bolsa Familia',
    'Dt. Nasc. Bolsa Familia',
    'NIS Bolsa Familia',
    'Responsavel familiar Bolsa Familia',
    'Situacao',
    'Observacoes',
    'Periodo calculado'
  ];

  var rows = resultados.filter(function(resultado) {
    return resultado.situacaoProcessamento === 'Nao encontrado';
  }).sort(function(a, b) {
    return ordenarTexto(a.nomeBolsa, b.nomeBolsa) || (a.ordemOriginal - b.ordemOriginal);
  }).map(function(resultado) {
    return [
      resultado.ordemOriginal,
      resultado.nomeBolsa,
      resultado.dataNascimentoBolsa,
      resultado.nisBolsa,
      resultado.responsavelFamiliarBolsa,
      resultado.situacaoProcessamento,
      resultado.observacoes,
      resultado.periodoReferencia
    ];
  });

  escreverTabela(sheet, headers, rows);
}

function escreverAbaixoLimite(sheet, resultados, etapa) {
  var headers = [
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

  var rows = resultados.filter(function(resultado) {
    if (resultado.statusPercentual !== 'Abaixo do limite') {
      return false;
    }

    if (etapa === 'INFANTIL') {
      return Number(resultado.limitePercentual) === CONFIG.limitesPercentual.educacaoInfantil;
    }

    if (etapa === 'FUNDAMENTAL') {
      return Number(resultado.limitePercentual) !== CONFIG.limitesPercentual.educacaoInfantil;
    }

    return true;
  }).sort(function(a, b) {
    return ordenarTexto(a.nomeBolsa, b.nomeBolsa) || ordenarTexto(a.turma, b.turma);
  }).map(function(resultado) {
    var percentualMes1 = formatarPercentualDecimal(resultado.percentualMes1);
    var percentualMes2 = formatarPercentualDecimal(resultado.percentualMes2);
    var faltasMes1 = Number(resultado.faltasMes1 || 0);
    var faltasMes2 = Number(resultado.faltasMes2 || 0);

    return [
      montarCicloSimplificadoAbaixoLimiteMvp1(resultado),
      resultado.turma,
      resultado.nomeBolsa,
      percentualMes1,
      Number(resultado.presencasMes1 || 0),
      faltasMes1,
      percentualMes2,
      Number(resultado.presencasMes2 || 0),
      faltasMes2,
      ''
    ];
  });

  escreverTabela(sheet, headers, rows);
  aplicarFormatacaoPercentual(sheet, 4, 0);
  aplicarFormatacaoPercentual(sheet, 7, 0);
}

function montarCicloSimplificadoAbaixoLimiteMvp1(resultado) {
  var mes1 = resultado.mes1 || '';
  var mes2 = resultado.mes2 || '';
  if (mes1 && mes2) {
    return mes1 + ' a ' + mes2;
  }
  return mes1 || mes2 || resultado.periodoReferencia || '';
}

function escreverFaltasCompensadas(sheet, resultados) {
  var headers = [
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

  var rows = resultados.filter(function(resultado) {
    return Number(resultado.faltasCompensadas || 0) > 0 || String(resultado.resumoCompensacoes || '').trim();
  }).sort(function(a, b) {
    return ordenarTexto(a.nomeBolsa, b.nomeBolsa) || ordenarTexto(a.turma, b.turma);
  }).map(function(resultado) {
    return [
      resultado.turma,
      resultado.nomeBolsa,
      resultado.dataNascimentoBolsa,
      resultado.nisBolsa,
      resultado.responsavelFamiliarBolsa,
      resultado.nomeEncontrado,
      resultado.situacaoAluno,
      formatarPercentualDecimal(resultado.percentualPresenca),
      formatarPercentualDecimal(resultado.percentualAntesCompensacao),
      resultado.faltasAntesCompensacao,
      resultado.faltasCompensadas,
      resultado.faltas,
      resultado.statusPercentual,
      resultado.diarioOrigem,
      resultado.abaOrigem,
      resultado.datasCompensadas || '',
      resultado.resumoCompensacoes || '',
      resultado.observacoes,
      resultado.periodoReferencia,
      resultado.mes1 || '',
      formatarPercentualDecimal(resultado.percentualMes1),
      resultado.mes2 || '',
      formatarPercentualDecimal(resultado.percentualMes2)
    ];
  });

  escreverTabela(sheet, headers, rows);
  aplicarFormatacaoPercentual(sheet, 8, 13);
  aplicarFormatacaoPercentual(sheet, 9, 0);
  aplicarFormatacaoPercentual(sheet, 21, 0);
  aplicarFormatacaoPercentual(sheet, 23, 0);
}

function registrarLog(sheet, processamento) {
  var headers = [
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
  ];

  var rows = [[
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
  ]];

  escreverTabela(sheet, headers, rows);
  sheet.getRange(2, 1).setNumberFormat('dd/MM/yyyy HH:mm');
  sheet.setColumnWidths(11, 5, 260);
}

function escreverTabela(sheet, headers, rows) {
  var filtro = sheet.getFilter();
  if (filtro) {
    filtro.remove();
  }

  sheet.clear();
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);

  if (rows.length) {
    sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
  }

  var totalRows = Math.max(rows.length + 1, 1);
  sheet.getRange(1, 1, totalRows, headers.length).setWrap(true);
  sheet.getRange(1, 1, 1, headers.length)
    .setFontWeight('bold')
    .setBackground('#1f4e79')
    .setFontColor('#ffffff');
  sheet.setFrozenRows(1);

  if (rows.length) {
    sheet.getRange(1, 1, totalRows, headers.length).createFilter();
  }

  for (var col = 1; col <= headers.length; col++) {
    sheet.autoResizeColumn(col);
  }
}

function aplicarFormatacaoPercentual(sheet, percentualCol, statusCol) {
  var lastRow = sheet.getLastRow();
  if (!percentualCol || lastRow <= 1) {
    return;
  }

  var quantidade = lastRow - 1;
  var percentualRange = sheet.getRange(2, percentualCol, quantidade, 1);
  percentualRange.setNumberFormat('0.00%');

  if (!statusCol) {
    return;
  }

  var statusValores = sheet.getRange(2, statusCol, quantidade, 1).getValues();
  var backgrounds = statusValores.map(function(linha) {
    var status = linha[0];
    if (status === 'OK') {
      return ['#d9ead3'];
    }
    if (status === 'Abaixo do limite') {
      return ['#f4cccc'];
    }
    return ['#ffffff'];
  });

  percentualRange.setBackgrounds(backgrounds);
  sheet.getRange(2, statusCol, quantidade, 1).setBackgrounds(backgrounds);
}

function moverPlanilhaParaPastaResultado(spreadsheetId, pastaDiariosId) {
  try {
    var arquivo = DriveApp.getFileById(spreadsheetId);
    var pastaResultado = obterOuCriarPastaResultados(pastaDiariosId);
    pastaResultado.addFile(arquivo);

    try {
      DriveApp.getRootFolder().removeFile(arquivo);
    } catch (erroRoot) {
      Logger.log('Nao foi possivel remover a planilha da raiz: ' + erroRoot.message);
    }
  } catch (erro) {
    Logger.log('Nao foi possivel mover a planilha para a pasta de resultado: ' + erro.message);
  }
}

function obterOuCriarPastaResultados(pastaDiariosId) {
  var pastaBase = DriveApp.getFolderById(extrairIdDrive(pastaDiariosId));
  var existentes = pastaBase.getFoldersByName(CONFIG.pastaResultadosNome);

  if (existentes.hasNext()) {
    return existentes.next();
  }

  return pastaBase.createFolder(CONFIG.pastaResultadosNome);
}
