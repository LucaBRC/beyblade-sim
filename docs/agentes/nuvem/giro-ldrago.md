# Tarefa na nuvem: giro-ldrago

<!-- claude---(nuvem) brief de 04-10-2026 -->

REGRAS COMUNS (tarefa na nuvem, simulador de Beyblade; responda e comente em português do Brasil)
- Leia antes: LEIA-ME.md da raiz e docs/agentes/LEIA-ME.md (as regras de lá mandam). Instale com `npm ci`.
- Crie a branch `trilha/giro-ldrago` a partir do master e trabalhe só nela. Commits pequenos, mensagem em português, terminando com:
  Co-Authored-By: Claude <noreply@anthropic.com>
  No fim, `git push origin trilha/giro-ldrago` (repositório privado). NÃO abra PR, issue nem nada público. NÃO faça merge no master.
- Não há modelos 3D nem sons no repositório (public/modelos e public/sfx são do dono, fora do git): nada de tela, print ou GPU. Os testes e as ferramentas de Node rodam.
- Função nova entra atrás de toggle DESLIGADO por padrão; com o toggle desligado o hash da simulação e os replays não mudam. Comportamento de fidelidade nunca é alvo de calibração; tolerância não afrouxa.
- Arquivos novos com até 200 linhas; marque todo trecho mexido com `claude---(giro-ldrago)`. No laço da física, só + − × ÷ e sqrt (determinismo).
- Medida leve: no máximo ~20–30 min de CPU de medição por tarefa, salvo onde a tarefa diz outra coisa.
- Antes do push: `npx tsc --noEmit -p .` limpo e os testes da área que você mexeu verdes (o portão inteiro é `npm run portao`; rode-o se der tempo).
- NO FIM, responda curto: o que achou/fez, números (com o comando que os gerou), arquivos, hash do último commit e o nome da branch.

## A tarefa

NOME: giro-ldrago. DIAGNÓSTICO: o L-Drago Destroy perde giro rápido (4548 → 2214 rpm em 8 s) no BB-10. Use a ferramenta de causa de fim e orçamento de giro (src/tools/diag/fins/*, src/sim/observador-giro.ts) e quebre a perda de giro por canal (ponta no chão, ar, contato da roda/anel com o estádio, borracha das aletas, choques), em física pura e no Arcade, em algumas sementes, comparando com 2–3 beys de controle. Hipóteses: raspão do anel HF no chão ou aletas de borracha tocando quando o bey inclina. Entregue a tabela por canal e a causa com arquivo:linha; não calibre nada.
