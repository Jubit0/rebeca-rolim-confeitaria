# Como editar links e textos

Tudo que aparece na página mora em **um arquivo só**: `config/links.json`.
Não precisa mexer em código para trocar link ou texto — e a página
reflete a mudança sem reiniciar o servidor (a config é relida a cada acesso).

## Trocar ou adicionar um link

Na lista `"links"`, cada item tem `id`, `titulo`, `url` e `icone`
(`pascoa`, `dialogue`, `instagram` ou `menu` — os ícones que já existem em
`frontend/assets/`).

- **Link com `"url": ""` não aparece na página.** É assim que o
  "Cardápio de Páscoa" fica escondido fora de época: na Páscoa, é só
  preencher a URL que ele volta.
- `"destaque": true` deixa o botão num rosa mais forte.
- O item interno sem URL é `"tipo": "orcamento"`, que abre o formulário
  da página. Um eventual item legado `"tipo": "catalogo"` é filtrado e
  não aparece: a vitrine central foi removida.

## Dados de cardápio guardados (sem vitrine)

Em `"cardapio" > "categorias"`, cada categoria tem `nome` e `itens`.
Cada item aceita:

| Campo | O que faz |
|---|---|
| `nome` | Nome do produto |
| `descricao` | Linha curta embaixo do nome |
| `preco` | Valor exibido. Vazio aparece como **"Sob consulta"** |
| `foto` | Caminho em `frontend/assets/` ou URL. Vazio = sem foto |

Os itens que vieram no arquivo são **exemplos editáveis** guardados na
config/API; eles não são exibidos na página atual.

## WhatsApp do orçamento

Em `"whatsapp" > "numero"`, preencher só os dígitos, com DDI e DDD
(formato: `5588999999999`). Enquanto estiver vazio, o formulário avisa o
cliente que o número ainda não foi configurado e indica o Instagram —
nenhum botão leva para conversa errada.

## Textos do perfil

`"perfil"` guarda nome, usuário, descrição, avatar e rodapé.
`"formularioOrcamento"` guarda o título do formulário e as opções do
campo "O que você quer encomendar?".

## Cuidado com a sintaxe

JSON não aceita vírgula sobrando no fim da lista nem comentário. Se a
página parar de carregar depois de uma edição, quase certamente é uma
vírgula — o servidor responde com o erro em `/api/config`, e o front
continua mostrando a versão embutida enquanto isso.
