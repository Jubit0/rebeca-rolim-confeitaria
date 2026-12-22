'use strict';

/**
 * Monta a mensagem de orçamento e o link do WhatsApp.
 * Arquivo separado do resto do front para poder ser testado no Node
 * (tests/orcamento.test.js) sem precisar de navegador.
 */
(function (global) {
  function formatarData(iso) {
    if (!iso) return '';
    const partes = iso.split('-');
    if (partes.length !== 3) return iso;
    return partes[2] + '/' + partes[1] + '/' + partes[0];
  }

  function montarMensagem(dados) {
    const linhas = ['Olá! Meu nome é ' + dados.nome.trim() + ' e queria um orçamento.'];
    if (dados.tipo) linhas.push('Encomenda: ' + dados.tipo);
    if (dados.data) linhas.push('Data: ' + formatarData(dados.data));
    if (dados.pessoas) linhas.push('Para: ' + dados.pessoas + ' pessoas');
    if (dados.detalhes && dados.detalhes.trim()) {
      linhas.push('Detalhes: ' + dados.detalhes.trim());
    }
    return linhas.join('\n');
  }

  function linkWhatsApp(numero, dados) {
    const digitos = String(numero || '').replace(/\D/g, '');
    if (!digitos) return null; // sem número configurado, não inventa destino
    return 'https://wa.me/' + digitos + '?text=' + encodeURIComponent(montarMensagem(dados));
  }

  const api = { montarMensagem, linkWhatsApp, formatarData };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.Orcamento = api;
})(typeof window !== 'undefined' ? window : globalThis);
