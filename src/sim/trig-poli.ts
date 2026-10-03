// claude---(arena-lab)
// Trigonometria só com + − × ÷ (Taylor em Horner, com redução de faixa): o mesmo bit no Node e no navegador,
// ao contrário de Math.cos/sin/atan2, que cada motor de JS arredonda do seu jeito. Para o caminho quente
// do estádio de laboratório (crista em cosseno, ângulo do material) e para as tabelas do círculo.

const MEIO_PI = 1.5707963267948966;
const PI = 3.141592653589793;
const RAIZ3 = 1.7320508075688772;
const TAN_PI_12 = 0.2679491924311228; // 2 − √3

// 1/n!, feitos por divisão no carregamento (determinístico em IEEE)
const INV_FAT: number[] = [1];
for (let n = 1; n <= 23; n++) INV_FAT.push((INV_FAT[n - 1] as number) / n);

/** cos(x) para |x| ≤ π/2: Taylor até x²², erro de truncamento < 2e-17. */
export function cosPoli(x: number): number {
  const x2 = x * x;
  let s = INV_FAT[22] as number;
  for (let n = 20; n >= 0; n -= 2) s = (INV_FAT[n] as number) - x2 * s;
  return s;
}

/** sen(x) para |x| ≤ π/2: Taylor até x²³. */
export function senPoli(x: number): number {
  const x2 = x * x;
  let s = INV_FAT[23] as number;
  for (let n = 21; n >= 1; n -= 2) s = (INV_FAT[n] as number) - x2 * s;
  return x * s;
}

/** atan(t) para 0 ≤ t ≤ tan(π/12): série até t²⁵ (erro < 4e-17). */
function atanPequeno(t: number): number {
  const t2 = t * t;
  let s = 1 / 25;
  for (let n = 23; n >= 1; n -= 2) s = 1 / n - t2 * s;
  return t * s;
}

/** atan(t) para t ≥ 0: t > 1 vira π/2 − atan(1/t); t > tan(π/12) vira π/6 + atan((√3·t − 1)/(√3 + t)). */
function atanPositivo(t: number): number {
  let base = 0, inverte = false;
  if (t > 1) { t = 1 / t; inverte = true; }
  if (t > TAN_PI_12) { t = (RAIZ3 * t - 1) / (RAIZ3 + t); base = PI / 6; }
  const a = base + atanPequeno(t);
  return inverte ? MEIO_PI - a : a;
}

/** atan2(y, x) em (−π, π], como Math.atan2 (atan2(0, 0) = 0). */
export function atan2Poli(y: number, x: number): number {
  if (x === 0 && y === 0) return 0;
  const ay = y < 0 ? -y : y, ax = x < 0 ? -x : x;
  let a = ax >= ay ? atanPositivo(ay / ax) : MEIO_PI - atanPositivo(ax / ay);
  if (x < 0) a = PI - a;
  return y < 0 ? -a : a;
}

/** cos e sen de 2πk/n, k = 0…n−1, reduzidos ao quadrante em torno de 0 (só polinômio). */
export function circuloPoli(n: number): { cos: number[]; sen: number[] } {
  const cos: number[] = [], sen: number[] = [];
  for (let k = 0; k < n; k++) {
    const q0 = Math.round((4 * k) / n); // quadrante mais próximo: ângulo = q0·π/2 + resto
    const resto = (2 * PI * k) / n - (q0 * PI) / 2; // |resto| ≤ π/4
    const q = q0 % 4;
    const c = cosPoli(resto), s = senPoli(resto);
    cos.push(q === 0 ? c : q === 1 ? -s : q === 2 ? -c : s);
    sen.push(q === 0 ? s : q === 1 ? c : q === 2 ? -s : -c);
  }
  return { cos, sen };
}
