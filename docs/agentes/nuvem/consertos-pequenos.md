# Tarefa na nuvem: consertos-pequenos

<!-- claude---(nuvem) brief da leva 3, 04-10-2026 (noite) -->

REGRAS COMUNS (tarefa na nuvem, simulador de Beyblade; responda e comente em português do Brasil)
- Leia antes: LEIA-ME.md da raiz e docs/agentes/LEIA-ME.md (as regras de lá mandam). Instale com `npm ci`.
- Crie a branch `trilha/consertos-pequenos` a partir do master e trabalhe só nela. Commits pequenos, mensagem em português, terminando com:
  Co-Authored-By: Claude <noreply@anthropic.com>
  No fim, `git push origin trilha/consertos-pequenos` (repositório privado). NÃO abra PR, issue nem nada público. NÃO faça merge no master.
- Não há modelos 3D nem sons no repositório (public/modelos e public/sfx são do dono, fora do git): nada de tela, print ou GPU. Os testes e as ferramentas de Node rodam.
- Função nova entra atrás de toggle DESLIGADO por padrão; com o toggle desligado o hash da simulação e os replays não mudam. Comportamento de fidelidade nunca é alvo de calibração; tolerância não afrouxa.
- Arquivos novos com até 200 linhas; marque todo trecho mexido com `claude---(consertos-pequenos)`. No laço da física, só + − × ÷ e sqrt (determinismo).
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

Tarefa de CÓDIGO: 4 consertos pequenos achados na revisão de 04-10. Entrega: commits e um resumo curto em `docs/agentes/nuvem/consertos-pequenos-resultado.md`.

1. **A CPU nível 2 quase não investe.** Num teste de uma rodada, a CPU nível 2 dos dois lados não investiu em 8 s, porque ela só investe com o rival lento (abaixo de `velLenta`, 0,15 m/s; `src/game/cpu-esperta.ts`, toggle `controles.cpu.nivel`). Meça quantas Investidas por rodada cada nível (1, 2, 3) faz em ~10 sementes, ache a causa e ajuste para os níveis investirem com frequência crescente (fácil < médio < difícil), sem tirar o triângulo (investir quando o rival está em recuperação ou lento). O nível 0 (a CPU de hoje) não muda.
2. **Revanche com combo apagado.** Na Oficina (toggle `arcade.oficina.ligado`, `src/tools/visao/oficina/`), a revanche de uma partida cujo combo foi apagado depois não está protegida. Proteja: a revanche usa as peças guardadas no replay da partida (o replay já tem `combos`), ou cai no bey de fábrica com um aviso. Teste de lógica.
3. **Retrato do combo atrasado.** Na seleção, o retrato de um combo só aparece depois das 46 fotos de fábrica (`src/tools/visao/selecao/retratos.ts`). Ponha os combos na frente da fila. Teste da ordem da fila, sem tela.
4. **Investida teleguiada no F1.** `guiaAceleracao` e `guiaCadaS` (`data/controles.ts`, `data/tuning/controles.ts`) não aparecem no painel de ajuste, porque `src/tools/painel-arcade/modelo.ts:46` só deixa passar chaves `controles.*` que terminam em `.ligado` (e a `controles.investida.teleguiada`). Deixe as duas aparecerem. Cuidado: em `src/tools/visao/canal-arcade.ts`, toda chave `controles.*` hoje é roteada como interruptor de golpe (`valorGolpe` / `mudarGolpe` / `golpeDe`); a chave numérica tem de ir para o valor do slider e chegar à rodada seguinte pelo tuning dos golpes. Teste em `tests/tools/painel-arcade.test.ts` e no do canal.
