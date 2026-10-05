<!-- claude---(calibrar-pontas) resultado da 2ª etapa, 05-10-2026 -->
# Resultado: calibrar-pontas, 2ª etapa (ruído, calibrador, faixas por ponta)

Branch `trilha/calibrar-pontas`, com o merge do `origin/master` `d3e83b2`. **Nada foi recalibrado**:
`data/tuning/calibracao.ts` é o do master. A 1ª tentativa (`38b7894`) foi revertida em `ca0a07d`, e o registro dela
ficou em `calibrar-pontas-resultado.md`.

## Resumo para o dono

1. **O ruído é real, mas não está em todo bey.** Leone (WB) e Libra (ES) dão o mesmo resultado em 20 sementes, mesmo com
   1 ulp de diferença no raioGiro (desvio de 1–3%). Pegasus (RF), L-Drago (LF), Earth Eagle (WD) e Omega (XF) mudam
   13 a 20 das 20 sementes com 1 ulp. Mesmo assim, a **mediana** desses beys quase não se mexe (43,4 → 44,0 s).
   Conclusão: a medida de 3 sementes pela média era ruído; a mediana de 10 sementes é confiável.
2. **O calibrador foi arrumado**: partida exata, mediana de 10 sementes, auto-KO como taxa e busca só no raioGiro (o μ
   fica com a fonte de literatura). Os detalhes estão na seção 2.
3. **A decisão "stamina > defesa" não fecha só com o raioGiro.** O teto é o ar, uma chave GLOBAL (`fisica.arFormato`
   = 4,5, da Fase E). Com o raioGiro no mínimo, as pontas afiadas de stamina chegam a ~95–130 s, e as de bola a
   160–210 s. Com o ar em 1, a afiada chega a 260–290 s, mas o Leone (roda pesada) vai a 495 s. Isso deixa duas opções
   (seção 3), e **a escolha entre elas é do dono**:
   - **A**, ar como está: tudo encolhe, e a defesa precisa ficar abaixo de ~90 s. A âncora do Leone (≈ 250 s) é
     abandonada.
   - **B (recomendada)**, recalibrar o ar para baixo: ficam as duas âncoras reais (RF 20–69 s, WB ≈ 250 s) e a stamina
     passa a defesa. Custa mexer numa chave que move os 46 beys.
4. **Acoplamento com o Arcade.** O STA dos atributos v3 usa o produto μ·raioGiro (`src/content/atributos-v3.ts`,
   `apoio`). Calibrar o raioGiro muda os atributos do Arcade. Quem recalibrar precisa rodar os testes de atributos e
   avisar a trilha do triângulo.

## 1. Ruído (`npm run calibrar:ruido -- --workers 3`, `a364c35`*, 9 min de relógio, 27 min de CPU)

Cada bey roda em 20 sementes do lançamento normal, com o tuning do master, e depois de novo com o raioGiro da ponta + 1 ulp.
A coluna "sementes" é o mínimo de sementes para a mediana cair a ±10 / ±15 / ±20% da mediana das 20 em 90% dos sorteios
(reamostragem determinística, `src/tools/calibrar/estatistica.ts`).

| bey (ponta) | mediana (s) | média (s) | desvio | p10–p90 (s) | auto-KO | 1 ulp muda | sementes ±10/15/20% |
|---|---|---|---|---|---|---|---|
| Storm Pegasus 105RF (rf) | 43,4 → 44,0 | 45,1 | 14% | 37–53 | 0% | 20/20 | 20 / 15 / 8 |
| Meteo L-Drago LW105LF (lf) | 82,7 → 83,1 | 77,7 | 20% | 73–85 | 0% | 20/20 | 3 / 3 / 3 |
| Rock Leone 145WB (wb) | 155,6 → 155,6 | 156,0 | 1% | 153–159 | 0% | 0/20 | 3 / 3 / 3 |
| Flame Libra T125ES (es) | 91,5 → 91,5 | 91,7 | 3% | 88–95 | 0% | 0/20 | 3 / 3 / 3 |
| Earth Eagle 145WD (wd) | 55,0 → 55,0 | 48,1 | 28% | 26–56 | 5% | 13/20 | 10 / 8 / 5 |
| Omega Dragonis 85XF (xf) | 23,5 → 23,0 | 24,0 | 71% | 8–44 | 35% → 40% | 20/20 | > 20 em todas |

O que isso diz:
- **O L-Drago é bimodal**: 18 sementes em ~83 s e 2 em 27–41 s. A média (77,7 s) mente; a mediana não.
- **No Omega, o tombo domina**: ele tomba em 35–40% das sementes, e nenhuma quantidade de sementes estabiliza a mediana.
  Nesse bey, o que vale medir é a taxa de auto-KO.
- **Escolha: 10 sementes.** Com elas, a mediana fica a ±15% em todos os beys medidos, menos o Omega. Com 20, o custo
  dobra e só o Pegasus ganha a faixa de ±10%.

## 2. O calibrador arrumado (`a364c35`)

| problema | conserto | onde |
|---|---|---|
| a busca avaliava `exp(log(x))` em vez do valor de partida, e o sim é caótico na última casa | o início entra exato, nas duas versões da busca | `busca.ts` |
| média de 3 sementes | **mediana de 10** (`SEMENTES` = 1..10) | `alvos.ts`, `medicao.ts` |
| auto-KO custava 2 POR semente: um tombo em 3 valia um tempo 4× fora | **taxa** × `PESO_AUTO_KO` = 1: 10% de auto-KO custa 0,10, o mesmo que errar o tempo em ~37% | `alvos.ts`, `medicao.ts` |
| buscava μ, raioGiro e atritoInterno (redundante: o giro se gasta pelo produto μ·raioGiro) | **só o `raioGiro`** (`design` em todas as pontas). O μ fica com a fonte de literatura | `calibrar.ts` |
| o arquivo gerado só regravava as chaves da busca | **regrava toda chave que já está em `calibracao.ts`** com o mesmo valor (ar, contorno e os μ e atritoInterno da Fase E) | `calibrar.ts`, `chavesGravadas` em `medicao.ts` |
| sem medida de ruído | `npm run calibrar:ruido -- [--sementes N] [beys...]` | `ruido.ts`, `estatistica.ts` (novos) |

Testes novos em `tests/tools/calibrar-ruido.test.ts` (9): estatística, partida exata (síncrona e paralela), mediana e
taxa, perda do auto-KO e chaves gravadas. Os testes da área passam (`npx vitest run tests/tools/calibrar*`: 4 arquivos,
24 testes), e o tsc está limpo. Não rodei o `npm run calibrar` inteiro (a ordem foi não recalibrar). A estimativa de
custo está na seção 4.

## 3. Faixas por ponta (proposta; a decisão é do dono)

### O que a física alcança hoje (sonda: raioGiro no mínimo e no máximo da faixa, 5 sementes, mediana, ar 4,5)

| ponta | bey | raioGiro mín → s | raioGiro máx → s |
|---|---|---|---|
| es (afiada, solta) | Flame Libra T125ES | 106 | 60 |
| s (afiada) | Flame Sagittario C145S | 94 | 51 |
| eds (afiada, solta) | Scythe Kronos T125EDS | 130 | 68 |
| bd (bola, solta) | Phantom Orion B:D | 212 | 46 |
| wb (bola) | Rock Leone 145WB | 162 | 62 |
| wd (bola) | Earth Eagle 145WD | 171 | 36 |
| lf (flat) | Meteo L-Drago LW105LF | 107 | 42 |
| rf (flat de borracha) | Storm Pegasus 105RF | 102 | 24 |
| rs (afiada de borracha) | Grand Cetus WD145RS | 84 | 23 |

Com o raioGiro mínimo e o **ar em 1** (3 sementes): Libra 287 s, Sagittario 259 s, Leone 495 s. **O ar decide o teto.**
Mesmo sem ar, a roda pesada do Leone faz uma ponta de bola durar mais que uma afiada num bey leve. A faixa é por ponta,
mas a roda do bey continua pesando.

### Famílias (pela `forma` e pelo μ do dado; os modos com troca contam pelo modo de alto giro)

| família | pontas | fonte da ordem | opção A: ar 4,5 (s) | opção B: ar recalibrado (s) |
|---|---|---|---|---|
| flat de borracha | rf, rf-v2, r2f, rsf, rdf | **real**: Pegasus 105RF, fórum 20–25 s, outra fonte 1:09 | 20–69 | 20–69 |
| afiada de borracha | rs, cs | design: a borracha agarra e gasta como a flat de borracha | 20–69 | 20–69 |
| flat de plástico | lf, hf, hf-s, mf, wf, xf, q, f-s, f-d, x-d | design: menos agarre que a borracha, mais que a bola | 30–80 | 40–120 |
| bola | wb, wd, w2d, d, dd, sd, b, jb | **real** no teto: Rock Leone WB ≈ 250 s (confiança baixa) | 60–90 | 150–250 |
| stamina (afiada de plástico e pontas soltas) | s, es, eds, ds, ms, as, fs, swd, bd, ewd | design: decisão do dono, a stamina gira mais que a defesa | 90–130 | 250–380 |

Notas:
- **bd e ewd** são bolas soltas (o eixo gira livre, `solta`). Pela regra "o tempo vem da ponta", elas entram na stamina,
  como a es e a eds. Na sonda, a bd foi a ponta que mais durou (212 s).
- **fs, swd e as** são afiadas de base larga. Ficam na stamina pela forma do dado. Se o dono quiser uma família de
  "equilíbrio", são elas.
- **Opção A:** cabe no que a física alcança, mas a stamina fica no teto da faixa do raioGiro (S: 94 s no mínimo), sem
  folga. O Leone cai de 155 s para menos de 90 s.
- **Opção B:** precisa recalibrar o `fisica.arFormato` (faixa 1–8, `design`, sem medida) junto, e subir o `TETO_SOLO`
  de 400 para ~480 s, para a stamina não bater no teto. Ainda falta verificar se o rf continua alcançando 20–69 s com
  menos ar: com 4,5, o raioGiro máximo dá 24 s.

**Perguntas para o dono:**
- A ou B?
- fs, swd e as ficam na stamina?
- bd e ewd ficam na stamina?

## 4. Custo da próxima calibração (estimativa)

- **Com a busca de hoje** (1 volta, 4 cortes): 35 chaves × ~7 avaliações × 10 sementes × 10–25 s de CPU
  ≈ **400–800 min de CPU**.
- **Para caber em ~90–120 min**:
  - **1 bey por ponta**: o de referência, se houver; senão, o primeiro em ordem alfabética.
  - **Busca por bissecção** no log do raioGiro, porque o tempo solo cai quando o raioGiro sobe (a sonda confirma nas
    9 pontas): ~4 avaliações por ponta.
  - **3 sementes** nas pontas não caóticas (WB e ES: desvio de 1–3%); 10 nas outras.
- Isso fica para a próxima etapa, depois da escolha A/B.
- O `alvos-pontas.ts` de hoje (faixa pelo tipo do bey) foi marcado como superado e será trocado pela tabela escolhida.

## Comandos e números

- Ruído: `npm run calibrar:ruido -- --workers 3`: `real 9m21s`, `user 27m01s`.
- Sondas (scripts temporários com `executarTarefa` pelo pool, apagados): raioGiro mín/máx, 9 beys × 2 × 5 sementes,
  `user 11m10s`; ar 1 × 4,5, 3 beys × 2 × 3 sementes, `user 5m31s`.
- Total de CPU desta etapa: ~45 min.
- `npm run portao` (`9b3cee1`): **VERDE**: tsc ok, vitest 250 arquivos e 1652 testes ok, vazão 10 533 ticks/s.
