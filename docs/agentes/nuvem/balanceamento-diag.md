# Tarefa na nuvem: balanceamento-diag

<!-- claude---(nuvem) brief da leva 3, 04-10-2026 (noite) -->

REGRAS COMUNS (tarefa na nuvem, simulador de Beyblade; responda e comente em português do Brasil)
- Leia antes: LEIA-ME.md da raiz e docs/agentes/LEIA-ME.md (as regras de lá mandam). Instale com `npm ci`.
- Crie a branch `trilha/balanceamento-diag` a partir do master e trabalhe só nela. Commits pequenos, mensagem em português, terminando com:
  Co-Authored-By: Claude <noreply@anthropic.com>
  No fim, `git push origin trilha/balanceamento-diag` (repositório privado). NÃO abra PR, issue nem nada público. NÃO faça merge no master.
- Não há modelos 3D nem sons no repositório (public/modelos e public/sfx são do dono, fora do git): nada de tela, print ou GPU. Os testes e as ferramentas de Node rodam.
- Função nova entra atrás de toggle DESLIGADO por padrão; com o toggle desligado o hash da simulação e os replays não mudam. Comportamento de fidelidade nunca é alvo de calibração; tolerância não afrouxa.
- Arquivos novos com até 200 linhas; marque todo trecho mexido com `claude---(balanceamento-diag)`. No laço da física, só + − × ÷ e sqrt (determinismo).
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

Tarefa de DIAGNÓSTICO com protótipo: por que o Arcade está desbalanceado. Entrega: `docs/agentes/nuvem/balanceamento-diag-resultado.md`.

Contexto: a tabela de confrontos (`docs/medidas/confrontos-2026-10-04.md`) dá 94 de 255 pares 100–0; Blitz Striker vence 94%, Grand Cetus 8%. O protótipo de status (`docs/agentes/nuvem/arcade-status-resultado.md`, toggle `arcade.status.modelo`) NÃO resolveu: os 100–0 ficam em 22–25 de 46, e neutralizar só a DEF também não. A hipótese aberta: o domínio vem da física de cada bey (massa, ponta, contorno), não da conta dos status.

Faça, nesta ordem:
1. Na ferramenta `src/tools/diag/arcade-status/` (medir.ts e trabalhador.ts), acrescente `--neutro todos` (ATK = DEF = STA = 1 em todos, pelo ajuste do dono, como o `def1` já faz).
2. Rode os mesmos 46 pares do §5 do arcade-status, 6 sementes: modelo 0 com `todos`. Compare com o modelo 0 normal (os números já estão no §5). Responda: com os status iguais, o Blitz Striker continua dominando? O Grand Cetus continua apanhando?
3. Rode o modelo 2 com o SPD isolado (λ = 0 da marcha, ver o próximo passo (2) do §6 do arcade-status) para separar o efeito do SPD.
4. Para os 3 do topo (Blitz Striker, Phantom Orion, Hades Kerbecs) e os 3 do fundo (Grand Cetus, Flame Libra, Dark Wolf): de onde vem a vantagem? Use `npm run diag:giro-canais` (perda de giro por canal: ponta, ar, contorno, choque), massa, I3, raio e atrito da ponta, raio do contorno. A suspeita antiga do Blitz Striker é a ponta de borracha com raio 1,026 mm.
5. Proponha 3 alavancas de balanceamento que não toquem na física pura (só a camada arcade, `data/arcade.ts` / `src/sim/arcade*.ts` / `src/content/compilar-arcade.ts`), por exemplo um fator por peça ou por bey vindo de dado, ou um teto de vantagem. Implemente a mais promissora atrás de toggle DESLIGADO e meça nos mesmos 46 pares: taxa de 100–0, desvio das taxas, pior–melhor bey, tipos.
Orçamento de CPU desta tarefa: até ~70 min (é uma tarefa de medida). Não mude o padrão do jogo.
