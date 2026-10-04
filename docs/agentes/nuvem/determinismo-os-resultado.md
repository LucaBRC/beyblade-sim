# Resultado: determinismo-os

<!-- claude---(determinismo-os) -->
Ambiente: Linux x86_64 (kernel 6.18), Node v22.22.0, vitest 5.0.3, master 23a6f20. Nenhum replay foi regravado.

Comando: `npx vitest run tests/replays tests/fundacao.test.ts --reporter=verbose`

| replay | resultado (hashes gravados × recalculados no Linux) |
|---|---|
| arcade-pegasus-libra.json | igual |
| duelo-pegasus-ldrago.json | igual |
| lab-duelo-pegasus-ldrago.json | igual |
| solo-ldrago.json | igual |
| solo-leone.json | igual |
| solo-libra.json | igual |
| solo-pegasus.json | igual |
| sem-manifold/duelo-pegasus-ldrago.json (âncora) | igual, bit a bit |

Suíte inteira (`npx vitest run`): 1362 passam, 1 falha. A falha é `tests/tools/electron.test.ts`
(`caminhoLocal('D:/app/dist', ...)` usa `path.join` com caminho de Windows, que no Linux dá outro
separador). É teste de caminho do app desktop, não toca a simulação.

Auditoria estática: `grep` em `src/sim` por Math.sin/cos/tan/atan/atan2/asin/acos/exp/log/pow/cbrt/hypot/
sinh/cosh/tanh/random e `**` fora de comentário não achou nada. A física só usa + − × ÷ e sqrt
(IEEE 754 exato), então não há causa para divergência entre Linux e Windows.

Conclusão: nenhuma divergência, não há primeiro tick divergente a isolar. Limite da prova: só o Linux foi
rodado aqui; para fechar, rodar o mesmo comando no Windows do dono e conferir que dá o mesmo resultado.
