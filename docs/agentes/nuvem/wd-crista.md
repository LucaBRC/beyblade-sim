# Tarefa na nuvem: wd-crista

<!-- claude---(nuvem) brief da leva 4, 04-10-2026 (noite) -->

REGRAS COMUNS (tarefa na nuvem, simulador de Beyblade; responda e comente em português do Brasil)
- Leia antes: LEIA-ME.md da raiz e docs/agentes/LEIA-ME.md (as regras de lá mandam). Instale com `npm ci`.
- Trabalhe só na branch `trilha/wd-crista` (veja abaixo). Commits pequenos, mensagem em português, terminando com:
  Co-Authored-By: Claude <noreply@anthropic.com>
  No fim, `git push origin trilha/wd-crista` (repositório privado). NÃO abra PR, issue nem nada público. NÃO faça merge no master.
- Não há modelos 3D nem sons no repositório (public/modelos e public/sfx são do dono, fora do git): nada de tela, print ou GPU. Os testes e as ferramentas de Node rodam.
- Função nova entra atrás de toggle DESLIGADO por padrão; com o toggle desligado o hash da simulação e os replays não mudam. Comportamento de fidelidade nunca é alvo de calibração; tolerância não afrouxa.
- Arquivos novos com até 200 linhas; marque todo trecho mexido com `claude---(wd-crista)`. No laço da física, só + − × ÷ e sqrt (determinismo).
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

**Branch que já existe:** `git fetch origin trilha/wd-crista && git checkout trilha/wd-crista` (ela tem o master e o diagnóstico, commits 7c98dad e 2b66f5b, ferramentas em `src/tools/diag/wd-crista/`). Push nela mesma.

O bug: "a ponta WD, sempre que encosta no Tornado Ridge, faz o bey sair voando em vez de um movimento suave" (semente 543457, Beat Lynx × Big Bang Pegasus). Causa achada: o contato da ponta bola (`src/sim/bola.ts`) usa o plano do estádio **embaixo do centro da esfera**. Com raio ≥ ~6,5 mm (WD 8,625 mm) no flanco da crista, isso dá penetração fantasma de até 3,3 mm e normal de 45–57°; a correção de Baumgarte (CORRECAO_MAXIMA 1 m/s) arremessa o bey. Física pura, ticks 1552–1560: 0,129 → 1,049 m/s, o giro vira translação.

Conserto aprovado pelo dono (opção 1): **contato exato da esfera com o relevo**: o ponto da superfície mais próximo da esfera (distância real, não a altura sob o centro), com essa penetração e essa normal. Ex.: busca na grade de alturas numa vizinhança do raio, ou solução local na superfície usada hoje. Determinístico, só + − × ÷ e sqrt no laço.

- Atrás de toggle DESLIGADO (parâmetro de física em `data/`, faixa + tuning, ex. `fisica.contatoBolaExato`), com linha no F1 ou no Em teste. Desligado: hash e replays idênticos (teste).
- Teste leve: ligado, a WD na crista não ganha mais que ~0,2 m/s em 10 ticks e a penetração fica < 0,5 mm; bola pequena e ponta plana em chão plano dão o mesmo contato de hoje (tolerância pequena). Rode o diag da semente 543457 ligado e diga a velocidade máxima perto dos ticks 1552–1560.
- Custo: ticks/s antes × depois (bench rápido).
- Resultado em `docs/agentes/nuvem/wd-crista-resultado.md`: antes × depois, custo, e o que mais o toggle muda (SWD, EWD, B:D, WB).

Orçamento: até ~30 min de CPU.
