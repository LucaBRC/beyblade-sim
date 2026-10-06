# tests
Vitest, espelhando `src/` e `pipeline/`. `npm test` = tsc + vitest.
Os testes de `tests/sim/` com "Portão analítico" comparam a física com fórmulas fechadas: se falharem, pare e investigue; nunca alargue a tolerância.
Testes com dados reais pulam sozinhos se o acervo não existir.
`tests/replays/`: hashes de referência; `npm run replays:regerar` só quando a física mudou de propósito.
<!-- claude---(a2-ganchos) -->
`tests/sim/trava-ganchos.test.ts` (+ `.json`): hash de batalhas inteiras (a rodada da tela com cada toggle das regras de jogo, 2 sementes, crista ligada). Os replays de `tests/replays/` cobrem poucos cenários arcade; esta trava pega a troca de ordem de um gancho. **`npm run replays:regerar` NÃO a regrava**: mudou a física de propósito, rode `TRAVA_GERAR=1 npx vitest run tests/sim/trava-ganchos.test.ts` e commite o `.json` junto.
