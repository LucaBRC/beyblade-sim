// claude---(atributos-tipo)
// tanh determinística: só + − × ÷ (regra 7: o Math.tanh pode diferir 1 ulp entre o V8 do Node e o do navegador).
// Fração contínua de Lambert: tanh x = x / (1 + x²/(3 + x²/(5 + x²/(7 + …)))). Com 24 termos o erro é < 1e-12 até |x| = 6;
// de |x| ≥ 9 devolve ±1 (1 − tanh 9 = 3e-8).
const TERMOS = 24;
const CORTE = 9;

export function tanh(x: number): number {
  if (x >= CORTE) return 1;
  if (x <= -CORTE) return -1;
  const q = x * x;
  let f = 2 * TERMOS + 1;
  for (let k = TERMOS - 1; k >= 0; k--) f = 2 * k + 1 + q / f;
  return x / f;
}
