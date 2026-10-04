# Resultado: electron-linux

<!-- claude---(electron-linux) -->
**Causa:** o bug era só do teste. `tests/tools/electron.test.ts` passava a raiz `D:/app/dist` a `caminhoLocal`.
No Linux o `path` não a trata como absoluta, então `resolve` a prefixava com o diretório atual
(`/home/user/beyblade-sim/D:/app/dist/...`), e o `join` esperado dava `D:/app/dist/...`. O código de
`electron/politica.cjs` está correto e **não foi tocado** (comportamento no Windows igual).

**Conserto:** o teste monta a raiz com `resolve('/app/dist')` (absoluta em qualquer sistema) e espera `join(raiz, ...)`.

**Números:**
- `npx vitest run tests/tools/electron.test.ts`: 5 de 5 passam (antes: 1 falhava).
- `npx tsc --noEmit -p .`: limpo.
- `npm run portao` (uma vez): VERDE. tsc ok; vitest 203 arquivos passam, 4 pulados, 1363 testes; vazão 10675 ticks/s (piso 10000).
  Carimbo `d2390b9*` (rodou com a mudança ainda sem commit).

**Arquivos:** `tests/tools/electron.test.ts`, este resultado. Sem mudança de física, hash ou replays.
