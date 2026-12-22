'use strict';

/**
 * Front da página de links.
 * Busca a configuração na API (GET /api/config). Se a API estiver fora —
 * por exemplo, se a página for hospedada como arquivo estático — usa a
 * configuração embutida abaixo, para a página nunca abrir em branco.
 * Os links e o formulário funcionam nos dois casos.
 */

const CONFIG_FALLBACK = {
  perfil: {
    nome: 'Rebeca Rolim Confeitaria',
    usuario: '@rebecarolim_confeitaria',
    descricao: 'Bolos, doces e salgados sob encomenda. Faça seu orçamento!',
    avatar: 'assets/avatar.jpg',
    rodape: 'Made in Cariri',
  },
  whatsappNumero: '',
  links: [
    { id: 'orcamento', titulo: 'Faça seu orçamento!', tipo: 'orcamento', icone: 'dialogue', destaque: true },
    { id: 'instagram', titulo: 'Instagram', tipo: 'externo', url: 'https://www.instagram.com/rebecarolim_confeitaria/', icone: 'instagram' },
  ],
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
    if (link.tipo === 'catalogo') continue; // vitrine removida da página
    const item = document.createElement('li');
    const ancora = document.createElement('a');
    ancora.className = 'link-botao' + (link.destaque ? ' destaque' : '');
    ancora.textContent = link.titulo;
    if (link.icone) {
      ancora.style.backgroundImage = 'url("assets/' + link.icone + '.svg")';
    }
    if (link.tipo === 'orcamento') {
      ancora.href = '#orcamento';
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
