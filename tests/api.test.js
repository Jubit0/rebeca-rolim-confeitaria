'use strict';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { criarServidor } = require('../backend/server');

let servidor;
let base;
let pastaTemp;

before(async () => {
  pastaTemp = fs.mkdtempSync(path.join(os.tmpdir(), 'rebeca-teste-'));
  const configPath = path.join(pastaTemp, 'links.json');
  fs.writeFileSync(configPath, JSON.stringify({
    perfil: { nome: 'Teste', usuario: '@teste', descricao: 'oi', avatar: 'assets/avatar.jpg', rodape: 'x' },
    whatsapp: { numero: '' },
    links: [
      { id: 'pascoa', titulo: 'Cardápio de Páscoa!', url: '', icone: 'pascoa' },
      { id: 'orcamento', titulo: 'Faça seu orçamento!', tipo: 'orcamento', icone: 'dialogue' },
      { id: 'instagram', titulo: 'Instagram', url: 'https://www.instagram.com/rebecarolim_confeitaria/', icone: 'instagram' },
      { id: 'catalogo', titulo: 'Catálogo', tipo: 'catalogo', icone: 'menu' },
    ],
    cardapio: { categorias: [
      { nome: 'Bolos', itens: [{ nome: 'Bolo exemplo', descricao: 'teste', preco: '', foto: '' }] },
      { nome: 'Categoria vazia', itens: [] },
    ] },
    formularioOrcamento: { titulo: 'Pedir orçamento', tiposDeEncomenda: ['Bolo'] },
  }));

  servidor = criarServidor({
    configPath,
    cliquesPath: path.join(pastaTemp, 'cliques.jsonl'),
  });
  await new Promise((resolve) => servidor.listen(0, '127.0.0.1', resolve));
  base = 'http://127.0.0.1:' + servidor.address().port;
});

after(() => {
  servidor.close();
  fs.rmSync(pastaTemp, { recursive: true, force: true });
});

test('GET /api/config serve a configuração sem link morto', async () => {
  const resposta = await fetch(base + '/api/config');
  assert.equal(resposta.status, 200);
  const config = await resposta.json();
  const ids = config.links.map((link) => link.id);
  // Item sazonal sem URL e o link legado de catálogo somem; orçamento e Instagram ficam.
  assert.deepEqual(ids, ['orcamento', 'instagram']);
  assert.equal(config.whatsappNumero, '');
});

test('dados do cardápio continuam na config, categoria vazia some e preço vira "Sob consulta"', async () => {
  const config = await (await fetch(base + '/api/config')).json();
  assert.equal(config.cardapio.categorias.length, 1);
  assert.equal(config.cardapio.categorias[0].nome, 'Bolos');
  assert.equal(config.cardapio.categorias[0].itens[0].preco, 'Sob consulta');
});

test('clique é registrado e aparece nas estatísticas', async () => {
  const post = await fetch(base + '/api/cliques', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ linkId: 'instagram' }),
  });
  assert.equal(post.status, 201);

  await fetch(base + '/api/cliques', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ linkId: 'instagram' }),
  });
  await fetch(base + '/api/cliques', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ linkId: 'orcamento' }),
  });

  const stats = await (await fetch(base + '/api/estatisticas')).json();
  assert.equal(stats.total, 3);
  assert.deepEqual(stats.porLink, { instagram: 2, orcamento: 1 });
});

test('clique em link desconhecido é recusado', async () => {
  const post = await fetch(base + '/api/cliques', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ linkId: 'nao-existe' }),
  });
  assert.equal(post.status, 400);
});

test('frontend é servido na raiz e caminho fora da pasta é bloqueado', async () => {
  const pagina = await fetch(base + '/');
  assert.equal(pagina.status, 200);
  const html = await pagina.text();
  assert.match(html, /Rebeca Rolim Confeitaria/);
  assert.doesNotMatch(html, /id="catalogo"|#catalogo/);

  const fuga = await fetch(base + '/../config/links.json');
  assert.notEqual(fuga.status, 200);
});
