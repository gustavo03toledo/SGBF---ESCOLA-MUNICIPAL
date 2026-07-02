function extrairTextoDoPdf(arquivoPdf) {
  if (typeof Drive === 'undefined' || !Drive.Files) {
    throw new Error('Ative o servico avancado do Drive no Apps Script para extrair PDF.');
  }

  var blob = criarBlobPdf(arquivoPdf);
  var nomeTemporario = CONFIG.pdf.nomeTemporarioPrefixo + formatarDataHoraParaNome(new Date());
  var arquivoDoc = null;

  try {
    arquivoDoc = Drive.Files.insert(
      {
        title: nomeTemporario,
        mimeType: MimeType.GOOGLE_DOCS
      },
      blob,
      {
        ocr: false,
        convert: true
      }
    );

    var doc = DocumentApp.openById(arquivoDoc.id);
    return doc.getBody().getText();
  } finally {
    if (arquivoDoc && arquivoDoc.id) {
      try {
        DriveApp.getFileById(arquivoDoc.id).setTrashed(true);
      } catch (erroLimpeza) {
        Logger.log('Nao foi possivel remover documento temporario: ' + erroLimpeza.message);
      }
    }
  }
}

function criarBlobPdf(arquivoPdf) {
  if (!arquivoPdf || !arquivoPdf.conteudoBase64) {
    throw new Error('Arquivo PDF nao informado.');
  }

  var conteudo = String(arquivoPdf.conteudoBase64).replace(/^data:.*;base64,/, '');
  var bytes = Utilities.base64Decode(conteudo);
  var nome = arquivoPdf.nome || 'formulario-bolsa-familia.pdf';
  var mimeType = arquivoPdf.mimeType || MimeType.PDF;

  return Utilities.newBlob(bytes, mimeType, nome);
}

function extrairAlunosDoTextoBolsaFamilia(textoPdf) {
  var texto = normalizarTextoPdfParaCampos(textoPdf);
  var posicoes = [];
  var regexNome = /\bNOME\s*:/gi;
  var match;

  while ((match = regexNome.exec(texto)) !== null) {
    posicoes.push({
      inicioRotulo: match.index,
      inicioValor: regexNome.lastIndex
    });
  }

  var alunos = [];
  posicoes.forEach(function(posicao, indice) {
    var fim = indice + 1 < posicoes.length ? posicoes[indice + 1].inicioRotulo : texto.length;
    var bloco = texto.substring(posicao.inicioValor, fim);
    var nome = limparLinhaNomePdf(extrairValorAteProximoRotuloPdf(bloco));

    if (!nome || !linhaPareceNomeAluno(nome)) {
      return;
    }

    alunos.push({
      nome: nome,
      dataNascimento: limparCampoPdf(extrairCampoRotuladoPdf(bloco, /(?:DT\.?\s*NASC\.?|DATA\s+DE\s+NASCIMENTO)\s*:/i, true)),
      nis: limparCampoPdf(extrairCampoRotuladoPdf(bloco, /\bNIS\s*:/i, true)),
      responsavelFamiliar: limparCampoPdf(extrairCampoRotuladoPdf(bloco, /RESPONS[AÁ]VEL\s+FAMILIAR\s*:/i, true))
    });
  });

  return deduplicarPorChave(alunos, function(aluno) {
    return normalizarNome(aluno.nome) + '|' + normalizarTexto(aluno.nis);
  });
}

function extrairNomesDoTextoBolsaFamilia(textoPdf) {
  return extrairAlunosDoTextoBolsaFamilia(textoPdf).map(function(aluno) {
    return aluno.nome;
  });
}

function extrairNomesDeTextoManual(textoManual) {
  var partes = String(textoManual || '')
    .split(/\r?\n|;|,/)
    .map(function(linha) {
      return limparLinhaNomePdf(linha);
    })
    .filter(function(nome) {
      return nome && linhaPareceNomeAluno(nome);
    });

  return deduplicarPorChave(partes, function(nome) {
    return normalizarNome(nome);
  });
}

function limparLinhaNomePdf(linhaOriginal) {
  var linha = String(linhaOriginal || '')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!linha) {
    return '';
  }

  linha = linha.replace(/^\s*\d{1,4}\s*[\.\-)\/]?\s+/, '');

  var rotulo = linha.match(/(?:NOME\s+DO\s+ALUNO|NOME\s+ALUNO|NOME|ALUNO)\s*[:\-]\s*(.+)$/i);
  if (rotulo) {
    linha = rotulo[1];
  }

  linha = linha
    .replace(/\b(DATA\s+DE\s+NASCIMENTO|DT\.?\s*NASC\.?|NASCIMENTO|RESPONSAVEL|MAE|PAI|NIS|CPF)\b.*$/i, '')
    .replace(/\b\d{1,2}[\/.-]\d{1,2}(?:[\/.-]\d{2,4})?\b.*$/i, '')
    .replace(/\b\d{2,}\b.*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();

  return linha.toUpperCase();
}

function normalizarTextoPdfParaCampos(textoPdf) {
  return String(textoPdf || '')
    .replace(/\u00a0/g, ' ')
    .replace(/\r/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n+/g, '\n')
    .trim();
}

function extrairValorAteProximoRotuloPdf(texto) {
  var match = String(texto || '').search(
    /\b(?:DT\.?\s*NASC\.?|DATA\s+DE\s+NASCIMENTO|NIS|RESPONS[AÁ]VEL\s+FAMILIAR|MOTIVO|SITUA[CÇ][AÃ]O|ESCOLA|S[ÉE]RIE|TURMA)\s*:/i
  );

  return match === -1 ? texto : String(texto || '').substring(0, match);
}

function extrairCampoRotuladoPdf(bloco, rotuloRegex, pararNaQuebraLinha) {
  var texto = String(bloco || '');
  var match = rotuloRegex.exec(texto);
  if (!match) {
    return '';
  }

  var restante = texto.substring(match.index + match[0].length);
  var valor = extrairValorAteProximoRotuloPdf(restante);
  return pararNaQuebraLinha ? obterPrimeiraLinhaUtilPdf(valor) : valor;
}

function limparCampoPdf(valor) {
  return String(valor || '')
    .replace(/\s+/g, ' ')
    .replace(/^[\s:\-]+/, '')
    .replace(/[\s;\|]+$/, '')
    .trim()
    .toUpperCase();
}

function obterPrimeiraLinhaUtilPdf(valor) {
  var linhas = String(valor || '').split(/\n/).map(function(linha) {
    return linha.trim();
  }).filter(Boolean);

  return linhas.length ? linhas[0] : '';
}

function linhaPareceNomeAluno(nome) {
  var normalizado = normalizarNome(nome);
  if (!normalizado || /\d/.test(normalizado)) {
    return false;
  }

  var termosBloqueados = [
    'BOLSA FAMILIA',
    'PROGRAMA',
    'FREQUENCIA',
    'ESCOLA',
    'MUNICIPIO',
    'SECRETARIA',
    'RELATORIO',
    'FORMULARIO',
    'PAGINA',
    'NOME DO ALUNO',
    'DATA DE NASCIMENTO',
    'RESPONSAVEL',
    'ENDERECO',
    'CODIGO',
    'INEP',
    'TOTAL',
    'EXPLORACAO',
    'ABUSO SEXUAL',
    'CRIANCA',
    'ADOLESCENTE',
    'ENVOLVIMENTO COM DROGAS',
    'DROGAS',
    'DESMOTIVACAO',
    'ESTUDOS',
    'SOCIOECONOMICAS',
    'EDUCACIONAIS',
    'FAMILIARES',
    'ATOS INFRACIONAIS',
    'SITUACOES DE CADASTRO',
    'CADASTRO',
    'INCLUSAO EDUCACIONAL',
    'OFERTA EDUCACIONAL',
    'TRABALHO INFANTIL',
    'TRANSFERENCIA EM ANDAMENTO',
    'PENDENTE'
  ];

  if (textoContemTermo(normalizado, termosBloqueados)) {
    return false;
  }

  var partes = normalizado.split(' ');
  if (partes.length < 2 || partes.length > 9) {
    return false;
  }

  if (normalizado.length < 7 || normalizado.length > 90) {
    return false;
  }

  return partes.every(function(parte) {
    return /^[A-Z]+$/.test(parte) && (parte.length > 1 || parte === 'E');
  });
}
