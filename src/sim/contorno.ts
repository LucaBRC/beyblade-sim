// claude---(sim-contorno)
// Perguntas sobre o contorno de uma faixa num ângulo θ do corpo (de +x para +z): raio (linear
// entre amostras), raio varrido (máximo numa janela angular: o CCD da rotação), normal da
// superfície no plano da faixa e material. E o casco do perfil, que é o que pode tocar um plano.
import type { BeySpec, FaixaContorno, Material } from './bey-spec.ts';
import { hypot, hypot3, senCos, tan } from '../core/trig/index.ts'; // claude---(troca-trig) trig própria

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
  const sc = senCos(theta), c = sc.cos, s = sc.sen;
  const x = r * c + dr * s, z = r * s - dr * c;
  const m = hypot(x, z);
  return m > 0 ? { x: x / m, z: z / m } : { x: c, z: s };
}

// claude---(normal-3d)
/** meio passo da diferença central da inclinação do perfil, m (1,5 faixa de 1 mm) */
const DY_PERFIL = 0.0015;
/** inclinação máxima da normal sobre o plano da faixa (60°): numa quina de degrau, a diferença mede a
 * quina, não uma face; o teto deixa o chanfro levantar sem virar um empurrão vertical puro */
const INCLINACAO_MAXIMA = tan(Math.PI / 3);

// claude---(coice-falso) a faixa, não só o raio: a diferença de um lado só precisa do meio dela
/** Faixa do contorno na altura y (acima do fundo da ponta); null fora do contorno. */
function faixaEm(spec: BeySpec, y: number): FaixaContorno | null {
  for (const f of spec.contorno) if (y >= f.y0 && y < f.y1) return f;
  return null;
}

// claude---(coice-falso)
/** A faixa com perfil (raio > 0) na altura y e ângulo θ, e o raio ali; null sem perfil. */
function perfilEm(spec: BeySpec, y: number, theta: number): { g: FaixaContorno; r: number } | null {
  const g = faixaEm(spec, y);
  if (!g) return null;
  const r = raioNoAngulo(g, theta);
  return r > 0 ? { g, r } : null;
}

/**
 * claude---(coice-falso) ∂r/∂y do perfil na faixa f; null numa quina. Com perfil a ±DY_PERFIL dos dois lados, a
 * diferença central de sempre. Sem perfil num lado, olha a faixa colada em f desse lado (um quarto de f além da
 * borda): se existe, o perfil segue até depois de f e o ponto ainda é face (com faixas de 1 mm, y ± 1,5 mm cai na
 * fronteira entre duas; a faixa de 22–23 mm de um perfil que acaba em 24 mm é face), e a diferença é entre f e essa
 * colada, pela distância entre os meios (exata num cone linear); se não existe, o perfil acaba na borda de f: quina. O raio 0
 * do vizinho ausente fazia uma rampa de (0 − r)/3 mm ≈ 7, no teto de 60°, e o choque levantava o outro bey.
 * Risco (registro): a classificação muda de uma vez quando perfil surge ou some a 1,5 mm do ponto.
 */
function inclinacaoDoPerfil(spec: BeySpec, f: FaixaContorno, y: number, theta: number): number | null {
  // a face comum sem alocar nada (caminho quente; a vazão caía ~3% com dois objetos por normal)
  const fs = faixaEm(spec, y + DY_PERFIL), fd = faixaEm(spec, y - DY_PERFIL);
  const rs = fs ? raioNoAngulo(fs, theta) : 0, rd = fd ? raioNoAngulo(fd, theta) : 0;
  const h = (f.y1 - f.y0) / 4; // claude---(degrau-contorno) um quarto de f além da borda: onde caem as coladas
  if (rs > 0 && rd > 0) {
    // claude---(degrau-contorno) uma vizinha pode estar depois de um degrau. Cada lado pela faixa colada em f (a ±1,5 mm a
    // distância é 1 ou 2 mm: um friso de 1 mm dava 45°); sem colada ou sem perfil nela, não íngreme. Concordam (nenhum acima
    // do teto, ou mesmo sinal a 25%): a diferença central de sempre, bit a bit. Discordam: o lado liso; os dois íngremes, quina
    const r = raioNoAngulo(f, theta), gs = faixaEm(spec, f.y1 + h), gd = faixaEm(spec, f.y0 - h), mf = f.y0 + f.y1;
    const qs = gs ? raioNoAngulo(gs, theta) : 0, qd = gd ? raioNoAngulo(gd, theta) : 0;
    const sobe = gs && qs > 0 ? (2 * (qs - r)) / (gs.y0 + gs.y1 - mf) : 0;
    const desce = gd && qd > 0 ? (2 * (r - qd)) / (mf - gd.y0 - gd.y1) : 0;
    const ingS = sobe > INCLINACAO_MAXIMA || sobe < -INCLINACAO_MAXIMA, ingD = desce > INCLINACAO_MAXIMA || desce < -INCLINACAO_MAXIMA;
    const dif = sobe - desce, folga = 0.25 * Math.max(sobe, -sobe, desce, -desce);
    if ((!ingS && !ingD) || (sobe * desce > 0 && dif <= folga && -dif <= folga)) return (rs - rd) / (2 * DY_PERFIL);
    return ingS && ingD ? null : ingS ? desce : sobe;
  }
  const ps = rs > 0, pd = rd > 0;
  const cs = ps ? null : perfilEm(spec, f.y1 + h, theta), cd = pd ? null : perfilEm(spec, f.y0 - h, theta);
  if ((!ps && !cs) || (!pd && !cd)) return null;
  // face pela faixa colada: a diferença entre f e a colada do lado em que o perfil acaba (a face de f segue até lá;
  // do outro lado pode haver um degrau: na borda de 21–23 mm de uma cintura, o degrau de baixo dava 45° na faixa de
  // 21–22 e horizontal na de 22–23, e o manifold perdia o ponto do CCD na janela)
  const g = (cs ?? cd) as { g: FaixaContorno; r: number };
  return (g.r - raioNoAngulo(f, theta)) / ((g.g.y0 + g.g.y1) / 2 - (f.y0 + f.y1) / 2);
}

/**
 * Normal para fora da superfície r(θ, y), no quadro do corpo, em 3D. A superfície é ρ = r(θ, y); a
 * normal é ρ̂ − (∂r/∂θ)/r·θ̂ − (∂r/∂y)·ŷ, normalizada. ∂r/∂y vem de uma diferença central entre as
 * faixas: face que estreita para cima olha para cima (levanta o outro bey, o upper); a que alarga olha
 * para baixo (afunda, o smash de cima). claude---(coice-falso) Numa quina, ∂r/∂y = 0: a face vertical da faixa.
 */
export function normalNoPonto(spec: BeySpec, y: number, theta: number): { x: number; y: number; z: number } {
  const f = faixaEm(spec, y); // claude---(coice-falso) a faixa do ponto, achada uma vez
  return normalComInclinacao(f, theta, f ? inclinacaoDoPerfil(spec, f, y, theta) : null) as { x: number; y: number; z: number };
}

/** claude---(coice-falso) A normal de normalNoPonto numa face; null numa quina (normal-contato.ts decide o par). */
export function normalNaFace(spec: BeySpec, y: number, theta: number): { x: number; y: number; z: number } | null {
  const f = faixaEm(spec, y);
  const inclinacao = f ? inclinacaoDoPerfil(spec, f, y, theta) : null;
  return inclinacao === null ? null : normalComInclinacao(f, theta, inclinacao);
}

/**
 * claude---(coice-falso) A normal na faixa f (ou sem faixa: radial) no ângulo θ, com ∂r/∂y = `inclinacao` (null: 0,
 * a face vertical), no teto de 60°. normal-contato.ts a usa com a inclinação de P por índice de faixa.
 */
export function normalComInclinacao(f: FaixaContorno | null, theta: number, inclinacao: number | null): { x: number; y: number; z: number } {
  const sc = senCos(theta), c = sc.cos, s = sc.sen;
  let hx = c, hz = s;
  if (f) {
    const { i, j } = posicao(f, theta);
    const r = raioNoAngulo(f, theta);
    if (r > 0) {
      const k = ((f.raios[j] as number) - (f.raios[i] as number)) / (DOIS_PI / f.raios.length) / r;
      hx = c + k * s; hz = s - k * c;
    }
  }
  const dy = Math.max(-INCLINACAO_MAXIMA, Math.min(INCLINACAO_MAXIMA, inclinacao ?? 0));
  // o teto vale para a inclinação sobre o plano horizontal da normal, |h| ≥ 1
  const m = hypot3(hx, -dy, hz);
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
