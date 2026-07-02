var MIME_GOOGLE_SHEETS = 'application/vnd.google-apps.spreadsheet';
var MIME_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
var MIME_XLS = 'application/vnd.ms-excel';

function listarDiariosDaPasta(folderId) {
  var pastaRaiz = DriveApp.getFolderById(extrairIdDrive(folderId));
  var resultado = {
    arquivos: [],
    arquivosIgnorados: [],
    pastasIgnoradas: [],
    erros: []
  };

  listarDiariosRecursivo(pastaRaiz, pastaRaiz.getName(), resultado);
  return resultado;
}

function listarDiariosRecursivo(pasta, caminho, resultado) {
  try {
    if (deveIgnorarPasta(pasta.getName())) {
      resultado.pastasIgnoradas.push(caminho);
      return;
    }

    var arquivos = pasta.getFiles();
    while (arquivos.hasNext()) {
      var arquivo = arquivos.next();
      var nome = arquivo.getName();
      var mimeType = arquivo.getMimeType();

      if (deveIgnorarArquivo(nome)) {
        resultado.arquivosIgnorados.push(caminho + ' / ' + nome + ' (regra de nome)');
        continue;
      }

      if (!ehArquivoPlanilhaSuportado(mimeType)) {
        resultado.arquivosIgnorados.push(caminho + ' / ' + nome + ' (tipo nao suportado)');
        continue;
      }

      resultado.arquivos.push({
        id: arquivo.getId(),
        nome: nome,
        mimeType: mimeType,
        url: arquivo.getUrl(),
        caminho: caminho
      });
    }

    if (!CONFIG.buscarEmSubpastas) {
      return;
    }

    var subpastas = pasta.getFolders();
    while (subpastas.hasNext()) {
      var subpasta = subpastas.next();
      listarDiariosRecursivo(subpasta, caminho + ' / ' + subpasta.getName(), resultado);
    }
  } catch (erro) {
    resultado.erros.push('Erro ao listar pasta "' + caminho + '": ' + erro.message);
  }
}

function deveIgnorarPasta(nomePasta) {
  return textoContemTermo(nomePasta, CONFIG.ignorarPastasComNome);
}

function deveIgnorarArquivo(nomeArquivo) {
  return textoContemTermo(nomeArquivo, CONFIG.ignorarArquivosComNome);
}

function ehArquivoPlanilhaSuportado(mimeType) {
  return [
    MIME_GOOGLE_SHEETS,
    MIME_XLSX,
    MIME_XLS
  ].indexOf(mimeType) !== -1;
}

function lerDadosDosDiarios(arquivos, intervalo, inicioExecucao) {
  var retorno = {
    alunos: [],
    arquivosProcessados: [],
    erros: [],
    avisos: []
  };

  arquivos.forEach(function(arquivo) {
    var aberto = null;

    try {
      if (inicioExecucao) {
        verificarTempoExecucaoMvp1(inicioExecucao, 'leitura do arquivo ' + arquivo.nome);
      }

      aberto = abrirPlanilhaParaLeitura(arquivo);
      var leitura = lerDadosDeUmaPlanilha(aberto.spreadsheet, arquivo, intervalo);

      retorno.alunos = retorno.alunos.concat(leitura.alunos);
      retorno.avisos = retorno.avisos.concat(leitura.avisos);
      retorno.arquivosProcessados.push(arquivo.caminho + ' / ' + arquivo.nome);
    } catch (erro) {
      retorno.erros.push('Erro ao processar "' + arquivo.nome + '": ' + erro.message);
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

function abrirPlanilhaParaLeitura(arquivo) {
  if (arquivo.mimeType === MIME_GOOGLE_SHEETS) {
    return {
      spreadsheet: SpreadsheetApp.openById(arquivo.id),
      tempFileId: ''
    };
  }

  if (typeof Drive === 'undefined' || !Drive.Files) {
    throw new Error('Ative o servico avancado do Drive para converter arquivos Excel.');
  }

  var copia = Drive.Files.copy(
    {
      title: 'TEMP_LEITURA_' + arquivo.nome + ' - ' + formatarDataHoraParaNome(new Date()),
      mimeType: MIME_GOOGLE_SHEETS
    },
    arquivo.id,
    {
      convert: true
    }
  );

  return {
    spreadsheet: SpreadsheetApp.openById(copia.id),
    tempFileId: copia.id
  };
}

function lerDadosDeUmaPlanilha(spreadsheet, arquivo, intervalo) {
  var agregados = {};
  var avisos = [];

  spreadsheet.getSheets().forEach(function(sheet) {
    var nomeAba = sheet.getName();
    if (ehAbaIgnorada(nomeAba)) {
      return;
    }

    if (!ehAbaValida(nomeAba)) {
      return;
    }

    if (!abaEstaNoCicloBolsaMvp1(nomeAba, intervalo)) {
      return;
    }

    var serie = sheet.getRange(CONFIG.celulas.serie).getDisplayValue();
    var turmaOriginal = sheet.getRange(CONFIG.celulas.turma).getDisplayValue();
    var turma = formatarTurmaCompleta(serie, turmaOriginal);
    var colunasPeriodo = identificarColunasDeDatas(sheet, intervalo);

    if (!colunasPeriodo.length) {
      avisos.push('Nenhuma data do periodo em "' + arquivo.nome + '" / aba "' + nomeAba + '".');
    }

    var lastRow = sheet.getLastRow();
    if (lastRow < CONFIG.linhaInicialAlunos) {
      return;
    }

    var lastCol = Math.max(sheet.getLastColumn(), CONFIG.colunas.percentualBimestre);
    var numRows = lastRow - CONFIG.linhaInicialAlunos + 1;
    var rangeAlunos = sheet.getRange(CONFIG.linhaInicialAlunos, 1, numRows, lastCol);
    var valores = rangeAlunos.getValues();
    var validacoes = rangeAlunos.getDataValidations();

    valores.forEach(function(linha, offset) {
      var nomeAluno = String(linha[CONFIG.colunas.nomeAluno - 1] || '').trim();
      if (!nomeAluno) {
        return;
      }

      var nomeNormalizado = normalizarNome(nomeAluno);
      var chave = [arquivo.id, normalizarNome(turma), nomeNormalizado].join('|');
      if (!agregados[chave]) {
        agregados[chave] = {
          nomeAluno: nomeAluno,
          nomeNormalizado: nomeNormalizado,
          nomeNormalizadoSecundario: normalizarNomeSecundario(nomeAluno),
          situacoes: [],
          serie: serie,
          turma: turma || arquivo.nome,
          nomeArquivo: arquivo.nome,
          arquivoId: arquivo.id,
          arquivoUrl: arquivo.url,
          caminhoArquivo: arquivo.caminho,
          abas: [],
          datasPeriodo: [],
          presencas: 0,
          faltas: 0,
          linhaInicial: CONFIG.linhaInicialAlunos + offset
        };
      }

      var registro = agregados[chave];
      var situacao = String(linha[CONFIG.colunas.situacaoAluno - 1] || '').trim();
      if (situacao && registro.situacoes.indexOf(situacao) === -1) {
        registro.situacoes.push(situacao);
      }

      if (registro.abas.indexOf(nomeAba) === -1) {
        registro.abas.push(nomeAba);
      }

      colunasPeriodo.forEach(function(colunaInfo) {
        var valorFrequencia = linha[colunaInfo.coluna - 1];
        var validacaoFrequencia = validacoes[offset][colunaInfo.coluna - 1];
        var frequencia = interpretarFrequenciaMvp1(valorFrequencia, validacaoFrequencia);
        if (!frequencia) {
          return;
        }

        if (frequencia === 'PRESENCA') {
          registro.presencas += 1;
        } else if (frequencia === 'FALTA') {
          registro.faltas += 1;
        }

        var dataTexto = Utilities.formatDate(colunaInfo.data, Session.getScriptTimeZone(), 'dd/MM/yyyy');
        if (registro.datasPeriodo.indexOf(dataTexto) === -1) {
          registro.datasPeriodo.push(dataTexto);
        }
      });
    });
  });

  var alunos = Object.keys(agregados).map(function(chave) {
    var registro = agregados[chave];
    var total = registro.presencas + registro.faltas;
    registro.percentualPresenca = total > 0 ? registro.presencas / total : null;
    registro.totalAulasComputadas = total;
    registro.situacaoAluno = registro.situacoes.join(' | ');
    registro.abaOrigem = registro.abas.join(', ');
    registro.observacaoLeitura = total > 0 ? '' : 'Sem frequencia lancada no periodo escolhido.';
    registro.limitePercentual = obterLimitePercentual(registro);
    registro.statusPercentual = montarStatusPercentual(registro.percentualPresenca, registro);
    return registro;
  });

  return {
    alunos: alunos,
    avisos: avisos
  };
}

function lerIndiceDeUmaPlanilha(spreadsheet, arquivo, anoReferencia) {
  var registros = [];
  var avisos = [];
  var ano = Number(anoReferencia || new Date().getFullYear());
  var abasValidasLidas = 0;

  spreadsheet.getSheets().forEach(function(sheet) {
    var nomeAba = sheet.getName();
    if (ehAbaIgnorada(nomeAba) || !ehAbaValida(nomeAba)) {
      return;
    }

    abasValidasLidas += 1;

    var serie = sheet.getRange(CONFIG.celulas.serie).getDisplayValue();
    var turmaOriginal = sheet.getRange(CONFIG.celulas.turma).getDisplayValue();
    var turma = formatarTurmaCompleta(serie, turmaOriginal);
    var lastRow = sheet.getLastRow();

    if (lastRow < CONFIG.linhaInicialAlunos) {
      avisos.push('Aba "' + nomeAba + '" sem linhas de alunos em "' + arquivo.nome + '".');
      return;
    }

    var lastCol = Math.max(CONFIG.colunas.nomeAluno, CONFIG.colunas.situacaoAluno);
    var numRows = lastRow - CONFIG.linhaInicialAlunos + 1;
    var range = sheet.getRange(CONFIG.linhaInicialAlunos, 1, numRows, lastCol);
    var valores = range.getValues();
    var textos = range.getDisplayValues();

    valores.forEach(function(linha, offset) {
      var nomeAluno = String(textos[offset][CONFIG.colunas.nomeAluno - 1] || linha[CONFIG.colunas.nomeAluno - 1] || '').trim();
      if (!nomeAluno) {
        return;
      }

      var linhaAluno = CONFIG.linhaInicialAlunos + offset;
      var situacao = String(textos[offset][CONFIG.colunas.situacaoAluno - 1] || linha[CONFIG.colunas.situacaoAluno - 1] || '').trim();
      var numeroChamada = String(textos[offset][0] || linha[0] || '').trim();
      if (!numeroChamada) {
        numeroChamada = String(offset + 1);
      }

      var nomeNormalizado = normalizarNome(nomeAluno);
      registros.push({
        indiceId: montarIndiceIdDiarioMvp1(arquivo.id, nomeAba, linhaAluno, nomeNormalizado),
        ano: ano,
        nomeNormalizado: nomeNormalizado,
        nomeNormalizadoSecundario: normalizarNomeSecundario(nomeAluno),
        nomeAluno: nomeAluno,
        situacaoAluno: situacao,
        serie: serie,
        turma: turma || arquivo.nome,
        numeroChamada: numeroChamada,
        linhaAluno: linhaAluno,
        abaOrigem: nomeAba,
        nomeArquivo: arquivo.nome,
        arquivoId: arquivo.id,
        arquivoUrl: arquivo.url,
        caminhoArquivo: arquivo.caminho,
        mimeType: arquivo.mimeType
      });
    });
  });

  if (!abasValidasLidas) {
    avisos.push('Nenhuma aba bimestral valida encontrada em "' + arquivo.nome + '".');
  }

  return {
    registros: registros,
    avisos: avisos
  };
}

function montarIndiceIdDiarioMvp1(arquivoId, abaOrigem, linhaAluno, nomeNormalizado) {
  return [
    'IDX',
    arquivoId,
    normalizarNomeAba(abaOrigem),
    linhaAluno,
    normalizarNome(nomeNormalizado)
  ].join('|');
}

function identificarColunasDeDatas(sheet, intervalo) {
  var inicioCol = CONFIG.colunas.primeiraFrequencia;
  var fimCol = Math.min(CONFIG.colunas.ultimaFrequencia, sheet.getLastColumn());
  if (fimCol < inicioCol) {
    return [];
  }

  var numCols = fimCol - inicioCol + 1;
  var numRows = Math.min(CONFIG.linhasCabecalhoDatas, sheet.getLastRow());
  var valores = sheet.getRange(1, inicioCol, numRows, numCols).getValues();
  var textos = sheet.getRange(1, inicioCol, numRows, numCols).getDisplayValues();
  var linhaDatas = identificarLinhaCabecalhoDatasMvp1(valores, textos, intervalo);
  var colunas = [];

  for (var colOffset = 0; colOffset < numCols; colOffset++) {
    var dataEncontrada = linhaDatas
      ? parseDataCabecalho(
        valores[linhaDatas.rowOffset][colOffset],
        textos[linhaDatas.rowOffset][colOffset],
        intervalo.ano
      )
      : identificarDataEmQualquerLinhaCabecalhoMvp1(valores, textos, colOffset, numRows, intervalo.ano);

    if (dataEncontrada && dataDentroDoPeriodo(dataEncontrada, intervalo)) {
      colunas.push({
        coluna: inicioCol + colOffset,
        data: dataEncontrada,
        linhaCabecalho: linhaDatas ? linhaDatas.linha : ''
      });
    }
  }

  return colunas;
}

function identificarLinhaCabecalhoDatasMvp1(valores, textos, intervalo) {
  var melhor = null;

  for (var rowOffset = 0; rowOffset < valores.length; rowOffset++) {
    var totalDatas = 0;
    var totalPeriodo = 0;

    for (var colOffset = 0; colOffset < valores[rowOffset].length; colOffset++) {
      var data = parseDataCabecalho(
        valores[rowOffset][colOffset],
        textos[rowOffset][colOffset],
        intervalo.ano
      );

      if (!data) {
        continue;
      }

      totalDatas += 1;
      if (dataDentroDoPeriodo(data, intervalo)) {
        totalPeriodo += 1;
      }
    }

    if (!totalDatas) {
      continue;
    }

    if (
      !melhor ||
      totalPeriodo > melhor.totalPeriodo ||
      (totalPeriodo === melhor.totalPeriodo && totalDatas > melhor.totalDatas)
    ) {
      melhor = {
        rowOffset: rowOffset,
        linha: rowOffset + 1,
        totalDatas: totalDatas,
        totalPeriodo: totalPeriodo
      };
    }
  }

  return melhor && melhor.totalPeriodo > 0 ? melhor : null;
}

function identificarDataEmQualquerLinhaCabecalhoMvp1(valores, textos, colOffset, numRows, anoReferencia) {
  for (var rowOffset = 0; rowOffset < numRows; rowOffset++) {
    var data = parseDataCabecalho(
      valores[rowOffset][colOffset],
      textos[rowOffset][colOffset],
      anoReferencia
    );

    if (data) {
      return data;
    }
  }

  return null;
}
