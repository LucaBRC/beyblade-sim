<!-- claude---(diag-rf) -->
# diag
Diagnóstico tick a tick de um bey sozinho no BB-10, sem mexer no sim: `node src/tools/diag/diag-rf.ts <bey> [--semente 1]
[--de 1] [--ate 2] [--serie 20] [--subjanela 500] [--sem-crista] [--centro15]`.
`rastro.ts` roda o MESMO `resolverContatos` num clone espião do corpo (5 escritas por contato por passada) e confere bit a bit
com o passo real; `corrida.ts` confere o hash contra o `rodarSolo`. `resumo.ts`, `regioes.ts` e `direcao.ts` fazem as contas.
`--sem-crista` é contrafactual só em memória (o dado não muda). Corridas curtas (até ~12 s simulados) rodam direto; não é medida pesada.

<!-- claude---(diag-saida) -->
## saida/ (ferramentas da trilha `diag-saida`, copiadas na Tarefa 1 do plano v1)
Diagnóstico das saídas e dos ring-outs: `node src/tools/diag/saida/saida.ts solo <bey> <sementes> [--teto 30]` ou
`duelo <a> <b> <semente>`. `rastro.ts` roda uma sombra do laço de impulsos (`sombra-impulsos.ts`) e confere com o passo
real (a linha "divergências sombra × real" tem que dar 0; se não der, a sombra ficou velha em relação a `impulsos.ts`).
`crista-salto.ts`, `nocautes.ts`, `duelos.ts` e `varredura.ts` usam as variantes contrafactuais de `variantes.ts` (só em
memória). Pasta própria porque o `rastro.ts` daqui é outro que o da `diag-rf` acima.
