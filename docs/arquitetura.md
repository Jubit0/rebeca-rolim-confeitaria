# Arquitetura

```
config/links.json      <- única fonte de links e textos (cardápio guardado)
backend/
  server.js            <- servidor HTTP (Node puro, sem dependências)
  config.js            <- lê/valida a config e monta a versão pública
  cliques.js           <- registro de cliques e estatísticas (arquivo local)
frontend/
  index.html           <- estrutura da página
  css/style.css        <- identidade visual da confeitaria
  js/app.js            <- busca a config na API e renderiza; tem fallback embutido
  js/orcamento.js      <- monta a mensagem e o link do WhatsApp (testável no Node)
  assets/              <- avatar, fundo e ícones originais
tests/                 <- node:test, servidor em porta efêmera
data/cliques.jsonl     <- cliques registrados (fora do git)
```

## Fluxo

1. O navegador abre `/` e recebe o front estático.
2. `app.js` pinta a página na hora com a configuração embutida e, em
   seguida, busca `GET /api/config`. Se a API responder, a página é
   redesenhada com a config real; se não responder (hospedagem estática,
   API fora do ar), o fallback continua valendo e nada fica em branco.
3. Clicar num link dispara `POST /api/cliques` em segundo plano. Se
   falhar, o cliente nem percebe — estatística nunca pode atrapalhar
   uma encomenda.
4. O formulário de orçamento monta a mensagem no navegador e abre
   `https://wa.me/<numero>?text=...`. Nenhum dado do cliente passa
   pelo servidor.

## API

| Rota | Método | O que faz |
|---|---|---|
| `/api/config` | GET | Configuração pública (sem link morto/catálogo; cardápio preservado) |
| `/api/cliques` | POST | Registra `{ "linkId": "..." }`; recusa id desconhecido |
| `/api/estatisticas` | GET | `{ total, porLink }` a partir do arquivo de cliques |
| `/api/saude` | GET | `{ "ok": true }` |

## Por que sem framework e sem banco

A página recebe o tráfego de um Instagram de confeitaria, não de um
marketplace. Node puro resolve com zero dependência para instalar,
atualizar ou quebrar; clique em arquivo JSONL é fácil de conferir na
mão e de apagar. Se um dia o volume pedir banco ou autenticação nas
estatísticas, a troca fica isolada em `backend/cliques.js`.
