# Tarefa na nuvem: oficina-logica

<!-- claude---(nuvem) brief de 04-10-2026 -->

REGRAS COMUNS (tarefa na nuvem, simulador de Beyblade; responda e comente em português do Brasil)
- Leia antes: LEIA-ME.md da raiz e docs/agentes/LEIA-ME.md (as regras de lá mandam). Instale com `npm ci`.
- Crie a branch `trilha/oficina-logica` a partir do master e trabalhe só nela. Commits pequenos, mensagem em português, terminando com:
  Co-Authored-By: Claude <noreply@anthropic.com>
  No fim, `git push origin trilha/oficina-logica` (repositório privado). NÃO abra PR, issue nem nada público. NÃO faça merge no master.
- Não há modelos 3D nem sons no repositório (public/modelos e public/sfx são do dono, fora do git): nada de tela, print ou GPU. Os testes e as ferramentas de Node rodam.
- Função nova entra atrás de toggle DESLIGADO por padrão; com o toggle desligado o hash da simulação e os replays não mudam. Comportamento de fidelidade nunca é alvo de calibração; tolerância não afrouxa.
- Arquivos novos com até 200 linhas; marque todo trecho mexido com `claude---(oficina-logica)`. No laço da física, só + − × ÷ e sqrt (determinismo).
- Medida leve: no máximo ~20–30 min de CPU de medição por tarefa, salvo onde a tarefa diz outra coisa.
- Antes do push: `npx tsc --noEmit -p .` limpo e os testes da área que você mexeu verdes (o portão inteiro é `npm run portao`; rode-o se der tempo).
- NO FIM, responda curto: o que achou/fez, números (com o comando que os gerou), arquivos, hash do último commit e o nome da branch.

## A tarefa

NOME: oficina-logica. Parte LÓGICA da Oficina de combos (trocar peças entre beys; a tela vem depois, com mockup). Leia como um bey é montado (data/, src/content/compilar-bey.ts, as peças face/clear wheel/metal wheel/track/ponta e o 4D). Crie um módulo puro que monta um combo a partir de peças de beys diferentes, valida o encaixe (regras do sistema Metal: 4D e Hybrid Wheel, quais trilhos/pontas aceitam quais rodas, peças fundidas como F:D e B:D), recalcula massa, altura, inércia e atributos pelo mesmo caminho do jogo, e devolve erros legíveis. Testes: os 46 combos de fábrica remontados pelas peças dão o mesmo resultado que hoje (bit a bit), e 5 combos trocados conhecidos validam/recusam como esperado. Nada na tela, nada em física.
