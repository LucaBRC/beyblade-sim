// claude---(trig)
// Parte alta de um double com 21 bits de mantissa, pelo split de Veltkamp com C = 2³² + 1. Faz o papel do
// SET_LOW_WORD(x, 0) do fdlibm/msun (zerar os 32 bits de baixo) sem mexer em bits: arredonda em vez de truncar, mas
// tem a mesma largura, então o produto alta × alta continua exato (42 bits) e as contas de k_tan.c, e_acos.c e
// e_asin.c ficam iguais. Só para |x| ≲ 1e298 (x·C não pode estourar).
// Fontes: o split é de T. J. Dekker, "A floating-point technique for extending the available precision",
// Numer. Math. 18 (1971), que o atribui a G. W. Veltkamp; o SET_LOW_WORD que ele substitui é a macro de FreeBSD msun
// lib/msun/src/math_private.h (https://github.com/freebsd/freebsd-src/blob/main/lib/msun/src/math_private.h).
// Nenhum código da Sun foi copiado aqui.

const C = 4294967297; // 2³² + 1

export function parteAlta(x: number): number {
  const c = x * C;
  return c - (c - x);
}
