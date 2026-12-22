'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');

const { montarMensagem, linkWhatsApp } = require('../frontend/js/orcamento');

test('mensagem de orçamento sai completa e legível', () => {
  const mensagem = montarMensagem({
    nome: 'Maria',
    tipo: 'Bolo e doces',
    data: '2026-03-14',
    pessoas: '40',
    detalhes: 'Tema jardim, recheio de ninho',
  });
  assert.equal(
    mensagem,
    'Olá! Meu nome é Maria e queria um orçamento.\n' +
    'Encomenda: Bolo e doces\n' +
    'Data: 14/03/2026\n' +
    'Para: 40 pessoas\n' +
    'Detalhes: Tema jardim, recheio de ninho'
  );
});

test('campo vazio não vira linha vazia na mensagem', () => {
  const mensagem = montarMensagem({ nome: 'João', tipo: 'Bolo', data: '', pessoas: '', detalhes: '  ' });
  assert.equal(mensagem, 'Olá! Meu nome é João e queria um orçamento.\nEncomenda: Bolo');
});

test('link do WhatsApp só existe com número configurado', () => {
  const dados = { nome: 'Maria', tipo: 'Bolo' };
  assert.equal(linkWhatsApp('', dados), null);
  const link = linkWhatsApp('5588999999999', dados);
  assert.ok(link.startsWith('https://wa.me/5588999999999?text='));
  assert.ok(decodeURIComponent(link.split('text=')[1]).includes('Maria'));
});
