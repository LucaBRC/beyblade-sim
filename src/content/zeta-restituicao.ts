// claude---(f2b-ligar)
// ζ do soft step a partir da restituição e do par. Oscilador linear amortecido (a mola do macio.ts é linear no passo):
//   e = exp(−π·ζ/√(1 − ζ²))  ⇔  ζ = −ln e / √(π² + ln² e)
// Mesma relação do Chrono (ChContactSMC, β = ln e/√(ln² e + π²)). Roda na compilação do conteúdo, fora do laço da
// física: Math.log e Math.exp são permitidos aqui (a regra de determinismo vale para src/sim/).

export function zetaDaRestituicao(e: number): number {
  if (!(e > 0 && e <= 1)) throw new Error(`restituição fora de (0, 1]: ${e}`);
  if (e === 1) return 0;
  const l = Math.log(e);
  return -l / Math.sqrt(Math.PI * Math.PI + l * l);
}

export function restituicaoDoZeta(zeta: number): number {
  if (!(zeta >= 0 && zeta < 1)) throw new Error(`ζ fora de [0, 1): ${zeta}`);
  return Math.exp((-Math.PI * zeta) / Math.sqrt(1 - zeta * zeta));
}
