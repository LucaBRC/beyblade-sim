# Tarefa na nuvem: cpu-esperta

<!-- claude---(nuvem) brief de 04-10-2026 -->

REGRAS COMUNS (tarefa na nuvem, simulador de Beyblade; responda e comente em português do Brasil)
- Leia antes: LEIA-ME.md da raiz e docs/agentes/LEIA-ME.md (as regras de lá mandam). Instale com `npm ci`.
- Crie a branch `trilha/cpu-esperta` a partir do master e trabalhe só nela. Commits pequenos, mensagem em português, terminando com:
  Co-Authored-By: Claude <noreply@anthropic.com>
  No fim, `git push origin trilha/cpu-esperta` (repositório privado). NÃO abra PR, issue nem nada público. NÃO faça merge no master.
- Não há modelos 3D nem sons no repositório (public/modelos e public/sfx são do dono, fora do git): nada de tela, print ou GPU. Os testes e as ferramentas de Node rodam.
- Função nova entra atrás de toggle DESLIGADO por padrão; com o toggle desligado o hash da simulação e os replays não mudam. Comportamento de fidelidade nunca é alvo de calibração; tolerância não afrouxa.
- Arquivos novos com até 200 linhas; marque todo trecho mexido com `claude---(cpu-esperta)`. No laço da física, só + − × ÷ e sqrt (determinismo).
- Medida leve: no máximo ~20–30 min de CPU de medição por tarefa, salvo onde a tarefa diz outra coisa.
- Antes do push: `npx tsc --noEmit -p .` limpo e os testes da área que você mexeu verdes (o portão inteiro é `npm run portao`; rode-o se der tempo).
- NO FIM, responda curto: o que achou/fez, números (com o comando que os gerou), arquivos, hash do último commit e o nome da branch.

## A tarefa

NOME: cpu-esperta. A CPU do 2P (src/game/cpu.ts, src/tools/controles/controlador.ts) usa os golpes manuais (Investida, Bloqueio, Desvio; src/game/golpes.ts, src/game/controles.ts). Faça ela usar o triângulo: Bloqueio quando o rival entra na Investida (fase preparando/investindo visível no estado), Desvio quando está perto da borda ou o rival vem rápido, Investida quando o rival está lento/exposto (recuperando). Níveis fácil/médio/difícil (tempo de reação, chance de erro), escolhidos por parâmetro em data/controles.ts + tuning (padrão = o comportamento de hoje, para não mudar nada sem o dono testar). Determinística (PRNG semeado que já existe). Testes por situação. Medida leve: CPU difícil × CPU de hoje em ~20 sementes.
