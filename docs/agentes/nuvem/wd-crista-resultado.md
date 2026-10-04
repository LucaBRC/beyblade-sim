<!-- claude---(wd-crista) resultado da tarefa na nuvem, 04-10-2026 -->
# wd-crista: contato exato da bola com o relevo (resultado)

Branch `trilha/wd-crista`. Toggle **`fisica.contatoBolaExato`** (0/1, limiar 0,5), **desligado** (tuning 0 em `data/tuning/contato-bola.ts`).
Descrição no F1 (`src/tools/ajustes/nomes.ts`, "Em teste"). Desligado: o `PontaSpec` nem tem o campo, então spec, hash e replays não mudam
(`tests/replays` verde; teste do toggle em `tests/sim/bola-exata.test.ts`).

## O que mudou
- `src/sim/tips/bola-exata.ts` (novo, 38 linhas): ponto do relevo mais próximo do centro da esfera. Grade grossa (passo R/6, disco de raio R,
  inclui o ponto sob o centro) + busca em cruz com o passo caindo pela metade até R·1e-4. Penetração = R − |c − S|, normal = (c − S)/|c − S|.
  Passos fixos, só + − × ÷ e sqrt. Sai cedo (sem varredura) se o centro está a mais de R + 8 mm do relevo sob ele.
- `src/sim/tips/bola.ts`: usa o contato exato quando `ponta.contatoExato`; senão, a conta de antes, intacta.
- Toggle: `data/fisica.ts` (faixa 0–1), `compilar-ponta.ts` (só a forma `bola`), `bey-spec.ts`, `tipos.ts`, `esquemas.ts`, `parametros.ts`, `docs/parametros.md` (regerado).
- Uma tentativa anterior (iteração no plano tangente, 4 voltas) falhou: errava a normal e a penetração em 121–123 mm (ponto que cai do outro lado da
  crista). Foi trocada pela varredura + busca em cruz, que bate com a varredura de força bruta do diag (`exato.ts`) em 118–132 mm, passo 1 mm.

## Antes × depois (WD, Beat Lynx × Big Bang Pegasis, física pura)
| Medida | desligado | ligado | comando |
|---|---|---|---|
| Velocidade máx. do bey 0 nos ticks 1552–1560 (semente 543457, duelo) | 1,049 m/s | 0,171 m/s | `node src/tools/diag/wd-crista/ligado.ts` |
| Ganho máx. em 10 ticks, sem bey×bey (mesmo duelo) | 0,921 m/s | 0,049 m/s | idem |
| Penetração máx. (tick ≥ 100, sem bey×bey) | 3,606 mm | 0,275 mm | idem |
| Solo, 9 sementes, 6 s: saltos (CM > 36 mm) / energia injetada pelo chão | 30 saltos, 11,4 mJ (média) | 0 saltos, 0,0 mJ | `node src/tools/diag/wd-crista/comparar.ts --modo solo --sementes 8 --ate 6 --sem-exato` |
| Duelo (física pura), mesma tabela: energia injetada pelo chão | 17,4 mJ (média) | 0,0 mJ | `... comparar.ts --modo duelo --fisica --sementes 8 --ate 6 --sem-exato` |

Os saltos que sobram no duelo vêm de choque bey × bey (a energia injetada pelo chão é 0). Em ticks 1552–1560 as duas corridas já divergem desde o
tick 84, então a comparação tick a tick não vale: o que vale é a janela e o máximo da corrida. `ticks-pulo.ts --ligar` roda o diag com o toggle ligado.

Testes (`tests/sim/bola-exata.test.ts`, 12 casos, 7 s): esfera da WD assentada na crista (118–132 mm) afundada 0,3 mm dá penetração entre 0,18 e 0,3 mm
(< 0,5), contra mais de 0,5 mm no modelo antigo; WD solo ligada ganha < 0,2 m/s em 10 ticks (antigo: > 0,2); bola de 0,4 e 4 mm em chão plano, plano com bey
inclinado 20° e plano inclinado 10° dão o mesmo contato de hoje (penetração 1e-7, ponto 1e-6, normal 5e-4: a busca para em R·1e-4).

## Custo
Duelo do diag, 3 rodadas: 7761–9259 ticks/s desligado e 6770–8052 ligado (≈ −15 %, ruído de ±10 %). Só quem tem ponta bola paga; ponta plana, afiada e
borracha não passam por aqui. Portão (`npm run portao`, com o toggle desligado, o padrão): vazão 11318 ticks/s, piso 10000.

## O que o toggle muda nos outros beys (solo, BB-10, física pura, 5 sementes, 4 s; `beys-reais.ts [--ligar]`)
Saltos com a crista, desligado → ligado: Phantom Orion B:D (R 7,95) 8 → 0; Dark Bull SD (6,5) 1 → 0; Vulcan Horuseus D (8,26) 4 → 0; Proto Nemesis DD (8,26)
9 → 0; Beat Lynx WD 16 → 0; Earth Eagle WD 12 → 0; Kreis Cygnus WD 10 → 0; **Fang Leone W2D (9,45) 17 → 1; Evil Befall EWD (10,35) 12 → 2**. WB (4,6), JB, ED
(2,98) e a borracha ficam iguais (Δvy 0,64 → 0,48 nos dois WB; a injeção de 0,8 mJ some). Os dois que sobram (W2D, EWD) também saltam um pouco sem crista (EWD 1 salto), então
parte do resto não vem da crista; não investiguei. Beys sem ponta de bola não mudam.

## Para o dono
- Ligar por padrão? Ligado, a WD, a EWD e a B:D deixam de "voar" na Tornado Ridge, mas a física de toda ponta de bola muda (replays e fidelidade seriam regerados). Não liguei.
- O toggle não é calibração: é a física certa (a esfera toca onde toca) contra a aproximação do plano local.

## Limites
- `tests/tools/electron.test.ts` falha aqui e no master (caminho `D:/` do Windows no Linux); o resto do portão passou: tsc, vitest (1560 testes), vazão.
- Sem validação do exato em estádios que não sejam o BB-10, e a busca devolve o ponto mais próximo global da grade grossa (passo R/6), não todos os contatos.
