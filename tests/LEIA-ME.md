# tests
Vitest, espelhando `src/` e `pipeline/`. `npm test` = tsc + vitest.
Os testes de `tests/sim/` com "Portão analítico" comparam a física com fórmulas fechadas: se falharem, pare e investigue; nunca alargue a tolerância.
Testes com dados reais pulam sozinhos se o acervo não existir.
`tests/replays/`: hashes de referência; `npm run replays:regerar` só quando a física mudou de propósito.
