function normalizarTexto(valor) {
  return String(valor || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^\w\s]/g, ' ')
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizarNome(nome) {
  return normalizarTexto(nome);
}

function normalizarNomeSecundario(nome) {
  var conectores = {
    DE: true,
    DA: true,
    DO: true,
    DOS: true,
    DAS: true,
    E: true
  };

  return normalizarNome(nome)
    .split(' ')
    .filter(function(parte) {
      return parte && !conectores[parte];
    })
    .join(' ');
}

function formatarTurmaCompleta(serie, turma) {
  var serieTexto = normalizarTexto(serie);
  var turmaTexto = normalizarTexto(turma);

  if (!serieTexto) {
    return turmaTexto;
  }

  if (!turmaTexto) {
    return serieTexto;
  }

  if (turmaTexto.indexOf(serieTexto) !== -1) {
    return turmaTexto;
  }

  return serieTexto + ' ' + turmaTexto;
}

function extrairIdDrive(valor) {
  var texto = String(valor || '').trim();
  var match = texto.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  if (match) {
    return match[1];
  }

  match = texto.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (match) {
    return match[1];
  }

  match = texto.match(/^[a-zA-Z0-9_-]{10,}$/);
  if (match) {
    return texto;
  }

  return texto;
}

function textoContemTermo(texto, termos) {
  var normalizado = normalizarTexto(texto);
  return termos.some(function(termo) {
    return normalizado.indexOf(normalizarTexto(termo)) !== -1;
  });
}

function dataSemHorario(data) {
  return new Date(data.getFullYear(), data.getMonth(), data.getDate());
}

function dataDentroDoPeriodo(data, intervalo) {
  var alvo = dataSemHorario(data).getTime();
  return alvo >= dataSemHorario(intervalo.inicio).getTime() &&
    alvo <= dataSemHorario(intervalo.fim).getTime();
}

function parseDataCabecalho(valor, texto, anoReferencia) {
  if (Object.prototype.toString.call(valor) === '[object Date]' && !isNaN(valor.getTime())) {
    return dataSemHorario(valor);
  }

  if (typeof valor === 'number' && valor >= 30000 && valor <= 80000) {
    var baseExcel = new Date(1899, 11, 30);
    baseExcel.setDate(baseExcel.getDate() + Math.floor(valor));
    return dataSemHorario(baseExcel);
  }

  var bruto = String(texto || valor || '').trim();
  if (!bruto) {
    return null;
  }

  var match = bruto.match(/\b(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{2,4}))?\b/);
  if (!match) {
    return null;
  }

  var dia = Number(match[1]);
  var mes = Number(match[2]);
  var ano = match[3] ? Number(match[3]) : Number(anoReferencia);
  if (ano < 100) {
    ano += 2000;
  }

  // Textos de cabecalho sao tratados sempre como dia/mes/ano.
  // Padroes mes/dia/ano, como 04/27/2026, nao devem ser reinterpretados.
  if (dia < 1 || dia > 31 || mes < 1 || mes > 12 || !ano) {
    return null;
  }

  var data = new Date(ano, mes - 1, dia);
  if (
    data.getFullYear() !== ano ||
    data.getMonth() !== mes - 1 ||
    data.getDate() !== dia
  ) {
    return null;
  }

  return data;
}

function ehValorVazio(valor) {
  return valor === '' || valor === null || typeof valor === 'undefined';
}

function ehValidacaoCheckboxMvp1(validacao) {
  try {
    return !!(
      validacao &&
      validacao.getCriteriaType &&
      typeof SpreadsheetApp !== 'undefined' &&
      validacao.getCriteriaType() === SpreadsheetApp.DataValidationCriteria.CHECKBOX
    );
  } catch (erro) {
    return false;
  }
}

function interpretarFrequenciaMvp1(valor, validacao) {
  if (ehValidacaoCheckboxMvp1(validacao)) {
    return ehCheckboxMarcadoMvp1(valor, validacao) ? 'PRESENCA' : 'FALTA';
  }

  if (ehValorVazio(valor)) {
    return '';
  }

  if (valor === true || valor === false) {
    return '';
  }

  var texto = normalizarTexto(valor);
  if (['P', 'PRESENTE', 'PRESENCA', 'SIM', 'S', '1', 'X'].indexOf(texto) !== -1) {
    return 'PRESENCA';
  }
  if (['F', 'FALTA', 'AUSENTE', 'NAO', 'N', '0'].indexOf(texto) !== -1) {
    return 'FALTA';
  }

  return '';
}

function ehCheckboxMarcadoMvp1(valor, validacao) {
  if (valor === true) {
    return true;
  }

  try {
    var criterios = validacao && validacao.getCriteriaValues ? validacao.getCriteriaValues() : [];
    var valorMarcado = criterios && criterios.length ? criterios[0] : null;
    return !ehValorVazio(valorMarcado) && normalizarTexto(valor) === normalizarTexto(valorMarcado);
  } catch (erro) {
    return false;
  }
}

function ehPresenca(valor, validacao) {
  return interpretarFrequenciaMvp1(valor, validacao) === 'PRESENCA';
}

function ehFalta(valor, validacao) {
  return interpretarFrequenciaMvp1(valor, validacao) === 'FALTA';
}

function formatarPercentualDecimal(valor) {
  if (valor === null || typeof valor === 'undefined' || isNaN(valor)) {
    return '';
  }

  return valor;
}

function formatarPercentualTexto(valor) {
  if (valor === null || typeof valor === 'undefined' || isNaN(valor)) {
    return '';
  }

  return Utilities.formatString('%.2f%%', valor * 100).replace('.', ',');
}

function formatarDataHoraParaNome(data) {
  var d = data || new Date();
  var partes = [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0')
  ];
  var horas = [
    String(d.getHours()).padStart(2, '0'),
    String(d.getMinutes()).padStart(2, '0')
  ];

  return partes.join('-') + ' ' + horas.join('h');
}

function formatarDataCurtaMvp1(data) {
  if (!data) {
    return '';
  }

  return Utilities.formatDate(data, Session.getScriptTimeZone(), 'dd/MM/yyyy');
}

function montarPeriodoReferenciaMvp1(intervalo) {
  return intervalo.nome +
    ' / ' +
    intervalo.ano +
    ' (' +
    formatarDataCurtaMvp1(intervalo.inicio) +
    ' a ' +
    formatarDataCurtaMvp1(intervalo.fim) +
    ')';
}

function obterNomeMesMvp1(numeroMes) {
  var nomes = [
    'Janeiro',
    'Fevereiro',
    'Marco',
    'Abril',
    'Maio',
    'Junho',
    'Julho',
    'Agosto',
    'Setembro',
    'Outubro',
    'Novembro',
    'Dezembro'
  ];

  return nomes[Number(numeroMes || 0) - 1] || '';
}

function montarChaveMesMvp1(ano, mes) {
  return String(ano) + '-' + String(mes).padStart(2, '0');
}

function obterMesesDoIntervaloMvp1(intervalo) {
  var meses = [];
  var cursor = new Date(intervalo.inicio.getFullYear(), intervalo.inicio.getMonth(), 1);
  var fim = new Date(intervalo.fim.getFullYear(), intervalo.fim.getMonth(), 1);

  while (cursor.getTime() <= fim.getTime()) {
    var mes = cursor.getMonth() + 1;
    var ano = cursor.getFullYear();
    var nome = obterNomeMesMvp1(mes);
    meses.push({
      indice: meses.length + 1,
      ano: ano,
      mes: mes,
      nome: nome,
      chave: montarChaveMesMvp1(ano, mes),
      rotulo: nome + '/' + ano
    });
    cursor = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1);
  }

  return meses;
}

function inicializarFrequenciasMensaisMvp1(intervalo) {
  return obterMesesDoIntervaloMvp1(intervalo).map(function(mes) {
    return {
      indice: mes.indice,
      ano: mes.ano,
      mes: mes.mes,
      nome: mes.nome,
      chave: mes.chave,
      rotulo: mes.rotulo,
      presencas: 0,
      faltas: 0,
      faltasCompensadas: 0,
      totalAulas: 0,
      percentualPresenca: null
    };
  });
}

function obterFrequenciaMensalPorDataMvp1(frequenciasMensais, data) {
  if (!data) {
    return null;
  }

  var chave = montarChaveMesMvp1(data.getFullYear(), data.getMonth() + 1);
  for (var i = 0; i < (frequenciasMensais || []).length; i++) {
    if (frequenciasMensais[i].chave === chave) {
      return frequenciasMensais[i];
    }
  }

  return null;
}

function finalizarFrequenciasMensaisMvp1(frequenciasMensais) {
  (frequenciasMensais || []).forEach(function(mes) {
    mes.presencas = Number(mes.presencas || 0);
    mes.faltas = Number(mes.faltas || 0);
    mes.faltasCompensadas = Number(mes.faltasCompensadas || 0);
    mes.totalAulas = mes.presencas + mes.faltas;
    mes.percentualPresenca = mes.totalAulas > 0
      ? mes.presencas / mes.totalAulas
      : null;
  });

  return frequenciasMensais || [];
}

function normalizarFrequenciasMensaisMvp1(frequenciasMensais, intervalo) {
  var base = intervalo
    ? inicializarFrequenciasMensaisMvp1(intervalo)
    : [];
  var porChave = {};

  base.forEach(function(mes) {
    porChave[mes.chave] = mes;
  });

  (frequenciasMensais || []).forEach(function(item, index) {
    var chave = item.chave || montarChaveMesMvp1(
      item.ano || (intervalo && intervalo.ano) || new Date().getFullYear(),
      item.mes || (base[index] && base[index].mes) || index + 1
    );
    if (!porChave[chave]) {
      porChave[chave] = {
        indice: base.length + 1,
        ano: item.ano || '',
        mes: item.mes || '',
        nome: item.nome || '',
        chave: chave,
        rotulo: item.rotulo || item.nome || chave,
        presencas: 0,
        faltas: 0,
        faltasCompensadas: 0,
        totalAulas: 0,
        percentualPresenca: null
      };
      base.push(porChave[chave]);
    }

    porChave[chave].presencas = Number(item.presencas || 0);
    porChave[chave].faltas = Number(item.faltas || 0);
    porChave[chave].faltasCompensadas = Number(item.faltasCompensadas || 0);
    porChave[chave].totalAulas = Number(item.totalAulas || 0) ||
      (Number(item.presencas || 0) + Number(item.faltas || 0));
    porChave[chave].percentualPresenca =
      item.percentualPresenca === '' ||
      item.percentualPresenca === null ||
      typeof item.percentualPresenca === 'undefined'
        ? null
        : Number(item.percentualPresenca);
  });

  return finalizarFrequenciasMensaisMvp1(base);
}

function consolidarFrequenciasMensaisMvp1(grupo) {
  var porChave = {};
  var ordem = [];

  (grupo || []).forEach(function(item) {
    (item.frequenciasMensais || []).forEach(function(mes) {
      if (!mes || !mes.chave) {
        return;
      }

      if (!porChave[mes.chave]) {
        porChave[mes.chave] = {
          indice: ordem.length + 1,
          ano: mes.ano,
          mes: mes.mes,
          nome: mes.nome,
          chave: mes.chave,
          rotulo: mes.rotulo,
          presencas: 0,
          faltas: 0,
          faltasCompensadas: 0,
          totalAulas: 0,
          percentualPresenca: null
        };
        ordem.push(mes.chave);
      }

      porChave[mes.chave].presencas += Number(mes.presencas || 0);
      porChave[mes.chave].faltas += Number(mes.faltas || 0);
      porChave[mes.chave].faltasCompensadas += Number(mes.faltasCompensadas || 0);
    });
  });

  return finalizarFrequenciasMensaisMvp1(ordem.map(function(chave) {
    return porChave[chave];
  }));
}

function preencherCamposMensaisMvp1(registro, intervalo) {
  var frequencias = normalizarFrequenciasMensaisMvp1(registro.frequenciasMensais, intervalo);
  registro.frequenciasMensais = frequencias;

  for (var i = 0; i < 2; i++) {
    var mes = frequencias[i] || {};
    registro['mes' + (i + 1)] = mes.rotulo || '';
    registro['percentualMes' + (i + 1)] = mes.percentualPresenca;
    registro['presencasMes' + (i + 1)] = mes.presencas || 0;
    registro['faltasMes' + (i + 1)] = mes.faltas || 0;
    registro['faltasCompensadasMes' + (i + 1)] = mes.faltasCompensadas || 0;
  }

  registro.percentuaisMensaisTexto = montarTextoPercentuaisMensaisMvp1(frequencias);
  return registro;
}

function montarTextoPercentuaisMensaisMvp1(frequenciasMensais) {
  return (frequenciasMensais || []).map(function(mes) {
    var percentual = formatarPercentualTexto(mes.percentualPresenca);
    return mes.rotulo && percentual ? mes.rotulo + ': ' + percentual : '';
  }).filter(Boolean).join(' | ');
}

function montarCamposMensaisLinhaMvp1(registro, intervalo) {
  preencherCamposMensaisMvp1(registro, intervalo);
  return [
    registro.mes1 || '',
    formatarPercentualDecimal(registro.percentualMes1),
    Number(registro.presencasMes1 || 0),
    Number(registro.faltasMes1 || 0),
    Number(registro.faltasCompensadasMes1 || 0),
    registro.mes2 || '',
    formatarPercentualDecimal(registro.percentualMes2),
    Number(registro.presencasMes2 || 0),
    Number(registro.faltasMes2 || 0),
    Number(registro.faltasCompensadasMes2 || 0),
    registro.percentuaisMensaisTexto || ''
  ];
}

function validarConsistenciaFrequenciaMensalMvp1(registro) {
  var frequencias = registro.frequenciasMensais || [];
  var somaPresencas = 0;
  var somaFaltas = 0;
  var inconsistencias = [];

  frequencias.forEach(function(mes) {
    var presencas = Number(mes.presencas || 0);
    var faltas = Number(mes.faltas || 0);
    var total = presencas + faltas;
    somaPresencas += presencas;
    somaFaltas += faltas;

    var esperado = total > 0 ? presencas / total : null;
    var atual = mes.percentualPresenca;
    if (
      esperado !== null &&
      atual !== null &&
      typeof atual !== 'undefined' &&
      Math.abs(Number(atual) - esperado) > 0.000001
    ) {
      inconsistencias.push('Percentual mensal divergente em ' + (mes.rotulo || mes.chave || 'mes') + '.');
    }
  });

  var presencasRegistro = Number(registro.presencas || 0);
  var faltasRegistro = Number(registro.faltas || 0);
  if (frequencias.length && (somaPresencas !== presencasRegistro || somaFaltas !== faltasRegistro)) {
    inconsistencias.push(
      'Soma mensal nao bate com total do registro: mensal ' +
      somaPresencas +
      '/' +
      somaFaltas +
      ', total ' +
      presencasRegistro +
      '/' +
      faltasRegistro +
      '.'
    );
  }

  return {
    ok: inconsistencias.length === 0,
    inconsistencias: inconsistencias
  };
}

function confirmarConsistenciaFrequenciaMensalMvp1(registro, contexto) {
  var validacao = validarConsistenciaFrequenciaMensalMvp1(registro);
  if (!validacao.ok) {
    throw new Error(
      'Falha na validacao do calculo mensal de frequencia' +
      (contexto ? ' em ' + contexto : '') +
      ': ' +
      validacao.inconsistencias.join(' ')
    );
  }
  return validacao;
}

function anexarPeriodoAosResultadosMvp1(resultados, intervalo) {
  var periodoReferencia = montarPeriodoReferenciaMvp1(intervalo);

  resultados.forEach(function(resultado) {
    resultado.periodoId = intervalo.id;
    resultado.periodoNome = intervalo.nome;
    resultado.periodoReferencia = periodoReferencia;
    resultado.anoReferencia = intervalo.ano;
    resultado.periodoInicio = formatarDataCurtaMvp1(intervalo.inicio);
    resultado.periodoFim = formatarDataCurtaMvp1(intervalo.fim);
    preencherCamposMensaisMvp1(resultado, intervalo);
  });

  return resultados;
}

function validarFrequenciasPeriodoSelecionadoMvp1(alunosDiarios, intervalo) {
  var inconsistencias = [];
  var totalComDatas = 0;
  var totalSemDatas = 0;

  (alunosDiarios || []).forEach(function(aluno) {
    if (aluno.periodoId && String(aluno.periodoId) !== String(intervalo.id)) {
      inconsistencias.push('Periodo divergente em ' + (aluno.nomeAluno || 'aluno sem nome') + '.');
    }

    if (aluno.ano && Number(aluno.ano) !== Number(intervalo.ano)) {
      inconsistencias.push('Ano divergente em ' + (aluno.nomeAluno || 'aluno sem nome') + '.');
    }

    var datas = normalizarDatasConsideradasMvp1(aluno.datasConsideradas);
    if (!datas.length) {
      totalSemDatas += 1;
      return;
    }

    totalComDatas += 1;
    datas.forEach(function(data) {
      if (!dataDentroDoPeriodo(data, intervalo)) {
        inconsistencias.push(
          'Data fora do periodo em ' +
          (aluno.nomeAluno || 'aluno sem nome') +
          ': ' +
          formatarDataCurtaMvp1(data)
        );
      }
    });
  });

  if (inconsistencias.length) {
    throw new Error(
      'Verificacao de periodo falhou. O calculo trouxe frequencias fora de ' +
      montarPeriodoReferenciaMvp1(intervalo) +
      ': ' +
      inconsistencias.slice(0, 5).join(' | ')
    );
  }

  return {
    periodoId: intervalo.id,
    ano: intervalo.ano,
    registrosVerificados: (alunosDiarios || []).length,
    registrosComDatasConsideradas: totalComDatas,
    registrosSemDatasConsideradas: totalSemDatas,
    periodoReferencia: montarPeriodoReferenciaMvp1(intervalo)
  };
}

function normalizarDatasConsideradasMvp1(datasConsideradas) {
  var valores = Array.isArray(datasConsideradas)
    ? datasConsideradas
    : String(datasConsideradas || '').split(',');

  return valores.map(function(valor) {
    return parseDataBrasileiraMvp1(String(valor || '').trim());
  }).filter(function(data) {
    return data;
  });
}

function parseDataBrasileiraMvp1(texto) {
  var match = String(texto || '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) {
    return null;
  }

  return new Date(Number(match[3]), Number(match[2]) - 1, Number(match[1]));
}

function deduplicarPorChave(lista, obterChave) {
  var vistos = {};
  var resultado = [];
  lista.forEach(function(item) {
    var chave = obterChave(item);
    if (!chave || vistos[chave]) {
      return;
    }
    vistos[chave] = true;
    resultado.push(item);
  });
  return resultado;
}

function ordenarTexto(a, b) {
  return String(a || '').localeCompare(String(b || ''), 'pt-BR');
}

function obterUsuarioExecutor() {
  try {
    return Session.getActiveUser().getEmail() || '';
  } catch (erro) {
    return '';
  }
}

function normalizarNomeAba(nomeAba) {
  return normalizarTexto(nomeAba)
    .replace(/^([1-4])\s*O\s+BIMESTRE$/, '$1 BIMESTRE')
    .replace(/^([1-4])\s+BIMESTRE$/, '$1 BIMESTRE');
}

function ehAbaValida(nomeAba) {
  var alvo = normalizarNomeAba(nomeAba);
  var abaBimestral = CONFIG.abasValidas.some(function(nomeValido) {
    return normalizarNomeAba(nomeValido) === alvo;
  });

  return abaBimestral || obterNumerosMesesAbaMvp1(nomeAba).length > 0;
}

function obterNumeroBimestreAbaMvp1(nomeAba) {
  var alvo = normalizarNomeAba(nomeAba);
  var match = alvo.match(/^([1-4]) BIMESTRE$/);
  return match ? Number(match[1]) : null;
}

function obterNumerosMesesAbaMvp1(nomeAba) {
  var alvo = normalizarTexto(nomeAba);
  var aliasesMeses = {
    1: ['JANEIRO', 'JAN'],
    2: ['FEVEREIRO', 'FEV'],
    3: ['MARCO', 'MAR O', 'MAR'],
    4: ['ABRIL', 'ABR'],
    5: ['MAIO', 'MAI'],
    6: ['JUNHO', 'JUN'],
    7: ['JULHO', 'JUL'],
    8: ['AGOSTO', 'AGO'],
    9: ['SETEMBRO', 'SET'],
    10: ['OUTUBRO', 'OUT'],
    11: ['NOVEMBRO', 'NOV'],
    12: ['DEZEMBRO', 'DEZ']
  };
  var encontrados = {};

  Object.keys(aliasesMeses).forEach(function(mes) {
    aliasesMeses[mes].forEach(function(alias) {
      var termo = normalizarTexto(alias);
      var regex = new RegExp('(^|\\s)' + termo + '(\\s|$)');
      if (regex.test(alvo)) {
        encontrados[mes] = true;
      }
    });
  });

  return Object.keys(encontrados).map(function(mes) {
    return Number(mes);
  });
}

function obterBimestresPrevistosPeriodoMvp1(intervalo) {
  var porPeriodo = {
    FEV_MAR: [1],
    ABR_MAI: [1, 2],
    JUN_JUL: [2, 3],
    AGO_SET: [3],
    OUT_NOV: [4]
  };

  if (intervalo && porPeriodo[intervalo.id]) {
    return porPeriodo[intervalo.id].slice();
  }

  if (!intervalo || !intervalo.inicio || !intervalo.fim) {
    return [1, 2, 3, 4];
  }

  var inicioMes = intervalo.inicio.getMonth() + 1;
  var fimMes = intervalo.fim.getMonth() + 1;
  var encontrados = {};
  for (var mes = inicioMes; mes <= fimMes; mes++) {
    var bimestre = mes <= 4 ? 1 : mes <= 6 ? 2 : mes <= 9 ? 3 : 4;
    encontrados[bimestre] = true;
  }

  return Object.keys(encontrados).map(function(valor) {
    return Number(valor);
  });
}

function obterMesesPrevistosPeriodoMvp1(intervalo) {
  if (!intervalo || !intervalo.inicio || !intervalo.fim) {
    return [];
  }

  var meses = {};
  var atual = new Date(intervalo.inicio.getFullYear(), intervalo.inicio.getMonth(), 1);
  var fim = new Date(intervalo.fim.getFullYear(), intervalo.fim.getMonth(), 1);

  while (atual.getTime() <= fim.getTime()) {
    meses[atual.getMonth() + 1] = true;
    atual.setMonth(atual.getMonth() + 1);
  }

  return Object.keys(meses).map(function(valor) {
    return Number(valor);
  });
}

function abaEstaNoCicloBolsaMvp1(nomeAba, intervalo) {
  var mesesAba = obterNumerosMesesAbaMvp1(nomeAba);
  if (mesesAba.length) {
    var mesesPeriodo = obterMesesPrevistosPeriodoMvp1(intervalo);
    if (!mesesPeriodo.length) {
      return true;
    }
    return mesesAba.some(function(mes) {
      return mesesPeriodo.indexOf(mes) !== -1;
    });
  }

  var numeroBimestre = obterNumeroBimestreAbaMvp1(nomeAba);
  if (!numeroBimestre) {
    return true;
  }

  return obterBimestresPrevistosPeriodoMvp1(intervalo).indexOf(numeroBimestre) !== -1;
}

function ehAbaIgnorada(nomeAba) {
  var alvo = normalizarNomeAba(nomeAba);
  return CONFIG.abasIgnoradas.some(function(nomeIgnorado) {
    return normalizarNomeAba(nomeIgnorado) === alvo;
  });
}

function isEducacaoInfantil(registro) {
  var texto = [
    registro.serie,
    registro.turma,
    registro.nomeArquivo
  ].join(' ');

  return textoContemTermo(texto, CONFIG.termosEducacaoInfantil);
}

function ehSituacaoRemanejamento(situacao) {
  return textoContemTermo(situacao, [
    'REMA',
    'REMANEJ',
    'TRANSFERIDO',
    'TRANSFERENCIA'
  ]);
}

function obterLimitePercentual(registro) {
  return isEducacaoInfantil(registro)
    ? CONFIG.limitesPercentual.educacaoInfantil
    : CONFIG.limitesPercentual.padrao;
}

function montarStatusPercentual(percentual, registro) {
  if (percentual === null || typeof percentual === 'undefined' || isNaN(percentual)) {
    return '';
  }

  var limite = obterLimitePercentual(registro);
  return percentual * 100 >= limite ? 'OK' : 'Abaixo do limite';
}

function montarStatusPercentualComLimite(percentual, limite) {
  if (percentual === null || typeof percentual === 'undefined' || isNaN(percentual)) {
    return '';
  }

  return percentual * 100 >= Number(limite || CONFIG.limitesPercentual.padrao)
    ? 'OK'
    : 'Abaixo do limite';
}

function juntarSemVazios(partes, separador) {
  return partes.filter(function(parte) {
    return String(parte || '').trim() !== '';
  }).join(separador || ' | ');
}

function verificarTempoExecucaoMvp1(inicio, etapa) {
  var limite = CONFIG.execucao && CONFIG.execucao.maxMillis
    ? CONFIG.execucao.maxMillis
    : 330000;
  var decorrido = new Date().getTime() - inicio.getTime();

  if (decorrido > limite) {
    throw new Error(
      'Processamento interrompido por tempo limite na etapa "' +
      etapa +
      '". Tente novamente com menos arquivos ou valide a pasta dos diarios.'
    );
  }
}
