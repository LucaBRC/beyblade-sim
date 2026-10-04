# Tarefa na nuvem: fidelidade-decisoes

<!-- claude---(nuvem) brief da leva 3, 04-10-2026 (noite) -->

REGRAS COMUNS (tarefa na nuvem, simulador de Beyblade; responda e comente em português do Brasil)
- Leia antes: LEIA-ME.md da raiz e docs/agentes/LEIA-ME.md (as regras de lá mandam). Instale com `npm ci`.
- Crie a branch `trilha/fidelidade-decisoes` a partir do master e trabalhe só nela. Commits pequenos, mensagem em português, terminando com:
  Co-Authored-By: Claude <noreply@anthropic.com>
  No fim, `git push origin trilha/fidelidade-decisoes` (repositório privado). NÃO abra PR, issue nem nada público. NÃO faça merge no master.
- Não há modelos 3D nem sons no repositório (public/modelos e public/sfx são do dono, fora do git): nada de tela, print ou GPU. Os testes e as ferramentas de Node rodam.
- Função nova entra atrás de toggle DESLIGADO por padrão; com o toggle desligado o hash da simulação e os replays não mudam. Comportamento de fidelidade nunca é alvo de calibração; tolerância não afrouxa.
- Arquivos novos com até 200 linhas; marque todo trecho mexido com `claude---(fidelidade-decisoes)`. No laço da física, só + − × ÷ e sqrt (determinismo).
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

Tarefa de DIAGNÓSTICO (sem mudar física, tolerância nem `tests/fidelidade/trava.json`): preparar as decisões do dono sobre os comportamentos de fidelidade que falham. Entrega: `docs/agentes/nuvem/fidelidade-decisoes-resultado.md`.

Hoje passam 3 de 16 (3, 9, 21). Rode `npm run fidelidade` para o relatório atual. A tabela de 03-10 (física congelada `fisica-congelada-v1` + calibração única `4a504d4`):

| # | medida | limite |
|---|---|---|
| 1 | pétalas 9/5/6/6/5, r médio 71–87 mm | ≥ 4 e r em [100, 150] (a RF fica perto do centro) |
| 2 | ganho com borracha −5,54 rad/s por choque × toda de metal −6,36 | > 0 e ≥ 2× (borracha não comprime: contato macio desligado) |
| 5 | Pegasus alvo m·Δv 57,6 × Leone alvo 97,5 mN·s (0,61×) | ≥ 1,25× |
| 7 | Pegasus sobe 0–29° antes de deitar, precessão desacelera | ≥ 5° e precessão acelera |
| 10 / 10b | Pegasus às vezes orbita ao contrário; órbitas opostas no 1º choque 68% | ≥ 2 voltas nos dois sentidos; ≥ 70% |
| 11 | raio médio RF 72, LF 134, WB 93, ES 57 mm | RF e LF > WB + 10; WB > ES + 10 |
| 12 | WB e ES não voltam a < 3° (8,7–9,5° e 13–15° aos 10 s) | WB volta |
| 15 | roda +4 mm: altura do choque 21,15 → 21,11 mm | sobe ≥ 2 mm (não é artefato do manifold) |
| 16 | ES presa/solta 1,000× (o eixo nunca limita com raioGiro 0,055 mm) | ≥ 1,1× |
| 18 | paredes devolvem; nenhuma saída elimina | sai pela saída certa (a RF freia antes da borda) |
| 22 | P×L mediana 28,0 s; Libra × Leone 13,3 s | [3, 40]; ≥ 60 s |
| 23 | Pegasus 84%, L-Drago 17% (200 duelos) | 25–75% |

Limites conhecidos do motor que provavelmente explicam vários (o dono decidiu alguns): corpo rígido único (sem folga entre peças; ES quase estática); contorno = silhueta externa por ângulo (sem reentrâncias); inércia de corpo de revolução; teto de 60° na normal bey × bey; choque instantâneo (contato real dura 0,1–0,5 ms); sem atrito de giro entre beys; crista da Tornado Ridge sem forma medida (altura 2,12 mm de resumo de busca), rampa 21° (a wiki diz ~30°); cone de ~4° da ponta plana (decisão dele: fica); borracha sem deformação; todo raioGiro é design (abaixo do real); warm start e contato macio desligados; ar sem arrasto de translação; ponta com restituição constante. A frente 2 da ponta plana (Johnson no descolamento, raio da quina medido, tigela por spline) está ADIADA pelo dono: pode citá-la como opção, não implementá-la.

Para cada um:
- a causa provável, conferida com uma ferramenta de `src/tools/diag/` (crie uma nova se precisar);
- de que tipo é: modelo (a física não tem o fenômeno; ver os "limites conhecidos" no LEIA-ME do motor), dado (número sem fonte), métrica (o teste mede a coisa errada) ou fonte (o critério não tem base);
- 2 ou 3 opções de conserto, com custo (arquivos), risco (recalibrar as pontas? regerar replays?) e se dá para pôr atrás de toggle;
- a sua recomendação e a ordem.
Inclua a proposta de métrica do comportamento 2 que está pendente: trocar "ganha giro em ≥ 20% dos choques" por "giro médio ganho por choque com borracha ≥ 2× o do controle todo de metal".
Agrupe os que têm a mesma causa (ex.: 1, 11 e 18 parecem ser todos a RF freando no centro). Orçamento: até ~90 min de CPU (é a tarefa de medida mais pesada da leva).
