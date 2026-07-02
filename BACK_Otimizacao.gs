function consultarAlunosDiariosParaProcessamentoMvp1(alunosEntrada, intervalo, operacaoId, inicioExecucao) {
  var consultaIndice = carregarAlunosDiariosOtimizadosMvp1(
    alunosEntrada,
    intervalo,
    operacaoId,
    inicioExecucao
  );

  if (consultaIndice.indiceDisponivel) {
    return consultaIndice;
  }

  registrarLogOperacaoMvp1(
    operacaoId,
    'warn',
    'Indice leve ainda nao existe. Processamento bloqueado para evitar percentual fora do periodo selecionado.'
  );

  throw new Error(
    'Atualize o Indice Alunos Diarios antes de processar o PDF. ' +
    'A base antiga foi bloqueada para garantir que o percentual seja calculado somente para ' +
    intervalo.nome +
    ' / ' +
    intervalo.ano +
    '.'
  );
}

function carregarAlunosDiariosOtimizadosMvp1(alunosEntrada, intervalo, operacaoId, inicioExecucao) {
  var spreadsheet = abrirBancoDadosExistenteMvp1();
  verificarEstruturaBancoDadosMvp1(spreadsheet, true);

  var sheetIndice = spreadsheet.getSheetByName('Indice Alunos Diarios');
  var sheetCache = spreadsheet.getSheetByName('Frequencias Calculadas');
  var indiceDiarios = carregarIndiceAlunosDiariosMvp1(sheetIndice, intervalo.ano);

  if (!indiceDiarios.length) {
    return {
      alunos: [],
      modo: 'INDICE_VAZIO',
      indiceDisponivel: false,
      avisos: ['Indice Alunos Diarios vazio para o ano ' + intervalo.ano + '.'],
      estatisticas: {
        registrosIndice: 0,
        localizacoesSelecionadas: 0,
        frequenciasCalculadas: 0,
        frequenciasCache: 0,
        registrosRetornados: 0
      }
    };
  }

  registrarLogOperacaoMvp1(
    operacaoId,
    'info',
    'Indice carregado: ' + indiceDiarios.length + ' localizacao(oes) de aluno para ' + intervalo.ano + '.'
  );

  verificarTempoExecucaoMvp1(inicioExecucao, 'busca no indice dos diarios');
  var selecao = selecionarLocalizacoesIndiceMvp1(alunosEntrada, indiceDiarios);

  var totalLocalizacoesSelecionadas =
    selecao.localizacoesParaCalculo.length +
    selecao.localizacoesRevisao.length;

  registrarLogOperacaoMvp1(
    operacaoId,
    'success',
    'Mapeamento dos alunos do Bolsa atual no indice concluido: ' +
      totalLocalizacoesSelecionadas +
      ' localizacao(oes) candidata(s), sendo ' +
      selecao.localizacoesParaCalculo.length +
      ' para calculo e ' +
      selecao.localizacoesRevisao.length +
      ' apenas para revisao.',
    selecao.estatisticas
  );

  if (!totalLocalizacoesSelecionadas) {
    return {
      alunos: [],
      modo: 'INDICE_OTIMIZADO',
      indiceDisponivel: true,
      avisos: [],
      estatisticas: {
        registrosIndice: indiceDiarios.length,
        localizacoesSelecionadas: 0,
        frequenciasCalculadas: 0,
        frequenciasCache: 0,
        registrosRetornados: 0
      }
    };
  }

  verificarTempoExecucaoMvp1(inicioExecucao, 'calculo de frequencia sob demanda');
  var calculo = selecao.localizacoesParaCalculo.length
    ? calcularFrequenciasSelecionadasMvp1(
      selecao.localizacoesParaCalculo,
      intervalo,
      sheetCache,
      operacaoId,
      inicioExecucao
    )
    : {
      alunos: [],
      calculadasAgora: 0,
      reutilizadasDoCache: 0,
      avisos: []
    };
  var consolidados = consolidarFrequenciasMesmoAlunoTurmaMvp1(calculo.alunos)
    .concat(montarCandidatosRevisaoSemCalculoMvp1(selecao.localizacoesRevisao, intervalo));

  registrarLogOperacaoMvp1(
    operacaoId,
    'success',
    'Frequencias prontas: ' +
      consolidados.length +
      ' registro(s) retornado(s) para comparacao.',
    {
      calculadasAgora: calculo.calculadasAgora,
      reutilizadasDoCache: calculo.reutilizadasDoCache
    }
  );

  return {
    alunos: consolidados,
    modo: 'INDICE_OTIMIZADO',
    indiceDisponivel: true,
    avisos: calculo.avisos,
    estatisticas: {
      registrosIndice: indiceDiarios.length,
      localizacoesSelecionadas: totalLocalizacoesSelecionadas,
      localizacoesParaCalculo: selecao.localizacoesParaCalculo.length,
      localizacoesApenasRevisao: selecao.localizacoesRevisao.length,
      frequenciasCalculadas: calculo.calculadasAgora,
      frequenciasCache: calculo.reutilizadasDoCache,
      registrosRetornados: consolidados.length
    }
  };
}

function carregarIndiceAlunosDiariosMvp1(sheetIndice, anoReferencia) {
  if (!sheetIndice || sheetIndice.getLastRow() <= 1) {
    return [];
  }

  var total = sheetIndice.getLastRow() - 1;
  var rows = sheetIndice.getRange(2, 1, total, BANCO_DADOS_HEADERS.indiceAlunosDiarios.length).getValues();
  var anoAlvo = Number(anoReferencia || new Date().getFullYear());

  return rows.filter(function(row) {
    return Number(row[1]) === anoAlvo;
  }).map(function(row) {
    return {
      indiceId: row[0],
      ano: row[1],
      nomeNormalizado: row[2],
      nomeNormalizadoSecundario: row[3],
      nomeAluno: row[4],
      situacaoAluno: row[5],
      serie: row[6],
      turma: row[7],
      numeroChamada: row[8],
      linhaAluno: Number(row[9]),
      abaOrigem: row[10],
      nomeArquivo: row[11],
      arquivoId: row[12],
      arquivoUrl: row[13],
      caminhoArquivo: row[14],
      mimeType: row[15],
      atualizadoEm: row[16]
    };
  });
}

function selecionarLocalizacoesIndiceMvp1(alunosEntrada, indiceDiarios) {
  var indiceBusca = indexarAlunosDiarios(indiceDiarios);
  var selecionadasCalculoPorId = {};
  var selecionadasRevisaoPorChave = {};
  var localizacoesParaCalculo = [];
  var localizacoesRevisao = [];
  var estatisticas = {
    alunosEntrada: alunosEntrada.length,
    alunosComCandidato: 0,
    alunosSemCandidato: 0,
    candidatosExatos: 0,
    candidatosSecundarios: 0,
    candidatosSemelhantes: 0,
    localizacoesParaCalculo: 0,
    localizacoesApenasRevisao: 0
  };

  alunosEntrada.forEach(function(alunoEntrada) {
    var candidatos = indiceBusca.porNome[alunoEntrada.nomeNormalizado] || [];
    var tipo = 'exato';

    if (!candidatos.length && alunoEntrada.nomeNormalizadoSecundario) {
      candidatos = indiceBusca.porNomeSecundario[alunoEntrada.nomeNormalizadoSecundario] || [];
      tipo = 'secundario';
    }

    if (!candidatos.length) {
      candidatos = encontrarCandidatosSemelhantes(alunoEntrada, indiceBusca.todos);
      tipo = 'semelhante';
    }

    if (!candidatos.length) {
      estatisticas.alunosSemCandidato += 1;
      return;
    }

    estatisticas.alunosComCandidato += 1;
    if (tipo === 'exato') {
      estatisticas.candidatosExatos += candidatos.length;
    } else if (tipo === 'secundario') {
      estatisticas.candidatosSecundarios += candidatos.length;
    } else {
      estatisticas.candidatosSemelhantes += candidatos.length;
    }

    candidatos.forEach(function(localizacao) {
      if (tipo === 'semelhante') {
        var chaveRevisao = montarChaveAlunoLocalizacaoMvp1(localizacao);
        if (selecionadasRevisaoPorChave[chaveRevisao]) {
          return;
        }
        selecionadasRevisaoPorChave[chaveRevisao] = true;
        localizacoesRevisao.push(localizacao);
        return;
      }

      if (selecionadasCalculoPorId[localizacao.indiceId]) {
        return;
      }
      selecionadasCalculoPorId[localizacao.indiceId] = true;
      localizacoesParaCalculo.push(localizacao);
    });
  });

  estatisticas.localizacoesParaCalculo = localizacoesParaCalculo.length;
  estatisticas.localizacoesApenasRevisao = localizacoesRevisao.length;

  return {
    localizacoesParaCalculo: localizacoesParaCalculo,
    localizacoesRevisao: localizacoesRevisao,
    estatisticas: estatisticas
  };
}

function calcularFrequenciasSelecionadasMvp1(localizacoes, intervalo, sheetCache, operacaoId, inicioExecucao) {
  var cache = carregarCacheFrequenciasMvp1(sheetCache, intervalo);
  var alunos = [];
  var grupos = {};
  var avisos = [];
  var reutilizadasDoCache = 0;
  var calculadasAgora = 0;

  localizacoes.forEach(function(localizacao) {
    var cacheId = montarCacheIdFrequenciaMvp1(localizacao, intervalo);
    if (cache[cacheId] && frequenciaCacheMensalCompletaMvp1(cache[cacheId], intervalo)) {
      reutilizadasDoCache += 1;
      alunos.push(cache[cacheId]);
      return;
    }
    if (cache[cacheId]) {
      delete cache[cacheId];
    }

    if (!grupos[localizacao.arquivoId]) {
      grupos[localizacao.arquivoId] = [];
    }
    grupos[localizacao.arquivoId].push(localizacao);
  });

  Object.keys(grupos).forEach(function(arquivoId) {
    verificarTempoExecucaoMvp1(inicioExecucao, 'calculo de frequencia sob demanda');

    var localizacoesArquivo = grupos[arquivoId];
    var arquivo = montarArquivoAPartirDaLocalizacaoMvp1(localizacoesArquivo[0]);
    var aberto = null;
    var linhasCache = [];

    try {
      registrarLogOperacaoMvp1(
        operacaoId,
        'info',
        'Abrindo diario para calcular frequencia de ' +
          localizacoesArquivo.length +
          ' localizacao(oes): ' +
          arquivo.nome
      );

      aberto = abrirPlanilhaParaLeitura(arquivo);
      var cacheColunas = {};
      var abasComLogDatas = {};
      var localizacoesComPeriodo = [];
      var primeiraSemDataPorChave = {};
      var chaveComData = {};
      var placeholdersSemData = [];

      localizacoesArquivo.forEach(function(localizacao) {
        if (!abaEstaNoCicloBolsaMvp1(localizacao.abaOrigem, intervalo)) {
          return;
        }

        var sheet = aberto.spreadsheet.getSheetByName(localizacao.abaOrigem);
        if (!sheet) {
          localizacoesComPeriodo.push(localizacao);
          return;
        }

        var chaveAba = localizacao.abaOrigem;
        if (!cacheColunas[chaveAba]) {
          cacheColunas[chaveAba] = identificarColunasDeDatas(sheet, intervalo);
        }
        if (!abasComLogDatas[chaveAba]) {
          registrarLogOperacaoMvp1(
            operacaoId,
            cacheColunas[chaveAba].length ? 'success' : 'warn',
            'Datas do ciclo em "' +
              arquivo.nome +
              '" / aba "' +
              chaveAba +
              '": ' +
              montarResumoColunasPeriodoMvp1(cacheColunas[chaveAba]) +
              '.'
          );
          abasComLogDatas[chaveAba] = true;
        }

        var chaveAluno = montarChaveAlunoLocalizacaoMvp1(localizacao);
        if (cacheColunas[chaveAba].length) {
          chaveComData[chaveAluno] = true;
          localizacoesComPeriodo.push(localizacao);
        } else if (!primeiraSemDataPorChave[chaveAluno]) {
          primeiraSemDataPorChave[chaveAluno] = localizacao;
        }
      });

      Object.keys(primeiraSemDataPorChave).forEach(function(chaveAluno) {
        if (chaveComData[chaveAluno]) {
          return;
        }
        placeholdersSemData.push(montarRegistroFrequenciaComErroMvp1(
          primeiraSemDataPorChave[chaveAluno],
          intervalo,
          'Nenhuma aba do diario tem datas dentro do periodo escolhido.'
        ));
      });

      if (localizacoesComPeriodo.length !== localizacoesArquivo.length) {
        registrarLogOperacaoMvp1(
          operacaoId,
          'info',
          'Filtro de periodo em ' +
            arquivo.nome +
            ': ' +
            localizacoesComPeriodo.length +
            ' de ' +
            localizacoesArquivo.length +
            ' localizacao(oes) possuem datas do periodo selecionado.'
        );
      }

      localizacoesComPeriodo.forEach(function(localizacao) {
        var alunoCalculado = calcularFrequenciaLocalizacaoMvp1(
          aberto.spreadsheet,
          localizacao,
          intervalo,
          cacheColunas
        );

        alunos.push(alunoCalculado);
        calculadasAgora += 1;
        linhasCache.push(montarLinhaFrequenciaCalculadaBancoMvp1(alunoCalculado, intervalo, new Date()));
      });

      placeholdersSemData.forEach(function(alunoSemData) {
        alunos.push(alunoSemData);
        linhasCache.push(montarLinhaFrequenciaCalculadaBancoMvp1(alunoSemData, intervalo, new Date()));
      });

      if (linhasCache.length) {
        appendRowsBancoDadosMvp1(sheetCache, linhasCache);
      }

      registrarLogOperacaoMvp1(
        operacaoId,
        'success',
        'Frequencia calculada em ' +
          arquivo.nome +
          ': ' +
          localizacoesComPeriodo.length +
          ' localizacao(oes) do periodo e ' +
          placeholdersSemData.length +
          ' sem datas do periodo.'
      );
    } catch (erro) {
      var mensagem = 'Erro no calculo sob demanda em "' + arquivo.nome + '": ' + erro.message;
      avisos.push(mensagem);
      registrarLogOperacaoMvp1(operacaoId, 'error', mensagem);
      if (String(erro.message || '').indexOf('tempo limite') === -1) {
        localizacoesArquivo.forEach(function(localizacaoErro) {
          var registroErro = montarRegistroFrequenciaComErroMvp1(localizacaoErro, intervalo, mensagem);
          alunos.push(registroErro);
          linhasCache.push(montarLinhaFrequenciaCalculadaBancoMvp1(registroErro, intervalo, new Date()));
        });
        if (linhasCache.length) {
          appendRowsBancoDadosMvp1(sheetCache, linhasCache);
        }
      }
    } finally {
      if (aberto && aberto.tempFileId) {
        try {
          DriveApp.getFileById(aberto.tempFileId).setTrashed(true);
        } catch (erroLimpeza) {
          avisos.push('Nao foi possivel remover copia temporaria de "' + arquivo.nome + '".');
        }
      }
    }
  });

  return {
    alunos: alunos,
    calculadasAgora: calculadasAgora,
    reutilizadasDoCache: reutilizadasDoCache,
    avisos: avisos
  };
}

function calcularFrequenciaLocalizacaoMvp1(spreadsheet, localizacao, intervalo, cacheColunas) {
  var sheet = spreadsheet.getSheetByName(localizacao.abaOrigem);
  if (!sheet) {
    return montarRegistroFrequenciaComErroMvp1(localizacao, intervalo, 'Aba de origem nao encontrada no diario.');
  }

  if (localizacao.linhaAluno > sheet.getLastRow()) {
    return montarRegistroFrequenciaComErroMvp1(localizacao, intervalo, 'Linha do aluno nao encontrada no diario.');
  }

  var chaveColunas = localizacao.abaOrigem;
  if (!cacheColunas[chaveColunas]) {
    cacheColunas[chaveColunas] = identificarColunasDeDatas(sheet, intervalo);
  }

  var colunasPeriodo = cacheColunas[chaveColunas];
  var lastCol = Math.max(sheet.getLastColumn(), CONFIG.colunas.situacaoAluno);
  var rangeLinha = sheet.getRange(localizacao.linhaAluno, 1, 1, lastCol);
  var valores = rangeLinha.getValues()[0];
  var validacoes = rangeLinha.getDataValidations()[0];
  var textos = sheet.getRange(localizacao.linhaAluno, 1, 1, Math.max(CONFIG.colunas.situacaoAluno, CONFIG.colunas.nomeAluno)).getDisplayValues()[0];
  var nomeAtual = String(textos[CONFIG.colunas.nomeAluno - 1] || valores[CONFIG.colunas.nomeAluno - 1] || localizacao.nomeAluno || '').trim();
  var situacaoAtual = String(textos[CONFIG.colunas.situacaoAluno - 1] || valores[CONFIG.colunas.situacaoAluno - 1] || localizacao.situacaoAluno || '').trim();
  var faltasPorData = {};
  var registro = {
    indiceId: localizacao.indiceId,
    periodoId: intervalo.id,
    periodoNome: intervalo.nome,
    ano: intervalo.ano,
    nomeNormalizado: normalizarNome(nomeAtual || localizacao.nomeAluno),
    nomeNormalizadoSecundario: normalizarNomeSecundario(nomeAtual || localizacao.nomeAluno),
    nomeAluno: nomeAtual || localizacao.nomeAluno,
    situacaoAluno: situacaoAtual || localizacao.situacaoAluno,
    serie: localizacao.serie,
    turma: localizacao.turma,
    numeroChamada: localizacao.numeroChamada || '',
    presencas: 0,
    faltas: 0,
    totalAulasComputadas: 0,
    percentualPresenca: null,
    statusPercentual: '',
    limitePercentual: '',
    frequenciasMensais: inicializarFrequenciasMensaisMvp1(intervalo),
    nomeArquivo: localizacao.nomeArquivo,
    arquivoId: localizacao.arquivoId,
    arquivoUrl: localizacao.arquivoUrl,
    abaOrigem: localizacao.abaOrigem,
    linhaAluno: localizacao.linhaAluno,
    caminhoArquivo: localizacao.caminhoArquivo,
    mimeType: localizacao.mimeType,
    temDatasPeriodo: colunasPeriodo.length > 0,
    datasConsideradas: [],
    faltasCompensadas: 0,
    faltasAntesCompensacao: 0,
    percentualAntesCompensacao: null,
    statusAntesCompensacao: '',
    datasCompensadas: '',
    resumoCompensacoes: '',
    observacaoLeitura: ''
  };

  colunasPeriodo.forEach(function(colunaInfo) {
    var valorFrequencia = valores[colunaInfo.coluna - 1];
    var validacaoFrequencia = validacoes[colunaInfo.coluna - 1];
    var frequenciaMes = obterFrequenciaMensalPorDataMvp1(registro.frequenciasMensais, colunaInfo.data);
    var frequencia = interpretarFrequenciaMvp1(valorFrequencia, validacaoFrequencia);
    if (!frequencia) {
      return;
    }

    registro.datasConsideradas.push(formatarDataCurtaMvp1(colunaInfo.data));

    if (frequencia === 'PRESENCA') {
      registro.presencas += 1;
      if (frequenciaMes) {
        frequenciaMes.presencas += 1;
      }
    } else if (frequencia === 'FALTA') {
      registro.faltas += 1;
      faltasPorData[montarChaveDataMvp1(colunaInfo.data)] = {
        data: colunaInfo.data,
        mes: frequenciaMes,
        compensada: false
      };
      if (frequenciaMes) {
        frequenciaMes.faltas += 1;
      }
    }
  });

  registro.totalAulasComputadas = registro.presencas + registro.faltas;
  finalizarFrequenciasMensaisMvp1(registro.frequenciasMensais);
  registro.percentualPresenca = registro.totalAulasComputadas > 0
    ? registro.presencas / registro.totalAulasComputadas
    : null;
  registro.limitePercentual = obterLimitePercentual(registro);
  registro.statusPercentual = montarStatusPercentual(registro.percentualPresenca, registro);
  if (CONFIG.compensacoes && CONFIG.compensacoes.habilitarAbatimento === true) {
    aplicarCompensacoesFaltasMvp1(sheet, registro, intervalo, faltasPorData);
  }

  if (!registro.temDatasPeriodo) {
    registro.observacaoLeitura = 'Aba sem datas dentro do periodo escolhido.';
  } else if (!registro.totalAulasComputadas) {
    registro.observacaoLeitura = 'Sem frequencia lancada no periodo escolhido.';
  }

  if (normalizarNome(localizacao.nomeAluno) !== normalizarNome(registro.nomeAluno)) {
    registro.observacaoLeitura = juntarSemVazios([
      registro.observacaoLeitura,
      'Nome atual da linha difere do indice: ' + localizacao.nomeAluno
    ], ' ');
  }

  if (registro.resumoCompensacoes) {
    registro.observacaoLeitura = juntarSemVazios([
      registro.observacaoLeitura,
      registro.resumoCompensacoes
    ], ' ');
  }

  preencherCamposMensaisMvp1(registro, intervalo);
  confirmarConsistenciaFrequenciaMensalMvp1(
    registro,
    registro.nomeAluno + ' / ' + registro.turma + ' / ' + registro.abaOrigem
  );
  return registro;
}

function montarRegistroFrequenciaComErroMvp1(localizacao, intervalo, mensagem) {
  var registro = {
    indiceId: localizacao.indiceId,
    periodoId: intervalo.id,
    periodoNome: intervalo.nome,
    ano: intervalo.ano,
    nomeNormalizado: localizacao.nomeNormalizado,
    nomeNormalizadoSecundario: localizacao.nomeNormalizadoSecundario,
    nomeAluno: localizacao.nomeAluno,
    situacaoAluno: localizacao.situacaoAluno,
    serie: localizacao.serie,
    turma: localizacao.turma,
    numeroChamada: localizacao.numeroChamada || '',
    presencas: 0,
    faltas: 0,
    totalAulasComputadas: 0,
    percentualPresenca: null,
    statusPercentual: '',
    limitePercentual: obterLimitePercentual(localizacao),
    frequenciasMensais: inicializarFrequenciasMensaisMvp1(intervalo),
    nomeArquivo: localizacao.nomeArquivo,
    arquivoId: localizacao.arquivoId,
    arquivoUrl: localizacao.arquivoUrl,
    abaOrigem: localizacao.abaOrigem,
    linhaAluno: localizacao.linhaAluno,
    caminhoArquivo: localizacao.caminhoArquivo,
    mimeType: localizacao.mimeType,
    temDatasPeriodo: false,
    datasConsideradas: [],
    faltasCompensadas: 0,
    faltasAntesCompensacao: 0,
    percentualAntesCompensacao: null,
    statusAntesCompensacao: '',
    datasCompensadas: '',
    resumoCompensacoes: '',
    observacaoLeitura: mensagem
  };

  preencherCamposMensaisMvp1(registro, intervalo);
  return registro;
}

function aplicarCompensacoesFaltasMvp1(sheet, registro, intervalo, faltasPorData) {
  if (!CONFIG.compensacoes || CONFIG.compensacoes.habilitarAbatimento !== true) {
    registro.faltasCompensadas = 0;
    registro.faltasAntesCompensacao = '';
    registro.percentualAntesCompensacao = null;
    registro.statusAntesCompensacao = '';
    registro.datasCompensadas = '';
    registro.resumoCompensacoes = '';
    return registro;
  }

  registro.faltasAntesCompensacao = Number(registro.faltas || 0);
  registro.percentualAntesCompensacao = registro.percentualPresenca;
  registro.statusAntesCompensacao = registro.statusPercentual || '';
  registro.faltasCompensadas = 0;
  registro.datasCompensadas = '';
  registro.resumoCompensacoes = '';

  if (!registro.faltasAntesCompensacao || !faltasPorData) {
    return registro;
  }

  var compensacoes = localizarCompensacoesAlunoMvp1(sheet, registro.nomeAluno, intervalo);
  if (!compensacoes.length) {
    return registro;
  }

  var datasAbatidas = [];
  var datasIdentificadas = [];
  var datasIdentificadasMapa = {};
  var detalhes = [];
  compensacoes.forEach(function(compensacao) {
    if (compensacao.descricao && detalhes.indexOf(compensacao.descricao) === -1) {
      detalhes.push(compensacao.descricao);
    }

    (compensacao.datas || []).forEach(function(data) {
      var chave = montarChaveDataMvp1(data);
      if (!datasIdentificadasMapa[chave]) {
        datasIdentificadasMapa[chave] = true;
        datasIdentificadas.push(formatarDataCurtaMvp1(data));
      }

      var falta = faltasPorData[chave];
      if (!falta || falta.compensada) {
        return;
      }

      falta.compensada = true;
      registro.faltas = Math.max(0, Number(registro.faltas || 0) - 1);
      if (falta.mes) {
        falta.mes.faltas = Math.max(0, Number(falta.mes.faltas || 0) - 1);
        falta.mes.faltasCompensadas = Number(falta.mes.faltasCompensadas || 0) + 1;
      }

      registro.faltasCompensadas += 1;
      datasAbatidas.push(formatarDataCurtaMvp1(data));
    });
  });

  if (!registro.faltasCompensadas) {
    registro.resumoCompensacoes = datasIdentificadas.length
      ? 'Compensacao identificada no diario, mas nenhuma falta foi abatida nas datas informadas (' +
        datasIdentificadas.join(', ') +
        '). Conferir manualmente.'
      : 'Compensacao identificada no diario, mas nao foi possivel identificar data ou quantidade dentro do ciclo para abatimento. Conferir manualmente.';
    if (detalhes.length) {
      registro.resumoCompensacoes += ' Lancamento: ' + detalhes.join(' | ');
    }
    return registro;
  }

  finalizarFrequenciasMensaisMvp1(registro.frequenciasMensais);
  registro.totalAulasComputadas = Number(registro.presencas || 0) + Number(registro.faltas || 0);
  registro.percentualPresenca = registro.totalAulasComputadas > 0
    ? Number(registro.presencas || 0) / registro.totalAulasComputadas
    : null;
  registro.statusPercentual = montarStatusPercentual(registro.percentualPresenca, registro);
  registro.datasCompensadas = datasAbatidas.join(', ');
  registro.resumoCompensacoes = 'Faltas compensadas: ' +
    registro.faltasCompensadas +
    ' dia(s) abatido(s) (' +
    registro.datasCompensadas +
    ').';
  if (detalhes.length) {
    registro.resumoCompensacoes += ' Lancamento: ' + detalhes.join(' | ');
  }

  return registro;
}

function localizarCompensacoesAlunoMvp1(sheet, nomeAluno, intervalo) {
  var texto = lerTextoCompensacoesAbaMvp1(sheet);
  if (!texto) {
    return [];
  }

  return dividirEntradasCompensacaoMvp1(texto).filter(function(segmento) {
    return segmentoCompensacaoMencionaAlunoMvp1(segmento, nomeAluno);
  }).map(function(segmento) {
    return {
      descricao: resumirSegmentoCompensacaoMvp1(segmento),
      datas: extrairDatasCompensadasSegmentoMvp1(segmento, intervalo)
    };
  });
}

function lerTextoCompensacoesAbaMvp1(sheet) {
  var rangeA1 = CONFIG.compensacoes && CONFIG.compensacoes.range || 'E68:AF72';
  try {
    var range = sheet.getRange(rangeA1);
    var textos = range.getDisplayValues();
    var valores = range.getValues();
    var partes = [];

    for (var r = 0; r < textos.length; r++) {
      for (var c = 0; c < textos[r].length; c++) {
        var texto = String(textos[r][c] || valores[r][c] || '').trim();
        if (texto) {
          partes.push(texto);
        }
      }
    }

    return partes.join(' ').replace(/\s+/g, ' ').trim();
  } catch (erro) {
    return '';
  }
}

function dividirEntradasCompensacaoMvp1(texto) {
  var limpo = String(texto || '').replace(/\s+/g, ' ').trim();
  if (!limpo) {
    return [];
  }

  var marcador = /[.;,]\s*(?=(atestad[oa]|atesttad[oa]|receita|atividade|declaracao|declara\u00e7\u00e3o|o aluno|a aluna|aluno|aluna|[A-Z\u00c0-\u00dd][^,.;]{2,90}\s+(?:apresentou|estava|realizou|fez|entregou|teve|consta|ficou)\b)\b)/gi;
  var indices = [0];
  var match;
  while ((match = marcador.exec(limpo)) !== null) {
    var inicio = match.index + match[0].length;
    if (inicio > 0 && indices.indexOf(inicio) === -1) {
      indices.push(inicio);
    }
  }
  indices.push(limpo.length);

  var partes = [];
  for (var i = 0; i < indices.length - 1; i++) {
    var segmento = limpo.slice(indices[i], indices[i + 1]).replace(/^[,.;\s]+|[,.;\s]+$/g, '').trim();
    if (segmento) {
      partes.push(segmento);
    }
  }

  return partes.length ? partes : [limpo];
}

function segmentoCompensacaoMencionaAlunoMvp1(segmento, nomeAluno) {
  var nomes = extrairNomesCompensacaoMvp1(segmento);
  if (!nomes.length) {
    return textoCompensacaoCombinaNomeMvp1(segmento, nomeAluno);
  }

  return nomes.some(function(nomeCompensacao) {
    return nomesCompensacaoCorrespondemMvp1(nomeAluno, nomeCompensacao);
  }) || textoCompensacaoCombinaNomeMvp1(segmento, nomeAluno);
}

function extrairNomesCompensacaoMvp1(segmento) {
  var nomes = [];
  var regex = /(?:\b(?:do|da|o|a)\s+)?alun[oa]\s+(.+?)(?=\s+(?:realizou|fez|apresentou|entregou|estava|teve|consta|ficou|de\s+\d|a\s+partir|\u00e0\s+partir|\u00e1\s+partir|apartir|partir|-\s*atestad|-\s*receita|-\s*atividade|,|\.|$))/gi;
  var match;
  while ((match = regex.exec(segmento)) !== null) {
    var nome = String(match[1] || '')
      .replace(/\b(?:atestado|atesttado|receita|atividade|compensacao|compensa\u00e7\u00e3o|ausencia|aus\u00eancia)\b.*$/i, '')
      .replace(/\s+-\s*$/g, '')
      .trim();
    if (nome) {
      nomes.push(nome);
    }
  }

  var inicio = String(segmento || '').match(/^([A-Z\u00c0-\u00dd][^,.;]{3,90}?)\s+(?:apresentou|estava|realizou|fez|entregou|teve|consta|ficou)\b/i);
  if (inicio && inicio[1]) {
    var nomeInicio = inicio[1]
      .replace(/^(?:atestad[oa]|atesttad[oa]|receita|atividade|declaracao|declara\u00e7\u00e3o)(?:\s+medic[oa])?(?:\s+de\s+\d+\s+dias?)?\s+/i, '')
      .trim();
    if (nomeInicio) {
      nomes.push(nomeInicio);
    }
  }

  return nomes;
}

function textoCompensacaoCombinaNomeMvp1(segmento, nomeAluno) {
  var texto = normalizarNome(segmento);
  var nome = normalizarNome(nomeAluno);
  var secundario = normalizarNomeSecundario(nomeAluno);
  return !!(
    nome && texto.indexOf(nome) !== -1 ||
    secundario && secundario.length >= 8 && texto.indexOf(secundario) !== -1
  );
}

function nomesCompensacaoCorrespondemMvp1(nomeAluno, nomeCompensacao) {
  var nomeBase = normalizarNome(nomeAluno);
  var nomeComp = normalizarNome(nomeCompensacao);
  if (!nomeBase || !nomeComp) {
    return false;
  }

  if (nomeBase === nomeComp || nomeBase.indexOf(nomeComp) !== -1 || nomeComp.indexOf(nomeBase) !== -1) {
    return true;
  }

  var secundarioBase = normalizarNomeSecundario(nomeAluno);
  var secundarioComp = normalizarNomeSecundario(nomeCompensacao);
  if (secundarioBase && secundarioComp && secundarioBase === secundarioComp) {
    return true;
  }

  var tokensBase = nomeBase.split(' ').filter(function(token) {
    return token.length > 2;
  });
  var tokensComp = nomeComp.split(' ').filter(function(token) {
    return token.length > 2;
  });
  if (!tokensBase.length || !tokensComp.length) {
    return false;
  }

  var intersecao = tokensComp.filter(function(token) {
    return tokensBase.indexOf(token) !== -1;
  }).length;

  return intersecao >= 2 && intersecao / tokensComp.length >= 0.75;
}

function extrairDatasCompensadasSegmentoMvp1(segmento, intervalo) {
  var datasPorChave = {};
  var possuiIntervalo = false;
  var regexIntervalo = /(\d{1,2}[\/.-]\d{1,2}(?:[\/.-]\d{2,4})?)\s*(?:a|ate|at\u00e9|-)\s*(\d{1,2}[\/.-]\d{1,2}(?:[\/.-]\d{2,4})?)/gi;
  var matchIntervalo;
  while ((matchIntervalo = regexIntervalo.exec(segmento)) !== null) {
    var inicio = parseDataCabecalho('', matchIntervalo[1], intervalo.ano);
    var fim = parseDataCabecalho('', matchIntervalo[2], intervalo.ano);
    if (!inicio || !fim) {
      continue;
    }
    possuiIntervalo = true;
    adicionarIntervaloDatasCompensacaoMvp1(datasPorChave, inicio, fim, intervalo);
  }

  var intervalosTextuais = extrairIntervalosTextuaisCompensacaoMvp1(segmento, intervalo);
  intervalosTextuais.forEach(function(par) {
    possuiIntervalo = true;
    adicionarIntervaloDatasCompensacaoMvp1(datasPorChave, par.inicio, par.fim, intervalo);
  });

  var datasTextuais = [];
  var regexData = /\b\d{1,2}[\/.-]\d{1,2}(?:[\/.-]\d{2,4})?\b/g;
  var matchData;
  while ((matchData = regexData.exec(segmento)) !== null) {
    var data = parseDataCabecalho('', matchData[0], intervalo.ano);
    if (data) {
      datasTextuais.push(data);
    }
  }
  datasTextuais = datasTextuais.concat(extrairDatasTextuaisCompensacaoMvp1(segmento, intervalo));

  var quantidade = extrairQuantidadeDiasCompensacaoMvp1(segmento);
  if (!possuiIntervalo && quantidade > 1 && datasTextuais.length) {
    adicionarIntervaloDatasCompensacaoMvp1(
      datasPorChave,
      datasTextuais[0],
      somarDiasMvp1(datasTextuais[0], quantidade - 1),
      intervalo
    );
  } else {
    datasTextuais.forEach(function(dataTexto) {
      adicionarDataCompensacaoMvp1(datasPorChave, dataTexto, intervalo);
    });
  }

  return Object.keys(datasPorChave).sort().map(function(chave) {
    return datasPorChave[chave];
  });
}

function extrairIntervalosTextuaisCompensacaoMvp1(segmento, intervalo) {
  var texto = normalizarTexto(segmento);
  var intervalos = [];
  var regexMesmoMes = /\b(?:DIAS?\s+)?(\d{1,2})\s*(?:A|ATE|-)\s*(\d{1,2})\s+DE\s+([A-Z]+)(?:\s+DE\s+(\d{2,4}))?\b/g;
  var match;
  while ((match = regexMesmoMes.exec(texto)) !== null) {
    var inicio = criarDataTextualCompensacaoMvp1(match[1], match[3], match[4], intervalo);
    var fim = criarDataTextualCompensacaoMvp1(match[2], match[3], match[4], intervalo);
    if (inicio && fim) {
      intervalos.push({ inicio: inicio, fim: fim });
    }
  }

  var regexMeses = /\b(\d{1,2})\s+DE\s+([A-Z]+)(?:\s+DE\s+(\d{2,4}))?\s*(?:A|ATE|-)\s*(\d{1,2})\s+DE\s+([A-Z]+)(?:\s+DE\s+(\d{2,4}))?\b/g;
  while ((match = regexMeses.exec(texto)) !== null) {
    var inicioMes = criarDataTextualCompensacaoMvp1(match[1], match[2], match[3], intervalo);
    var fimMes = criarDataTextualCompensacaoMvp1(match[4], match[5], match[6] || match[3], intervalo);
    if (inicioMes && fimMes) {
      intervalos.push({ inicio: inicioMes, fim: fimMes });
    }
  }

  return intervalos;
}

function extrairDatasTextuaisCompensacaoMvp1(segmento, intervalo) {
  var texto = normalizarTexto(segmento);
  var datas = [];
  var regexLista = /\b(?:DIAS?\s+)?((?:\d{1,2}\s*(?:,|E)\s*)+\d{1,2})\s+DE\s+([A-Z]+)(?:\s+DE\s+(\d{2,4}))?\b/g;
  var match;
  while ((match = regexLista.exec(texto)) !== null) {
    String(match[1] || '').match(/\d{1,2}/g).forEach(function(dia) {
      var dataLista = criarDataTextualCompensacaoMvp1(dia, match[2], match[3], intervalo);
      if (dataLista) {
        datas.push(dataLista);
      }
    });
  }

  var regexUnica = /\b(\d{1,2})\s+DE\s+([A-Z]+)(?:\s+DE\s+(\d{2,4}))?\b/g;
  while ((match = regexUnica.exec(texto)) !== null) {
    var data = criarDataTextualCompensacaoMvp1(match[1], match[2], match[3], intervalo);
    if (data) {
      datas.push(data);
    }
  }

  return datas;
}

function criarDataTextualCompensacaoMvp1(dia, mesTexto, anoTexto, intervalo) {
  var mes = obterNumeroMesCompensacaoMvp1(mesTexto);
  var ano = anoTexto ? Number(anoTexto) : Number(intervalo.ano);
  var diaNumero = Number(dia);
  if (ano < 100) {
    ano += 2000;
  }
  if (!diaNumero || diaNumero < 1 || diaNumero > 31 || !mes || !ano) {
    return null;
  }
  var data = new Date(ano, mes - 1, diaNumero);
  if (
    data.getFullYear() !== ano ||
    data.getMonth() !== mes - 1 ||
    data.getDate() !== diaNumero
  ) {
    return null;
  }
  return data;
}

function obterNumeroMesCompensacaoMvp1(mesTexto) {
  var chave = normalizarTexto(mesTexto);
  var meses = {
    JANEIRO: 1,
    FEVEREIRO: 2,
    MARCO: 3,
    ABRIL: 4,
    MAIO: 5,
    JUNHO: 6,
    JULHO: 7,
    AGOSTO: 8,
    SETEMBRO: 9,
    OUTUBRO: 10,
    NOVEMBRO: 11,
    DEZEMBRO: 12
  };
  return meses[chave] || 0;
}

function extrairQuantidadeDiasCompensacaoMvp1(segmento) {
  var match = String(segmento || '').match(/\b(\d{1,2})\s*(?:\([^)]*\))?\s*dias?\b/i);
  if (!match) {
    return 1;
  }
  var quantidade = Number(match[1]);
  var maximo = CONFIG.compensacoes && CONFIG.compensacoes.maxDiasPorLancamento || 31;
  if (!quantidade || quantidade < 1) {
    return 1;
  }
  return Math.min(quantidade, maximo);
}

function adicionarIntervaloDatasCompensacaoMvp1(destino, inicio, fim, intervalo) {
  var maximo = CONFIG.compensacoes && CONFIG.compensacoes.maxDiasPorLancamento || 31;
  var atual = dataSemHorario(inicio);
  var limite = dataSemHorario(fim);
  if (atual.getTime() > limite.getTime()) {
    var temp = atual;
    atual = limite;
    limite = temp;
  }

  var contador = 0;
  while (atual.getTime() <= limite.getTime() && contador < maximo) {
    adicionarDataCompensacaoMvp1(destino, atual, intervalo);
    atual = somarDiasMvp1(atual, 1);
    contador += 1;
  }
}

function adicionarDataCompensacaoMvp1(destino, data, intervalo) {
  if (!data || !dataDentroDoPeriodo(data, intervalo)) {
    return;
  }
  destino[montarChaveDataMvp1(data)] = dataSemHorario(data);
}

function somarDiasMvp1(data, dias) {
  var d = dataSemHorario(data);
  d.setDate(d.getDate() + Number(dias || 0));
  return d;
}

function montarChaveDataMvp1(data) {
  var d = dataSemHorario(data);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0')
  ].join('-');
}

function resumirSegmentoCompensacaoMvp1(segmento) {
  var texto = String(segmento || '').replace(/\s+/g, ' ').trim();
  return texto.length > 180 ? texto.slice(0, 177) + '...' : texto;
}

function carregarCacheFrequenciasMvp1(sheetCache, intervalo) {
  var cache = {};
  if (!sheetCache || sheetCache.getLastRow() <= 1) {
    return cache;
  }

  var total = sheetCache.getLastRow() - 1;
  var rows = sheetCache.getRange(2, 1, total, BANCO_DADOS_HEADERS.frequenciasCalculadas.length).getValues();

  rows.forEach(function(row) {
    if (String(row[1]) !== String(intervalo.id) || Number(row[3]) !== Number(intervalo.ano)) {
      return;
    }

    var frequenciasMensais = montarFrequenciasMensaisCacheMvp1(row, intervalo);
    if (!frequenciasMensais) {
      return;
    }

    cache[row[0]] = {
      cacheId: row[0],
      periodoId: row[1],
      periodoNome: row[2],
      ano: row[3],
      indiceId: row[4],
      nomeNormalizado: row[5],
      nomeNormalizadoSecundario: row[6],
      nomeAluno: row[7],
      situacaoAluno: row[8],
      serie: row[9],
      turma: row[10],
      percentualPresenca: row[11] === '' ? null : Number(row[11]),
      statusPercentual: row[12],
      presencas: Number(row[13] || 0),
      faltas: Number(row[14] || 0),
      limitePercentual: row[15],
      totalAulasComputadas: Number(row[16] || 0),
      nomeArquivo: row[17],
      arquivoId: row[18],
      arquivoUrl: row[19],
      abaOrigem: row[20],
      linhaAluno: Number(row[21] || 0),
      temDatasPeriodo: row[22] === true || String(row[22]).toUpperCase() === 'TRUE',
      observacaoLeitura: row[23],
      datasConsideradas: row[25] || '',
      frequenciasMensais: frequenciasMensais,
      faltasCompensadas: Number(row[37] || 0),
      faltasAntesCompensacao: Number(row[38] || 0),
      percentualAntesCompensacao: row[39] === '' || row[39] === null || typeof row[39] === 'undefined'
        ? null
        : Number(row[39]),
      datasCompensadas: row[40] || '',
      resumoCompensacoes: row[41] || ''
    };
    preencherCamposMensaisMvp1(cache[row[0]], intervalo);
  });

  return cache;
}

function montarFrequenciasMensaisCacheMvp1(row, intervalo) {
  var inicioCamposMensais = 26;
  if (row.length <= inicioCamposMensais || !row[inicioCamposMensais]) {
    return null;
  }

  var frequencias = inicializarFrequenciasMensaisMvp1(intervalo);
  for (var i = 0; i < frequencias.length && i < 2; i++) {
    var base = inicioCamposMensais + (i * 5);
    var percentual = row[base + 1];
    frequencias[i].rotulo = row[base] || frequencias[i].rotulo;
    frequencias[i].presencas = Number(row[base + 2] || 0);
    frequencias[i].faltas = Number(row[base + 3] || 0);
    frequencias[i].faltasCompensadas = Number(row[base + 4] || 0);
    frequencias[i].percentualPresenca =
      percentual === '' || percentual === null || typeof percentual === 'undefined'
        ? null
        : Number(percentual);
  }

  return finalizarFrequenciasMensaisMvp1(frequencias);
}

function montarLinhaFrequenciaCalculadaBancoMvp1(registro, intervalo, atualizadoEm) {
  return [
    montarCacheIdFrequenciaMvp1(registro, intervalo),
    intervalo.id,
    intervalo.nome,
    intervalo.ano,
    registro.indiceId,
    registro.nomeNormalizado,
    registro.nomeNormalizadoSecundario,
    registro.nomeAluno,
    registro.situacaoAluno,
    registro.serie,
    registro.turma,
    formatarPercentualDecimal(registro.percentualPresenca),
    registro.statusPercentual,
    registro.presencas,
    registro.faltas,
    registro.limitePercentual,
    registro.totalAulasComputadas,
    registro.nomeArquivo,
    registro.arquivoId,
    registro.arquivoUrl,
    registro.abaOrigem,
    registro.linhaAluno,
    registro.temDatasPeriodo === true,
    registro.observacaoLeitura,
    atualizadoEm,
    Array.isArray(registro.datasConsideradas)
      ? registro.datasConsideradas.join(', ')
      : String(registro.datasConsideradas || '')
  ].concat(
    montarCamposMensaisLinhaMvp1(registro, intervalo),
    montarCamposCompensacaoLinhaMvp1(registro)
  );
}

function montarCamposCompensacaoLinhaMvp1(registro) {
  var temResumo = String(registro.resumoCompensacoes || '').trim();
  if (!Number(registro.faltasCompensadas || 0) && !temResumo) {
    return [0, '', '', '', ''];
  }

  return [
    Number(registro.faltasCompensadas || 0),
    registro.faltasAntesCompensacao === '' || registro.faltasAntesCompensacao === null || typeof registro.faltasAntesCompensacao === 'undefined'
      ? ''
      : Number(registro.faltasAntesCompensacao || 0),
    formatarPercentualDecimal(registro.percentualAntesCompensacao),
    registro.datasCompensadas || '',
    registro.resumoCompensacoes || ''
  ];
}

function montarCacheIdFrequenciaMvp1(localizacaoOuRegistro, intervalo) {
  return [
    'FREQ',
    CONFIG.bancoDados.versaoSchema,
    intervalo.id,
    intervalo.ano,
    localizacaoOuRegistro.indiceId
  ].join('|');
}

function frequenciaCacheMensalCompletaMvp1(registro, intervalo) {
  if (!registro || !intervalo) {
    return false;
  }

  var mesesEsperados = obterMesesDoIntervaloMvp1(intervalo);
  if (!mesesEsperados.length) {
    return true;
  }

  var frequencias = normalizarFrequenciasMensaisMvp1(registro.frequenciasMensais || [], intervalo);
  return mesesEsperados.every(function(mesEsperado, index) {
    var mes = frequencias.filter(function(item) {
      return item.chave === mesEsperado.chave;
    })[0] || frequencias[index] || {};
    var total = Number(mes.totalAulas || 0) || (Number(mes.presencas || 0) + Number(mes.faltas || 0));
    var percentual = mes.percentualPresenca;
    return total > 0 &&
      percentual !== '' &&
      percentual !== null &&
      typeof percentual !== 'undefined' &&
      !isNaN(Number(percentual));
  });
}

function montarArquivoAPartirDaLocalizacaoMvp1(localizacao) {
  return {
    id: localizacao.arquivoId,
    nome: localizacao.nomeArquivo,
    mimeType: localizacao.mimeType,
    url: localizacao.arquivoUrl,
    caminho: localizacao.caminhoArquivo
  };
}

function montarResumoColunasPeriodoMvp1(colunasPeriodo) {
  if (!colunasPeriodo || !colunasPeriodo.length) {
    return 'nenhuma data encontrada no periodo selecionado';
  }

  var porMes = {};
  var linhas = {};
  colunasPeriodo.forEach(function(colunaInfo) {
    var data = colunaInfo.data;
    var chave = obterNomeMesMvp1(data.getMonth() + 1) + '/' + data.getFullYear();
    porMes[chave] = (porMes[chave] || 0) + 1;
    if (colunaInfo.linhaCabecalho) {
      linhas[colunaInfo.linhaCabecalho] = true;
    }
  });

  var partes = Object.keys(porMes).map(function(chave) {
    return chave + ': ' + porMes[chave] + ' dia(s)';
  });
  var linhasTexto = Object.keys(linhas).join(', ');
  if (linhasTexto) {
    partes.push('linha de datas: ' + linhasTexto);
  }

  return partes.join(' | ');
}

function montarCandidatosRevisaoSemCalculoMvp1(localizacoes, intervalo) {
  return localizacoes.map(function(localizacao) {
    var registro = {
      indiceId: localizacao.indiceId,
      periodoId: intervalo.id,
      periodoNome: intervalo.nome,
      ano: intervalo.ano,
      nomeNormalizado: localizacao.nomeNormalizado,
      nomeNormalizadoSecundario: localizacao.nomeNormalizadoSecundario,
      nomeAluno: localizacao.nomeAluno,
      situacaoAluno: localizacao.situacaoAluno,
      serie: localizacao.serie,
      turma: localizacao.turma,
      numeroChamada: localizacao.numeroChamada || '',
      presencas: 0,
      faltas: 0,
      totalAulasComputadas: 0,
      percentualPresenca: null,
      statusPercentual: '',
      limitePercentual: obterLimitePercentual(localizacao),
      frequenciasMensais: inicializarFrequenciasMensaisMvp1(intervalo),
      nomeArquivo: localizacao.nomeArquivo,
      arquivoId: localizacao.arquivoId,
      arquivoUrl: localizacao.arquivoUrl,
      abaOrigem: localizacao.abaOrigem,
      linhaAluno: localizacao.linhaAluno,
      caminhoArquivo: localizacao.caminhoArquivo,
      mimeType: localizacao.mimeType,
      temDatasPeriodo: false,
      datasConsideradas: [],
      faltasCompensadas: 0,
      faltasAntesCompensacao: 0,
      percentualAntesCompensacao: null,
      statusAntesCompensacao: '',
      datasCompensadas: '',
      resumoCompensacoes: '',
      observacaoLeitura: 'Candidato semelhante listado para revisao. Frequencia sera calculada apos confirmacao manual.'
    };
    preencherCamposMensaisMvp1(registro, intervalo);
    return registro;
  });
}

function montarChaveAlunoLocalizacaoMvp1(localizacao) {
  return [
    localizacao.arquivoId,
    normalizarNome(localizacao.turma),
    localizacao.nomeNormalizado
  ].join('|');
}

function consolidarFrequenciasMesmoAlunoTurmaMvp1(alunos) {
  var grupos = {};

  alunos.forEach(function(aluno) {
    var chave = [
      aluno.arquivoId,
      normalizarNome(aluno.turma),
      aluno.nomeNormalizado
    ].join('|');

    if (!grupos[chave]) {
      grupos[chave] = [];
    }
    grupos[chave].push(aluno);
  });

  return Object.keys(grupos).map(function(chave) {
    var grupoOriginal = grupos[chave];
    var grupoComPeriodo = grupoOriginal.filter(function(item) {
      return item.temDatasPeriodo || Number(item.totalAulasComputadas || 0) > 0;
    });
    var grupo = grupoComPeriodo.length ? grupoComPeriodo : grupoOriginal;
    var base = grupo[0];
    var presencas = 0;
    var faltas = 0;
    var faltasCompensadas = 0;
    var faltasAntesCompensacao = 0;
    var frequenciasMensais = consolidarFrequenciasMensaisMvp1(grupo);

    grupo.forEach(function(item) {
      presencas += Number(item.presencas || 0);
      faltas += Number(item.faltas || 0);
      faltasCompensadas += Number(item.faltasCompensadas || 0);
      faltasAntesCompensacao += Number(item.faltasAntesCompensacao || 0);
    });

    var total = presencas + faltas;
    if (!faltasAntesCompensacao) {
      faltasAntesCompensacao = faltas;
    }
    var totalAntesCompensacao = presencas + faltasAntesCompensacao;
    var consolidado = {
      nomeAluno: base.nomeAluno,
      nomeNormalizado: base.nomeNormalizado,
      nomeNormalizadoSecundario: base.nomeNormalizadoSecundario,
      situacaoAluno: juntarValoresUnicos(grupo, 'situacaoAluno'),
      serie: juntarValoresUnicos(grupo, 'serie'),
      turma: juntarValoresUnicos(grupo, 'turma'),
      percentualPresenca: total > 0 ? presencas / total : null,
      statusPercentual: '',
      frequenciasMensais: frequenciasMensais,
      presencas: presencas,
      faltas: faltas,
      totalAulasComputadas: total,
      faltasCompensadas: faltasCompensadas,
      faltasAntesCompensacao: faltasAntesCompensacao,
      percentualAntesCompensacao: totalAntesCompensacao > 0 ? presencas / totalAntesCompensacao : null,
      datasCompensadas: juntarValoresUnicos(grupo, 'datasCompensadas'),
      resumoCompensacoes: juntarValoresUnicos(grupo, 'resumoCompensacoes'),
      limitePercentual: obterLimitePercentual(base),
      nomeArquivo: juntarValoresUnicos(grupo, 'nomeArquivo'),
      arquivoId: juntarValoresUnicos(grupo, 'arquivoId'),
      arquivoUrl: juntarValoresUnicos(grupo, 'arquivoUrl'),
      abaOrigem: juntarValoresUnicos(grupo, 'abaOrigem'),
      datasConsideradas: juntarDatasConsideradasMvp1(grupo),
      observacaoLeitura: montarObservacaoConsolidadaMvp1(grupo)
    };

    consolidado.statusPercentual = montarStatusPercentualComLimite(
      consolidado.percentualPresenca,
      consolidado.limitePercentual
    );
    consolidado.statusAntesCompensacao = montarStatusPercentualComLimite(
      consolidado.percentualAntesCompensacao,
      consolidado.limitePercentual
    );
    preencherCamposMensaisMvp1(consolidado);
    confirmarConsistenciaFrequenciaMensalMvp1(
      consolidado,
      consolidado.nomeAluno + ' / ' + consolidado.turma
    );
    return consolidado;
  });
}

function montarObservacaoConsolidadaMvp1(grupo) {
  var observacoes = [];
  grupo.forEach(function(item) {
    if (item.observacaoLeitura && observacoes.indexOf(item.observacaoLeitura) === -1) {
      observacoes.push(item.observacaoLeitura);
    }
  });

  if (grupo.length > 1) {
    observacoes.unshift('Frequencia consolidada de ' + grupo.length + ' aba(s) do diario.');
  }

  return observacoes.join(' ');
}

function juntarDatasConsideradasMvp1(grupo) {
  var datas = [];
  grupo.forEach(function(item) {
    var valores = Array.isArray(item.datasConsideradas)
      ? item.datasConsideradas
      : String(item.datasConsideradas || '').split(',');

    valores.forEach(function(dataTexto) {
      var valor = String(dataTexto || '').trim();
      if (valor && datas.indexOf(valor) === -1) {
        datas.push(valor);
      }
    });
  });

  return datas.join(', ');
}
