'use strict';

/**
 * Servidor da página de links da Rebeca Rolim Confeitaria.
 * Node puro, sem dependência externa: para uma página desse tamanho,
 * Express seria peso morto — e cada dependência é uma coisa a mais
 * para atualizar e que pode quebrar.
 *
 * Rotas:
 *   GET  /                  -> frontend (HTML/CSS/JS)
 *   GET  /api/config        -> configuração pública (links, cardápio, textos)
 *   POST /api/cliques       -> registra clique { "linkId": "instagram" }
 *   GET  /api/estatisticas  -> total de cliques por link
 *   GET  /api/saude         -> { "ok": true }
 */

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const { carregarConfig, configPublica } = require('./config');
const { registrarClique, estatisticas } = require('./cliques');

const RAIZ = path.join(__dirname, '..');

const TIPOS_MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function responderJson(res, status, objeto) {
  const corpo = JSON.stringify(objeto);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(corpo),
  });
  res.end(corpo);
}

function lerCorpoJson(req) {
  return new Promise((resolve, reject) => {
    let dados = '';
    req.on('data', (parte) => {
      dados += parte;
      if (dados.length > 10_000) reject(new Error('corpo grande demais'));
    });
    req.on('end', () => {
      try {
        resolve(dados ? JSON.parse(dados) : {});
      } catch {
        reject(new Error('JSON inválido'));
      }
    });
    req.on('error', reject);
  });
}

function servirArquivoEstatico(res, frontendDir, caminhoPedido) {
  const relativo = caminhoPedido === '/' ? 'index.html' : caminhoPedido.replace(/^\/+/, '');
  const caminhoFinal = path.normalize(path.join(frontendDir, relativo));

  // Nada de sair da pasta do frontend com ../
  if (!caminhoFinal.startsWith(frontendDir + path.sep) && caminhoFinal !== frontendDir) {
    responderJson(res, 403, { erro: 'caminho não permitido' });
    return;
  }
  fs.readFile(caminhoFinal, (erro, conteudo) => {
    if (erro) {
      responderJson(res, 404, { erro: 'arquivo não encontrado' });
      return;
    }
    res.writeHead(200, {
      'Content-Type': TIPOS_MIME[path.extname(caminhoFinal).toLowerCase()] || 'application/octet-stream',
    });
    res.end(conteudo);
  });
}

function criarServidor(opcoes = {}) {
  const configPath = opcoes.configPath || path.join(RAIZ, 'config', 'links.json');
  const cliquesPath = opcoes.cliquesPath || path.join(RAIZ, 'data', 'cliques.jsonl');
  const frontendDir = opcoes.frontendDir || path.join(RAIZ, 'frontend');

  return http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');

    try {
      if (url.pathname === '/api/saude') {
        responderJson(res, 200, { ok: true });
        return;
      }

      if (url.pathname === '/api/config' && req.method === 'GET') {
        // Relê o arquivo a cada pedido: trocar um link na config reflete
        // na página sem reiniciar o servidor.
        responderJson(res, 200, configPublica(carregarConfig(configPath)));
        return;
      }

      if (url.pathname === '/api/cliques' && req.method === 'POST') {
        const corpo = await lerCorpoJson(req);
        const config = carregarConfig(configPath);
        const existe = config.links.some((link) => link.id === corpo.linkId);
        if (!existe) {
          responderJson(res, 400, { erro: 'linkId desconhecido' });
          return;
        }
        registrarClique(cliquesPath, corpo.linkId);
        responderJson(res, 201, { registrado: corpo.linkId });
        return;
      }

      if (url.pathname === '/api/estatisticas' && req.method === 'GET') {
        responderJson(res, 200, estatisticas(cliquesPath));
        return;
      }

      if (url.pathname.startsWith('/api/')) {
        responderJson(res, 404, { erro: 'rota não encontrada' });
        return;
      }

      if (req.method !== 'GET') {
        responderJson(res, 405, { erro: 'método não permitido' });
        return;
      }
      servirArquivoEstatico(res, frontendDir, url.pathname);
    } catch (erro) {
      responderJson(res, 500, { erro: 'erro interno', detalhe: erro.message });
    }
  });
}

if (require.main === module) {
  const porta = Number(process.env.PORT) || 3000;
  criarServidor().listen(porta, () => {
    console.log(`Página da Rebeca Rolim Confeitaria em http://localhost:${porta}`);
  });
}

module.exports = { criarServidor };
