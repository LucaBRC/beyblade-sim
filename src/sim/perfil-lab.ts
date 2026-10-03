// claude---(arena-lab)
// As peças do relevo do estádio de laboratório, com a derivada exata: perfil radial (disco plano, concordância
// e rampa), crista anelar (cosseno elevado ou degrau) e entalhe angular. Só + − × ÷ e √: o cosseno da crista
// sai de trig-poli.ts e o ângulo do entalhe da tangente do meio ângulo (sem atan2).

import { cosPoli, senPoli } from './trig-poli.ts';

/** Perfil radial h = F(r) até o pé da parede; raioDisco = 0 é a tigela (cone); tangente = 0 é o plano. */
export interface PerfilLab {
  /** raio do disco central plano, m (0 ou ≥ concordancia) */
  readonly raioDisco: number;
  /** tan α da rampa */
  readonly tangente: number;
  /** meia largura da concordância parabólica entre o disco e a rampa (no centro, o raio dela), m (> 0) */
  readonly concordancia: number;
  /** raio do piso: o pé da parede; daí para fora o chão fica na altura F(raioPiso), m */
  readonly raioPiso: number;
}

/** Entalhe da crista: centro (vetor unitário) e as tangentes do meio ângulo onde a crista some e volta. */
export interface EntalheLab {
  readonly cx: number;
  readonly cz: number;
  /** tan(largura/4): até aqui a crista é zero */
  readonly t1: number;
  /** tan((largura/2 + borda)/2): daqui para fora a crista é inteira (entre t1 e t2, smoothstep) */
  readonly t2: number;
}

export interface CristaLab {
  /** raio do centro, m */
  readonly raio: number;
  /** altura do pico, m */
  readonly altura: number;
  /** cosseno: cos²(π·d/largura) em |d| < largura/2. degrau: topo plano de `largura`, rampas de subida e descida */
  readonly perfil: 'cosseno' | 'degrau';
  readonly largura: number;
  /** degrau: largura da rampa de dentro e da de fora, m (> 0) */
  readonly subida: number;
  readonly descida: number;
  readonly entalhes: readonly EntalheLab[];
}

/** Valor e derivada de uma função de uma variável. */
export interface Derivada { valor: number; deriv: number }

/** F(r) e F'(r). */
export function perfil(p: PerfilLab, r: number, out: Derivada): Derivada {
  const rr = r < p.raioPiso ? r : p.raioPiso;
  const T = p.tangente, b = p.concordancia, r0 = p.raioDisco;
  let valor: number, deriv: number;
  if (r0 === 0) {
    // centro: paraboloide T·r²/(2b) até b, depois o cone T·(r − b/2) (C¹)
    if (rr < b) { valor = (T * rr * rr) / (2 * b); deriv = (T * rr) / b; } else { valor = T * (rr - b / 2); deriv = T; }
  } else if (rr <= r0 - b) { valor = 0; deriv = 0; }
  else if (rr < r0 + b) { const u = rr - r0 + b; valor = (T * u * u) / (4 * b); deriv = (T * u) / (2 * b); }
  else { valor = T * (rr - r0); deriv = T; }
  out.valor = valor;
  out.deriv = r < p.raioPiso ? deriv : 0;
  return out;
}

/** Forma radial da crista s(d) ∈ [0, 1] e s'(d), d = r − raio. */
export function formaCrista(c: CristaLab, d: number, out: Derivada): Derivada {
  out.valor = 0; out.deriv = 0;
  if (c.perfil === 'cosseno') {
    const L = c.largura;
    if (d <= -L / 2 || d >= L / 2) return out;
    const y = (Math.PI * d) / L, co = cosPoli(y), se = senPoli(y);
    out.valor = co * co;
    out.deriv = (-2 * co * se * Math.PI) / L;
    return out;
  }
  const d2 = -c.largura / 2, d3 = c.largura / 2, d1 = d2 - c.subida, d4 = d3 + c.descida;
  if (d <= d1 || d >= d4) return out;
  if (d < d2) { out.valor = (d - d1) / c.subida; out.deriv = 1 / c.subida; }
  else if (d <= d3) out.valor = 1;
  else { out.valor = (d4 - d) / c.descida; out.deriv = -1 / c.descida; }
  return out;
}

/** Multiplicador angular m ∈ [0, 1] dos entalhes e dm/dθ, no ponto (x, z) a r do centro. */
export function multiplicadorEntalhes(c: CristaLab, x: number, z: number, r: number, out: Derivada): Derivada {
  let m = 1, dm = 0;
  for (const e of c.entalhes) {
    const co = (x * e.cx + z * e.cz) / r, se = (e.cx * z - e.cz * x) / r;
    if (1 + co < 1e-9) continue; // do lado oposto: longe do entalhe
    const t = se / (1 + co), at = t < 0 ? -t : t; // tan(Δ/2)
    let mi = 1, dmi = 0;
    if (at <= e.t1) mi = 0;
    else if (at < e.t2) {
      const u = (at - e.t1) / (e.t2 - e.t1);
      mi = u * u * (3 - 2 * u);
      dmi = ((6 * u * (1 - u)) / (e.t2 - e.t1)) * (t < 0 ? -1 : 1) * ((1 + t * t) / 2); // d|t|/dθ = sinal·(1 + t²)/2
    }
    dm = dm * mi + m * dmi;
    m *= mi;
  }
  out.valor = m; out.deriv = dm;
  return out;
}
