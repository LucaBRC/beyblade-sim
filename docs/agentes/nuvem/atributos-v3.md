# Tarefa na nuvem: atributos-v3

<!-- claude---(nuvem) brief da leva 4, 04-10-2026 (noite) -->

REGRAS COMUNS (tarefa na nuvem, simulador de Beyblade; responda e comente em português do Brasil)
- Leia antes: LEIA-ME.md da raiz e docs/agentes/LEIA-ME.md (as regras de lá mandam). Instale com `npm ci`.
- Crie a branch `trilha/atributos-v3` a partir do master e trabalhe só nela. Commits pequenos, mensagem em português, terminando com:
  Co-Authored-By: Claude <noreply@anthropic.com>
  No fim, `git push origin trilha/atributos-v3` (repositório privado). NÃO abra PR, issue nem nada público. NÃO faça merge no master.
- Não há modelos 3D nem sons no repositório (public/modelos e public/sfx são do dono, fora do git): nada de tela, print ou GPU. Os testes e as ferramentas de Node rodam.
- Função nova entra atrás de toggle DESLIGADO por padrão; com o toggle desligado o hash da simulação e os replays não mudam. Comportamento de fidelidade nunca é alvo de calibração; tolerância não afrouxa.
- Arquivos novos com até 200 linhas; marque todo trecho mexido com `claude---(atributos-v3)`. No laço da física, só + − × ÷ e sqrt (determinismo).
- Medida leve: no máximo ~20–30 min de CPU de medição por tarefa, salvo onde a tarefa diz outra coisa.
- Antes do push: `npx tsc --noEmit -p .` limpo e os testes da área que você mexeu verdes (o portão inteiro é `npm run portao`; rode-o se der tempo).
- Não commite a pasta `D:` que o npm cria pelo .npmrc (está no .gitignore; use `git add` só dos seus arquivos).
- Testes LEVES (ordem do dono): só os da área que você mexeu, mais o `tsc`. Rode o `npm run portao` UMA vez, no fim; nunca em laço.
- Outra sessão da nuvem roda em paralelo (atributos-v3 e wd-crista). Fique nos seus arquivos.
  `src/content/parametros.ts` está com 199 linhas: unidade nova entra numa linha que já existe, sem criar linha. `docs/parametros.md`
  é gerado (`npm run catalogo`); o conflito nele é esperado e quem junta regera.
- Decisão que é do dono (sentido do triângulo, aprovar um modelo, mudar o padrão): não decida. Implemente atrás de toggle, deixe as
  opções lado a lado e escreva a pergunta no resultado.
- NO FIM, responda curto: o que achou/fez, números (com o comando que os gerou), arquivos, hash do último commit e o nome da branch.

## A tarefa

O dono achou os atributos ATK/DEF/STA "ridículos". O Codex Astra revisou a fórmula e propôs outra; ele **aprovou implementar**. A proposta inteira está em `docs/medidas/astra-atributos-2026-10-04.md` (leia toda: diagnóstico, os 6 descritores J/H/T/A/D/E, a tabela da ponta, as fórmulas zATK/zDEF/zSTA, o bônus de tipo de 0,10 no z, a tabela esperada dos 46 beys e a seção 4 de integração). Código de hoje: `src/content/atributos-arcade.ts`, `atributos-ancoras.ts`, `atributos-rodada.ts`, `atributos-status.ts`, `ajuste-atributos.ts`, o bloco `atributos` de `data/arcade.ts`, a tabela `src/tools/diag/arcade-regras/elenco.ts`.

Pedido extra do dono: **"pega essa escala que vai só até 2 e faz ir até 10, fica mais fácil de alterar depois"**.

1. **Modelo v3** como o Astra descreve, calculado das peças, sem exceção por nome de bey (arquivos novos ≤ 200 linhas).
2. **Escala de 0 a 10 (nota):** no v3 o dono vê e edita ATK/DEF/STA como nota 0–10, `nota = 5 + 5·z/√(1+z²)` (5 = bey médio). A conversão nota → multiplicador fica num lugar só, com o fator num parâmetro de `data/arcade.ts` (faixa + tuning): `mult = 1 + (nota − 5)·k`, k padrão 0,1. O ajuste manual por bey (`ajuste-atributos.ts`, hoje 0,3–3,0) no v3 passa a ser em nota 0–10. Onde a UI e o elenco mostram atributos, mostrar a nota com o v3 ligado.
3. **Aplicação corrigida** (seção 4 do Astra), só com o v3: dano extra com ρ = 2ATK/(ATK+DEF) (já existe em `src/sim/arcade-status.ts`); giroPancada sem atributos; perda passiva normalizada para o alvo de STA, sem 1/STA sobre a vida física; SPD neutro; `atributos-status.ts` não substitui o ATK calculado.
4. **Toggle desligado:** `arcade.atributos.modelo` (0 = atual, 1 = v3), linha no Em teste da janela J (`src/tools/painel-arcade/em-teste.ts`). Com ele desligado, hash e replays iguais (teste). Se entrar no hash do arcade (`numerosArcade` em `src/sim/arcade.ts`), use o marcador **−12** (−2 a −11 estão ocupados).
5. **Testes leves:** as 5 sanidades do Astra (Storm Pegasus > Rock Leone em ATK; o contrário em DEF; Orion e Kerbecs no topo da STA; Cetus com DEF acima da média; nenhum com as três notas acima de ~8), notas dentro de (0, 10), desligado igual a antes.
6. **Uma medida no fim** (script novo em `src/tools/diag/`, base `src/tools/diag/confrontos/`), nos mesmos pares e sementes de `docs/medidas/confrontos-2026-10-04.md` (6 sementes por par): (a) modelo atual, (b) atributos todos 1, (c) só a aplicação corrigida, (d) aplicação corrigida + v3. Vitórias por bey (topo e fundo), pares 100–0, duração, ring-out/sleep-out. Resultado em `docs/agentes/nuvem/atributos-v3-resultado.md`, com a tabela de notas dos 46 beys.

Armadilhas: `data/arcade.ts` está com 200 linhas (junte comentários; dividir em outro arquivo de `data/` falha no `carregar.ts` ROTAS). Orçamento: até ~40 min de CPU.
