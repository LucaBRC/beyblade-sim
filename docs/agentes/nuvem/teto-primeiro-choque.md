# Tarefa na nuvem: teto-primeiro-choque

<!-- claude---(nuvem) brief de 04-10-2026 -->

REGRAS COMUNS (tarefa na nuvem, simulador de Beyblade; responda e comente em português do Brasil)
- Leia antes: LEIA-ME.md da raiz e docs/agentes/LEIA-ME.md (as regras de lá mandam). Instale com `npm ci`.
- Crie a branch `trilha/teto-primeiro-choque` a partir do master e trabalhe só nela. Commits pequenos, mensagem em português, terminando com:
  Co-Authored-By: Claude <noreply@anthropic.com>
  No fim, `git push origin trilha/teto-primeiro-choque` (repositório privado). NÃO abra PR, issue nem nada público. NÃO faça merge no master.
- Não há modelos 3D nem sons no repositório (public/modelos e public/sfx são do dono, fora do git): nada de tela, print ou GPU. Os testes e as ferramentas de Node rodam.
- Função nova entra atrás de toggle DESLIGADO por padrão; com o toggle desligado o hash da simulação e os replays não mudam. Comportamento de fidelidade nunca é alvo de calibração; tolerância não afrouxa.
- Arquivos novos com até 200 linhas; marque todo trecho mexido com `claude---(teto-primeiro-choque)`. No laço da física, só + − × ÷ e sqrt (determinismo).
- Medida leve: no máximo ~20–30 min de CPU de medição por tarefa, salvo onde a tarefa diz outra coisa.
- Antes do push: `npx tsc --noEmit -p .` limpo e os testes da área que você mexeu verdes (o portão inteiro é `npm run portao`; rode-o se der tempo).
- NO FIM, responda curto: o que achou/fez, números (com o comando que os gerou), arquivos, hash do último commit e o nome da branch.

## A tarefa

NOME: teto-primeiro-choque. Toggle novo, desligado por padrão: no Arcade, o teto de força do choque (`forcaChoque`, 45 N por par por passo, em src/sim/arcade-contatos.ts `limitarChoque`) achata a dependência da velocidade no empurrão. Com o toggle (`arcade.teto.soPrimeiroChoque` ou nome coerente com o tuning, 0/1, em data/ + tuning + catálogo `npm run catalogo`), o teto vale só no primeiro choque de cada par (o choque de abertura, que dava ring out na hora) e depois o empurrão segue a velocidade real. Hash e replays iguais com o toggle desligado (veja como os outros toggles marcam o hash: marcadores negativos −2..−5 em numerosArcade/numerosGolpes; use o próximo livre). Teste: com o toggle ligado, um choque a 2× a velocidade empurra mais que a 1× depois do primeiro choque; desligado, igual a hoje. Medida leve: duração média e taxa de ring out em ~20 sementes, ligado × desligado.
