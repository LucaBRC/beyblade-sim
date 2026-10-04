# Tarefa na nuvem: calibrar-pontas

<!-- claude---(nuvem) brief da leva 5, 04-10-2026 (noite) -->

REGRAS COMUNS (tarefa na nuvem, simulador de Beyblade; responda e comente em português do Brasil)
- Leia antes: LEIA-ME.md da raiz e docs/agentes/LEIA-ME.md (as regras de lá mandam). Instale com `npm ci`.
- Crie a branch `trilha/calibrar-pontas` a partir do master e trabalhe só nela. Commits pequenos, mensagem em português, terminando com:
  Co-Authored-By: Claude <noreply@anthropic.com>
  No fim, `git push origin trilha/calibrar-pontas` (repositório privado). NÃO abra PR, issue nem nada público. NÃO faça merge no master.
- Não há modelos 3D nem sons no repositório (public/modelos e public/sfx são do dono, fora do git): nada de tela, print ou GPU. Os testes e as ferramentas de Node rodam.
- Função nova entra atrás de toggle DESLIGADO por padrão; com o toggle desligado o hash da simulação e os replays não mudam. Comportamento de fidelidade nunca é alvo de calibração; tolerância não afrouxa.
- Arquivos novos com até 200 linhas; marque todo trecho mexido com `claude---(calibrar-pontas)`. No laço da física, só + − × ÷ e sqrt (determinismo).
- Medida leve: no máximo ~20–30 min de CPU de medição por tarefa, salvo onde a tarefa diz outra coisa.
- Antes do push: `npx tsc --noEmit -p .` limpo e os testes da área que você mexeu verdes (o portão inteiro é `npm run portao`; rode-o se der tempo).
- Não commite a pasta `D:` que o npm cria pelo .npmrc (está no .gitignore; use `git add` só dos seus arquivos).
- Testes LEVES (ordem do dono): só os da área que você mexeu, mais o `tsc`. Rode o `npm run portao` UMA vez, no fim; nunca em laço.
- Rodam em paralelo: balanceamento-v3 (nuvem, camada Arcade), calibrar-pontas/electron-linux (nuvem) e um agente local na janela J. Fique nos seus arquivos.
  `src/content/parametros.ts` está com 199 linhas: unidade nova entra numa linha que já existe, sem criar linha. `docs/parametros.md`
  é gerado (`npm run catalogo`); o conflito nele é esperado e quem junta regera.
- Decisão que é do dono (sentido do triângulo, aprovar um modelo, mudar o padrão): não decida. Implemente atrás de toggle, deixe as
  opções lado a lado e escreva a pergunta no resultado.
- NO FIM, responda curto: o que achou/fez, números (com o comando que os gerou), arquivos, hash do último commit e o nome da branch.

## A tarefa

Ordem do dono (decidida antes): Arcade → frente 2 da ponta plana → **calibrar todas as pontas uma vez**. A frente 2 está no master (contato de Johnson da ponta plana, raio pela face, normal da crista) e hoje o **contato exato da ponta bola** virou padrão (`fisica.contatoBolaExato` = 1, `src/sim/tips/bola-exata.ts`). A calibração atual (`data/tuning/calibracao.ts`, gerada por `npm run calibrar`) é de antes disso e só cobre 4 pontas (rf, lf, wb, es) com 4 beys de referência (`src/tools/calibrar/alvos.ts`). O jogo tem 46 beys.

1. **Inventário:** quais pontas existem em `data/` (forma, material, μ, raioGiro) e quais têm parâmetro sem calibração hoje (valor de catálogo/`design`). Diga quais pontas os 46 beys usam e quantos beys cada uma cobre.
2. **Alvos com fonte:** estenda `alvos.ts` para cobrir as pontas que faltam. Cada alvo com **fonte** (a regra do repo: real quando há pesquisa em `docs/` ou no acervo citado nos alvos de hoje; `design` explícito quando não há, com a justificativa por tipo: ataque, defesa, stamina, equilíbrio). Comportamentos de fidelidade **não** viram alvo (eles conferem, não guiam) e tolerância não afrouxa. Sem exceção por nome de bey fora do que o alvo declara.
3. **Rodar `npm run calibrar`** (a versão paralela; ver `src/tools/calibrar/`). Orçamento: até ~90 min de CPU no total. Se não couber, calibre primeiro as pontas que cobrem mais beys e diga o que ficou de fora.
4. **Conferir:** `npm run fidelidade` (relatório antes × depois, comportamento por comportamento) e `npm run bench` (ticks/s). Regere os replays (`npm run replays:regerar`): esta tarefa MUDA o padrão de propósito; o dono aprova antes do merge, então aqui **não há toggle** — a branch inteira é a proposta.
5. Resultado em `docs/agentes/nuvem/calibrar-pontas-resultado.md`: tabela ponta × parâmetro antes → depois, alvos e fontes, perda final, fidelidade antes × depois, ticks/s, e o que muda na batalha (duração solo dos 4 de referência e de 1 bey por ponta nova) em linguagem para o dono.

Armadilha: `data/tuning/calibracao.ts` é gerado (não editar à mão). Arquivos ≤ 200 linhas.
