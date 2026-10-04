# Tarefa na nuvem: arcade-status

<!-- claude---(nuvem) brief de 04-10-2026 (noite) -->

REGRAS COMUNS (tarefa na nuvem, simulador de Beyblade; responda e comente em português do Brasil)
- Leia antes: LEIA-ME.md da raiz e docs/agentes/LEIA-ME.md (as regras de lá mandam). Instale com `npm ci`.
- Crie a branch `trilha/arcade-status` a partir do master e trabalhe só nela. Commits pequenos, mensagem em português, terminando com:
  Co-Authored-By: Claude <noreply@anthropic.com>
  No fim, `git push origin trilha/arcade-status` (repositório privado). NÃO abra PR, issue nem nada público. NÃO faça merge no master.
- Não há modelos 3D nem sons no repositório (public/modelos e public/sfx são do dono, fora do git): nada de tela, print ou GPU. Os testes e as ferramentas de Node rodam.
- Função nova entra atrás de toggle DESLIGADO por padrão; com o toggle desligado o hash da simulação e os replays não mudam. Comportamento de fidelidade nunca é alvo de calibração; tolerância não afrouxa.
- Arquivos novos com até 200 linhas; marque todo trecho mexido com `claude---(arcade-status)`. No laço da física, só + − × ÷ e sqrt (determinismo).
- Medida leve: no máximo ~20–30 min de CPU de medição por tarefa, salvo onde a tarefa diz outra coisa.
- Antes do push: `npx tsc --noEmit -p .` limpo e os testes da área que você mexeu verdes (o portão inteiro é `npm run portao`; rode-o se der tempo).
- Não commite a pasta `D:` que o npm cria pelo .npmrc (está no .gitignore; use `git add` só dos seus arquivos).
- NO FIM, responda curto: o que achou/fez, números (com o comando que os gerou), arquivos, hash do último commit e o nome da branch.

## A tarefa

Tarefa de DESIGN com protótipo leve: o sistema de status do modo Arcade. Entrega principal: o documento `docs/agentes/nuvem/arcade-status-resultado.md` com 4 SOLUÇÕES diferentes, comparadas, e a sua recomendação.

O que o dono quer (palavras dele): "stamina faz o bey durar mais; defesa reduz o dano e a pancada que ele toma (recoil); ataque aumenta o dano e o recoil que o bey adversário toma; e dá pra colocar mais um 'speed', que é definido pela ponta."

Leia antes como é hoje: a spec `docs/superpowers/specs/2026-10-03-modo-arcade-design.md`; `src/sim/arcade*.ts` (dano, devolução de giro, stamina, atração, teto do choque); `src/content/compilar-arcade.ts` e os atributos tirados das peças (ATK/DEF/STA; `data/tuning/arcade*`, `data/arcade.ts`); os golpes (`src/sim/arcade-golpes.ts`, `src/game/golpes.ts`). Achados que já temos:
1. Uma revisão viu que ATK/DEF entra DUAS vezes por batida e que STA amplifica a vida física.
2. A tabela de confrontos `docs/medidas/confrontos-2026-10-04.md` mostra o Arcade desbalanceado: 94 de 255 pares dão 100–0; Blitz Striker 94% de vitórias, Grand Cetus 8%.
3. Há toggles novos, desligados: `arcade.giro.conservar` e `arcade.choque.soPrimeiro`.

Para CADA uma das 4 soluções:
- (a) o que cada status faz, com a fórmula (unidades; o que entra no laço da física, só com + − × ÷ e sqrt);
- (b) de onde sai o número de cada status (peças, massa, raio, material da ponta; o SPD vindo da ponta: atrito, raio de contato, formato);
- (c) como conversa com os golpes (Investida, Bloqueio, Desvio) e com o triângulo ataque > resistência > stamina > ataque;
- (d) o que muda na sensação de jogo;
- (e) os riscos (dupla contagem, um status dominar, replay e hash).

Medida leve: implemente as 2 soluções mais promissoras como protótipo atrás de um toggle DESLIGADO (ex.: `arcade.status.modelo`, 0 = hoje, 1..4). Rode a ferramenta de confrontos num subconjunto (ex.: todos × 6 de referência, 4–6 sementes; `npm run diag:confrontos`, veja as opções) e compare com o de hoje: taxa de 100–0, espalhamento das taxas, empates e duração média. Feche com a sua recomendação e o porquê. Não mude o padrão do jogo.
