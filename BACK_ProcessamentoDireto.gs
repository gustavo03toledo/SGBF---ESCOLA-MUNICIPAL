function continuarProcessamentoDiretoDiariosMvp1(spreadsheet, estado, alunosEntrada, intervalo, inicioExecucao) {
  var sheetCache = spreadsheet.getSheetByName('Frequencias Calculadas');
  garantirCabecalhoBancoDadosMvp1(sheetCache, BANCO_DADOS_HEADERS.frequenciasCalculadas, true);

  var dados = estado.dados || {};
  dados.fluxo = 'DIRETO_DIARIOS';
  dados.avisos = dados.avisos || [];
  dados.erros = dados.erros || [];
  dados.arquivosProcessados = dados.arquivosProcessados || [];
  dados.arquivosIgnorados = dados.arquivosIgnorados || [];
  dados.pastasIgnoradas = dados.pastasIgnoradas || [];
  dados.proximoArquivo = Number(dados.proximoArquivo || 0);

  if (!dados.arquivosDiarios) {
    registrarLogOperacaoMvp1(
      estado.operacaoId,
      'info',
      'Etapa 3/6 - Listando diarios para varredura direta apos ler a lista do Bolsa.'
    );

    var listagem = listarDiariosDaPasta(estado.pastaDiariosId || CONFIG.pastaDiariosId);
    var arquivosOrdenados = ordenarArquivosVarreduraDiretaMvp1(listagem.arquivos || [], alunosEntrada);
    dados.arquivosDiarios = arquivosOrdenados.map(function(arquivo) {
      return {
        id: arquivo.id,
        nome: arquivo.nome,
        mimeType: arquivo.mimeType,
        url: arquivo.url,
        caminho: arquivo.caminho
      };
    });
    dados.totalArquivos = dados.arquivosDiarios.length;
    dados.arquivosIgnorados = listagem.arquivosIgnorados || [];
    dados.pastasIgnoradas = listagem.pastasIgnoradas || [];
    dados.avisos = dados.avisos.concat(listagem.erros || []);

    registrarLogOperacaoMvp1(
      estado.operacaoId,
      'success',
      'Lista do Bolsa lida. Agora serao varridos ' + dados.totalArquivos + ' diario(s), calculando apenas alunos candidatos.'
    );
  }

  verificarTempoExecucaoMvp1(inicioExecucao, 'varredura direta dos diarios');

  var maxArquivos = Number(CONFIG.execucao.maxArquivosCalculoPorLote || 1);
  var inicio = dados.proximoArquivo;
  var fim = Math.min(dados.arquivosDiarios.length, inicio + maxArquivos);
  var arquivosRodada = dados.arquivosDiarios.slice(inicio, fim);
  var resultadoRodada = varrerArquivosParaListaBolsaMvp1(
    arquivosRodada,
    alunosEntrada,
    intervalo,
    sheetCache,
    estado.operacaoId,
    inicioExecucao
  );

  dados.proximoArquivo = fim;
  dados.avisos = dados.avisos.concat(resultadoRodada.avisos || []);
  dados.erros = dados.erros.concat(resultadoRodada.erros || []);
  dados.arquivosProcessados = dados.arquivosProcessados.concat(resultadoRodada.arquivosProcessados || []);

  var frequenciasGravadas = contarRegistrosCacheFrequenciasMvp1(sheetCache, intervalo.id, intervalo.ano);
  estado.etapa = 'VARREDURA_DIRETA';
  estado.status = 'EM_ANDAMENTO';
  estado.localizacoesParaCalculo = frequenciasGravadas;
  estado.localizacoesParaRevisao = 0;
  estado.frequenciasCache = frequenciasGravadas;
  estado.frequenciasCalculadasAgora = resultadoRodada.frequenciasGravadas || 0;
  estado.frequenciasPendentes = Math.max(0, dados.arquivosDiarios.length - dados.proximoArquivo);
  estado.mensagem = estado.frequenciasPendentes
    ? 'Varredura direta em andamento. A proxima rodada continua pelos diarios restantes.'
    : 'Varredura direta concluida. Proxima etapa: comparar nomes e gravar resultado.';
  estado.dados = dados;

  if (estado.frequenciasPendentes) {
    salvarEstadoProcessamentoEtapasMvp1(spreadsheet, estado);
    return montarRetornoEstadoProcessamentoEtapasMvp1(estado, {
      continuar: true,
      parcial: true,
      planilhaId: spreadsheet.getId(),
      planilhaUrl: spreadsheet.getUrl()
    });
  }

  return finalizarProcessamentoDiretoDiariosMvp1(
    spreadsheet,
    estado,
    alunosEntrada,
    intervalo,
    sheetCache
  );
}

function varrerArquivosParaListaBolsaMvp1(arquivos, alunosEntrada, intervalo, sheetCache, operacaoId, inicioExecucao) {
  var busca = montarBuscaAlunosBolsaDiretoMvp1(alunosEntrada);
  var retorno = {
    avisos: [],
    erros: [],
    arquivosProcessados: [],
    frequenciasGravadas: 0
  };

  (arquivos || []).forEach(function(arquivo) {
    var aberto = null;
    try {
      verificarTempoExecucaoMvp1(inicioExecucao, 'varredura direta do diario ' + arquivo.nome);
      registrarLogOperacaoMvp1(operacaoId, 'info', 'Varrendo diario: ' + arquivo.nome);
      aberto = abrirPlanilhaParaLeitura(arquivo);
      var leitura = varrerPlanilhaParaListaBolsaMvp1(aberto.spreadsheet, arquivo, intervalo, busca, operacaoId);
      if (leitura.linhasCache.length) {
        appendRowsBancoDadosMvp1(sheetCache, leitura.linhasCache);
      }
      retorno.frequenciasGravadas += leitura.linhasCache.length;
      retorno.avisos = retorno.avisos.concat(leitura.avisos || []);
      retorno.arquivosProcessados.push(arquivo.caminho + ' / ' + arquivo.nome);
      registrarLogOperacaoMvp1(
        operacaoId,
        'success',
        'Diario varrido: ' + arquivo.nome + ' (' + leitura.linhasCache.length + ' candidato(s) do Bolsa encontrado(s)).'
      );
    } catch (erro) {
      var mensagem = 'Erro ao varrer diario "' + arquivo.nome + '": ' + erro.message;
      retorno.erros.push(mensagem);
      registrarLogOperacaoMvp1(operacaoId, 'error', mensagem);
    } finally {
      if (aberto && aberto.tempFileId) {
        try {
          DriveApp.getFileById(aberto.tempFileId).setTrashed(true);
        } catch (erroLimpeza) {
          retorno.avisos.push('Nao foi possivel remover copia temporaria de "' + arquivo.nome + '".');
        }
      }
    }
  });

  return retorno;
}

function varrerPlanilhaParaListaBolsaMvp1(spreadsheet, arquivo, intervalo, busca, operacaoId) {
  var linhasCache = [];
  var avisos = [];
  var cacheIds = {};

  spreadsheet.getSheets().forEach(function(sheet) {
    var nomeAba = sheet.getName();
    if (ehAbaIgnorada(nomeAba) || !ehAbaValida(nomeAba)) {
      return;
    }

    if (!abaEstaNoCicloBolsaMvp1(nomeAba, intervalo)) {
      return;
    }

    var colunasPeriodo = identificarColunasDeDatas(sheet, intervalo);
    registrarLogOperacaoMvp1(
      operacaoId,
      colunasPeriodo.length ? 'success' : 'warn',
      'Datas do ciclo em "' + arquivo.nome + '" / aba "' + nomeAba + '": ' + montarResumoColunasPeriodoMvp1(colunasPeriodo) + '.'
    );

    if (!colunasPeriodo.length) {
      return;
    }

    var cacheColunas = {};
    cacheColunas[nomeAba] = colunasPeriodo;
    var serie = sheet.getRange(CONFIG.celulas.serie).getDisplayValue();
    var turmaOriginal = sheet.getRange(CONFIG.celulas.turma).getDisplayValue();
    var turma = formatarTurmaCompleta(serie, turmaOriginal);
    var lastRow = sheet.getLastRow();
    if (lastRow < CONFIG.linhaInicialAlunos) {
      avisos.push('Aba "' + nomeAba + '" sem linhas de alunos em "' + arquivo.nome + '".');
      return;
    }

    var numRows = lastRow - CONFIG.linhaInicialAlunos + 1;
    var lastCol = Math.max(CONFIG.colunas.nomeAluno, CONFIG.colunas.situacaoAluno);
    var range = sheet.getRange(CONFIG.linhaInicialAlunos, 1, numRows, lastCol);
    var valores = range.getValues();
    var textos = range.getDisplayValues();

    valores.forEach(function(row, offset) {
      var nomeAluno = String(textos[offset][CONFIG.colunas.nomeAluno - 1] || row[CONFIG.colunas.nomeAluno - 1] || '').trim();
      if (!nomeAluno || !ehCandidatoBolsaDiretoMvp1(nomeAluno, busca)) {
        return;
      }

      var linhaAluno = CONFIG.linhaInicialAlunos + offset;
      var nomeNormalizado = normalizarNome(nomeAluno);
      var localizacao = {
        indiceId: montarIndiceIdDiarioMvp1(arquivo.id, nomeAba, linhaAluno, nomeNormalizado),
        ano: intervalo.ano,
        nomeNormalizado: nomeNormalizado,
        nomeNormalizadoSecundario: normalizarNomeSecundario(nomeAluno),
        nomeAluno: nomeAluno,
        situacaoAluno: String(textos[offset][CONFIG.colunas.situacaoAluno - 1] || row[CONFIG.colunas.situacaoAluno - 1] || '').trim(),
        serie: serie,
        turma: turma || arquivo.nome,
        numeroChamada: String(textos[offset][0] || row[0] || offset + 1).trim(),
        linhaAluno: linhaAluno,
        abaOrigem: nomeAba,
        nomeArquivo: arquivo.nome,
        arquivoId: arquivo.id,
        arquivoUrl: arquivo.url,
        caminhoArquivo: arquivo.caminho,
        mimeType: arquivo.mimeType
      };

      var registro = calcularFrequenciaLocalizacaoMvp1(spreadsheet, localizacao, intervalo, cacheColunas);
      var cacheId = montarCacheIdFrequenciaMvp1(registro, intervalo);
      if (cacheIds[cacheId]) {
        return;
      }

      cacheIds[cacheId] = true;
      linhasCache.push(montarLinhaFrequenciaCalculadaBancoMvp1(registro, intervalo, new Date()));
    });
  });

  return {
    linhasCache: linhasCache,
    avisos: avisos
  };
}

function montarBuscaAlunosBolsaDiretoMvp1(alunosEntrada) {
  var porNome = {};
  var porNomeSecundario = {};
  var alunosTokens = [];
  (alunosEntrada || []).forEach(function(aluno) {
    var nomeNormalizado = aluno.nomeNormalizado || normalizarNome(aluno.nome);
    porNome[nomeNormalizado] = true;
    var secundario = aluno.nomeNormalizadoSecundario || normalizarNomeSecundario(aluno.nome);
    if (secundario) {
      porNomeSecundario[secundario] = true;
    }
    alunosTokens.push({
      nomeNormalizado: nomeNormalizado,
      nomeSecundario: secundario,
      tokens: tokenizarNomeDiretoMvp1(nomeNormalizado)
    });
  });

  return {
    alunos: alunosEntrada || [],
    alunosTokens: alunosTokens,
    porNome: porNome,
    porNomeSecundario: porNomeSecundario,
    limiteSimilaridade: obterConfiguracaoSimilaridadeMvp2().limiteRevisao
  };
}

function ehCandidatoBolsaDiretoMvp1(nomeAluno, busca) {
  var nomeNormalizado = normalizarNome(nomeAluno);
  if (busca.porNome[nomeNormalizado]) {
    return true;
  }

  var secundario = normalizarNomeSecundario(nomeAluno);
  if (secundario && busca.porNomeSecundario[secundario]) {
    return true;
  }

  if (ehNomeCompativelPorTokensDiretoMvp1(nomeNormalizado, busca)) {
    return true;
  }

  return (busca.alunos || []).some(function(aluno) {
    return calcularSimilaridadeNome(aluno.nomeNormalizado, nomeNormalizado) >= busca.limiteSimilaridade;
  });
}

function ordenarArquivosVarreduraDiretaMvp1(arquivos, alunosEntrada) {
  return (arquivos || []).map(function(arquivo) {
    return {
      arquivo: arquivo,
      score: pontuarArquivoVarreduraDiretaMvp1(arquivo, alunosEntrada)
    };
  }).sort(function(a, b) {
    return b.score - a.score || ordenarTexto(a.arquivo.caminho, b.arquivo.caminho) || ordenarTexto(a.arquivo.nome, b.arquivo.nome);
  }).map(function(item) {
    return item.arquivo;
  });
}

function pontuarArquivoVarreduraDiretaMvp1(arquivo, alunosEntrada) {
  var texto = normalizarTexto([arquivo.nome, arquivo.caminho].join(' '));
  var score = 0;

  if (texto.indexOf('JARDIM') !== -1 || /\bJD\b/.test(texto)) {
    score += 80;
  }
  if (texto.indexOf('JARDIM II') !== -1 || texto.indexOf('JD II') !== -1) {
    score += 120;
  }
  if (texto.indexOf('DIARIO') !== -1) {
    score += 10;
  }

  var termosInfantil = CONFIG.termosEducacaoInfantil || [];
  termosInfantil.forEach(function(termo) {
    if (texto.indexOf(normalizarTexto(termo)) !== -1) {
      score += 12;
    }
  });

  return score;
}

function ehNomeCompativelPorTokensDiretoMvp1(nomeNormalizado, busca) {
  var tokensDiario = tokenizarNomeDiretoMvp1(nomeNormalizado);
  if (tokensDiario.length < 2) {
    return false;
  }

  return (busca.alunosTokens || []).some(function(aluno) {
    var tokensBolsa = aluno.tokens || [];
    if (tokensBolsa.length < 2) {
      return false;
    }

    var comuns = contarTokensComunsDiretoMvp1(tokensDiario, tokensBolsa);
    var proporcaoBolsa = comuns / tokensBolsa.length;
    var proporcaoDiario = comuns / tokensDiario.length;
    var mesmoPrimeiro = tokensDiario[0] === tokensBolsa[0];
    var mesmoUltimo = tokensDiario[tokensDiario.length - 1] === tokensBolsa[tokensBolsa.length - 1];

    if (mesmoPrimeiro && mesmoUltimo && comuns >= 2) {
      return true;
    }

    if (mesmoPrimeiro && comuns >= Math.min(3, tokensBolsa.length) && proporcaoBolsa >= 0.7) {
      return true;
    }

    return comuns >= 4 && proporcaoBolsa >= 0.75 && proporcaoDiario >= 0.75;
  });
}

function tokenizarNomeDiretoMvp1(nome) {
  var ignorar = {
    DE: true,
    DA: true,
    DAS: true,
    DO: true,
    DOS: true,
    E: true
  };

  return normalizarNome(nome)
    .split(' ')
    .filter(function(token) {
      return token.length > 1 && !ignorar[token];
    });
}

function contarTokensComunsDiretoMvp1(a, b) {
  var mapa = {};
  a.forEach(function(token) {
    mapa[token] = true;
  });

  return b.reduce(function(total, token) {
    return total + (mapa[token] ? 1 : 0);
  }, 0);
}

function finalizarProcessamentoDiretoDiariosMvp1(spreadsheet, estado, alunosEntrada, intervalo, sheetCache) {
  registrarLogOperacaoMvp1(estado.operacaoId, 'info', 'Etapa final - Comparando nomes e gravando resultado.');

  var cache = carregarCacheFrequenciasMvp1(sheetCache, intervalo);
  var alunosDiarios = consolidarFrequenciasMesmoAlunoTurmaMvp1(Object.keys(cache).map(function(cacheId) {
    return cache[cacheId];
  }));
  var validacaoPeriodo = validarFrequenciasPeriodoSelecionadoMvp1(alunosDiarios, intervalo);
  var comparacao = compararAlunos(alunosEntrada, alunosDiarios);
  anexarPeriodoAosResultadosMvp1(comparacao.resultados, intervalo);

  var dados = estado.dados || {};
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
    arquivosProcessados: dados.arquivosProcessados || [],
    arquivosIgnorados: dados.arquivosIgnorados || [],
    pastasIgnoradas: dados.pastasIgnoradas || [],
    erros: dados.erros || [],
    avisos: dados.avisos || [],
    textoPdfAmostra: '',
    substituirCicloExistente: dados.substituirCicloExistente === true
  };

  var bancoDados = salvarProcessamentoNoBancoDadosMvp1(resultadoProcessamento);
  estado.status = 'CONCLUIDO';
  estado.etapa = 'RESULTADO_GRAVADO';
  estado.resultadoId = bancoDados.processamentoId;
  estado.mensagem = 'Processamento direto concluido e gravado no banco.';
  estado.frequenciasPendentes = 0;
  estado.frequenciasCache = alunosDiarios.length;
  estado.dados = dados;
  salvarEstadoProcessamentoEtapasMvp1(spreadsheet, estado);

  concluirOperacaoMvp1(estado.operacaoId, 'Processamento direto concluido.', {
    processamentoId: bancoDados.processamentoId,
    encontrados: comparacao.resumo.encontrados,
    revisar: comparacao.resumo.revisar,
    naoEncontrados: comparacao.resumo.naoEncontrados
  });

  return montarRetornoFinalProcessamentoEtapasMvp1(
    bancoDados,
    resultadoProcessamento,
    {
      modo: 'DIRETO_DIARIOS',
      estatisticas: {
        registrosIndice: 0,
        localizacoesSelecionadas: alunosDiarios.length,
        localizacoesParaCalculo: alunosDiarios.length,
        localizacoesApenasRevisao: 0,
        frequenciasCalculadas: alunosDiarios.length,
        frequenciasCache: alunosDiarios.length,
        registrosRetornados: alunosDiarios.length
      },
      validacaoPeriodo: validacaoPeriodo
    }
  );
}
