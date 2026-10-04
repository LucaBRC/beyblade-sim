# Tarefa na nuvem: balanceamento-v3

<!-- claude---(nuvem) brief da leva 5, 04-10-2026 (noite) -->

REGRAS COMUNS (tarefa na nuvem, simulador de Beyblade; responda e comente em português do Brasil)
- Leia antes: LEIA-ME.md da raiz e docs/agentes/LEIA-ME.md (as regras de lá mandam). Instale com `npm ci`.
- Crie a branch `trilha/balanceamento-v3` a partir do master e trabalhe só nela. Commits pequenos, mensagem em português, terminando com:
  Co-Authored-By: Claude <noreply@anthropic.com>
  No fim, `git push origin trilha/balanceamento-v3` (repositório privado). NÃO abra PR, issue nem nada público. NÃO faça merge no master.
- Não há modelos 3D nem sons no repositório (public/modelos e public/sfx são do dono, fora do git): nada de tela, print ou GPU. Os testes e as ferramentas de Node rodam.
- Função nova entra atrás de toggle DESLIGADO por padrão; com o toggle desligado o hash da simulação e os replays não mudam. Comportamento de fidelidade nunca é alvo de calibração; tolerância não afrouxa.
- Arquivos novos com até 200 linhas; marque todo trecho mexido com `claude---(balanceamento-v3)`. No laço da física, só + − × ÷ e sqrt (determinismo).
- Medida leve: no máximo ~20–30 min de CPU de medição por tarefa, salvo onde a tarefa diz outra coisa.
- Antes do push: `npx tsc --noEmit -p .` limpo e os testes da área que você mexeu verdes (o portão inteiro é `npm run portao`; rode-o se der tempo).
- Não commite a pasta `D:` que o npm cria pelo .npmrc (está no .gitignore; use `git add` só dos seus arquivos).
- Testes LEVES (ordem do dono): só os da área que você mexeu, mais o `tsc`. Rode o `npm run portao` UMA vez, no fim; nunca em laço.
- Um agente local mexe na janela J (`src/tools/painel-arcade/`) ao mesmo tempo. Fique fora dela.
  `src/content/parametros.ts` está com 199 linhas: unidade nova entra numa linha que já existe, sem criar linha. `docs/parametros.md`
  é gerado (`npm run catalogo`); o conflito nele é esperado e quem junta regera.
- Decisão que é do dono (sentido do triângulo, aprovar um modelo, mudar o padrão): não decida. Implemente atrás de toggle, deixe as
  opções lado a lado e escreva a pergunta no resultado.
- NO FIM, responda curto: o que achou/fez, números (com o comando que os gerou), arquivos, hash do último commit e o nome da branch.

## A tarefa

O dono quer o Arcade **balanceado**: hoje o Big Bang Pegasis F:D e o Blitz Striker 100RSF ganham praticamente tudo. Pedido dele: "resolve isso".

O que já se sabe (leia antes):
- `docs/agentes/nuvem/balanceamento-diag-resultado.md`: o domínio vem da **física** (massa r 0,77 e I3 r 0,79 com a taxa de vitória); com ATK=DEF=STA=1 o Blitz segue 100%; `arcade.handicapMassa` (hash −11) até 4 não resolve sozinho.
- `docs/agentes/nuvem/atributos-v3-resultado.md`: os **atributos v3** (notas 0–10 das peças) agora estão **ligados por padrão** (`arcade.atributos.modelo` = 1, `notaK` 0,1). Na medida parcial (15 pares) Big Bang e Blitz seguem 100% em todas as versões.
- `docs/medidas/confrontos-2026-10-04.md`: os pares e sementes de referência; ferramenta em `src/tools/diag/confrontos/` e `src/tools/diag/atributos-v3/`.

1. **Diagnóstico curto:** por que os dois ganham (massa, I3, raio de ataque, ponta, ring-out cedo ou sleep-out?). Use o que já existe; não refaça o que os resultados acima mediram.
2. **Uma alavanca de balanceamento na camada Arcade** (não na física: regra 9, fidelidade não é alvo e μ não se calibra para isso), atrás de **toggle desligado** em `data/arcade.ts` (faixa + tuning) com linha no Em teste (`src/tools/painel-arcade/em-teste.ts`; só acrescente a linha, outro agente reescreve o resto da janela). Ideias para avaliar (escolha pela medida, pode combinar): handicap pela massa/I3 aplicado no recuo e no dano extra em vez da vida; `notaK` maior com o v3; peso da DEF contra o ATK de quem tem massa alta; teto de vantagem por par. Sem exceção por nome de bey. Se entrar no hash do arcade (`numerosArcade` em `src/sim/arcade.ts`), use o marcador **−13** (−2 a −12 ocupados). Desligado: hash e replays iguais.
3. **Medida** (uma vez no fim, ~40 min de CPU no total): ~40 pares escolhidos que cubram os tipos e os extremos (Big Bang, Blitz, Libra, Leone, Kerbecs, Orion, Wolf…), 6 sementes, lados alternados, Arcade padrão (v3 ligado) × com a sua alavanca. Vitórias por bey (topo e fundo), pares 100–0, duração, ring-out × sleep-out. Meta: nenhum bey acima de ~80% e os pares 100–0 caindo, sem a batalha ficar curta demais (p50 ≥ 8 s).
4. Resultado em `docs/agentes/nuvem/balanceamento-v3-resultado.md` com o valor que você recomenda e o que muda no jogo, em linguagem para o dono.

Testes leves só da área. Arquivos ≤ 200 linhas (`data/arcade.ts` está em 199-200: junte comentários; não divida em outro arquivo de `data/`).
