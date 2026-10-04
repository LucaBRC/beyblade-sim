# Tarefa na nuvem: perda-de-giro

<!-- claude---(nuvem) brief da leva 3, 04-10-2026 (noite) -->

REGRAS COMUNS (tarefa na nuvem, simulador de Beyblade; responda e comente em português do Brasil)
- Leia antes: LEIA-ME.md da raiz e docs/agentes/LEIA-ME.md (as regras de lá mandam). Instale com `npm ci`.
- Crie a branch `trilha/perda-de-giro` a partir do master e trabalhe só nela. Commits pequenos, mensagem em português, terminando com:
  Co-Authored-By: Claude <noreply@anthropic.com>
  No fim, `git push origin trilha/perda-de-giro` (repositório privado). NÃO abra PR, issue nem nada público. NÃO faça merge no master.
- Não há modelos 3D nem sons no repositório (public/modelos e public/sfx são do dono, fora do git): nada de tela, print ou GPU. Os testes e as ferramentas de Node rodam.
- Função nova entra atrás de toggle DESLIGADO por padrão; com o toggle desligado o hash da simulação e os replays não mudam. Comportamento de fidelidade nunca é alvo de calibração; tolerância não afrouxa.
- Arquivos novos com até 200 linhas; marque todo trecho mexido com `claude---(perda-de-giro)`. No laço da física, só + − × ÷ e sqrt (determinismo).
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

Tarefa de DIAGNÓSTICO com protótipo: duas perdas de giro que o dono reclamou. Entrega: `docs/agentes/nuvem/perda-de-giro-resultado.md`. Nada muda o padrão; a física pura não muda.

1. **Parede no Arcade:** a parede é o único contato sem o desconto de giro do Arcade (`ganchosDeGiro` só cobre a ponta e o bey × bey; procure em `src/sim/arcade*.ts`). Uma medida local deu: a parede tira 0,05% do giro por batida (pior caso 1,5%), contra 4% por batida bey × bey e a ponta. Confirme a medida (4 pares × 4 sementes, BB-10, Arcade: perda por batida de parede, por choque e pela ponta) e implemente o desconto na parede atrás de toggle DESLIGADO (`arcade.giro.parede` ou parecido, linha no Em teste). Meça antes × depois. Se a parede não for culpada, diga qual canal é (pancada antes da parede? raspão quando o bey inclina?).
2. **L-Drago Destroy perde giro** (4548 → 2214 rpm em 8 s): a causa achada (`docs/agentes/nuvem/giro-ldrago-resultado.md`, ferramenta `npm run diag:giro-canais`) é o contorno de PC e borracha (y0 16 mm, antes do aro de metal em 18 mm) raspando no talude do BB-10. A semente 973229 (L-Drago Destroy × Fusion Hades) mostra o bey correndo na borda e queimando metade do giro em 2 s, até na física pura. Proponha 3 consertos (contorno, altura da pilha, estádio, ou uma regra do Arcade), com o custo e o risco de cada um (o que muda em calibração e replays). Prototipe o mais barato atrás de toggle DESLIGADO e meça o giro em 8 s e a semente 973229. É decisão de física do dono: não ligue nada por padrão.
Orçamento: até ~30 min de CPU.
