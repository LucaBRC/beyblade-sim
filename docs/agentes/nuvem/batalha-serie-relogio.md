# Tarefa na nuvem: batalha-serie-relogio

<!-- claude---(nuvem) brief da leva 3, 04-10-2026 (noite) -->

REGRAS COMUNS (tarefa na nuvem, simulador de Beyblade; responda e comente em português do Brasil)
- Leia antes: LEIA-ME.md da raiz e docs/agentes/LEIA-ME.md (as regras de lá mandam). Instale com `npm ci`.
- Crie a branch `trilha/batalha-serie-relogio` a partir do master e trabalhe só nela. Commits pequenos, mensagem em português, terminando com:
  Co-Authored-By: Claude <noreply@anthropic.com>
  No fim, `git push origin trilha/batalha-serie-relogio` (repositório privado). NÃO abra PR, issue nem nada público. NÃO faça merge no master.
- Não há modelos 3D nem sons no repositório (public/modelos e public/sfx são do dono, fora do git): nada de tela, print ou GPU. Os testes e as ferramentas de Node rodam.
- Função nova entra atrás de toggle DESLIGADO por padrão; com o toggle desligado o hash da simulação e os replays não mudam. Comportamento de fidelidade nunca é alvo de calibração; tolerância não afrouxa.
- Arquivos novos com até 200 linhas; marque todo trecho mexido com `claude---(batalha-serie-relogio)`. No laço da física, só + − × ÷ e sqrt (determinismo).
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

Tarefa de CÓDIGO: os formatos F1 (série ao vivo) e F2 (relógio) da reflexão `docs/agentes/nuvem/arcade-batalha-resultado.md` (leia o §3 e o §4). Tudo atrás de toggles DESLIGADOS, com linha no Em teste (`src/tools/painel-arcade/em-teste.ts`). Entrega: commits e `docs/agentes/nuvem/batalha-serie-relogio-resultado.md`.

1. **F1, série ao vivo:** hoje a tela joga uma rodada e `R` recomeça; `somarRodada` (`src/game/placar.ts`) não tem chamador fora dos testes. Ligue a série na batalha (`src/tools/visao/batalha.ts` e o HUD em `src/tools/visao/hud/`): placar entre rodadas, pontos por fim (ring out, sleep out; `pontosRingOut`, `pontosSleepOut`, `pontosParaVencer` já existem), fim da série e revanche. Reaproveite a mesa pós-rodada que já existe.
2. **F2, relógio de rodada:** a rodada tem um tempo; ao acabar, o desempate é o do documento. O relógio corta a cauda de mais de 45 s.
3. Você não vê a tela: escreva a lógica em módulos puros com teste (estado da série, relógio, desempate), e a parte visual mínima, no estilo do HUD que já existe. Escreva no resultado o que o dono deve conferir na tela.
4. Medida com as ferramentas `src/tools/diag/arcade-batalha/` (`series.ts`, `resumo.ts`): duração da série, cauda ≥ 45 s, viradas, antes × depois. Até ~20 min de CPU.
Não mexa no lançamento (`src/tools/bancada/lancamentos.ts`, outra sessão).
