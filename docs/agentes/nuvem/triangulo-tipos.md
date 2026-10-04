# Tarefa na nuvem: triangulo-tipos

<!-- claude---(nuvem) brief da leva 5, 04-10-2026 (noite) -->

REGRAS COMUNS (tarefa na nuvem, simulador de Beyblade; responda e comente em português do Brasil)
- Leia antes: LEIA-ME.md da raiz e docs/agentes/LEIA-ME.md (as regras de lá mandam). Instale com `npm ci`.
- Crie a branch `trilha/triangulo-tipos` a partir do master e trabalhe só nela. Commits pequenos, mensagem em português, terminando com:
  Co-Authored-By: Claude <noreply@anthropic.com>
  No fim, `git push origin trilha/triangulo-tipos` (repositório privado). NÃO abra PR, issue nem nada público. NÃO faça merge no master.
- Não há modelos 3D nem sons no repositório (public/modelos e public/sfx são do dono, fora do git): nada de tela, print ou GPU. Os testes e as ferramentas de Node rodam.
- Função nova entra atrás de toggle DESLIGADO por padrão; com o toggle desligado o hash da simulação e os replays não mudam. Comportamento de fidelidade nunca é alvo de calibração; tolerância não afrouxa.
- Arquivos novos com até 200 linhas; marque todo trecho mexido com `claude---(triangulo-tipos)`. No laço da física, só + − × ÷ e sqrt (determinismo).
- Medida leve: no máximo ~20–30 min de CPU de medição por tarefa, salvo onde a tarefa diz outra coisa.
- Antes do push: `npx tsc --noEmit -p .` limpo e os testes da área que você mexeu verdes (o portão inteiro é `npm run portao`; rode-o se der tempo).
- Não commite a pasta `D:` que o npm cria pelo .npmrc (está no .gitignore; use `git add` só dos seus arquivos).
- Testes LEVES (ordem do dono): só os da área que você mexeu, mais o `tsc`. Rode o `npm run portao` UMA vez, no fim; nunca em laço.
- Rodam em paralelo: **balanceamento-v3** (nuvem, mesma camada Arcade: ela usa o marcador de hash −13 e um toggle próprio; você usa **−14** e o seu toggle), calibrar-pontas e electron-linux (nuvem) e um agente local na janela J. Fique nos seus arquivos; em `data/arcade.ts` e `src/sim/arcade.ts` mexa o mínimo, num bloco seu, para o merge ser fácil.
  `src/content/parametros.ts` está com 199 linhas: unidade nova entra numa linha que já existe, sem criar linha. `docs/parametros.md`
  é gerado (`npm run catalogo`); o conflito nele é esperado e quem junta regera.
- Decisão que é do dono (sentido do triângulo, aprovar um modelo, mudar o padrão): não decida. Implemente atrás de toggle, deixe as
  opções lado a lado e escreva a pergunta no resultado.
- NO FIM, responda curto: o que achou/fez, números (com o comando que os gerou), arquivos, hash do último commit e o nome da branch.

## A tarefa

O dono **confirmou o sentido do triângulo dos tipos: ataque > stamina > defesa > ataque** (como no Beyblade de verdade: o ataque derruba a stamina, a stamina dura mais que a defesa, a defesa segura o ataque). Ele quer esse triângulo **acontecendo** no Arcade.

Meta do design (`docs/superpowers/specs/2026-10-04-gameplay-v2-design.md`, §1 pilar 2): **cada tipo vence o que ele bate em 55–65%**, como **média por tipo** (não para cada combinação de peças), no estádio de jogo (BB-10), controles iguais (sem golpes, sem CPU). E: "cada tipo ganha de um jeito que dá para ver" (ataque procura choques fortes e se expõe quando erra; defesa segura a posição e pune aproximação ruim; stamina gasta pouco e perde para pressão). O triângulo deve **nascer da física e das regras do Arcade (distância, direção, tempo, giro, recuo), não de um multiplicador "tipo A × tipo B"**: sem tabela de vantagem por tipo e sem exceção por nome de bey.

Estado de hoje: atributos v3 ligados por padrão (`arcade.atributos.modelo` = 1, notas 0–10 das peças; `docs/agentes/nuvem/atributos-v3-resultado.md`), contato exato da bola ligado, velocidade 1×. O tipo de cada bey está nos dados (`src/content/tipos.ts`, `data/beys`). Medidas e ferramentas que já existem: `docs/medidas/confrontos-2026-10-04.md`, `src/tools/diag/confrontos/`, `src/tools/diag/atributos-v3/`, `docs/agentes/nuvem/balanceamento-diag-resultado.md` (o domínio de Big Bang e Blitz vem da massa e do I3: escolha os beys de cada tipo de forma que esses dois não decidam a média sozinhos, e diga como escolheu).

1. **Medir o triângulo de hoje:** taxa média ataque × stamina, stamina × defesa, defesa × ataque (e equilíbrio contra os três, só informativo), ~8 beys por tipo, 6 sementes, lados alternados, Arcade padrão. Como cada um vence (ring-out, sleep-out, duração).
2. **Fazer o triângulo aparecer**, atrás de **toggle desligado** em `data/arcade.ts` (faixa + tuning) com linha no Em teste (`src/tools/painel-arcade/em-teste.ts`; só acrescente a linha). Caminhos para avaliar pela medida (pode combinar): a defesa absorvendo o recuo de choques fortes (ataque perde energia ao bater nela) e cedendo para a stamina no tempo; a stamina perdendo giro sob choques repetidos (pressão do ataque) e gastando menos parada; o ataque se expondo ao errar (recuo maior contra quem não se move). Tudo pelos atributos das peças e pelo contato, nunca pelo rótulo do tipo. Hash: marcador **−14** se entrar em `numerosArcade`. Desligado: hash e replays iguais.
3. **Medida no fim** (orçamento total ~60 min de CPU): a mesma do item 1 com o toggle ligado. Meta: as três setas em 55–65%, batalha com mediana ≥ 8 s, sem nenhum bey passar de ~85%.
4. Resultado em `docs/agentes/nuvem/triangulo-tipos-resultado.md`: antes × depois por seta, como cada tipo passou a vencer, o valor recomendado e, em linguagem para o dono, o que ele vai sentir jogando.

Testes leves só da área. Arquivos ≤ 200 linhas (`data/arcade.ts` está em ~200: junte comentários; não divida em outro arquivo de `data/`). `src/content/parametros.ts` com 199 linhas: unidade nova numa linha existente.
