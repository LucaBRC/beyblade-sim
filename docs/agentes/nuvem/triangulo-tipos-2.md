# Tarefa na nuvem: triangulo-tipos-2

<!-- claude---(nuvem) brief da leva 6, 04-10-2026 (noite) -->

REGRAS COMUNS (tarefa na nuvem, simulador de Beyblade; responda e comente em português do Brasil)
- Leia antes: LEIA-ME.md da raiz e docs/agentes/LEIA-ME.md (as regras de lá mandam). Instale com `npm ci`.
- Crie a branch `trilha/triangulo-tipos-2` a partir do master e trabalhe só nela. Commits pequenos, mensagem em português, terminando com:
  Co-Authored-By: Claude <noreply@anthropic.com>
  No fim, `git push origin trilha/triangulo-tipos-2` (repositório privado). NÃO abra PR, issue nem nada público. NÃO faça merge no master.
- Não há modelos 3D nem sons no repositório (public/modelos e public/sfx são do dono, fora do git): nada de tela, print ou GPU. Os testes e as ferramentas de Node rodam.
- Função nova entra atrás de toggle DESLIGADO por padrão; com o toggle desligado o hash da simulação e os replays não mudam. Comportamento de fidelidade nunca é alvo de calibração; tolerância não afrouxa.
- Arquivos novos com até 200 linhas; marque todo trecho mexido com `claude---(triangulo-tipos-2)`. No laço da física, só + − × ÷ e sqrt (determinismo).
- Medida leve: no máximo ~20–30 min de CPU de medição por tarefa, salvo onde a tarefa diz outra coisa.
- Antes do push: `npx tsc --noEmit -p .` limpo e os testes da área que você mexeu verdes (o portão inteiro é `npm run portao`; rode-o se der tempo).
- Não commite a pasta `D:` que o npm cria pelo .npmrc (está no .gitignore; use `git add` só dos seus arquivos).
- Testes LEVES (ordem do dono): só os da área que você mexeu, mais o `tsc`. Rode o `npm run portao` UMA vez, no fim; nunca em laço.
- Roda em paralelo a sessão **calibrar-pontas** (nuvem): ela muda atrito e raioGiro das pontas em `data/tuning/calibracao.ts`. Não toque nesse arquivo nem nas pontas; meça sobre o master de hoje.
  `src/content/parametros.ts` está com 199 linhas: unidade nova entra numa linha que já existe, sem criar linha. `docs/parametros.md`
  é gerado (`npm run catalogo`); o conflito nele é esperado e quem junta regera.
- Decisão que é do dono (sentido do triângulo, aprovar um modelo, mudar o padrão): não decida. Implemente atrás de toggle, deixe as
  opções lado a lado e escreva a pergunta no resultado.
- NO FIM, responda curto: o que achou/fez, números (com o comando que os gerou), arquivos, hash do último commit e o nome da branch.

## A tarefa

Continuação de `docs/agentes/nuvem/triangulo-tipos-resultado.md` (leia inteiro antes). O dono quer o triângulo **ataque > stamina > defesa > ataque** acontecendo no Arcade, cada seta em **55–65%** (média por tipo, BB-10, controles iguais, sem golpes nem CPU). A 1ª rodada (já no master, toggle `arcade.triangulo.*`, hash −14) fez o dano de giro crescer com a velocidade de aproximação. Com ganho 3: ataque > stamina 49%, stamina > defesa 51%, defesa > ataque 65%. Faltou:
- **stamina > defesa:** nada favorece a stamina contra a defesa;
- **ataque > stamina:** empaca em ~50%.

Contexto do master: atributos v3 (notas 0–10) ligados por padrão; no v3 o STA divide a perda de giro parada (`src/sim/arcade.ts`, fator `1/(hp·sta)` ou `pas`) e o dano usa ρ = 2·ATK/(ATK+DEF) (`src/sim/arcade-status.ts`). Existem também, desligados: handicap de massa (−11), equilíbrio/elástico/recuo/inclinação (−13, `src/sim/arcade-equilibrio.ts`). Não mexa neles.

1. **Uma ou duas regras novas**, cada uma atrás de chave própria desligada em `data/arcade.ts` (dentro do grupo `triangulo`, junte comentários: o arquivo tem ~194 linhas, teto 200) e no Em teste (`src/tools/painel-arcade/em-teste.ts`, só acrescente linhas). Candidatas, pelo resultado da 1ª rodada (escolha pela medida):
   - a **defesa perde giro quando empurra sem acertar** (contato longo/raso, baixa velocidade de aproximação) e/ou a stamina gasta menos giro parado quando ninguém bate nela (tempo desde o último choque);
   - **pressão por choques repetidos**: choques próximos no tempo somam um fator no dano (estado por corpo, entra no hash) para o ataque furar a DEF alta;
   - o ataque **pagar quando erra** (recuo maior contra quem não se move) se isso ajudar defesa > ataque a cair de 65% sem passar de 55%.
   Tudo pelos atributos das peças, velocidades e contatos, **nunca pelo rótulo do tipo nem por nome de bey**. Hash: marcador **−15** para o que entrar no hash do arcade. Desligado: hash e replays iguais.
2. **Medida** (orçamento ~60 min de CPU no total; use a ferramenta da 1ª rodada, `npm run diag:triangulo`, o mesmo elenco de 8 por tipo): uma triagem curta (4 por tipo, 3 sementes) para escolher valores e uma medida final (8 por tipo, 4 sementes) com a 1ª regra (ganho 3) + as novas. Meta: as três setas em 55–65%, mediana ≥ 8 s, nenhum bey acima de ~85%. Reporte também ring-out × sleep-out por seta.
3. Resultado em `docs/agentes/nuvem/triangulo-tipos-2-resultado.md`: antes × depois por seta, valores recomendados (conjunto completo de chaves para ligar), o que muda jogando, em linguagem para o dono, e o que ainda falta se a meta não fechar.

Testes leves só da área (o teste de hash desligado é obrigatório). Arquivos ≤ 200 linhas. `src/content/parametros.ts` com ~199 linhas: unidade nova numa linha existente.
