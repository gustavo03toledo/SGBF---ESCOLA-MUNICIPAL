function compararAlunos(listaBolsaFamilia, alunosDiarios) {
  var indice = indexarAlunosDiarios(alunosDiarios);
  var resultados = listaBolsaFamilia.map(function(alunoEntrada) {
    return classificarResultado(alunoEntrada, indice);
  });

  return {
    resultados: resultados,
    resumo: resumirResultados(resultados)
  };
}

function indexarAlunosDiarios(alunosDiarios) {
  var porNome = {};
  var porNomeSecundario = {};

  alunosDiarios.forEach(function(aluno) {
    aluno.nomeNormalizado = aluno.nomeNormalizado || normalizarNome(aluno.nomeAluno);
    aluno.nomeNormalizadoSecundario = aluno.nomeNormalizadoSecundario || normalizarNomeSecundario(aluno.nomeAluno);

    if (!porNome[aluno.nomeNormalizado]) {
      porNome[aluno.nomeNormalizado] = [];
    }
    porNome[aluno.nomeNormalizado].push(aluno);

    if (aluno.nomeNormalizadoSecundario) {
      if (!porNomeSecundario[aluno.nomeNormalizadoSecundario]) {
        porNomeSecundario[aluno.nomeNormalizadoSecundario] = [];
      }
      porNomeSecundario[aluno.nomeNormalizadoSecundario].push(aluno);
    }
  });

  return {
    todos: alunosDiarios,
    porNome: porNome,
    porNomeSecundario: porNomeSecundario
  };
}

function classificarResultado(alunoEntrada, indice) {
  var exatos = indice.porNome[alunoEntrada.nomeNormalizado] || [];

  if (exatos.length === 1) {
    var encontrado = exatos[0];
    if (encontrado.percentualPresenca === null || encontrado.totalAulasComputadas === 0) {
      return montarResultadoComCandidatos(
        alunoEntrada,
        [encontrado],
        'Dados incompletos',
        'Aluno encontrado, mas sem frequencia computavel no periodo escolhido.'
      );
    }

    return montarResultadoEncontrado(alunoEntrada, encontrado);
  }

  if (exatos.length > 1) {
    var exatosComFrequencia = filtrarCandidatosComFrequenciaComputavelMvp1(exatos);
    if (exatosComFrequencia.length === 1) {
      var escolhidoPorFrequencia = Object.assign({}, exatosComFrequencia[0]);
      escolhidoPorFrequencia.observacaoLeitura = juntarSemVazios([
        escolhidoPorFrequencia.observacaoLeitura || '',
        'Registro escolhido automaticamente porque foi a unica turma com presencas/faltas no ciclo do Bolsa.'
      ], ' ');
      return montarResultadoEncontrado(alunoEntrada, escolhidoPorFrequencia);
    }

    if (exatosComFrequencia.length > 1) {
      return montarResultadoComCandidatos(
        alunoEntrada,
        exatosComFrequencia,
        'Nome duplicado',
        'Nome encontrado com frequencia computavel em mais de uma turma. Verificar manualmente antes do lancamento.'
      );
    }

    var consolidado = consolidarRegistrosRemanejamento(exatos);
    if (consolidado) {
      if (consolidado.percentualPresenca === null || consolidado.totalAulasComputadas === 0) {
        return montarResultadoComCandidatos(
          alunoEntrada,
          [consolidado],
          'Dados incompletos',
          'Aluno encontrado em mais de uma turma por remanejamento, mas sem frequencia computavel no periodo escolhido.'
        );
      }

      return montarResultadoEncontrado(alunoEntrada, consolidado);
    }

    return montarResultadoComCandidatos(
      alunoEntrada,
      exatos,
      'Nome duplicado',
      'Nome encontrado em mais de um registro. Verificar manualmente antes do lancamento.'
    );
  }

  var secundarios = indice.porNomeSecundario[alunoEntrada.nomeNormalizadoSecundario] || [];
  var semelhantes = secundarios.length
    ? secundarios
    : encontrarCandidatosSemelhantes(alunoEntrada, indice.todos);

  if (semelhantes.length) {
    return montarResultadoComCandidatos(
      alunoEntrada,
      semelhantes,
      'Possivel correspondencia',
      'Existe nome parecido no diario. Verificar manualmente.'
    );
  }

  return {
    ordemOriginal: alunoEntrada.ordemOriginal,
    nomeBolsa: alunoEntrada.nome,
    dataNascimentoBolsa: alunoEntrada.dataNascimento || '',
    nisBolsa: alunoEntrada.nis || '',
    responsavelFamiliarBolsa: alunoEntrada.responsavelFamiliar || '',
    nomeEncontrado: '',
    situacaoAluno: 'Nao encontrado',
    turma: '',
    serie: '',
    percentualPresenca: null,
    statusPercentual: '',
    frequenciasMensais: [],
    percentuaisMensaisTexto: '',
    diarioOrigem: '',
    abaOrigem: '',
    situacaoProcessamento: 'Nao encontrado',
    observacoes: 'Aluno nao localizado em nenhum diario.',
    candidatos: []
  };
}

function filtrarCandidatosComFrequenciaComputavelMvp1(candidatos) {
  return (candidatos || []).filter(function(candidato) {
    var totalInformado = Number(candidato.totalAulasComputadas || 0);
    var totalContado = Number(candidato.presencas || 0) + Number(candidato.faltas || 0);
    return totalInformado > 0 || totalContado > 0;
  });
}

function montarResultadoEncontrado(alunoEntrada, candidato) {
  return {
    ordemOriginal: alunoEntrada.ordemOriginal,
    nomeBolsa: alunoEntrada.nome,
    dataNascimentoBolsa: alunoEntrada.dataNascimento || '',
    nisBolsa: alunoEntrada.nis || '',
    responsavelFamiliarBolsa: alunoEntrada.responsavelFamiliar || '',
    nomeEncontrado: candidato.nomeAluno,
    situacaoAluno: candidato.situacaoAluno,
    turma: candidato.turma,
    serie: candidato.serie,
    percentualPresenca: candidato.percentualPresenca,
    statusPercentual: candidato.statusPercentual,
    frequenciasMensais: candidato.frequenciasMensais || [],
    percentuaisMensaisTexto: candidato.percentuaisMensaisTexto || montarTextoPercentuaisMensaisMvp1(candidato.frequenciasMensais || []),
    diarioOrigem: candidato.nomeArquivo,
    arquivoUrl: candidato.arquivoUrl,
    abaOrigem: candidato.abaOrigem,
    situacaoProcessamento: 'Encontrado',
    observacoes: candidato.observacaoLeitura || '',
    candidatos: [candidato],
    limitePercentual: candidato.limitePercentual,
    presencas: candidato.presencas,
    faltas: candidato.faltas,
    faltasCompensadas: candidato.faltasCompensadas || 0,
    faltasAntesCompensacao: candidato.faltasAntesCompensacao || '',
    percentualAntesCompensacao: candidato.percentualAntesCompensacao,
    datasCompensadas: candidato.datasCompensadas || '',
    resumoCompensacoes: candidato.resumoCompensacoes || ''
  };
}

function montarResultadoComCandidatos(alunoEntrada, candidatos, situacao, observacao) {
  var candidatosUnicos = deduplicarPorChave(candidatos, function(candidato) {
    return [
      candidato.nomeNormalizado,
      normalizarNome(candidato.turma),
      candidato.arquivoId
    ].join('|');
  });

  return {
    ordemOriginal: alunoEntrada.ordemOriginal,
    nomeBolsa: alunoEntrada.nome,
    dataNascimentoBolsa: alunoEntrada.dataNascimento || '',
    nisBolsa: alunoEntrada.nis || '',
    responsavelFamiliarBolsa: alunoEntrada.responsavelFamiliar || '',
    nomeEncontrado: juntarValoresUnicos(candidatosUnicos, 'nomeAluno'),
    situacaoAluno: juntarValoresUnicos(candidatosUnicos, 'situacaoAluno'),
    turma: juntarValoresUnicos(candidatosUnicos, 'turma'),
    serie: juntarValoresUnicos(candidatosUnicos, 'serie'),
    percentualPresenca: candidatosUnicos.length === 1 ? candidatosUnicos[0].percentualPresenca : null,
    statusPercentual: candidatosUnicos.length === 1 ? candidatosUnicos[0].statusPercentual : '',
    frequenciasMensais: candidatosUnicos.length === 1 ? candidatosUnicos[0].frequenciasMensais || [] : [],
    percentuaisMensaisTexto: candidatosUnicos.length === 1
      ? candidatosUnicos[0].percentuaisMensaisTexto || montarTextoPercentuaisMensaisMvp1(candidatosUnicos[0].frequenciasMensais || [])
      : '',
    diarioOrigem: juntarValoresUnicos(candidatosUnicos, 'nomeArquivo'),
    arquivoUrl: candidatosUnicos.length === 1 ? candidatosUnicos[0].arquivoUrl : '',
    abaOrigem: juntarValoresUnicos(candidatosUnicos, 'abaOrigem'),
    situacaoProcessamento: situacao,
    observacoes: observacao,
    candidatos: candidatosUnicos,
    limitePercentual: candidatosUnicos.length === 1 ? candidatosUnicos[0].limitePercentual : '',
    presencas: candidatosUnicos.length === 1 ? candidatosUnicos[0].presencas : '',
    faltas: candidatosUnicos.length === 1 ? candidatosUnicos[0].faltas : '',
    faltasCompensadas: candidatosUnicos.length === 1 ? candidatosUnicos[0].faltasCompensadas || 0 : 0,
    faltasAntesCompensacao: candidatosUnicos.length === 1 ? candidatosUnicos[0].faltasAntesCompensacao || '' : '',
    percentualAntesCompensacao: candidatosUnicos.length === 1 ? candidatosUnicos[0].percentualAntesCompensacao : null,
    datasCompensadas: candidatosUnicos.length === 1 ? candidatosUnicos[0].datasCompensadas || '' : '',
    resumoCompensacoes: candidatosUnicos.length === 1 ? candidatosUnicos[0].resumoCompensacoes || '' : ''
  };
}

function consolidarRegistrosRemanejamento(candidatos) {
  if (!candidatos.length || !candidatos.some(function(candidato) {
    return ehSituacaoRemanejamento(candidato.situacaoAluno);
  })) {
    return null;
  }

  var base = candidatos[0];
  var presencas = 0;
  var faltas = 0;
  var faltasCompensadas = 0;
  var faltasAntesCompensacao = 0;
  var totalComputado = 0;
  var frequenciasMensais = consolidarFrequenciasMensaisMvp1(candidatos);

  candidatos.forEach(function(candidato) {
    presencas += Number(candidato.presencas || 0);
    faltas += Number(candidato.faltas || 0);
    faltasCompensadas += Number(candidato.faltasCompensadas || 0);
    faltasAntesCompensacao += Number(candidato.faltasAntesCompensacao || 0);
    totalComputado += Number(candidato.totalAulasComputadas || 0) ||
      (Number(candidato.presencas || 0) + Number(candidato.faltas || 0));
  });

  var total = presencas + faltas;
  if (!faltasAntesCompensacao) {
    faltasAntesCompensacao = faltas;
  }
  var totalAntesCompensacao = presencas + faltasAntesCompensacao;
  var limites = candidatos.map(function(candidato) {
    return Number(candidato.limitePercentual || 0);
  }).filter(function(limite) {
    return limite > 0;
  });
  var limitePercentual = limites.length ? Math.min.apply(null, limites) : obterLimitePercentual(base);
  var consolidado = {
    nomeAluno: base.nomeAluno,
    nomeNormalizado: base.nomeNormalizado,
    nomeNormalizadoSecundario: base.nomeNormalizadoSecundario,
    situacaoAluno: juntarValoresUnicos(candidatos, 'situacaoAluno'),
    serie: juntarValoresUnicos(candidatos, 'serie'),
    turma: juntarValoresUnicos(candidatos, 'turma'),
    percentualPresenca: total > 0 ? presencas / total : null,
    statusPercentual: '',
    frequenciasMensais: frequenciasMensais,
    percentuaisMensaisTexto: montarTextoPercentuaisMensaisMvp1(frequenciasMensais),
    presencas: presencas,
    faltas: faltas,
    totalAulasComputadas: total || totalComputado,
    faltasCompensadas: faltasCompensadas,
    faltasAntesCompensacao: faltasAntesCompensacao,
    percentualAntesCompensacao: totalAntesCompensacao > 0 ? presencas / totalAntesCompensacao : null,
    datasCompensadas: juntarValoresUnicos(candidatos, 'datasCompensadas'),
    resumoCompensacoes: juntarValoresUnicos(candidatos, 'resumoCompensacoes'),
    limitePercentual: limitePercentual,
    nomeArquivo: juntarValoresUnicos(candidatos, 'nomeArquivo'),
    arquivoId: juntarValoresUnicos(candidatos, 'arquivoId'),
    arquivoUrl: juntarValoresUnicos(candidatos, 'arquivoUrl'),
    abaOrigem: juntarValoresUnicos(candidatos, 'abaOrigem'),
    observacaoLeitura: 'Frequencia consolidada de ' + candidatos.length + ' registro(s) por remanejamento/transferencia.'
  };

  consolidado.statusPercentual = montarStatusPercentualComLimite(consolidado.percentualPresenca, consolidado.limitePercentual);
  preencherCamposMensaisMvp1(consolidado);
  confirmarConsistenciaFrequenciaMensalMvp1(
    consolidado,
    consolidado.nomeAluno + ' / remanejamento'
  );
  return consolidado;
}

function encontrarCandidatosSemelhantes(alunoEntrada, alunosDiarios) {
  var configSimilaridade = obterConfiguracaoSimilaridadeMvp2();
  var candidatos = alunosDiarios.map(function(aluno) {
    var scorePrincipal = calcularSimilaridadeNome(alunoEntrada.nomeNormalizado, aluno.nomeNormalizado);
    var scoreSecundario = calcularSimilaridadeNome(
      alunoEntrada.nomeNormalizadoSecundario,
      aluno.nomeNormalizadoSecundario
    );
    var score = Math.max(scorePrincipal, scoreSecundario);

    return {
      aluno: aluno,
      score: score
    };
  }).filter(function(item) {
    return item.score >= configSimilaridade.limiteRevisao;
  }).sort(function(a, b) {
    return b.score - a.score;
  }).slice(0, configSimilaridade.maxCandidatos);

  return candidatos.map(function(item) {
    item.aluno.scoreSimilaridade = item.score;
    return item.aluno;
  });
}

function calcularSimilaridadeNome(nome1, nome2) {
  var a = normalizarNome(nome1);
  var b = normalizarNome(nome2);

  if (!a || !b) {
    return 0;
  }

  if (a === b) {
    return 1;
  }

  var distancia = calcularDistanciaLevenshtein(a, b);
  var maior = Math.max(a.length, b.length);
  var similaridadeCaracteres = maior ? 1 - distancia / maior : 0;
  var similaridadeTokens = calcularSimilaridadeTokens(a, b);
  var similaridadeTokensFlexivel = calcularSimilaridadeTokensFlexivel(a, b);

  return Math.max(similaridadeCaracteres, similaridadeTokens, similaridadeTokensFlexivel);
}

function calcularDistanciaLevenshtein(a, b) {
  var matriz = [];
  var i;
  var j;

  for (i = 0; i <= b.length; i++) {
    matriz[i] = [i];
  }

  for (j = 0; j <= a.length; j++) {
    matriz[0][j] = j;
  }

  for (i = 1; i <= b.length; i++) {
    for (j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matriz[i][j] = matriz[i - 1][j - 1];
      } else {
        matriz[i][j] = Math.min(
          matriz[i - 1][j - 1] + 1,
          matriz[i][j - 1] + 1,
          matriz[i - 1][j] + 1
        );
      }
    }
  }

  return matriz[b.length][a.length];
}

function calcularSimilaridadeTokens(a, b) {
  var tokensA = a.split(' ').filter(Boolean);
  var tokensB = b.split(' ').filter(Boolean);
  var conjunto = {};
  var intersecao = 0;

  tokensA.forEach(function(token) {
    conjunto[token] = true;
  });

  tokensB.forEach(function(token) {
    if (conjunto[token]) {
      intersecao += 1;
    }
    conjunto[token] = true;
  });

  var uniao = Object.keys(conjunto).length;
  return uniao ? intersecao / uniao : 0;
}

function calcularSimilaridadeTokensFlexivel(a, b) {
  var tokensA = a.split(' ').filter(Boolean);
  var tokensB = b.split(' ').filter(Boolean);
  if (!tokensA.length || !tokensB.length) {
    return 0;
  }

  var scoreAB = calcularCoberturaTokensFlexivel(tokensA, tokensB);
  var scoreBA = calcularCoberturaTokensFlexivel(tokensB, tokensA);
  return Math.min(scoreAB, scoreBA) * 0.65 + Math.max(scoreAB, scoreBA) * 0.35;
}

function calcularCoberturaTokensFlexivel(origem, destino) {
  var soma = 0;
  origem.forEach(function(tokenOrigem) {
    var melhor = 0;
    destino.forEach(function(tokenDestino) {
      melhor = Math.max(melhor, pontuarTokenFlexivel(tokenOrigem, tokenDestino));
    });
    soma += melhor;
  });

  return origem.length ? soma / origem.length : 0;
}

function pontuarTokenFlexivel(a, b) {
  if (a === b) {
    return 1;
  }

  if (a.length === 1 && b.charAt(0) === a) {
    return 0.72;
  }

  if (b.length === 1 && a.charAt(0) === b) {
    return 0.72;
  }

  if (a.length >= 3 && b.length >= 3 && (a.indexOf(b) === 0 || b.indexOf(a) === 0)) {
    return 0.86;
  }

  return 0;
}

function juntarValoresUnicos(lista, chave) {
  var valores = [];
  lista.forEach(function(item) {
    var valor = item[chave];
    if (valor !== null && typeof valor !== 'undefined' && String(valor).trim() && valores.indexOf(valor) === -1) {
      valores.push(valor);
    }
  });
  return valores.join(' | ');
}

function resumirResultados(resultados) {
  var resumo = {
    total: resultados.length,
    encontrados: 0,
    naoEncontrados: 0,
    revisar: 0,
    duplicados: 0,
    dadosIncompletos: 0
  };

  resultados.forEach(function(resultado) {
    if (resultado.situacaoProcessamento === 'Encontrado') {
      resumo.encontrados += 1;
    } else if (resultado.situacaoProcessamento === 'Nao encontrado') {
      resumo.naoEncontrados += 1;
    } else {
      resumo.revisar += 1;
      if (resultado.situacaoProcessamento === 'Nome duplicado') {
        resumo.duplicados += 1;
      }
      if (resultado.situacaoProcessamento === 'Dados incompletos') {
        resumo.dadosIncompletos += 1;
      }
    }
  });

  return resumo;
}
