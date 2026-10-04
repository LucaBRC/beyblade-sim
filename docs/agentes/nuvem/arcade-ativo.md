# Tarefa na nuvem: arcade-ativo

<!-- claude---(nuvem) brief de 04-10-2026 (noite) -->

REGRAS COMUNS (tarefa na nuvem, simulador de Beyblade; responda e comente em português do Brasil)
- Leia antes: LEIA-ME.md da raiz e docs/agentes/LEIA-ME.md (as regras de lá mandam). Instale com `npm ci`.
- Crie a branch `trilha/arcade-ativo` a partir do master e trabalhe só nela. Commits pequenos, mensagem em português, terminando com:
  Co-Authored-By: Claude <noreply@anthropic.com>
  No fim, `git push origin trilha/arcade-ativo` (repositório privado). NÃO abra PR, issue nem nada público. NÃO faça merge no master.
- Não há modelos 3D nem sons no repositório (public/modelos e public/sfx são do dono, fora do git): nada de tela, print ou GPU. Os testes e as ferramentas de Node rodam.
- Função nova entra atrás de toggle DESLIGADO por padrão; com o toggle desligado o hash da simulação e os replays não mudam. Comportamento de fidelidade nunca é alvo de calibração; tolerância não afrouxa.
- Arquivos novos com até 200 linhas; marque todo trecho mexido com `claude---(arcade-ativo)`. No laço da física, só + − × ÷ e sqrt (determinismo).
- Medida leve: no máximo ~20–30 min de CPU de medição por tarefa, salvo onde a tarefa diz outra coisa.
- Antes do push: `npx tsc --noEmit -p .` limpo e os testes da área que você mexeu verdes (o portão inteiro é `npm run portao`; rode-o se der tempo).
- Não commite a pasta `D:` que o npm cria pelo .npmrc (está no .gitignore; use `git add` só dos seus arquivos).
- NO FIM, responda curto: o que achou/fez, números (com o comando que os gerou), arquivos, hash do último commit e o nome da branch.

## A tarefa

Tarefa de DESIGN (reflexão; protótipo só se ajudar a decidir): o sistema de batalha ATIVO do modo Arcade, isto é, o que o jogador faz durante a partida. Entrega: `docs/agentes/nuvem/arcade-ativo-resultado.md` com 4 propostas de refinamento, comparadas, e a sua recomendação.

Como é hoje:
- Golpes manuais Investida, Bloqueio e Desvio, com barra de energia: `src/game/golpes.ts`, `src/game/investida.ts`, `src/game/controles.ts`, `src/sim/arcade-golpes.ts`, `data/controles.ts`, `data/tuning/controles.ts`.
- A Investida trava a mira na preparação (0,25 s, prevendo o rival até 0,3 s) e dispara em linha reta, sem perseguir. O dono perguntou se ela "segue o outro e dá uma pancada". A estocada passa do teto do choque, ×3.
- A CPU (`src/game/cpu.ts`, `src/game/cpu-esperta.ts`, toggle `controles.cpu.nivel`) joga o triângulo.
- O plano de gameplay v2 está em `docs/superpowers/` (procure "gameplay"). O ímã do centro (`arcade.imaCentro.*`) e o teto só no 1º choque são toggles.

Reflita sobre:
- leitura e resposta: o jogador entende o que aconteceu?
- ritmo e custo: barra, recuperação, punição do erro;
- a profundidade do triângulo;
- a Investida teleguiada × a mira travada: prós, contras e como ficaria determinística;
- controle de posição e órbita: inclinar o bey, segurar a borda;
- especiais estilo anime: custo em giro, como a spec já prevê com o comando `impulso`;
- como os status (ATK/DEF/STA/SPD) deveriam mexer em cada golpe.

Para cada proposta: o que muda, por que fica mais divertido, o custo de implementar (arquivos), os riscos para replay e determinismo, e um teste de aceitação jogável. Se fizer protótipo, que seja atrás de toggle DESLIGADO, com uma medida leve (CPU difícil × CPU de hoje, ~20 sementes).
