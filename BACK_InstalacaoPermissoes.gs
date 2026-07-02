/**
 * Funcoes de instalacao, autorizacao e diagnostico do MVP 1.
 *
 * Execute primeiro `instalarMvp1` pelo editor do Apps Script.
 * Essa execucao forca a tela de autorizacao dos escopos usados pelo sistema.
 */

function instalarMvp1() {
  var bancoDados = obterOuCriarBancoDadosMvp1();
  var diagnostico = verificarInstalacaoMvp1();
  var pastaResultado = prepararPastaResultadosMvp1();

  diagnostico.bancoDados = {
    ok: true,
    id: bancoDados.getId(),
    nome: bancoDados.getName(),
    url: bancoDados.getUrl(),
    estrutura: verificarEstruturaBancoDadosMvp1(bancoDados, true),
    status: obterStatusBancoMvp1(new Date().getFullYear())
  };

  diagnostico.pastaResultados = {
    ok: true,
    nome: pastaResultado.getName(),
    id: pastaResultado.getId(),
    url: pastaResultado.getUrl()
  };

  Logger.log(JSON.stringify(diagnostico, null, 2));
  return diagnostico;
}

function autorizarPermissoesMvp1() {
  var resultados = [];

  resultados.push(testarPermissaoDriveAppMvp1());
  resultados.push(testarPermissaoSpreadsheetAppMvp1());
  resultados.push(testarPermissaoDocumentAppMvp1());
  resultados.push(testarServicoAvancadoDriveMvp1());

  Logger.log(JSON.stringify(resultados, null, 2));
  return resultados;
}

function verificarInstalacaoMvp1() {
  var diagnostico = {
    dataHora: new Date(),
    usuario: obterUsuarioExecutor(),
    appName: CONFIG.appName,
    pastaDiariosId: CONFIG.pastaDiariosId,
    webApp: {
      acessoManifesto: 'MYSELF',
      executeAs: 'USER_DEPLOYING'
    },
    testes: []
  };

  diagnostico.testes.push(testarPermissaoDriveAppMvp1());
  diagnostico.testes.push(testarPermissaoSpreadsheetAppMvp1());
  diagnostico.testes.push(testarPermissaoDocumentAppMvp1());
  diagnostico.testes.push(testarServicoAvancadoDriveMvp1());
  diagnostico.testes.push(testarAcessoPastaDiariosMvp1());
  diagnostico.testes.push(testarBancoDadosMvp1());

  Logger.log(JSON.stringify(diagnostico, null, 2));
  return diagnostico;
}

function prepararPastaResultadosMvp1() {
  return obterOuCriarPastaResultados(CONFIG.pastaDiariosId);
}

function prepararBancoDadosMvp1() {
  var bancoDados = obterOuCriarBancoDadosMvp1();
  var estrutura = verificarEstruturaBancoDadosMvp1(bancoDados, true);

  return {
    ok: true,
    id: bancoDados.getId(),
    nome: bancoDados.getName(),
    url: bancoDados.getUrl(),
    estrutura: estrutura
  };
}

function verificarBancoDadosMvp1() {
  var bancoDados = abrirBancoDadosExistenteMvp1();
  var estrutura = verificarEstruturaBancoDadosMvp1(bancoDados, true);

  return {
    ok: true,
    id: bancoDados.getId(),
    nome: bancoDados.getName(),
    url: bancoDados.getUrl(),
    estrutura: estrutura
  };
}

function testarBancoDadosMvp1() {
  try {
    var info = verificarBancoDadosMvp1();
    var status = obterStatusBancoMvp1(new Date().getFullYear());
    return montarResultadoTesteMvp1(
      'Banco de dados',
      true,
      'Banco validado: ' + info.url + '. Registros de diarios/alunos: ' + status.totalRegistrosAlunosDiarios
    );
  } catch (erro) {
    return montarResultadoTesteMvp1(
      'Banco de dados',
      false,
      'Falha no banco de dados: ' + erro.message
    );
  }
}

function testarPermissaoDriveAppMvp1() {
  try {
    var pasta = DriveApp.getFolderById(CONFIG.pastaDiariosId);
    return montarResultadoTesteMvp1(
      'DriveApp',
      true,
      'Acesso a pasta dos diarios confirmado: ' + pasta.getName()
    );
  } catch (erro) {
    return montarResultadoTesteMvp1(
      'DriveApp',
      false,
      'Falha ao acessar a pasta dos diarios: ' + erro.message
    );
  }
}

function testarPermissaoSpreadsheetAppMvp1() {
  var arquivo = null;

  try {
    var spreadsheet = SpreadsheetApp.create('TEMP_AUTORIZACAO_SHEETS_MVP1');
    arquivo = DriveApp.getFileById(spreadsheet.getId());

    return montarResultadoTesteMvp1(
      'SpreadsheetApp',
      true,
      'Permissao de criar/editar planilhas confirmada.'
    );
  } catch (erro) {
    return montarResultadoTesteMvp1(
      'SpreadsheetApp',
      false,
      'Falha ao testar permissao de planilhas: ' + erro.message
    );
  } finally {
    if (arquivo) {
      try {
        arquivo.setTrashed(true);
      } catch (erroLimpeza) {
        Logger.log('Nao foi possivel remover planilha temporaria: ' + erroLimpeza.message);
      }
    }
  }
}

function testarPermissaoDocumentAppMvp1() {
  var arquivo = null;

  try {
    var doc = DocumentApp.create('TEMP_AUTORIZACAO_DOCS_MVP1');
    doc.getBody().appendParagraph('Teste de autorizacao do MVP 1.');
    doc.saveAndClose();

    arquivo = DriveApp.getFileById(doc.getId());

    return montarResultadoTesteMvp1(
      'DocumentApp',
      true,
      'Permissao de criar/ler documentos confirmada.'
    );
  } catch (erro) {
    return montarResultadoTesteMvp1(
      'DocumentApp',
      false,
      'Falha ao testar permissao de documentos: ' + erro.message
    );
  } finally {
    if (arquivo) {
      try {
        arquivo.setTrashed(true);
      } catch (erroLimpeza) {
        Logger.log('Nao foi possivel remover documento temporario: ' + erroLimpeza.message);
      }
    }
  }
}

function testarServicoAvancadoDriveMvp1() {
  try {
    if (typeof Drive === 'undefined' || !Drive.Files) {
      return montarResultadoTesteMvp1(
        'Drive API avancada',
        false,
        'Servico avancado do Drive nao esta ativo no Apps Script.'
      );
    }

    var pasta = Drive.Files.get(CONFIG.pastaDiariosId);
    return montarResultadoTesteMvp1(
      'Drive API avancada',
      true,
      'Drive API avancada ativa. Pasta encontrada: ' + pasta.title
    );
  } catch (erro) {
    return montarResultadoTesteMvp1(
      'Drive API avancada',
      false,
      'Falha no servico avancado do Drive ou na Drive API: ' + erro.message
    );
  }
}

function testarAcessoPastaDiariosMvp1() {
  try {
    var pasta = DriveApp.getFolderById(CONFIG.pastaDiariosId);
    var arquivos = pasta.getFiles();
    var contador = 0;

    while (arquivos.hasNext() && contador < 5) {
      arquivos.next();
      contador += 1;
    }

    return montarResultadoTesteMvp1(
      'Pasta dos diarios',
      true,
      'Pasta acessivel. Amostra de arquivos na raiz: ' + contador
    );
  } catch (erro) {
    return montarResultadoTesteMvp1(
      'Pasta dos diarios',
      false,
      'Falha ao ler a pasta dos diarios: ' + erro.message
    );
  }
}

function abrirLinksConfiguracaoMvp1() {
  var links = {
    appsScript: CONFIG.appsScriptUrl || '',
    webApp: CONFIG.webAppUrl || '',
    appsScriptApi: 'https://script.google.com/home/usersettings'
  };

  try {
    links.bancoDados = abrirBancoDadosExistenteMvp1().getUrl();
  } catch (erro) {
    links.bancoDados = 'Execute instalarMvp1 para criar o banco de dados.';
  }

  return links;
}

function montarResultadoTesteMvp1(nome, ok, mensagem) {
  return {
    nome: nome,
    ok: ok,
    mensagem: mensagem
  };
}
