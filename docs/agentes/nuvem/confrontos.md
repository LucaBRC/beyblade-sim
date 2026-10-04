# Tarefa na nuvem: confrontos

<!-- claude---(nuvem) brief de 04-10-2026 -->

REGRAS COMUNS (tarefa na nuvem, simulador de Beyblade; responda e comente em português do Brasil)
- Leia antes: LEIA-ME.md da raiz e docs/agentes/LEIA-ME.md (as regras de lá mandam). Instale com `npm ci`.
- Crie a branch `trilha/confrontos` a partir do master e trabalhe só nela. Commits pequenos, mensagem em português, terminando com:
  Co-Authored-By: Claude <noreply@anthropic.com>
  No fim, `git push origin trilha/confrontos` (repositório privado). NÃO abra PR, issue nem nada público. NÃO faça merge no master.
- Não há modelos 3D nem sons no repositório (public/modelos e public/sfx são do dono, fora do git): nada de tela, print ou GPU. Os testes e as ferramentas de Node rodam.
- Função nova entra atrás de toggle DESLIGADO por padrão; com o toggle desligado o hash da simulação e os replays não mudam. Comportamento de fidelidade nunca é alvo de calibração; tolerância não afrouxa.
- Arquivos novos com até 200 linhas; marque todo trecho mexido com `claude---(confrontos)`. No laço da física, só + − × ÷ e sqrt (determinismo).
- Medida leve: no máximo ~20–30 min de CPU de medição por tarefa, salvo onde a tarefa diz outra coisa.
- Antes do push: `npx tsc --noEmit -p .` limpo e os testes da área que você mexeu verdes (o portão inteiro é `npm run portao`; rode-o se der tempo).
- NO FIM, responda curto: o que achou/fez, números (com o comando que os gerou), arquivos, hash do último commit e o nome da branch.

## A tarefa

NOME: confrontos. Tabela de confrontos para balanceamento. Para os 46 beys do jogo (data/), rode duelos no Node em BB-10, nos presets Arcade e Realista (veja como o jogo escolhe preset e modo), N sementes por par (comece com um subconjunto se o tempo apertar: todos contra 6 de referência, depois todos × todos se couber em ~60 min de CPU; use paralelismo se houver uma ferramenta para isso, ex.: a fila de medição ou workers). Por par: vitórias de cada lado, empates, tipo de fim (ring out/sleep out/burst), duração média. Entregue: um CSV/JSON em docs/medidas/confrontos-<data>.json (ou onde o repositório guarda medidas), um resumo com os 5 beys mais fortes e mais fracos, pares 100–0, taxa de empate e duração média por preset, e outliers (ex.: L-Drago Destroy colado na borda). Script reutilizável em src/tools/diag/confrontos/ (≤ 200 linhas por arquivo) com um comando no package.json. Não mexa em física nem em tuning.
