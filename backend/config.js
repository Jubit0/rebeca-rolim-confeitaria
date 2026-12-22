'use strict';

const fs = require('node:fs');

/**
 * Carrega e valida o config/links.json.
 * É esse arquivo que a Rebeca (ou eu) edita para trocar link, texto e
 * cardápio — nenhum outro arquivo precisa mudar para isso.
 */
function carregarConfig(caminho) {
  const bruto = fs.readFileSync(caminho, 'utf8');
  const config = JSON.parse(bruto);

  if (!config.perfil || !Array.isArray(config.links)) {
    throw new Error('config/links.json precisa ter "perfil" e "links" (lista).');
  }
  for (const link of config.links) {
    if (!link.id || !link.titulo) {
      throw new Error('Todo link da config precisa de "id" e "titulo".');
    }
  }
  return config;
}

/**
 * Versão da config que vai para o navegador.
 * Regra principal: link sem URL não aparece na página. Na versão antiga,
 * "Cardápio de Páscoa" e "Catálogo" apontavam para "#" e o cliente clicava
 * num botão que não levava a lugar nenhum. Agora item sem link real fica
 * escondido até a URL ser preenchida na config.
 * A exceção é o item interno "orcamento" (abre o formulário), que funciona
 * sem URL externa. A vitrine de catálogo saiu da página: um eventual link
 * legado com tipo "catalogo" é filtrado aqui, embora os dados de
 * "cardapio" continuem preservados e servidos na config pública.
 * Nada de botão morto ou "em breve": ou o item funciona, ou ele não aparece.
 */
const TIPOS_INTERNOS = new Set(['orcamento']);

function configPublica(config) {
  const links = config.links
    .filter((link) => link.tipo !== 'catalogo' && (TIPOS_INTERNOS.has(link.tipo) || (link.url && link.url.trim() !== '')))
    .map((link) => ({
      id: link.id,
      titulo: link.titulo,
      url: link.url || null,
      tipo: link.tipo || 'externo',
      icone: link.icone || null,
      destaque: Boolean(link.destaque),
    }));

  const categorias = ((config.cardapio && config.cardapio.categorias) || [])
    .filter((categoria) => Array.isArray(categoria.itens) && categoria.itens.length > 0)
    .map((categoria) => ({
      nome: categoria.nome,
      itens: categoria.itens.map((item) => ({
        nome: item.nome,
        descricao: item.descricao || '',
        // Sem preço real preenchido, mostra "Sob consulta" em vez de
        // inventar valor ou deixar o item pela metade.
        preco: item.preco && item.preco.trim() !== '' ? item.preco : 'Sob consulta',
        foto: item.foto || null,
      })),
    }));

  return {
    perfil: config.perfil,
    whatsappNumero: (config.whatsapp && config.whatsapp.numero || '').replace(/\D/g, ''),
    links,
    cardapio: { categorias },
    formularioOrcamento: config.formularioOrcamento || { titulo: 'Pedir orçamento', tiposDeEncomenda: [] },
  };
}

module.exports = { carregarConfig, configPublica };
