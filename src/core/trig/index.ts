// claude---(trig)
// Trigonometria própria de precisão completa (família fdlibm/FreeBSD msun), só com + − × ÷, Math.sqrt/abs/floor/round
// e literais: o mesmo bit no Node e no navegador, ao contrário do Math.sin/cos/atan2/..., que cada versão do V8
// arredonda do seu jeito (a página src/tools/determinismo/ divergia no tick 5 do solo-pegasus por isso).
// Tarefa 10a do plano física v1.0; a troca dos pontos de chamada entrou em 358dcc9
// (tests/arquitetura/sem-transcendentais.test.ts). claude---(docs-v1)
// Faixas do sim medidas por src/tools/diag/trig-args.ts; ≤ 2 ulp contra o Math testado em tests/core/trig-*.test.ts;
// erro verdadeiro (contra referência exata em BigInt) medido por src/tools/diag/trig-comparar.ts.
// Este arquivo só reexporta: a fonte (FreeBSD msun/fdlibm, com URL) e o aviso de licença da Sun estão em cada arquivo
// de implementação.

export { sen, cos, senCos, tan } from './seno.ts';
export type { SenCos } from './seno.ts';
export { atan, atan2 } from './atan.ts';
export { asen, acos } from './asen-acos.ts';
export { hypot, hypot3 } from './hipot.ts';
export { LIMITE_REDUCAO } from './reducao.ts';
