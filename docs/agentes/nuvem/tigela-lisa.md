# Tarefa na nuvem: tigela-lisa

<!-- claude---(nuvem) brief da leva 4, 04-10-2026 (noite) -->

REGRAS COMUNS (tarefa na nuvem, simulador de Beyblade; responda e comente em português do Brasil)
- Leia antes: LEIA-ME.md da raiz e docs/agentes/LEIA-ME.md (as regras de lá mandam). Instale com `npm ci`.
- Crie a branch `trilha/tigela-lisa` a partir do master e trabalhe só nela. Commits pequenos, mensagem em português, terminando com:
  Co-Authored-By: Claude <noreply@anthropic.com>
  No fim, `git push origin trilha/tigela-lisa` (repositório privado). NÃO abra PR, issue nem nada público. NÃO faça merge no master.
- Não há modelos 3D nem sons no repositório (public/modelos e public/sfx são do dono, fora do git): nada de tela, print ou GPU. Os testes e as ferramentas de Node rodam.
- Função nova entra atrás de toggle DESLIGADO por padrão; com o toggle desligado o hash da simulação e os replays não mudam. Comportamento de fidelidade nunca é alvo de calibração; tolerância não afrouxa.
- Arquivos novos com até 200 linhas; marque todo trecho mexido com `claude---(tigela-lisa)`. No laço da física, só + − × ÷ e sqrt (determinismo).
- Medida leve: no máximo ~20–30 min de CPU de medição por tarefa, salvo onde a tarefa diz outra coisa.
- Antes do push: `npx tsc --noEmit -p .` limpo e os testes da área que você mexeu verdes (o portão inteiro é `npm run portao`; rode-o se der tempo).
- Não commite a pasta `D:` que o npm cria pelo .npmrc (está no .gitignore; use `git add` só dos seus arquivos).
- Testes LEVES (ordem do dono): só os da área que você mexeu, mais o `tsc`. Rode o `npm run portao` UMA vez, no fim; nunca em laço.
- Outras sessões rodam em paralelo (wd-crista na nuvem, atributos-v3 local). Fique nos seus arquivos.
  `src/content/parametros.ts` está com 199 linhas: unidade nova entra numa linha que já existe, sem criar linha. `docs/parametros.md`
  é gerado (`npm run catalogo`); o conflito nele é esperado e quem junta regera.
- Decisão que é do dono (sentido do triângulo, aprovar um modelo, mudar o padrão): não decida. Implemente atrás de toggle, deixe as
  opções lado a lado e escreva a pergunta no resultado.
- NO FIM, responda curto: o que achou/fez, números (com o comando que os gerou), arquivos, hash do último commit e o nome da branch.

## A tarefa

O dono quer **testar o BB-10 com a tigela lisa** (perfil por spline), sem mudar o jogo de hoje.

Contexto: o chão do BB-10 vem do mapa de alturas do dump, uma grade de 1 mm com interpolação bilinear, e a tigela tem "dentes" (quinas pequenas entre as células). Em 03-10 uma trilha fez o perfil radial C2 da tigela, mas o dono mandou fechar porque, no lugar do mapa, ele mudava as saídas e os replays. Agora ele quer o liso como **opção**. O trabalho antigo está na branch `origin/trilha/tigela-spline` (não juntada; base velha):
- `f4d36de`: `pipeline/perfil-tigela.ts` + `pipeline/nnls.ts` (perfil z(r) com z'' linear por partes ≥ 0, ajustado nos 5 anéis de 32 vértices do bb_1 por NNLS com penalidade em ∫z'''²; ra 90 mm, 19 segmentos, desvio máx 54 µm) e o teste `tests/pipeline/perfil-tigela.test.ts`;
- `add4ce6` (wip): o gancho em `pipeline/alturas-bb10.ts` e `tests/pipeline/tigela-normal.test.ts`;
- `docs/superpowers/plans/2026-10-03-tigela-spline.md`: o plano e o resultado.
Desde então o master ganhou o **rebaixo central** do BB-10 (`e92acfb`, bacia) e a variante `bb10-sem-bacia` (`data/estadios/bb10-sem-bacia.ts`, o modelo de "estádio variante").

1. **Um estádio novo, `bb10-liso`** (nome no jogo: "BB-10 tigela lisa"), selecionável pela tecla E como o `bb10-sem-bacia`. Mesmo BB-10 de hoje (bacia, Tornado Ridge, paredes, saídas; tuning da crista e da calibração copiados como o `bb10-sem-bacia` faz), mas com a tigela trocada pelo perfil C2 no mapa gerado dele (`data/estadios/bb10-liso.alturas.gerado.ts`, por um gerador no pipeline). Traga do branch antigo o que servir (perfil, NNLS, testes) e adapte à bacia: a emenda com o rebaixo central também precisa ser lisa (C1 pelo menos). O `bb10` e todos os replays ficam **idênticos** (teste: hash dos replays e mapa do bb10 sem mudança). Esse estádio é o toggle: o padrão continua o BB-10.
2. **Medida leve** (uma vez): BB-10 × BB-10 liso, física pura e Arcade, 4 pares × 5 sementes: duração p50, fração < 2 s, ring-out × sleep-out, saídas pela borda e o pulo de inclinação da ponta ao cruzar a tigela (se der: desvio-padrão da normal sob a ponta). Explique o que mudou nas saídas.
3. Resultado em `docs/agentes/nuvem/tigela-lisa-resultado.md`.

Regras extras: há listas de estádios fixas em testes (procure `bb10-sem-bacia` nos testes e em `src/tools/visao/ciclo-estadio.ts` para saber onde o estádio novo entra). Gerado não se edita à mão. Orçamento: até ~30 min de CPU.
