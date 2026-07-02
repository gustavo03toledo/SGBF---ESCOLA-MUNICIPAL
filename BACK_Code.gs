function doGet() {
  return HtmlService
    .createTemplateFromFile('PAGE_Index')
    .evaluate()
    .setTitle(CONFIG.appName);
}

function processarListaBolsaFamilia(dadosEntrada) {
  var operacaoId = dadosEntrada && dadosEntrada.operacaoId;
  iniciarOperacaoMvp1(operacaoId, 'Processamento da lista iniciado.');
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    falharOperacaoMvp1(operacaoId, 'Ja existe um processamento em andamento.');
    throw new Error('Ja existe um processamento em andamento. Aguarde finalizar antes de iniciar outro.');
  }

  try {
    var retorno = processarListaBolsaFamiliaInterno(dadosEntrada);
    concluirOperacaoMvp1(operacaoId, 'Processamento concluido.', {
      processamentoId: retorno.processamentoId,
      encontrados: retorno.resumo && retorno.resumo.encontrados,
      revisar: retorno.resumo && retorno.resumo.revisar,
      naoEncontrados: retorno.resumo && retorno.resumo.naoEncontrados
    });
    return retorno;
  } catch (erro) {
    falharOperacaoMvp1(operacaoId, 'Falha no processamento: ' + erro.message);
    throw erro;
  } finally {
    lock.releaseLock();
  }
}

function processarListaBolsaFamiliaInterno(dadosEntrada) {
  var inicio = new Date();
  var avisos = [];
  var erros = [];
  var pastaDiariosId = extrairIdDrive(dadosEntrada && dadosEntrada.pastaDiariosId) || CONFIG.pastaDiariosId;
  var anoReferencia = Number(dadosEntrada && dadosEntrada.anoReferencia) || new Date().getFullYear();
  var intervalo = criarIntervaloPeriodo(dadosEntrada && dadosEntrada.periodoId, anoReferencia);
  var operacaoId = dadosEntrada && dadosEntrada.operacaoId;

  registrarLogOperacaoMvp1(operacaoId, 'info', 'Validando banco de dados unico.');
  abrirBancoDadosExistenteMvp1();
  verificarTempoExecucaoMvp1(inicio, 'inicio');
  var periodoReferencia = montarPeriodoReferenciaMvp1(intervalo);
  registrarLogOperacaoMvp1(
    operacaoId,
    'info',
    'Periodo selecionado confirmado: ' + periodoReferencia + '. As frequencias serao filtradas somente por essas datas.'
  );

  registrarLogOperacaoMvp1(operacaoId, 'info', 'Lendo entrada do Bolsa Familia.');
  var entrada = obterAlunosEntrada(dadosEntrada, avisos);
  if (!entrada.alunos.length) {
    throw new Error('Nenhum aluno foi identificado no PDF ou no texto manual.');
  }
  registrarLogOperacaoMvp1(operacaoId, 'success', 'Entrada lida: ' + entrada.alunos.length + ' aluno(s) identificado(s).', {
    fonte: entrada.fonte
  });
  verificarTempoExecucaoMvp1(inicio, 'extracao da entrada');

  registrarLogOperacaoMvp1(operacaoId, 'info', 'Consultando indice dos diarios para ' + intervalo.nome + ' / ' + intervalo.ano + '.');
  var consultaDiarios = consultarAlunosDiariosParaProcessamentoMvp1(
    entrada.alunos,
    intervalo,
    operacaoId,
    inicio
  );
  var alunosDiarios = consultaDiarios.alunos;
  avisos = avisos.concat(consultaDiarios.avisos || []);
  var validacaoPeriodo = validarFrequenciasPeriodoSelecionadoMvp1(alunosDiarios, intervalo);
  registrarLogOperacaoMvp1(
    operacaoId,
    'success',
    'Base consultada em modo ' + consultaDiarios.modo + ': ' + alunosDiarios.length + ' registro(s) preparado(s).',
    consultaDiarios.estatisticas
  );
  registrarLogOperacaoMvp1(
    operacaoId,
    'success',
    'Verificacao do periodo concluida: frequencias restritas a ' + periodoReferencia + '.',
    validacaoPeriodo
  );
  verificarTempoExecucaoMvp1(inicio, 'consulta do banco de diarios');

  registrarLogOperacaoMvp1(operacaoId, 'info', 'Comparando nomes da lista com a base de diarios.');
  var comparacao = compararAlunos(entrada.alunos, alunosDiarios);
  anexarPeriodoAosResultadosMvp1(comparacao.resultados, intervalo);
  registrarLogOperacaoMvp1(operacaoId, 'success', 'Comparacao concluida.', comparacao.resumo);
  verificarTempoExecucaoMvp1(inicio, 'comparacao de nomes');

  var resultadoProcessamento = {
    inicio: inicio,
    fim: new Date(),
    usuario: obterUsuarioExecutor(),
    fonteEntrada: entrada.fonte,
    periodo: intervalo,
    periodoReferencia: periodoReferencia,
    pastaDiariosId: pastaDiariosId,
    alunosEntrada: entrada.alunos,
    alunosDiarios: alunosDiarios,
    resultados: comparacao.resultados,
    resumo: comparacao.resumo,
    arquivosProcessados: [],
    arquivosIgnorados: [],
    pastasIgnoradas: [],
    erros: erros,
    avisos: avisos,
    textoPdfAmostra: entrada.textoPdfAmostra || '',
    substituirCicloExistente: dadosEntrada && dadosEntrada.substituirCicloExistente === true
  };

  registrarLogOperacaoMvp1(operacaoId, 'info', 'Gravando processamento no banco de dados.');
  var bancoDados = salvarProcessamentoNoBancoDadosMvp1(resultadoProcessamento);
  registrarLogOperacaoMvp1(operacaoId, 'success', 'Processamento gravado no banco de dados.', {
    processamentoId: bancoDados.processamentoId
  });

  return {
    sucesso: true,
    planilhaId: bancoDados.id,
    planilhaUrl: bancoDados.url,
    processamentoId: bancoDados.processamentoId,
    abaCiclo: bancoDados.abaCiclo || '',
    abaCicloUrl: bancoDados.abaCicloUrl || '',
    resumo: resultadoProcessamento.resumo,
    avisos: resultadoProcessamento.avisos,
    erros: resultadoProcessamento.erros,
    fonteEntrada: entrada.fonte,
    periodoReferencia: periodoReferencia,
    quantidadeAlunosEntrada: entrada.alunos.length,
    quantidadeAlunosDiarios: alunosDiarios.length,
    modoConsultaDiarios: consultaDiarios.modo,
    estatisticasConsultaDiarios: consultaDiarios.estatisticas,
    validacaoPeriodo: validacaoPeriodo,
    quantidadeArquivosEncontrados: 0,
    quantidadeArquivosProcessados: 0
  };
}

function obterStatusBancoParaInterface(anoReferencia, pastaDiariosId) {
  return obterStatusBancoMvp1(anoReferencia, pastaDiariosId);
}

function obterPainelOperacionalParaInterface(anoReferencia, periodoId, pastaDiariosId) {
  return obterPainelOperacionalMvp1(anoReferencia, periodoId, pastaDiariosId);
}

function auditarBaseDiariosParaInterface(anoReferencia, pastaDiariosId) {
  return obterStatusBancoMvp1(anoReferencia, pastaDiariosId);
}

function prepararSistemaParaInterface(anoReferencia, periodoId, pastaDiariosId) {
  var bancoDados = obterOuCriarBancoDadosMvp1();
  verificarEstruturaBancoDadosMvp1(bancoDados, true);
  return obterPainelOperacionalMvp1(anoReferencia, periodoId, pastaDiariosId);
}

function atualizarBancoDiariosParaInterface(anoReferencia, operacaoId, pastaDiariosId) {
  return atualizarBancoDiariosMvp1(anoReferencia, null, operacaoId, false, pastaDiariosId);
}

function reiniciarBancoDiariosParaInterface(anoReferencia, operacaoId, pastaDiariosId) {
  return reiniciarBancoDiariosMvp1(anoReferencia, operacaoId, pastaDiariosId);
}

function limparBancoDadosParaInterface(operacaoId) {
  return limparBancoDadosOperacionalMvp1(operacaoId);
}

function organizarBancoDadosParaInterface() {
  var bancoDados = obterOuCriarBancoDadosMvp1();
  verificarEstruturaBancoDadosMvp1(bancoDados, true);
  return organizarAbasBancoDadosMvp1(bancoDados);
}

function obterAlunosEntrada(dadosEntrada, avisos) {
  var registros = [];
  var fonte = '';
  var textoPdf = '';

  if (dadosEntrada && dadosEntrada.pdf && dadosEntrada.pdf.conteudoBase64) {
    try {
      textoPdf = extrairTextoDoPdf(dadosEntrada.pdf);
      registros = extrairAlunosDoTextoBolsaFamilia(textoPdf);
      fonte = 'PDF';

      if (!registros.length) {
        avisos.push('O PDF foi lido, mas nenhum aluno foi identificado pelo padrao NOME:.');
      }
    } catch (erroPdf) {
      avisos.push('Falha ao extrair texto do PDF: ' + erroPdf.message);
    }
  }

  if (!registros.length && dadosEntrada && dadosEntrada.textoManual) {
    registros = extrairNomesDeTextoManual(dadosEntrada.textoManual).map(function(nome) {
      return {
        nome: nome,
        dataNascimento: '',
        nis: '',
        responsavelFamiliar: ''
      };
    });
    fonte = fonte ? fonte + ' com fallback manual' : 'Texto manual';
  }

  var alunos = registros.map(function(registro, indice) {
    var nome = registro.nome || registro;
    return {
      ordemOriginal: indice + 1,
      nome: nome,
      dataNascimento: registro.dataNascimento || '',
      nis: registro.nis || '',
      responsavelFamiliar: registro.responsavelFamiliar || '',
      nomeNormalizado: normalizarNome(nome),
      nomeNormalizadoSecundario: normalizarNomeSecundario(nome)
    };
  });

  return {
    fonte: fonte || 'Nao informada',
    alunos: alunos,
    textoPdfAmostra: CONFIG.pdf.salvarTextoBrutoNoLog && textoPdf
      ? textoPdf.substring(0, CONFIG.pdf.maxCaracteresTextoLog)
      : ''
  };
}
