# Decisões (e o que ficou de fora)

## O que a versão antiga tinha de problema

A primeira versão era uma página estática com quatro botões, dos quais
três apontavam para `#`: "Cardápio de Páscoa", "Faça seu orçamento" e
"Catálogo" não levavam a lugar nenhum. Para quem vende pelo Instagram,
botão morto é encomenda perdida — o cliente clica, nada acontece e ele
não volta para tentar de novo.

## O que mudou

- **Sem vitrine central de catálogo**: a página ficou links + orçamento.
  Os dados de cardápio seguem preservados na config/API, sem renderização.
- **Formulário de orçamento** que monta a mensagem (nome, tipo de
  encomenda, data, pessoas, detalhes) e abre o WhatsApp já preenchido.
  A Rebeca recebe o pedido organizado em vez de um "oi, quanto é o bolo?".
- **Link sem URL não aparece.** Item sazonal (Páscoa) fica escondido
  fora de época em vez de virar botão quebrado.
- **Preço vazio vira "Sob consulta"** nos dados servidos pela API —
  melhor que inventar valor se a vitrine um dia voltar.
- **Fallback embutido no front**: se a API cair ou a página for
  hospedada como arquivo estático, ela continua completa.
- **Fundo recomprimido**: o `background.png` original tinha 7,4 MB
  (2752×1536) para uma página que abre no celular do cliente. Virou
  `background.jpg` de ~173 KB na mesma imagem — a maior economia de
  carregamento da página inteira, sem mudar o visual.

## Limitações honestas

- As estatísticas de clique ficam num arquivo local do servidor e o
  endpoint `/api/estatisticas` não tem autenticação. Para o uso atual
  (saber qual botão o pessoal mais clica) basta; se a página for para
  um servidor público de verdade, vale proteger essa rota.
- O número de WhatsApp, os preços e as fotos dos produtos dependem de
  dado real da confeitaria e ficam na config para preencher — o código
  não inventa nenhum deles.
- Os itens de cardápio guardados na config são exemplos marcados como
  "(exemplo — editar)"; não aparecem na página.
- Sem painel administrativo: editar é abrir o `config/links.json`. Para
  quem mantém a página (eu), é mais rápido que construir um admin; se a
  Rebeca quiser editar sozinha um dia, aí sim vale um painel.
