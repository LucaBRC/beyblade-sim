# core
Matemática pura e determinística: vetor, quatérnio, PRNG com semente, hash de estado.
<!-- claude---(pilha-assento) -->
Também o assento das peças por célula (`assento.ts`: perfil, erosão, folga mínima) e a pilha do bey (`pilha-do-bey.ts`),
porque o content e o pipeline precisam da mesma conta e o core é o único bloco que os dois podem importar.
Depende de: nada.
Estender: função nova num arquivo pequeno, com teste em `tests/core/`.
Regra: só funções puras; nada de estado global, de `Math.random` ou de relógio.

<!-- claude---(trig) -->
## trig/
Trigonometria própria, igual bit a bit no Node e no navegador (o `Math.sin/cos/atan2/...` difere em até 1 ulp entre
versões do V8): `sen`, `cos`, `senCos` (uma redução só, mesmo bit que as duas separadas), `tan`, `atan`, `atan2`,
`asen`, `acos`, `hypot` (2 argumentos) e `hypot3`, em `src/core/trig/index.ts`.
- **Fonte:** porte do FreeBSD msun (família fdlibm): `e_rem_pio2.c` (Cody–Waite, π/2 em 3 partes), `k_sin.c`,
  `k_cos.c`, `k_tan.c`, `s_sin.c`, `s_cos.c`, `s_tan.c`, `s_atan.c`, `e_atan2.c`, `e_asin.c`, `e_acos.c`, `e_hypot.c`
  (https://github.com/freebsd/freebsd-src/tree/main/lib/msun/src). Cada arquivo guarda o aviso da Sun ("Permission to
  use, copy, modify, and distribute this software is freely granted, provided that this notice is preserved").
- **Operações:** só `+ − × ÷`, comparações, literais e `Math.sqrt/abs/floor/round/trunc`; nada de `**`, operador de
  bits, `%`, typed array ou `Math.PI` (`tests/core/trig-arquitetura.test.ts`). Os cortes de bits do original
  (`SET_LOW_WORD`) viraram o split de Veltkamp (`parte-alta.ts`).
- **Aceite:** ≤ 2 ulp contra o `Math` em 1e5 amostras por função e faixa (`tests/core/trig-*.test.ts`); erro verdadeiro
  contra referência exata em BigInt: sen/cos ≤ 0,75 ulp, atan2 1,28 ulp (o mesmo do fdlibm), hypot 0,5 ulp
  (`src/tools/diag/trig-comparar.ts`).
- **Limite:** a redução de faixa vale para |x| < 1647099 (~2²⁰·π/2); acima disso, finito, sen/cos/tan lançam
  `RangeError` (não há Payne–Hanek; o maior |arg| medido no sim é ~6,3). NaN e ±Inf dão NaN.
