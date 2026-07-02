function iniciarProcessamentoEtapasParaInterface(dadosEntrada) {
  var operacaoId = dadosEntrada && dadosEntrada.operacaoId;
  iniciarOperacaoMvp1(operacaoId, 'Fluxo guiado do processamento iniciado.');

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    falharOperacaoMvp1(operacaoId, 'Ja existe um processamento em andamento.');
    throw new Error('Ja existe um processamento em andamento. Aguarde finalizar antes de iniciar outro.');
  }

  try {
    var inicio = new Date();
    var avisos = [];
    var pastaDiariosId = extrairIdDrive(dadosEntrada && dadosEntrada.pastaDiariosId) || CONFIG.pastaDiariosId;
    var anoReferencia = Number(dadosEntrada && dadosEntrada.anoReferencia) || new Date().getFullYear();
    var intervalo = criarIntervaloPeriodo(dadosEntrada && dadosEntrada.periodoId, anoReferencia);
    var periodoReferencia = montarPeriodoReferenciaMvp1(intervalo);
    var spreadsheet = obterOuCriarBancoDadosMvp1();
    verificarEstruturaBancoDadosMvp1(spreadsheet, true);

    registrarLogOperacaoMvp1(operacaoId, 'info', 'Etapa 1/6 - Validando banco e ciclo do Bolsa.');
    registrarLogOperacaoMvp1(
      operacaoId,
      'success',
      'Ciclo confirmado: ' + periodoReferencia + '.'
    );

    registrarLogOperacaoMvp1(operacaoId, 'info', 'Etapa 2/6 - Lendo lista do Bolsa Familia.');
    var entrada = obterAlunosEntrada(dadosEntrada, avisos);
    if (!entrada.alunos.length) {
      throw new Error('Nenhum aluno foi identificado no PDF ou no texto manual.');
    }

    var processamentoId = gerarIdProcessamentoMvp1({ inicio: inicio });
    var processamentoParcial = {
      processamentoId: processamentoId,
      inicio: inicio,
      fim: new Date(),
      usuario: obterUsuarioExecutor(),
      fonteEntrada: entrada.fonte,
      periodo: intervalo,
      periodoReferencia: periodoReferencia,
      pastaDiariosId: pastaDiariosId,
      alunosEntrada: entrada.alunos,
      alunosDiarios: [],
      resultados: [],
      resumo: {
        encontrados: 0,
        naoEncontrados: 0,
        revisar: 0
      },
      arquivosProcessados: [],
      arquivosIgnorados: [],
      pastasIgnoradas: [],
      erros: [],
      avisos: avisos,
      textoPdfAmostra: entrada.textoPdfAmostra || ''
    };

    atualizarBolsaAtualBancoDadosMvp1(spreadsheet, processamentoParcial);
    var sheetCacheFrequencias = spreadsheet.getSheetByName('Frequencias Calculadas');
    if (sheetCacheFrequencias) {
      garantirCabecalhoBancoDadosMvp1(sheetCacheFrequencias, BANCO_DADOS_HEADERS.frequenciasCalculadas, true);
      limparDadosAbaixoDoCabecalhoMvp1(sheetCacheFrequencias);
    }

    var estado = {
      processamentoId: processamentoId,
      criadoEm: inicio,
      atualizadoEm: new Date(),
      status: 'EM_ANDAMENTO',
      etapa: 'LISTA_LIDA',
      periodoId: intervalo.id,
      periodoNome: intervalo.nome,
      periodoReferencia: periodoReferencia,
      ano: intervalo.ano,
      fonteEntrada: entrada.fonte,
      pastaDiariosId: pastaDiariosId,
      operacaoId: operacaoId,
      totalAlunos: entrada.alunos.length,
      localizacoesParaCalculo: 0,
      localizacoesParaRevisao: 0,
      frequenciasPendentes: 0,
      frequenciasCache: 0,
      frequenciasCalculadasAgora: 0,
      resultadoId: '',
      mensagem: 'Lista lida. Proxima etapa: varrer diarios e calcular somente alunos candidatos.',
      dados: {
        avisos: avisos,
        fonteEntrada: entrada.fonte,
        fluxo: 'DIRETO_DIARIOS',
        substituirCicloExistente: dadosEntrada && dadosEntrada.substituirCicloExistente === true,
        proximoArquivo: 0,
        arquivosDiarios: null,
        arquivosProcessados: [],
        arquivosIgnorados: [],
        pastasIgnoradas: [],
        erros: []
      }
    };

    salvarEstadoProcessamentoEtapasMvp1(spreadsheet, estado);
    registrarLogOperacaoMvp1(
      operacaoId,
      'success',
      'Lista lida e salva no banco: ' + entrada.alunos.length + ' aluno(s).'
    );

    return montarRetornoEstadoProcessamentoEtapasMvp1(estado, {
      continuar: true,
      parcial: true,
      planilhaId: spreadsheet.getId(),
      planilhaUrl: spreadsheet.getUrl()
    });
  } catch (erro) {
    falharOperacaoMvp1(operacaoId, 'Falha ao iniciar fluxo guiado: ' + erro.message);
    throw erro;
  } finally {
    lock.releaseLock();
  }
}

function continuarProcessamentoEtapasParaInterface(processamentoId, operacaoId) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    throw new Error('Ja existe uma etapa do processamento em andamento. Aguarde alguns segundos.');
  }

  try {
    var inicioExecucao = new Date();
    var spreadsheet = abrirBancoDadosExistenteMvp1();
    verificarEstruturaBancoDadosMvp1(spreadsheet, true);
    var estado = carregarEstadoProcessamentoEtapasMvp1(spreadsheet, processamentoId);

    if (!estado) {
      throw new Error('Processamento em etapas nao encontrado: ' + processamentoId);
    }

    if (operacaoId) {
      estado.operacaoId = operacaoId;
    }

    if (estado.status === 'CONCLUIDO') {
      return montarRetornoEstadoProcessamentoEtapasMvp1(estado, {
        continuar: false,
        parcial: false,
        planilhaId: spreadsheet.getId(),
        planilhaUrl: spreadsheet.getUrl()
      });
    }

    var intervalo = criarIntervaloPeriodo(estado.periodoId, estado.ano);
    var alunosEntrada = carregarBolsaAtualProcessamentoEtapasMvp1(spreadsheet, estado.processamentoId);
    if (!alunosEntrada.length) {
      throw new Error('A lista do Bolsa atual nao foi encontrada no banco. Inicie o processamento novamente.');
    }

    if (!estado.dados || estado.dados.fluxo === 'DIRETO_DIARIOS') {
      return continuarProcessamentoDiretoDiariosMvp1(
        spreadsheet,
        estado,
        alunosEntrada,
        intervalo,
        inicioExecucao
      );
    }

    registrarLogOperacaoMvp1(estado.operacaoId, 'info', 'Etapa 3/6 - Mapeando alunos no indice dos diarios.');
    var sheetIndice = spreadsheet.getSheetByName('Indice Alunos Diarios');
    var sheetCache = spreadsheet.getSheetByName('Frequencias Calculadas');
    var indiceDiarios = carregarIndiceAlunosDiariosMvp1(sheetIndice, intervalo.ano);
    if (!indiceDiarios.length) {
      throw new Error('Indice Alunos Diarios vazio para o ano ' + intervalo.ano + '. Atualize o indice antes de processar.');
    }

    var selecao = selecionarLocalizacoesIndiceMvp1(alunosEntrada, indiceDiarios);
    var cacheAntes = carregarCacheFrequenciasMvp1(sheetCache, intervalo);
    var pendentes = obterLocalizacoesPendentesFrequenciaMvp1(selecao.localizacoesParaCalculo, cacheAntes, intervalo);

    estado.totalAlunos = alunosEntrada.length;
    estado.localizacoesParaCalculo = selecao.localizacoesParaCalculo.length;
    estado.localizacoesParaRevisao = selecao.localizacoesRevisao.length;
    estado.frequenciasCache = selecao.localizacoesParaCalculo.length - pendentes.length;
    estado.frequenciasPendentes = pendentes.length;
    estado.frequenciasCalculadasAgora = 0;

    registrarLogOperacaoMvp1(
      estado.operacaoId,
      'success',
      'Mapeamento pronto: ' +
        selecao.localizacoesParaCalculo.length +
        ' localizacao(oes) para frequencia, ' +
        selecao.localizacoesRevisao.length +
        ' para revisao, ' +
        pendentes.length +
        ' pendente(s) de calculo.'
    );

    verificarTempoExecucaoMvp1(inicioExecucao, 'mapeamento do processamento em etapas');

    if (pendentes.length) {
      var lote = selecionarLoteLocalizacoesFrequenciaMvp1(pendentes);
      registrarLogOperacaoMvp1(
        estado.operacaoId,
        'info',
        'Etapas 4/6, 5/6 e 6/6 - Calculando lote de frequencias: ' +
          lote.length +
          ' localizacao(oes), ' +
          contarArquivosDistintosLocalizacoesMvp1(lote) +
          ' diario(s).'
      );

      var calculo = calcularFrequenciasSelecionadasMvp1(
        lote,
        intervalo,
        sheetCache,
        estado.operacaoId,
        inicioExecucao
      );

      var cacheDepois = carregarCacheFrequenciasMvp1(sheetCache, intervalo);
      var pendentesDepois = obterLocalizacoesPendentesFrequenciaMvp1(
        selecao.localizacoesParaCalculo,
        cacheDepois,
        intervalo
      );

      estado.etapa = 'CALCULO_FREQUENCIAS';
      estado.frequenciasPendentes = pendentesDepois.length;
      estado.frequenciasCache = selecao.localizacoesParaCalculo.length - pendentesDepois.length;
      estado.frequenciasCalculadasAgora = calculo.calculadasAgora || 0;
      estado.status = 'EM_ANDAMENTO';
      estado.mensagem = pendentesDepois.length
        ? 'Frequencias calculadas parcialmente. A proxima rodada continuara das pendentes.'
        : 'Frequencias calculadas. Proxima rodada finalizara o resultado.';
      estado.dados = {
        estatisticasSelecao: selecao.estatisticas,
        avisos: calculo.avisos || []
      };

      salvarEstadoProcessamentoEtapasMvp1(spreadsheet, estado);

      return montarRetornoEstadoProcessamentoEtapasMvp1(estado, {
        continuar: true,
        parcial: true,
        planilhaId: spreadsheet.getId(),
        planilhaUrl: spreadsheet.getUrl()
      });
    }

    registrarLogOperacaoMvp1(estado.operacaoId, 'info', 'Etapa final - Comparando nomes e gravando resultado.');
    var alunosDiarios = montarAlunosDiariosProntosProcessamentoEtapasMvp1(
      selecao,
      intervalo,
      cacheAntes
    );
    var validacaoPeriodo = validarFrequenciasPeriodoSelecionadoMvp1(alunosDiarios, intervalo);
    var comparacao = compararAlunos(alunosEntrada, alunosDiarios);
    anexarPeriodoAosResultadosMvp1(comparacao.resultados, intervalo);

    var avisosEstado = (estado.dados && estado.dados.avisos) || [];
    var resultadoProcessamento = {
      processamentoId: estado.processamentoId,
      inicio: estado.criadoEm instanceof Date ? estado.criadoEm : new Date(estado.criadoEm),
      fim: new Date(),
      usuario: obterUsuarioExecutor(),
      fonteEntrada: estado.fonteEntrada,
      periodo: intervalo,
      periodoReferencia: estado.periodoReferencia,
      pastaDiariosId: estado.pastaDiariosId,
      alunosEntrada: alunosEntrada,
      alunosDiarios: alunosDiarios,
      resultados: comparacao.resultados,
      resumo: comparacao.resumo,
      arquivosProcessados: [],
      arquivosIgnorados: [],
      pastasIgnoradas: [],
      erros: [],
      avisos: avisosEstado,
      textoPdfAmostra: '',
      substituirCicloExistente: estado.dados && estado.dados.substituirCicloExistente === true
    };

    var bancoDados = salvarProcessamentoNoBancoDadosMvp1(resultadoProcessamento);
    estado.status = 'CONCLUIDO';
    estado.etapa = 'RESULTADO_GRAVADO';
    estado.resultadoId = bancoDados.processamentoId;
    estado.mensagem = 'Processamento concluido e gravado no banco.';
    estado.frequenciasPendentes = 0;
    estado.frequenciasCache = selecao.localizacoesParaCalculo.length;
    estado.dados = {
      estatisticasSelecao: selecao.estatisticas,
      validacaoPeriodo: validacaoPeriodo
    };
    salvarEstadoProcessamentoEtapasMvp1(spreadsheet, estado);

    concluirOperacaoMvp1(estado.operacaoId, 'Processamento concluido por etapas.', {
      processamentoId: bancoDados.processamentoId,
      encontrados: comparacao.resumo.encontrados,
      revisar: comparacao.resumo.revisar,
      naoEncontrados: comparacao.resumo.naoEncontrados
    });

    return montarRetornoFinalProcessamentoEtapasMvp1(
      bancoDados,
      resultadoProcessamento,
      {
        modo: 'FLUXO_GUIADO',
        estatisticas: {
          registrosIndice: indiceDiarios.length,
          localizacoesSelecionadas: selecao.localizacoesParaCalculo.length + selecao.localizacoesRevisao.length,
          localizacoesParaCalculo: selecao.localizacoesParaCalculo.length,
          localizacoesApenasRevisao: selecao.localizacoesRevisao.length,
          frequenciasCalculadas: estado.frequenciasCache,
          frequenciasCache: estado.frequenciasCache,
          registrosRetornados: alunosDiarios.length
        },
        validacaoPeriodo: validacaoPeriodo
      }
    );
  } catch (erro) {
    falharOperacaoMvp1(operacaoId, 'Falha no processamento em etapas: ' + erro.message);
    throw erro;
  } finally {
    lock.releaseLock();
  }
}

function carregarBolsaAtualProcessamentoEtapasMvp1(spreadsheet, processamentoId) {
  var sheet = spreadsheet.getSheetByName('Bolsa Atual');
  if (!sheet || sheet.getLastRow() <= 1) {
    return [];
  }

  var total = sheet.getLastRow() - 1;
  var rows = sheet.getRange(2, 1, total, BANCO_DADOS_HEADERS.bolsaAtual.length).getValues();
  return rows.filter(function(row) {
    return !processamentoId || String(row[0]) === String(processamentoId);
  }).map(function(row) {
    return {
      ordemOriginal: Number(row[5] || 0),
      nome: row[6],
      dataNascimento: row[7] || '',
      nis: row[8] || '',
      responsavelFamiliar: row[9] || '',
      nomeNormalizado: row[10] || normalizarNome(row[6]),
      nomeNormalizadoSecundario: row[11] || normalizarNomeSecundario(row[6])
    };
  });
}

function obterLocalizacoesPendentesFrequenciaMvp1(localizacoes, cache, intervalo) {
  return (localizacoes || []).filter(function(localizacao) {
    return !cache[montarCacheIdFrequenciaMvp1(localizacao, intervalo)];
  });
}

function selecionarLoteLocalizacoesFrequenciaMvp1(pendentes) {
  var maxArquivos = Number(CONFIG.execucao.maxArquivosCalculoPorLote || 1);
  var maxLocalizacoes = Number(CONFIG.execucao.maxLocalizacoesCalculoPorLote || 30);
  var arquivosUsados = {};
  var totalArquivos = 0;
  var lote = [];

  (pendentes || []).some(function(localizacao) {
    var arquivoId = localizacao.arquivoId || '';
    if (!arquivosUsados[arquivoId]) {
      if (totalArquivos >= maxArquivos) {
        return true;
      }
      arquivosUsados[arquivoId] = true;
      totalArquivos += 1;
    }

    lote.push(localizacao);
    return lote.length >= maxLocalizacoes;
  });

  return lote;
}

function contarArquivosDistintosLocalizacoesMvp1(localizacoes) {
  var arquivos = {};
  (localizacoes || []).forEach(function(localizacao) {
    arquivos[localizacao.arquivoId || ''] = true;
  });
  return Object.keys(arquivos).length;
}

function montarAlunosDiariosProntosProcessamentoEtapasMvp1(selecao, intervalo, cache) {
  var alunosCalculados = [];
  var faltantes = [];

  (selecao.localizacoesParaCalculo || []).forEach(function(localizacao) {
    var cacheId = montarCacheIdFrequenciaMvp1(localizacao, intervalo);
    if (cache[cacheId]) {
      alunosCalculados.push(cache[cacheId]);
      return;
    }
    faltantes.push(localizacao.nomeAluno + ' / ' + localizacao.turma);
  });

  if (faltantes.length) {
    throw new Error('Ainda existem frequencias pendentes antes da finalizacao: ' + faltantes.slice(0, 5).join('; '));
  }

  return consolidarFrequenciasMesmoAlunoTurmaMvp1(alunosCalculados)
    .concat(montarCandidatosRevisaoSemCalculoMvp1(selecao.localizacoesRevisao || [], intervalo));
}

function salvarEstadoProcessamentoEtapasMvp1(spreadsheet, estado) {
  var sheet = spreadsheet.getSheetByName('Processamento Etapas');
  if (!sheet) {
    sheet = spreadsheet.insertSheet('Processamento Etapas');
  }
  garantirCabecalhoBancoDadosMvp1(sheet, BANCO_DADOS_HEADERS.processamentoEtapas, true);

  estado.atualizadoEm = new Date();
  var row = montarLinhaEstadoProcessamentoEtapasMvp1(estado);
  var linhaExistente = localizarLinhaEstadoProcessamentoEtapasMvp1(sheet, estado.processamentoId);
  if (linhaExistente) {
    sheet.getRange(linhaExistente, 1, 1, row.length).setValues([row]);
  } else {
    appendRowsBancoDadosMvp1(sheet, [row]);
  }

  formatarCabecalhoBancoDadosMvp1(sheet, BANCO_DADOS_HEADERS.processamentoEtapas.length);
  if (sheet.getLastRow() > 1) {
    sheet.getRange(2, 2, sheet.getLastRow() - 1, 2).setNumberFormat('dd/MM/yyyy HH:mm');
  }
}

function carregarEstadoProcessamentoEtapasMvp1(spreadsheet, processamentoId) {
  var sheet = spreadsheet.getSheetByName('Processamento Etapas');
  if (!sheet || sheet.getLastRow() <= 1) {
    return null;
  }

  var linha = localizarLinhaEstadoProcessamentoEtapasMvp1(sheet, processamentoId);
  if (!linha) {
    return null;
  }

  var row = sheet.getRange(linha, 1, 1, BANCO_DADOS_HEADERS.processamentoEtapas.length).getValues()[0];
  var dados = {};
  if (row[20]) {
    try {
      dados = JSON.parse(row[20]);
    } catch (erroJson) {
      dados = {};
    }
  }

  return {
    processamentoId: row[0],
    criadoEm: row[1],
    atualizadoEm: row[2],
    status: row[3],
    etapa: row[4],
    periodoId: row[5],
    periodoNome: row[6],
    periodoReferencia: row[7],
    ano: Number(row[8] || new Date().getFullYear()),
    fonteEntrada: row[9],
    pastaDiariosId: row[10],
    operacaoId: row[11],
    totalAlunos: Number(row[12] || 0),
    localizacoesParaCalculo: Number(row[13] || 0),
    localizacoesParaRevisao: Number(row[14] || 0),
    frequenciasPendentes: Number(row[15] || 0),
    frequenciasCache: Number(row[16] || 0),
    frequenciasCalculadasAgora: Number(row[17] || 0),
    resultadoId: row[18],
    mensagem: row[19],
    dados: dados
  };
}

function localizarLinhaEstadoProcessamentoEtapasMvp1(sheet, processamentoId) {
  if (!processamentoId || !sheet || sheet.getLastRow() <= 1) {
    return 0;
  }

  var total = sheet.getLastRow() - 1;
  var ids = sheet.getRange(2, 1, total, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(processamentoId)) {
      return i + 2;
    }
  }

  return 0;
}

function montarLinhaEstadoProcessamentoEtapasMvp1(estado) {
  return [
    estado.processamentoId,
    estado.criadoEm,
    estado.atualizadoEm || new Date(),
    estado.status,
    estado.etapa,
    estado.periodoId,
    estado.periodoNome,
    estado.periodoReferencia,
    estado.ano,
    estado.fonteEntrada,
    estado.pastaDiariosId,
    estado.operacaoId,
    estado.totalAlunos || 0,
    estado.localizacoesParaCalculo || 0,
    estado.localizacoesParaRevisao || 0,
    estado.frequenciasPendentes || 0,
    estado.frequenciasCache || 0,
    estado.frequenciasCalculadasAgora || 0,
    estado.resultadoId || '',
    estado.mensagem || '',
    JSON.stringify(estado.dados || {})
  ];
}

function montarRetornoEstadoProcessamentoEtapasMvp1(estado, extras) {
  extras = extras || {};
  return {
    sucesso: estado.status === 'CONCLUIDO',
    parcial: extras.parcial === true,
    continuar: extras.continuar === true,
    processamentoId: estado.processamentoId,
    etapa: estado.etapa,
    status: estado.status,
    mensagem: estado.mensagem,
    periodoReferencia: estado.periodoReferencia,
    planilhaId: extras.planilhaId || '',
    planilhaUrl: extras.planilhaUrl || '',
    progressoEtapas: montarProgressoEtapasProcessamentoMvp1(estado),
    estatisticasEtapas: {
      totalAlunos: estado.totalAlunos || 0,
      localizacoesParaCalculo: estado.localizacoesParaCalculo || 0,
      localizacoesParaRevisao: estado.localizacoesParaRevisao || 0,
      frequenciasPendentes: estado.frequenciasPendentes || 0,
      frequenciasCache: estado.frequenciasCache || 0,
      frequenciasCalculadasAgora: estado.frequenciasCalculadasAgora || 0
    }
  };
}

function montarRetornoFinalProcessamentoEtapasMvp1(bancoDados, processamento, consulta) {
  return {
    sucesso: true,
    parcial: false,
    continuar: false,
    planilhaId: bancoDados.id,
    planilhaUrl: bancoDados.url,
    processamentoId: bancoDados.processamentoId,
    abaCiclo: bancoDados.abaCiclo || '',
    abaCicloUrl: bancoDados.abaCicloUrl || '',
    resumo: processamento.resumo,
    avisos: processamento.avisos,
    erros: processamento.erros,
    fonteEntrada: processamento.fonteEntrada,
    periodoReferencia: processamento.periodoReferencia,
    quantidadeAlunosEntrada: processamento.alunosEntrada.length,
    quantidadeAlunosDiarios: processamento.alunosDiarios.length,
    modoConsultaDiarios: consulta.modo,
    estatisticasConsultaDiarios: consulta.estatisticas,
    validacaoPeriodo: consulta.validacaoPeriodo,
    progressoEtapas: montarProgressoEtapasProcessamentoMvp1({
      etapa: 'RESULTADO_GRAVADO',
      status: 'CONCLUIDO',
      totalAlunos: processamento.alunosEntrada.length,
      localizacoesParaCalculo: consulta.estatisticas.localizacoesParaCalculo,
      localizacoesParaRevisao: consulta.estatisticas.localizacoesApenasRevisao,
      frequenciasPendentes: 0,
      frequenciasCache: consulta.estatisticas.frequenciasCache
    }),
    quantidadeArquivosEncontrados: 0,
    quantidadeArquivosProcessados: 0
  };
}

function montarProgressoEtapasProcessamentoMvp1(estado) {
  var etapa = estado.etapa || '';
  var concluido = estado.status === 'CONCLUIDO';
  return [
    {
      id: 'BANCO',
      label: 'Banco e ciclo',
      status: etapa || concluido ? 'ok' : 'pendente',
      detalhe: estado.periodoReferencia || ''
    },
    {
      id: 'LISTA',
      label: 'Lista Bolsa',
      status: estado.totalAlunos ? 'ok' : 'pendente',
      detalhe: (estado.totalAlunos || 0) + ' aluno(s)'
    },
    {
      id: 'MAPEAMENTO',
      label: 'Varredura',
      status: concluido
        ? 'ok'
        : (estado.etapa === 'VARREDURA_DIRETA'
          ? (estado.frequenciasPendentes ? 'andamento' : 'ok')
          : (estado.localizacoesParaCalculo || estado.localizacoesParaRevisao ? 'ok' : 'pendente')),
      detalhe: estado.etapa === 'VARREDURA_DIRETA'
        ? (estado.frequenciasPendentes || 0) + ' diario(s) restante(s)'
        : (estado.localizacoesParaCalculo || 0) + ' calculo / ' + (estado.localizacoesParaRevisao || 0) + ' revisao'
    },
    {
      id: 'DATAS',
      label: 'Datas do ciclo',
      status: estado.frequenciasCache || etapa === 'CALCULO_FREQUENCIAS' || concluido ? 'ok' : 'pendente',
      detalhe: estado.frequenciasCache ? 'linha 9 validada' : 'aguardando leitura'
    },
    {
      id: 'FREQUENCIAS',
      label: 'Frequencias',
      status: concluido || etapa === 'RESULTADO_GRAVADO'
        ? 'ok'
        : (estado.frequenciasPendentes ? 'andamento' : (estado.localizacoesParaCalculo ? 'ok' : 'pendente')),
      detalhe: (estado.frequenciasPendentes || 0) + ' pendente(s)'
    },
    {
      id: 'RESULTADO',
      label: 'Resultado',
      status: concluido ? 'ok' : 'pendente',
      detalhe: concluido ? 'gravado no banco' : 'aguardando finalizacao'
    }
  ];
}
