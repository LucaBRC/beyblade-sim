<!-- claude---(diag-rf) -->
# diag
Diagnóstico tick a tick de um bey sozinho no BB-10, sem mexer no sim: `node src/tools/diag/diag-rf.ts <bey> [--semente 1]
[--de 1] [--ate 2] [--serie 20] [--subjanela 500] [--sem-crista] [--centro15]`.
`rastro.ts` roda o MESMO `resolverContatos` num clone espião do corpo (5 escritas por contato por passada) e confere bit a bit
com o passo real; `corrida.ts` confere o hash contra o `rodarSolo`. `resumo.ts`, `regioes.ts` e `direcao.ts` fazem as contas.
`--sem-crista` é contrafactual só em memória (o dado não muda). Corridas curtas (até ~12 s simulados) rodam direto; não é medida pesada.
