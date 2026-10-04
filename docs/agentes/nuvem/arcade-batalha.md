# Tarefa na nuvem: arcade-batalha

<!-- claude---(nuvem) brief de 04-10-2026 (noite) -->

REGRAS COMUNS (tarefa na nuvem, simulador de Beyblade; responda e comente em português do Brasil)
- Leia antes: LEIA-ME.md da raiz e docs/agentes/LEIA-ME.md (as regras de lá mandam). Instale com `npm ci`.
- Crie a branch `trilha/arcade-batalha` a partir do master e trabalhe só nela. Commits pequenos, mensagem em português, terminando com:
  Co-Authored-By: Claude <noreply@anthropic.com>
  No fim, `git push origin trilha/arcade-batalha` (repositório privado). NÃO abra PR, issue nem nada público. NÃO faça merge no master.
- Não há modelos 3D nem sons no repositório (public/modelos e public/sfx são do dono, fora do git): nada de tela, print ou GPU. Os testes e as ferramentas de Node rodam.
- Função nova entra atrás de toggle DESLIGADO por padrão; com o toggle desligado o hash da simulação e os replays não mudam. Comportamento de fidelidade nunca é alvo de calibração; tolerância não afrouxa.
- Arquivos novos com até 200 linhas; marque todo trecho mexido com `claude---(arcade-batalha)`. No laço da física, só + − × ÷ e sqrt (determinismo).
- Medida leve: no máximo ~20–30 min de CPU de medição por tarefa, salvo onde a tarefa diz outra coisa.
- Antes do push: `npx tsc --noEmit -p .` limpo e os testes da área que você mexeu verdes (o portão inteiro é `npm run portao`; rode-o se der tempo).
- Não commite a pasta `D:` que o npm cria pelo .npmrc (está no .gitignore; use `git add` só dos seus arquivos).
- NO FIM, responda curto: o que achou/fez, números (com o comando que os gerou), arquivos, hash do último commit e o nome da branch.

## A tarefa

Tarefa de DESIGN (reflexão com números): a BATALHA TOTAL do modo Arcade, do lançamento ao resultado. Entrega: `docs/agentes/nuvem/arcade-batalha-resultado.md`, com o diagnóstico do que existe, 4 propostas de formato de batalha comparadas e a sua recomendação.

Leia:
- a spec do Arcade (`docs/superpowers/specs/2026-10-03-modo-arcade-design.md`);
- o fluxo da partida e do placar (`src/game/placar.ts`, `src/tools/visao/batalha.ts`: rodadas, pontos de ring out, sleep out e burst, mesa pós-rodada);
- os estádios (`data/estadios/`; o BB-10 tem a bacia);
- o lançamento (`src/tools/bancada/lancamentos.ts`, força e rpm);
- a tabela de confrontos `docs/medidas/confrontos-2026-10-04.md`. No Arcade: duração média 17,2 s; 72% sleep out, 25% ring out; burst 0, porque o sim não modela; 94 de 255 pares dão 100–0.

Reflita sobre:
- a duração e o ritmo ideais de uma partida e de uma série (melhor de 3? pontos até X?);
- a curva de tensão: abertura, meio e final;
- como os fins se distribuem: sleep out demais é chato? ring out cedo demais frustra?
- o lançamento como mini-jogo (força, ângulo, tempo);
- o burst: vale modelar no Arcade? Como, sem física de encaixe?
- a variedade entre estádios;
- a virada (comeback);
- o que o jogador sente que controla.

Use números: rode medidas leves no Node (`npm run diag:confrontos` e as ferramentas de `src/tools/diag/`) para sustentar o diagnóstico. Exemplos: a distribuição da duração, quando acontece o 1º choque, quantas vezes a liderança de giro vira.

Para cada proposta: as regras, o que muda no código (arquivos), os riscos e como medir se ficou melhor. Não mude o padrão do jogo; protótipo só atrás de toggle DESLIGADO.
