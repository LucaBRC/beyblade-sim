<!-- claude---(consertos-pequenos) -->
# Resultado: consertos-pequenos (branch `trilha/consertos-pequenos`)

## 1. CPU nível 2 quase não investia
- **Medida** (`node src/tools/diag/cpu-esperta-medida.ts --sementes 20 --segundos 30`, 20 sementes × 2 lados, Investidas do 2P por rodada; `NV=2,3` mede só alguns níveis). Antes = lógica velha reproduzida com os fatores neutros.

| nível | antes | depois |
|---|---|---|
| 0 (hoje) | 1,4 | 1,4 (não muda) |
| 1 fácil | 0,6 | 0,6 |
| 2 médio | 0,4 | 0,8 |
| 3 difícil | 0,4 | 1,1 |

- **Causa** (dois efeitos): (a) "rival lento" era `velLenta` = 0,15 m/s fixos para todo nível, e o rival quase nunca está tão parado; (b) a barra: a Investida custa 1,0 e a barra enche 0,3/s, então o Desvio por "rival rápido" (níveis 2 e 3) gastava a barra antes e a Investida ficava sem energia. A rodada dura ~5 s, então cabem ~2 Investidas no máximo.
- **Conserto** (`src/game/cpu-esperta.ts`): "lento" = `velLenta` × (1, 3, 3); o Desvio por rival rápido só gasta a barra que sobra acima de uma guarda de Investida (0, ½, 1). Bloqueio contra a Investida do rival, Desvio na borda e o ramo do fácil não mudam; o triângulo fica. Nível 0 intacto (hash e replays não mudam).
- Testes: `tests/game/cpu-esperta.test.ts` (bloco "Investida por nível"; dois testes antigos ajustados porque o difícil agora lê 0,3 m/s como lento e guarda a barra contra rival rápido).
- **Pergunta ao dono:** o difícil agora NÃO gasta Desvio por rival rápido com a barra cheia (guarda 1: ele guarda a barra para a Investida; só desvia na borda ou em reação à Investida do rival). Quer que o difícil continue desviando de rival rápido (fica ~0,8 Investida/rodada em vez de 1,1)? As medidas têm ruído (20 sementes); os níveis 1<2<3 se mantiveram em todas as variantes testadas.

## 2. Revanche com combo apagado
- `historico.ts`: `origemDaRevanche` (puro). Combo apagado: usa o bey de fábrica com as mesmas peças guardadas na partida (`escolhas[i].pecas`) ou o primeiro de fábrica, com aviso (`console.warn` + `LigacaoSelecao.avisar?`, opcional). Antes `escolhaDoBey` lançava erro. `tela.ts`: `repetir` usa a função. Teste: `tests/tools/revanche-combo-apagado.test.ts`.
- Ressalva: o histórico da seleção só guarda `origem` e `pecas` (em memória), não o replay; as peças guardadas servem só para achar o equivalente de fábrica. Não recria o combo apagado. Nada liga o `avisar` na interface ainda (só o console), pois o gancho visual é da tela da Oficina.

## 3. Retrato do combo atrasado
- A ordenação com combos na frente já existia inline em `retratos.ts`. Extraí para `fila-retratos.ts` (`filaDeRetratos`, puro, estável) e cobri com `tests/tools/fila-retratos.test.ts`. Se o atraso persistir na tela, a causa não é a ordem da fila (não consegui ver tela aqui): provável custo de `montarCombo`/carregar o .glb de cada combo.

## 4. Guia numérica no F1
- `modelo.ts`: `CONTROLES_NUMERICOS` (`guiaAceleracao`, `guiaCadaS`) e `ehInterruptorDeGolpe`; os dois sliders aparecem. `canal-arcade.ts`: só interruptores vão a `mudarGolpe/valorGolpe`; a numérica segue como valor do painel F1 (tuning da próxima rodada, como as chaves arcade). Testes em `tests/tools/painel-arcade.test.ts` e `tests/tools/canal-arcade.test.ts`.

## Verificação
- `npx tsc --noEmit -p .` limpo. `npm run portao`: tsc ok, vazão ok (10674 ticks/s), vitest 1 falha preexistente e alheia (`tests/tools/electron.test.ts`, caminho `D:/` no Linux; falha igual sem as minhas mudanças).
