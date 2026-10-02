# content
Lê `data/`, valida com zod (erro aponta `arquivo → campo`) e compila para o `BeySpec` do sim.
Depende de: `core`, tipos do `sim`, `zod`.
Estender: tipo de dado novo = tipo em `tipos.ts` + esquema em `esquemas.ts` + rota em `carregar.ts`.
No navegador os dados chegam por `import.meta.glob`; no Node, por `tools/node/carregar-dados.ts`.
