# FreePokerTournament

Gerenciador de torneio de poker **100% grátis e offline**, em um único arquivo `index.html`.
Não precisa de instalação, servidor nem internet.

## Como usar

1. Baixe o `index.html` e abra com dois cliques (Chrome, Edge ou Firefox).
2. Confira as estruturas padrão (aba *Estruturas de torneio* e *Estruturas de premiação*) ou crie as suas.
3. Cadastre o torneio, abra o painel ao vivo, inscreva jogadores (**B**), sorteie as mesas (**T**) e clique em **Iniciar torneio**.

Atalhos no painel: **P** pausa · **B** jogadores · **R** rebuy · **A** add-on · **X** eliminação · **T** mesas · **L** log ·
**Shift+←/→** volta/avança nível · **Shift+↑/↓** ±1 minuto · **Esc** fecha janelas.

## Prints

Todas as imagens são do próprio `index.html`, com dados de exemplo (22 jogadores, buy-in de R$ 100).

### Cadastro do torneio

| | |
|---|---|
| ![Cadastro do torneio](docs/screenshots/01-cadastro-torneio.png) | ![Estrutura de premiação](docs/screenshots/02-estrutura-premiacao.png) |
| **Novo torneio:** buy-in, velocidade, estrutura de premiação e níveis de blinds ajustáveis só para este torneio. | **Estrutura de premiação:** rake, faixas ITM e pré-visualização dos prêmios. |
| ![Inscrição de jogadores](docs/screenshots/03-inscricao-jogadores.png) | ![Sorteio das mesas](docs/screenshots/04-sorteio-mesas.png) |
| **Inscrição (B):** um jogador por linha; Enter abre a próxima. | **Mesas (T):** sorteio dos assentos, rebalanceamento e fechamento de mesa. |

### Operação ao vivo

| | |
|---|---|
| ![Painel ao vivo](docs/screenshots/05-painel-ao-vivo.png) | ![Rebuy](docs/screenshots/06-rebuy.png) |
| **Painel para TV:** relógio do nível, blinds, premiação prevista, jogadores e estrutura. | **Rebuy (R):** simples ou duplo, com confirmação de fichas zeradas. |
| ![Add-on](docs/screenshots/07-addon.png) | ![Eliminação](docs/screenshots/08-eliminacao.png) |
| **Add-on (A):** vários jogadores de uma vez, por mesa ou todos. | **Eliminação (X):** mostra a posição e o gasto do jogador antes de confirmar. |
| ![Eliminação premiada](docs/screenshots/09-eliminacao-itm.png) | ![Fim de torneio](docs/screenshots/10-parabens.png) |
| **Eliminação na zona de premiação:** aviso com o prêmio e o líquido. | **Fim do torneio:** campeão e premiados. |

![Resumo do torneio](docs/screenshots/11-resumo-final.png)
**Resumo do torneio:** duração, arrecadação, rake e todos os jogadores por posição.

Para gerar os prints de novo (requer Playwright): `node docs/gerar-prints.js`

## Onde ficam os dados

Tudo fica no `localStorage` do navegador, ligado ao caminho do arquivo. Se você mover o `index.html`,
trocar de navegador ou limpar os dados de navegação, os torneios não aparecem. **Use “Exportar dados (.json)”
na tela inicial antes e depois de cada torneio.**

## Especificação e decisões

- [SPEC.md](SPEC.md): especificação completa da v1, com os ajustes aprovados.
- O comentário no topo do `index.html` lista as decisões tomadas nos pontos ambíguos.

## Testes

```bash
node --test tests/calc.test.js      # funções de cálculo (Node 18+), lidas direto do index.html
node tests/e2e.js                   # opcional: ponta a ponta no navegador (requer Playwright)
```

## Fora da v1

- Desfazer (Ctrl+Z) de entrada, rebuy, add-on e eliminação.
