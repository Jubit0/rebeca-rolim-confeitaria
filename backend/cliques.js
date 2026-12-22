'use strict';

const fs = require('node:fs');
const path = require('node:path');

/**
 * Registro de cliques em arquivo local (data/cliques.jsonl, fora do git).
 * Um JSON por linha: simples de ler, de apagar e de conferir na mão.
 * Para o volume de uma página de links de confeitaria, banco de dados
 * seria exagero — e dependência a mais para manter.
 */
function registrarClique(caminhoArquivo, linkId) {
  fs.mkdirSync(path.dirname(caminhoArquivo), { recursive: true });
  const registro = { linkId, em: new Date().toISOString() };
  fs.appendFileSync(caminhoArquivo, JSON.stringify(registro) + '\n', 'utf8');
  return registro;
}

function estatisticas(caminhoArquivo) {
  if (!fs.existsSync(caminhoArquivo)) {
    return { total: 0, porLink: {} };
  }
  const porLink = {};
  let total = 0;
  for (const linha of fs.readFileSync(caminhoArquivo, 'utf8').split('\n')) {
    if (!linha.trim()) continue;
    try {
      const { linkId } = JSON.parse(linha);
      if (!linkId) continue;
      porLink[linkId] = (porLink[linkId] || 0) + 1;
      total += 1;
    } catch {
      // Linha corrompida não derruba a estatística inteira.
      continue;
    }
  }
  return { total, porLink };
}

module.exports = { registrarClique, estatisticas };
