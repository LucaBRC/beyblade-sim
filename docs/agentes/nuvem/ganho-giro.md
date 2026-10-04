# Tarefa na nuvem: ganho-giro

<!-- claude---(nuvem) brief de 04-10-2026 -->

REGRAS COMUNS (tarefa na nuvem, simulador de Beyblade; responda e comente em português do Brasil)
- Leia antes: LEIA-ME.md da raiz e docs/agentes/LEIA-ME.md (as regras de lá mandam). Instale com `npm ci`.
- Crie a branch `trilha/ganho-giro` a partir do master e trabalhe só nela. Commits pequenos, mensagem em português, terminando com:
  Co-Authored-By: Claude <noreply@anthropic.com>
  No fim, `git push origin trilha/ganho-giro` (repositório privado). NÃO abra PR, issue nem nada público. NÃO faça merge no master.
- Não há modelos 3D nem sons no repositório (public/modelos e public/sfx são do dono, fora do git): nada de tela, print ou GPU. Os testes e as ferramentas de Node rodam.
- Função nova entra atrás de toggle DESLIGADO por padrão; com o toggle desligado o hash da simulação e os replays não mudam. Comportamento de fidelidade nunca é alvo de calibração; tolerância não afrouxa.
- Arquivos novos com até 200 linhas; marque todo trecho mexido com `claude---(ganho-giro)`. No laço da física, só + − × ÷ e sqrt (determinismo).
- Medida leve: no máximo ~20–30 min de CPU de medição por tarefa, salvo onde a tarefa diz outra coisa.
- Antes do push: `npx tsc --noEmit -p .` limpo e os testes da área que você mexeu verdes (o portão inteiro é `npm run portao`; rode-o se der tempo).
- NO FIM, responda curto: o que achou/fez, números (com o comando que os gerou), arquivos, hash do último commit e o nome da branch.

## A tarefa

NOME: ganho-giro. DIAGNÓSTICO de física (não conserte sem prova; se achar a causa, o conserto vai atrás de toggle desligado).
Sintoma relatado pelo dono: um bey GANHA giro sem motivo. Casos (modo Arcade, BB-10):
- semente 854211: L-Drago Destroy (ponta F:S) × Galaxy Pegasus; ajustes do arcade (janela J): choque 75 N, ar 0,60, ponta 0,30, pancada 0,40, velocidade 1,00, firmeza 0, tração 1,00, lançamento 4750 rpm. O Pegasus ganha giro.
- semente 710566: Meteo L-Drago × Earth Eagle: quando o L-Drago rouba giro, o rpm do adversário sobe um pouco.
Suspeita: a devolução de giro do arcade (src/sim/arcade-contatos.ts) devolvendo o torque que acelerava nos giros opostos (L-Drago gira à esquerda). Ache os ids em data/, reproduza no Node (veja src/tools/diag/ e src/tools/node/), meça por choque a energia cinética total (translação + rotação) dos dois beys antes e depois de cada contato, e mostre ONDE ela sobe (qual termo, qual arquivo:linha). Escreva um teste "a energia mecânica nunca sobe num choque" (tolerância numérica justificada), primeiro reproduzindo a falha. Se a causa for clara, proponha o conserto atrás de toggle desligado (`arcade.*`), com o teste passando com o toggle ligado.
