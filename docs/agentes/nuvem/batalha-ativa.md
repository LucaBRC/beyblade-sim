# Tarefa na nuvem: batalha-ativa

<!-- claude---(nuvem) brief da leva 3, 04-10-2026 (noite) -->

REGRAS COMUNS (tarefa na nuvem, simulador de Beyblade; responda e comente em português do Brasil)
- Leia antes: LEIA-ME.md da raiz e docs/agentes/LEIA-ME.md (as regras de lá mandam). Instale com `npm ci`.
- Crie a branch `trilha/batalha-ativa` a partir do master e trabalhe só nela. Commits pequenos, mensagem em português, terminando com:
  Co-Authored-By: Claude <noreply@anthropic.com>
  No fim, `git push origin trilha/batalha-ativa` (repositório privado). NÃO abra PR, issue nem nada público. NÃO faça merge no master.
- Não há modelos 3D nem sons no repositório (public/modelos e public/sfx são do dono, fora do git): nada de tela, print ou GPU. Os testes e as ferramentas de Node rodam.
- Função nova entra atrás de toggle DESLIGADO por padrão; com o toggle desligado o hash da simulação e os replays não mudam. Comportamento de fidelidade nunca é alvo de calibração; tolerância não afrouxa.
- Arquivos novos com até 200 linhas; marque todo trecho mexido com `claude---(batalha-ativa)`. No laço da física, só + − × ÷ e sqrt (determinismo).
- Medida leve: no máximo ~20–30 min de CPU de medição por tarefa, salvo onde a tarefa diz outra coisa.
- Antes do push: `npx tsc --noEmit -p .` limpo e os testes da área que você mexeu verdes (o portão inteiro é `npm run portao`; rode-o se der tempo).
- Não commite a pasta `D:` que o npm cria pelo .npmrc (está no .gitignore; use `git add` só dos seus arquivos).
- Testes LEVES (ordem do dono): só os da área que você mexeu, mais o `tsc`. Rode o `npm run portao` UMA vez, no fim; nunca em laço.
- Outras 6 sessões da nuvem rodam em paralelo (plano `docs/superpowers/plans/2026-10-04-nuvem-leva-3.md`). Fique nos seus arquivos.
  `src/content/parametros.ts` está com 199 linhas: unidade nova entra numa linha que já existe, sem criar linha. `docs/parametros.md`
  é gerado (`npm run catalogo`); o conflito nele é esperado e quem junta regera.
- Decisão que é do dono (sentido do triângulo, aprovar um modelo, mudar o padrão): não decida. Implemente atrás de toggle, deixe as
  opções lado a lado e escreva a pergunta no resultado.
- NO FIM, responda curto: o que achou/fez, números (com o comando que os gerou), arquivos, hash do último commit e o nome da branch.

## A tarefa

Tarefa de CÓDIGO: implementar as propostas da reflexão `docs/agentes/nuvem/arcade-ativo-resultado.md` (leia inteira, inclusive o §3 dos status por golpe). Tudo atrás de toggles DESLIGADOS, cada um com uma linha em `src/tools/painel-arcade/em-teste.ts` (a seção Em teste da janela J). Entrega: commits e `docs/agentes/nuvem/batalha-ativa-resultado.md`.

Nesta ordem (pare onde o tempo acabar, cada passo fechado com teste):
1. **Proposta A: Investida em duas fases** (mira travada com o ajuste curto no fim, como o documento descreve). A Investida teleguiada já existe (`controles.investida.teleguiada`, `src/game/investida-guia.ts`): não a remova; documente o que vale quando as duas estão ligadas e teste isso.
2. **Barra começando vazia** como item do Em teste (hoje `controles.barra.inicial` = 0,7 no tuning). Desligado = 0,7 como hoje.
3. **Status por golpe** (§3: só `impulso` e `preparacao` escalados por ATK/SPD), atrás de toggle próprio.
4. **Proposta C: Inclinar / órbita**, comandos determinísticos pela fila (a fila é o replay), teclas livres (confira `data/controles.ts` e o que já está usado). A CPU usa C num arquivo NOVO (não mexa em `src/game/cpu-esperta.ts`, que outra sessão está consertando).
5. Se sobrar tempo: **Proposta D: Especial** com custo em giro pelo comando `impulso` que já existe.
Medida leve no fim (~20 sementes): com o triângulo inteiro ligado (Investida, Bloqueio, Desvio), CPU difícil × CPU de hoje, com e sem cada toggle novo: acerto da estocada, duração, fins < 3 s. Conte também as estocadas que acertam e acabam a rodada antes de a janela fechar (a medida da teleguiada deixou isso de fora).
