function iniciarOperacaoMvp1(operacaoId, titulo) {
  var estado = {
    id: operacaoId || Utilities.getUuid(),
    titulo: titulo || 'Operacao',
    status: 'EM_ANDAMENTO',
    inicio: new Date().toISOString(),
    atualizadoEm: new Date().toISOString(),
    logs: []
  };

  salvarEstadoOperacaoMvp1(adicionarLogEstadoOperacaoMvp1(estado, 'info', titulo || 'Operacao iniciada.'));
  return estado.id;
}

function registrarLogOperacaoMvp1(operacaoId, nivel, mensagem, dados) {
  if (!operacaoId) {
    return;
  }

  var estado = obterEstadoOperacaoMvp1(operacaoId) || {
    id: operacaoId,
    titulo: 'Operacao',
    status: 'EM_ANDAMENTO',
    inicio: new Date().toISOString(),
    logs: []
  };

  estado = adicionarLogEstadoOperacaoMvp1(estado, nivel || 'info', mensagem, dados);
  salvarEstadoOperacaoMvp1(estado);
}

function concluirOperacaoMvp1(operacaoId, mensagem, dados) {
  if (!operacaoId) {
    return;
  }

  var estado = obterEstadoOperacaoMvp1(operacaoId) || {
    id: operacaoId,
    titulo: 'Operacao',
    inicio: new Date().toISOString(),
    logs: []
  };

  estado.status = 'CONCLUIDO';
  estado = adicionarLogEstadoOperacaoMvp1(estado, 'success', mensagem || 'Operacao concluida.', dados);
  salvarEstadoOperacaoMvp1(estado);
}

function falharOperacaoMvp1(operacaoId, mensagem, dados) {
  if (!operacaoId) {
    return;
  }

  var estado = obterEstadoOperacaoMvp1(operacaoId) || {
    id: operacaoId,
    titulo: 'Operacao',
    inicio: new Date().toISOString(),
    logs: []
  };

  estado.status = 'ERRO';
  estado = adicionarLogEstadoOperacaoMvp1(estado, 'error', mensagem || 'Operacao interrompida.', dados);
  salvarEstadoOperacaoMvp1(estado);
}

function obterProgressoOperacaoParaInterface(operacaoId) {
  if (!operacaoId) {
    return {
      status: 'SEM_OPERACAO',
      logs: []
    };
  }

  return obterEstadoOperacaoMvp1(operacaoId) || {
    id: operacaoId,
    status: 'NAO_ENCONTRADA',
    logs: []
  };
}

function adicionarLogEstadoOperacaoMvp1(estado, nivel, mensagem, dados) {
  var logs = estado.logs || [];

  logs.push({
    hora: Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'HH:mm:ss'),
    nivel: nivel || 'info',
    mensagem: mensagem || '',
    dados: dados || null
  });

  estado.logs = logs.slice(-120);
  estado.atualizadoEm = new Date().toISOString();
  return estado;
}

function obterEstadoOperacaoMvp1(operacaoId) {
  var texto = CacheService.getScriptCache().get(obterChaveOperacaoMvp1(operacaoId));
  if (!texto) {
    return null;
  }

  try {
    return JSON.parse(texto);
  } catch (erro) {
    return null;
  }
}

function salvarEstadoOperacaoMvp1(estado) {
  CacheService
    .getScriptCache()
    .put(obterChaveOperacaoMvp1(estado.id), JSON.stringify(estado), 21600);
}

function obterChaveOperacaoMvp1(operacaoId) {
  return 'MVP1_OPERACAO_' + operacaoId;
}
