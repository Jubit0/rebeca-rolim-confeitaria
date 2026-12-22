'use strict';

/**
 * Front da página de links.
 * Busca a configuração na API (GET /api/config). Se a API estiver fora —
 * por exemplo, se a página for hospedada como arquivo estático — usa a
 * configuração embutida abaixo, para a página nunca abrir em branco.
 * O catálogo e o formulário funcionam nos dois casos.
 */

const CONFIG_FALLBACK = {
  perfil: {
    nome: 'Rebeca Rolim Confeitaria',
    usuario: '@rebecarolim_confeitaria',
    descricao: 'Venha conferir nosso cardápio e fazer seu orçamento!',
    avatar: 'assets/avatar.jpg',
    rodape: 'Made in Cariri',
  },
  whatsappNumero: '',
  links: [
    { id: 'orcamento', titulo: 'Faça seu orçamento!', tipo: 'orcamento', icone: 'dialogue', destaque: true },
    { id: 'instagram', titulo: 'Instagram', tipo: 'externo', url: 'https://www.instagram.com/rebecarolim_confeitaria/', icone: 'instagram' },
    { id: 'catalogo', titulo: 'Catálogo', tipo: 'catalogo', icone: 'menu' },
  ],
  cardapio: {
    categorias: [
      { nome: 'Bolos', itens: [
        { nome: 'Bolo de aniversário (exemplo — editar)', descricao: 'Tamanho, recheio e decoração combinados na encomenda.', preco: 'Sob consulta' },
        { nome: 'Bolo caseiro (exemplo — editar)', descricao: 'Para o café da tarde, sabores a combinar.', preco: 'Sob consulta' },
      ] },
      { nome: 'Doces', itens: [
        { nome: 'Docinhos de festa (exemplo — editar)', descricao: 'Cento ou meio cento, sabores a combinar.', preco: 'Sob consulta' },
        { nome: 'Doces finos (exemplo — editar)', descricao: 'Para casamentos e eventos.', preco: 'Sob consulta' },
      ] },
      { nome: 'Salgados', itens: [
        { nome: 'Salgados de festa (exemplo — editar)', descricao: 'Cento ou meio cento, fritos ou assados.', preco: 'Sob consulta' },
      ] },
    ],
  },
  formularioOrcamento: { titulo: 'Pedir orçamento', tiposDeEncomenda: ['Bolo', 'Doces', 'Bolo e doces', 'Outro'] },
};

let configAtual = CONFIG_FALLBACK;

function registrarClique(linkId) {
  // Estatística é bônus: se falhar, o clique do cliente continua valendo.
  try {
    fetch('/api/cliques', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ linkId }),
      keepalive: true,
    }).catch(() => {});
  } catch { /* página estática sem API */ }
}

function renderizarLinks(links) {
  const lista = document.getElementById('lista-links');
  lista.innerHTML = '';
  for (const link of links) {
    const item = document.createElement('li');
    const ancora = document.createElement('a');
    ancora.className = 'link-botao' + (link.destaque ? ' destaque' : '');
    ancora.textContent = link.titulo;
    if (link.icone) {
      ancora.style.backgroundImage = 'url("assets/' + link.icone + '.svg")';
    }
    if (link.tipo === 'orcamento') {
      ancora.href = '#orcamento';
    } else if (link.tipo === 'catalogo') {
      ancora.href = '#catalogo';
    } else {
      ancora.href = link.url;
      ancora.target = '_blank';
      ancora.rel = 'noopener noreferrer';
    }
    ancora.addEventListener('click', () => registrarClique(link.id));
    item.appendChild(ancora);
    lista.appendChild(item);
  }
}

function renderizarCatalogo(categorias) {
  const secao = document.getElementById('catalogo');
  const conteudo = document.getElementById('catalogo-conteudo');
  conteudo.innerHTML = '';
  if (!categorias || categorias.length === 0) {
    secao.hidden = true;
    return;
  }
  secao.hidden = false;
  for (const categoria of categorias) {
    const titulo = document.createElement('h3');
    titulo.className = 'categoria-titulo';
    titulo.textContent = categoria.nome;
    conteudo.appendChild(titulo);

    const lista = document.createElement('ul');
    lista.className = 'itens';
    for (const item of categoria.itens) {
      const li = document.createElement('li');
      li.className = 'item';
      if (item.foto) {
        const img = document.createElement('img');
        img.src = item.foto;
        img.alt = item.nome;
        img.loading = 'lazy';
        li.appendChild(img);
      }
      const texto = document.createElement('div');
      const nome = document.createElement('p');
      nome.className = 'item-nome';
      nome.textContent = item.nome;
      texto.appendChild(nome);
      if (item.descricao) {
        const descricao = document.createElement('p');
        descricao.className = 'item-descricao';
        descricao.textContent = item.descricao;
        texto.appendChild(descricao);
      }
      li.appendChild(texto);
      const preco = document.createElement('p');
      preco.className = 'item-preco';
      preco.textContent = item.preco || 'Sob consulta';
      li.appendChild(preco);
      lista.appendChild(li);
    }
    conteudo.appendChild(lista);
  }
}

function renderizar(config) {
  configAtual = config;
  document.title = config.perfil.nome + ' — links e encomendas';
  document.getElementById('avatar').src = config.perfil.avatar;
  document.getElementById('avatar').alt = 'Logo da ' + config.perfil.nome;
  document.getElementById('usuario').textContent = config.perfil.usuario;
  document.getElementById('descricao').textContent = config.perfil.descricao;
  document.getElementById('rodape-texto').textContent = config.perfil.rodape;
  document.getElementById('orcamento-titulo').textContent =
    (config.formularioOrcamento && config.formularioOrcamento.titulo) || 'Pedir orçamento';

  const select = document.getElementById('campo-tipo');
  select.innerHTML = '';
  for (const tipo of (config.formularioOrcamento.tiposDeEncomenda || [])) {
    const opcao = document.createElement('option');
    opcao.value = tipo;
    opcao.textContent = tipo;
    select.appendChild(opcao);
  }

  renderizarLinks(config.links);
  renderizarCatalogo(config.cardapio ? config.cardapio.categorias : []);
}

function prepararFormulario() {
  const form = document.getElementById('form-orcamento');
  const aviso = document.getElementById('form-aviso');
  form.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const dados = {
      nome: document.getElementById('campo-nome').value,
      tipo: document.getElementById('campo-tipo').value,
      data: document.getElementById('campo-data').value,
      pessoas: document.getElementById('campo-pessoas').value,
      detalhes: document.getElementById('campo-detalhes').value,
    };
    if (!dados.nome.trim()) {
      aviso.textContent = 'Coloca teu nome pra gente saber com quem está falando 🙂';
      document.getElementById('campo-nome').focus();
      return;
    }
    const link = window.Orcamento.linkWhatsApp(configAtual.whatsappNumero, dados);
    if (!link) {
      aviso.textContent =
        'O número de WhatsApp da confeitaria ainda não foi configurado nesta página. ' +
        'Chama a gente pelo Instagram por enquanto!';
      return;
    }
    registrarClique('orcamento');
    aviso.textContent = 'Abrindo o WhatsApp com a mensagem pronta...';
    window.open(link, '_blank', 'noopener');
  });
}

async function iniciar() {
  prepararFormulario();
  renderizar(CONFIG_FALLBACK); // pinta já, sem esperar a rede
  try {
    const resposta = await fetch('/api/config');
    if (resposta.ok) {
      renderizar(await resposta.json());
    }
  } catch {
    // Sem API, fica o fallback — a página continua completa.
  }
}

document.addEventListener('DOMContentLoaded', iniciar);
