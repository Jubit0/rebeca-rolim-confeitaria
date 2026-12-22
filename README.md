# Rebeca Rolim Confeitaria — página de links

Página de links que fiz para a Rebeca Rolim Confeitaria, negócio real de
bolos e doces aqui do Cariri. É o endereço único que vai na bio do
Instagram: links, orçamento e contato num lugar só, pensado para abrir
rápido no celular do cliente.

## Por que refiz

A primeira versão era HTML e CSS parados, com quatro botões — e três
deles apontavam para `#`. "Catálogo", "Cardápio de Páscoa" e "Faça seu
orçamento" não levavam a lugar nenhum, porque na época eu não tinha os
links reais e deixei para depois. Depois nunca chegou.

Nesta versão nada fica pela metade:

- A página é **links + orçamento**, sem vitrine central de catálogo. Os
  dados de cardápio continuam preservados na config/API para uso futuro,
  mas não são renderizados.
- O **orçamento é um formulário** (nome, tipo de encomenda, data, para
  quantas pessoas, detalhes) que monta a mensagem e abre o WhatsApp da
  confeitaria já preenchido. Ela recebe o pedido organizado em vez de
  ter que perguntar tudo de volta.
- **Link sem URL não aparece.** O cardápio de Páscoa fica escondido fora
  de época e volta sozinho quando a URL é preenchida na config.
- Tem **registro de cliques** com endpoint de estatísticas, para saber
  qual botão o pessoal realmente usa.

## Como funciona

Front e back separados, sem framework e sem dependência externa:

- `frontend/` — HTML, CSS e JS puros, com a identidade da confeitaria
  (fontes Caveat, Playfair Display e Gabarito, avatar e fundo originais).
  Se a API estiver fora do ar, a página usa uma configuração embutida e
  continua completa — nunca abre em branco.
- `backend/` — servidor Node usando só módulos nativos. Serve o front e
  a API (`/api/config`, `/api/cliques`, `/api/estatisticas`).
- `config/links.json` — **o único arquivo que precisa ser editado** para
  trocar link ou texto (e manter os dados de cardápio guardados). Guia em
  [docs/como-editar-links.md](docs/como-editar-links.md).

Um detalhe que fez diferença: o fundo original era um PNG de 7,4 MB.
Recomprimi para JPG (~173 KB) mantendo a mesma imagem — numa página que
o cliente abre no 4G, isso pesa mais que qualquer otimização de código.

## Como rodar

Requer Node 18 ou mais novo. Não tem nada para instalar.

```bash
npm start        # http://localhost:3000
npm test         # testes com node:test (API em porta efêmera)
```

## O que ainda depende de dado real

O código está completo; o que falta é informação da confeitaria, tudo
configurável em `config/links.json`:

- número de WhatsApp que recebe os orçamentos;
- número de WhatsApp é o dado que destrava o formulário; produtos,
  preços e fotos só voltam a importar se a vitrine for reativada um dia
  (os dados atuais seguem guardados na config);
- URL do cardápio de Páscoa, quando chegar a época.

Limitações e o raciocínio por trás das escolhas estão em
[docs/decisoes.md](docs/decisoes.md); a estrutura, em
[docs/arquitetura.md](docs/arquitetura.md).

## Autor

João Victor Rolim Fernandes — Dev e Analista de Processos e Dados, ADS em
curso (UNIFAP), Juazeiro do Norte/CE.
[LinkedIn](https://www.linkedin.com/in/jo%C3%A3o-victor-devfrontend/) ·
[GitHub](https://github.com/Jubit0)
