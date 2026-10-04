<!-- claude---(atributos-v3) -->
# Atributos v3 — implementação incompleta

Carimbo: `27dd2c53f55b9be7164302733c06742f89c7cc0e*` (alterações sem commit).
Branch: `trilha/atributos-v3`. Data: 04-10-2026.

**Não está pronto para integrar.** Parei após duas tentativas na integração dos textos do painel, conforme a regra do dono.
O código ficou na worktree; não houve push, merge, acesso ao vault ou alteração de chaves.

## Implementado

- Descritores J/H/T/A/D/E e notas 0–10 em `src/content/atributos-v3.ts`, incluindo ponderação das pontas com troca em 0–600 rad/s.
- Conversão centralizada `1 + (nota − 5) × k`; `arcade.atributos.notaK` = 0,1, faixa [0; 0,18].
- `arcade.atributos.modelo` = 0 por padrão, com interruptor Em teste na janela J.
- V3 preserva o ATK calculado, usa 2ATK/(ATK+DEF) no dano extra, não reaplica ATK/DEF no giroPancada e mantém SPD neutro.
- Perda passiva `vida/(33,0682 × multSTA)`; não aplica novamente 1/STA sobre a vida física desigual.
- Campo opcional `atributosV3` no contrato do sim e marcador −12 no hash apenas quando ligado.
- Ajustes por bey em notas; guarda separada `beyblade.ajuste-atributos-v3`. Trocar o toggle restaura os ajustes da respectiva escala.
- Seleção lê os dados atualizados após aplicar o tuning; elenco aceita `npm run arcade:elenco -- --v3`.
- Catálogo regenerado por `npm run catalogo`.

## Validação e impedimentos

| verificação | resultado |
|---|---|
| `npx tsc --noEmit -p .` | passou, inclusive com os scripts de medição adicionados |
| `npx vitest run tests/content tests/sim/arcade tests/tools/painel-arcade` | ambiente impediu início: `spawn EPERM` ao carregar a configuração |
| mesmo recorte com `--configLoader native --pool threads`, última execução | **352 passaram, 1 falhou**, em 57 arquivos; 60,40 s informados pelo Vitest |
| cinco sanidades v3, faixa aberta (0,10), ajustes 0/10, ponderação das trocas, integração da rodada e guarda por escala | passaram |
| replay Arcade gravado, 20 checkpoints até 20.000 ticks | passou sem regerar o replay |
| ATK/DEF variados com dano extra desligado no v3 | mesma pancada física no choque controlado |
| limite de linhas, inspeção por contagem em disco | nenhum arquivo TypeScript de implementação alterado acima de 200; `data/arcade.ts` 199, `parametros.ts` 199 |
| portão e suíte inteira | não executados, por instrução |
| commits | nenhum: `git add -- src/sim/arcade.ts` recusado por falta de permissão para criar `D:/beyblade/sim/.git/worktrees/atributos-v3/index.lock` |

Falha pendente: `tests/tools/painel-arcade.test.ts:93`, teste “toda chave da janela tem texto ou cai no sem descrição ainda”.
Primeira tentativa adicionou os dois textos ao registro `TEXTOS`; o teste da lista exata dos onze textos falhou.
Segunda tentativa separou os textos novos em `TEXTOS_ATRIBUTOS_V3`; o teste de fallback continuou consultando apenas `TEXTOS` e falhou.
Nenhuma tolerância foi afrouxada. A integração entre o registro de textos e as expectativas desses testes precisa ser concluída.

## Medida (a)–(d)

**Não executada.** O trabalho parou no limite de tentativas antes da medição pesada; não há taxas de vitória novas.

| versão | situação |
|---|---|
| (a) modelo atual | não medido |
| (b) atributos todos 1 | não medido |
| (c) atributos atuais + aplicação corrigida | não medido |
| (d) notas v3 + aplicação corrigida | não medido |

Scripts preparados, mas ainda não validados por execução: `src/tools/diag/atributos-v3/{medir,trabalhador,variantes,relatorio}.ts`.
Planejam os mesmos 261 pares, seis sementes por par (7919 × 1…6), lados alternados, quatro versões,
orçamento somado de 30 min de CPU e teto de 580 s de relógio. Só pares completos nas quatro versões entram na comparação.
Há outro impedimento conhecido antes de executá-los: o ambiente também recusou `execFileSync('git', ...)` no Node (`spawnSync git EPERM`).
O carimbo do script precisará ser fornecido sem esse subprocesso neste ambiente. Não se gastou o orçamento da medida (a)–(d).

## Decisões tomadas

- Faixa de k [0; 0,18] mantém multiplicadores positivos mesmo nas notas manuais 0 e 10; padrão aprovado preservado em 0,1.
- V3 prevalece sobre `formulaTipo` e os protótipos `status.modelo`, mantendo recuo físico (sem acrescentar outro canal ATK/DEF).
- Ajustes antigos não são migrados silenciosamente para notas; as duas escalas têm guardas separadas. Passo manual continua 0,05.
- Referência de STA preservada na mediana congelada existente, 33,0682 s. A normalização instantânea não garante duração solo proporcional; não houve ensaio solo novo.
- Scripts de medição preparados para trabalhar apenas nesta worktree, sem a fila que grava fora dela. A medição não chegou a começar.

## Tabela de notas dos 46 beys

Cálculo leve com `carregarDadosNode()` e `atributosEfetivos()`, tuning carregado, modo padrão e `arcade.atributos.modelo = 1`, sem ajustes individuais.
São notas de design das peças, não resultados de confrontos. O elenco também as imprime com `npm run arcade:elenco -- --v3`.

| Bey | ATK | DEF | STA |
|---|---:|---:|---:|
| Big Bang Pegasis F:D | 8.46 | 3.55 | 3.37 |
| Blitz Striker 100RSF | 8.37 | 5.89 | 2.90 |
| Galaxy Pegasus W105R2F | 7.94 | 3.06 | 0.96 |
| L-Drago Destroy F:S | 8.17 | 2.73 | 3.82 |
| Lightning L-Drago 100HF | 7.90 | 3.06 | 1.45 |
| Mercury Anubis 85XF | 7.09 | 3.09 | 1.18 |
| Meteo L-Drago LW105LF | 7.95 | 2.09 | 1.46 |
| Omega Dragonis 85XF | 8.21 | 3.47 | 2.27 |
| Ray Unicorno D125CS | 4.48 | 5.26 | 4.81 |
| Spiral Lyre ED145MF | 8.00 | 2.46 | 2.05 |
| Storm Aquario 100HF/S | 7.49 | 2.63 | 1.44 |
| Storm Capricorn M145Q | 7.62 | 2.46 | 1.49 |
| Storm Pegasus 105RF | 7.44 | 3.80 | 1.07 |
| Storm Pegasus 105RF v2 | 7.54 | 3.52 | 0.99 |
| Wing Pegasis 90WF | 8.28 | 4.75 | 4.56 |
| Fang Leone 130W2D | 4.50 | 7.56 | 6.79 |
| Grand Cetus WD145RS | 3.77 | 5.81 | 5.25 |
| Gravity Destroyer AD145WD | 4.63 | 6.83 | 5.13 |
| Kreis Cygnus 145WD | 4.42 | 7.25 | 6.65 |
| Proto Nemesis AD145D | 2.95 | 6.63 | 3.22 |
| Rock Aries ED145B | 3.25 | 7.29 | 4.68 |
| Rock Leone 145WB | 3.23 | 6.98 | 5.01 |
| Rock Scorpio T125JB | 3.20 | 7.45 | 4.26 |
| Rock Zurafa R145WB | 3.38 | 7.33 | 5.49 |
| Twisted Tempo 145WD | 3.22 | 8.25 | 7.40 |
| Variares D:D | 4.70 | 6.94 | 6.56 |
| Vulcan Horuseus 145D | 4.58 | 6.35 | 4.50 |
| Beat Lynx TH170WD | 5.82 | 5.88 | 6.65 |
| Dark Bull H145SD | 4.75 | 5.90 | 4.48 |
| Dark Wolf DF145FS | 2.96 | 3.51 | 5.79 |
| Death Quetzalcoatl 125RDF | 7.76 | 5.63 | 2.88 |
| Diablo Nemesis X:D | 8.21 | 4.73 | 6.19 |
| Earth Eagle 145WD | 4.43 | 5.92 | 4.23 |
| Evil Befall UW145EWD | 4.26 | 6.02 | 6.28 |
| Flame Byxis 230WD | 4.23 | 5.29 | 4.77 |
| Fusion Hades AD145SWD | 3.89 | 4.41 | 8.11 |
| Sol Blaze V145AS | 3.00 | 3.80 | 6.65 |
| Thermal Lacerta WA130HF | 7.66 | 2.72 | 1.82 |
| Burn Fireblaze 135MS | 3.18 | 3.85 | 7.12 |
| Duo Uranus 230WD | 3.68 | 6.89 | 7.35 |
| Flame Libra T125ES | 3.65 | 3.30 | 7.59 |
| Flame Sagittario C145S | 3.69 | 3.34 | 7.04 |
| Flash Sagittario 230WD | 5.75 | 6.21 | 8.10 |
| Hades Kerbecs BD145DS | 5.41 | 4.13 | 8.82 |
| Phantom Orion B:D | 5.19 | 7.19 | 8.86 |
| Scythe Kronos T125EDS | 4.40 | 4.55 | 8.77 |
