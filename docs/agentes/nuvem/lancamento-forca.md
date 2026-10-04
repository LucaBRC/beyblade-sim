# Tarefa na nuvem: lancamento-forca

<!-- claude---(nuvem) brief da leva 3, 04-10-2026 (noite) -->

REGRAS COMUNS (tarefa na nuvem, simulador de Beyblade; responda e comente em português do Brasil)
- Leia antes: LEIA-ME.md da raiz e docs/agentes/LEIA-ME.md (as regras de lá mandam). Instale com `npm ci`.
- Crie a branch `trilha/lancamento-forca` a partir do master e trabalhe só nela. Commits pequenos, mensagem em português, terminando com:
  Co-Authored-By: Claude <noreply@anthropic.com>
  No fim, `git push origin trilha/lancamento-forca` (repositório privado). NÃO abra PR, issue nem nada público. NÃO faça merge no master.
- Não há modelos 3D nem sons no repositório (public/modelos e public/sfx são do dono, fora do git): nada de tela, print ou GPU. Os testes e as ferramentas de Node rodam.
- Função nova entra atrás de toggle DESLIGADO por padrão; com o toggle desligado o hash da simulação e os replays não mudam. Comportamento de fidelidade nunca é alvo de calibração; tolerância não afrouxa.
- Arquivos novos com até 200 linhas; marque todo trecho mexido com `claude---(lancamento-forca)`. No laço da física, só + − × ÷ e sqrt (determinismo).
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

Tarefa de CÓDIGO: a 1ª fatia do formato F4 (lançamento ativo) da reflexão `docs/agentes/nuvem/arcade-batalha-resultado.md` (§3 e §4). A força do lançador é a alavanca mais forte medida (giro ×0,7 → ring out 35% → 8%; ×1,2 → 53%), e hoje ninguém a controla: `arcade.lancador.forcaMin` e `forcaMax` não têm consumidor (`SEM_CONSUMIDOR` no painel). Entrega: commits e `docs/agentes/nuvem/lancamento-forca-resultado.md`.

1. Dê consumidor à força do lançamento no Arcade, atrás de toggle DESLIGADO (linha no Em teste): a força de cada lado escala o giro e a velocidade de saída do lançamento (`src/tools/bancada/lancamentos.ts`, `data/arcade.ts`, `src/content/compilar-arcade.ts`). A força entra no replay (o replay tem de reproduzir a partida).
2. O jogador escolhe a força por um ajuste simples enquanto a tela do mini-jogo não existe (a tela precisa de mockup e da escolha do dono: NÃO faça a tela).
3. A CPU escolhe a força pelo nível e pelo estilo (ataque forte, stamina mais fraca para ficar no centro), num arquivo NOVO (não mexa em `src/game/cpu-esperta.ts`).
4. Medida (~20 min): ring out, duração e fins < 3 s por faixa de força, e CPU × CPU com a escolha ligada.
Não mexa na barra dos golpes nem na série/relógio (outras sessões). Escreva no resultado a proposta da tela (zona doce, tempo, ângulo) para o mockup do dono.
