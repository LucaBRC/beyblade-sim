# content
Lê `data/`, valida com zod (erro aponta `arquivo → campo`) e compila para o `BeySpec` do sim.
Depende de: `core`, tipos do `sim`, `zod`.
Compila: `compilarBey` (BeySpec, com a pilha por assento de `pilha-bey.ts` e o contorno empilhado de `contorno-bey.ts`), <!-- claude---(pilha-assento) --> `compilarMateriais` (tabela de contato),
`compilarEstadio` (grade) e `compilarArena` (raio de fora e saídas medidas no anel de r = 172 mm). As regras não se compilam: `Dados.regras` já é o formato do game. <!-- claude---(content-1b) -->
Estender: tipo de dado novo = tipo em `tipos.ts` + esquema em `esquemas.ts` + rota em `carregar.ts`.
No navegador os dados chegam por `import.meta.glob`; no Node, por `tools/node/carregar-dados.ts`.
