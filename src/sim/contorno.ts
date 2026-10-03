// claude---(sim-contorno)
// Perguntas sobre o contorno de uma faixa num ângulo θ do corpo (de +x para +z): raio (linear
// entre amostras), raio varrido (máximo numa janela angular: o CCD da rotação), normal da
// superfície no plano da faixa e material. E o casco do perfil, que é o que pode tocar um plano.

import type { BeySpec, FaixaContorno, Material } from './bey-spec.ts';

const DOIS_PI = 2 * Math.PI;

/** Amostra i, a seguinte j e a fração t entre elas no ângulo θ. */
function posicao(f: FaixaContorno, theta: number): { i: number; j: number; t: number } {
  const n = f.raios.length;
  let u = (theta / DOIS_PI) * n;
  u -= Math.floor(u / n) * n;
  const i = Math.floor(u) % n;
  return { i, j: (i + 1) % n, t: u - Math.floor(u) };
}

export function raioNoAngulo(f: FaixaContorno, theta: number): number {
  const { i, j, t } = posicao(f, theta);
  return (f.raios[i] as number) * (1 - t) + (f.raios[j] as number) * t;
}

/** Material da amostra mais próxima. */
export function materialNoAngulo(f: FaixaContorno, theta: number): Material {
  const { i, j, t } = posicao(f, theta);
  return f.materiais[t < 0.5 ? i : j] as Material;
}

const maximos = new WeakMap<FaixaContorno, number>();
export function raioMaximo(f: FaixaContorno): number {
  let r = maximos.get(f);
  if (r === undefined) {
    r = Math.max(0, ...f.raios);
    maximos.set(f, r);
  }
  return r;
}

/** Maior raio em [θ − meiaJanela, θ + meiaJanela]: o que a faixa varre girando esse tanto. */
export function raioVarrido(f: FaixaContorno, theta: number, meiaJanela: number): number {
  if (2 * meiaJanela >= DOIS_PI) return raioMaximo(f);
  const n = f.raios.length;
  const passo = DOIS_PI / n;
  let r = Math.max(raioNoAngulo(f, theta - meiaJanela), raioNoAngulo(f, theta + meiaJanela));
  const k0 = Math.ceil((theta - meiaJanela) / passo);
  for (let k = k0; k * passo <= theta + meiaJanela; k++) r = Math.max(r, f.raios[((k % n) + n) % n] as number);
  return r;
}

/**
 * Normal para fora da superfície no plano da faixa, no quadro do corpo ({x, z}).
 * A curva é P(θ) = r(θ)·(cos θ, sen θ); a normal é r·(cos, sen) − r'·(−sen, cos), normalizada.
 */
export function normalNoAngulo(f: FaixaContorno, theta: number): { x: number; z: number } {
  const { i, j } = posicao(f, theta);
  const r = raioNoAngulo(f, theta);
  const dr = ((f.raios[j] as number) - (f.raios[i] as number)) / (DOIS_PI / f.raios.length);
  const c = Math.cos(theta), s = Math.sin(theta);
  const x = r * c + dr * s, z = r * s - dr * c;
  const m = Math.hypot(x, z);
  return m > 0 ? { x: x / m, z: z / m } : { x: c, z: s };
}

// claude---(normal-3d)
/** meio passo da diferença central da inclinação do perfil, m (1,5 faixa de 1 mm) */
export const DY_PERFIL = 0.0015; // claude---(coice-falso) exportado para normal-contato.ts
/** inclinação máxima da normal sobre o plano da faixa (60°): numa quina de degrau, a diferença mede a
 * quina, não uma face; o teto deixa o chanfro levantar sem virar um empurrão vertical puro */
const INCLINACAO_MAXIMA = Math.tan(Math.PI / 3);

// claude---(coice-falso) a faixa, não só o raio: a diferença de um lado só precisa do meio dela
/** Faixa do contorno na altura y (acima do fundo da ponta); null fora do contorno. */
function faixaEm(spec: BeySpec, y: number): FaixaContorno | null {
  for (const f of spec.contorno) if (y >= f.y0 && y < f.y1) return f;
  return null;
}

// claude---(coice-falso)
/** Há perfil na altura y e ângulo θ (uma faixa ali, com raio > 0)? */
export function temPerfil(spec: BeySpec, y: number, theta: number): boolean {
  const f = faixaEm(spec, y);
  return f !== null && raioNoAngulo(f, theta) > 0;
}

/**
 * claude---(coice-falso) ∂r/∂y do perfil na faixa f (raio r no ponto). Com perfil a ±DY_PERFIL dos dois lados
 * (face), a diferença central de sempre. Sem um deles (topo, fundo ou setor vazio: quina), 0, a face vertical
 * da faixa: o raio 0 do vizinho fazia uma rampa de (0 − r)/3 mm ≈ 7, no teto de 60°, e o choque levantava o
 * outro bey. Com `sentido` (±1, no eixo do corpo), a quina mede a face que segue para esse lado: a diferença de
 * um lado só entre f e a faixa colada nela (um quarto de f além da borda; y ± 1,5 mm cai na fronteira entre
 * faixas de 1 mm). Serve à face de P contra a quina de A (normal-contato.ts).
 */
function inclinacaoDoPerfil(spec: BeySpec, f: FaixaContorno, r: number, y: number, theta: number, sentido: number): number {
  const fs = faixaEm(spec, y + DY_PERFIL), fd = faixaEm(spec, y - DY_PERFIL);
  const rs = fs ? raioNoAngulo(fs, theta) : 0, rd = fd ? raioNoAngulo(fd, theta) : 0;
  if (rs > 0 && rd > 0) return (rs - rd) / (2 * DY_PERFIL);
  if (sentido === 0 || r <= 0) return 0;
  const h = (f.y1 - f.y0) / 4;
  const g = faixaEm(spec, sentido > 0 ? f.y1 + h : f.y0 - h);
  const rg = g && g !== f ? raioNoAngulo(g, theta) : 0;
  return g && rg > 0 ? (rg - r) / ((g.y0 + g.y1) / 2 - (f.y0 + f.y1) / 2) : 0;
}

/**
 * Normal para fora da superfície r(θ, y), no quadro do corpo, em 3D. A superfície é ρ = r(θ, y); a
 * normal é ρ̂ − (∂r/∂θ)/r·θ̂ − (∂r/∂y)·ŷ, normalizada. ∂r/∂y vem de uma diferença central entre as
 * faixas: face que estreita para cima olha para cima (levanta o outro bey, o upper); a que alarga olha
 * para baixo (afunda, o smash de cima). claude---(coice-falso) `sentido`: ver inclinacaoDoPerfil.
 */
export function normalNoPonto(spec: BeySpec, y: number, theta: number, sentido = 0): { x: number; y: number; z: number } {
  const c = Math.cos(theta), s = Math.sin(theta);
  let hx = c, hz = s;
  const f = faixaEm(spec, y); // claude---(coice-falso) a faixa do ponto, achada uma vez
  let r = 0;
  if (f) {
    const { i, j } = posicao(f, theta);
    r = raioNoAngulo(f, theta);
    if (r > 0) {
      const k = ((f.raios[j] as number) - (f.raios[i] as number)) / (DOIS_PI / f.raios.length) / r;
      hx = c + k * s; hz = s - k * c;
    }
  }
  let dy = f ? inclinacaoDoPerfil(spec, f, r, y, theta, sentido) : 0; // claude---(coice-falso) sentido: ver acima
  dy = Math.max(-INCLINACAO_MAXIMA, Math.min(INCLINACAO_MAXIMA, dy));
  // o teto vale para a inclinação sobre o plano horizontal da normal, |h| ≥ 1
  const m = Math.hypot(hx, -dy, hz);
  return { x: hx / m, y: -dy / m, z: hz / m };
}

/** Círculo do perfil (raio máximo de uma borda de faixa) que pode tocar um plano. */
export interface CirculoCasco {
  /** altura acima do fundo da ponta, m */
  readonly y: number;
  readonly raio: number;
  readonly faixa: FaixaContorno;
}

const cascos = new WeakMap<BeySpec, readonly CirculoCasco[]>();

/**
 * Bordas (y0 e y1 de cada faixa, com o raio máximo dela) que são vértices do casco convexo do
 * perfil. O ponto de um sólido de revolução mais fundo contra um plano está num desses círculos.
 */
export function cascoDoPerfil(spec: BeySpec): readonly CirculoCasco[] {
  const pronto = cascos.get(spec);
  if (pronto) return pronto;
  const pontos: CirculoCasco[] = [];
  for (const f of spec.contorno) {
    const raio = raioMaximo(f);
    if (raio > 0) pontos.push({ y: f.y0, raio, faixa: f }, { y: f.y1, raio, faixa: f });
  }
  // cadeia de fora (Andrew) de baixo para cima, contra o eixo: só ficam os vértices convexos
  const cadeia: CirculoCasco[] = [];
  const virada = (a: CirculoCasco, b: CirculoCasco, c: CirculoCasco): number =>
    (b.raio - a.raio) * (c.y - a.y) - (b.y - a.y) * (c.raio - a.raio);
  const eixoBaixo = { y: Math.min(...pontos.map((p) => p.y)), raio: 0 } as CirculoCasco;
  const eixoAlto = { y: Math.max(...pontos.map((p) => p.y)), raio: 0 } as CirculoCasco;
  for (const p of [eixoBaixo, ...pontos.sort((a, b) => a.y - b.y || a.raio - b.raio), eixoAlto]) {
    while (cadeia.length >= 2 && virada(cadeia.at(-2)!, cadeia.at(-1)!, p) <= 0) cadeia.pop();
    cadeia.push(p);
  }
  const casco = cadeia.filter((p) => p.raio > 0);
  cascos.set(spec, casco);
  return casco;
}
