// claude---(pipeline-contornos)
// Contorno externo de uma malha em fatias horizontais (eixo = Y). Unidade: a da malha de entrada
// (a saída sai na mesma unidade; o medir-contornos passa metros).
//
// Raio da amostra k de uma fatia = maior distância ao eixo Y entre os pontos da superfície com
// ângulo em [θk − Δ/2, θk + Δ/2), Δ = 2π/n, θk = kΔ, medido de +x para +z. Raio 0 se a fatia
// não tem superfície naquele setor. A superfície é amostrada subdividindo cada triângulo numa
// grade baricêntrica até arestas de no máximo `passo` (os vértices sozinhos deixariam setores vazios).

export interface Faixa {
  readonly y0: number;
  readonly y1: number;
  /** n raios, na unidade da malha */
  readonly raios: number[];
}

export interface OpcoesContorno {
  /** amostras por volta */
  readonly n: number;
  /** altura de cada fatia; a última termina em yMax */
  readonly alturaFaixa: number;
  /** aresta máxima da amostragem da superfície; padrão: alturaFaixa / 20 (0,05 mm para fatias de 1 mm) */
  readonly passo?: number;
  /** [yMin, yMax] a usar no lugar dos da malha (para submalhas alinharem as fatias com as da peça inteira) */
  readonly extensao?: readonly [number, number];
}

const DOIS_PI = 2 * Math.PI;

/** Faixa vertical da malha: [yMin, yMax] dos vértices. */
function extensaoY(tri: Float64Array): [number, number] {
  let lo = Infinity, hi = -Infinity;
  for (let i = 1; i < tri.length; i += 3) {
    const y = tri[i]!;
    if (y < lo) lo = y;
    if (y > hi) hi = y;
  }
  return [lo, hi];
}

export function contornoDe(tri: Float64Array, opcoes: OpcoesContorno): Faixa[] {
  if (tri.length === 0 || tri.length % 9 !== 0) throw new Error('malha vazia ou com número de coordenadas não múltiplo de 9');
  const { n, alturaFaixa } = opcoes;
  const passo = opcoes.passo ?? alturaFaixa / 20;
  const [yMin, yMax] = opcoes.extensao ?? extensaoY(tri);
  // claude---(material-peca) tolerância de 1/100000 de faixa (10 nm para 1 mm; 1 µm cortaria as lascas de 500 nm que cw-libra e cw-horuseus já têm): o float32
  // do STL põe 16 mm em 16,0000019 e 1e-9 gerava uma 17ª faixa de nanômetros
  const nFaixas = Math.max(1, Math.ceil((yMax - yMin) / alturaFaixa - 1e-5));
  // quadrado do maior raio por (faixa, setor); sem objeto por ponto
  const r2 = new Float64Array(nFaixas * n);
  const porRad = n / DOIS_PI;
  const porAltura = 1 / alturaFaixa;

  const amostra = (x: number, y: number, z: number): void => {
    let f = Math.floor((y - yMin) * porAltura);
    if (f < 0) f = 0; else if (f >= nFaixas) f = nFaixas - 1;
    let a = Math.atan2(z, x);
    if (a < 0) a += DOIS_PI;
    let k = Math.floor(a * porRad + 0.5);
    if (k >= n) k -= n;
    const q = x * x + z * z;
    const i = f * n + k;
    if (q > r2[i]!) r2[i] = q;
  };

  for (let t = 0; t < tri.length; t += 9) {
    const ax = tri[t]!, ay = tri[t + 1]!, az = tri[t + 2]!;
    const ux = tri[t + 3]! - ax, uy = tri[t + 4]! - ay, uz = tri[t + 5]! - az;
    const vx = tri[t + 6]! - ax, vy = tri[t + 7]! - ay, vz = tri[t + 8]! - az;
    const wx = vx - ux, wy = vy - uy, wz = vz - uz;
    const maior = Math.sqrt(Math.max(ux * ux + uy * uy + uz * uz, vx * vx + vy * vy + vz * vz, wx * wx + wy * wy + wz * wz));
    const m = Math.max(1, Math.ceil(maior / passo - 1e-9));
    for (let i = 0; i <= m; i++) {
      const s = i / m;
      for (let j = 0; j <= m - i; j++) {
        const p = j / m;
        amostra(ax + ux * s + vx * p, ay + uy * s + vy * p, az + uz * s + vz * p);
      }
    }
  }

  const faixas: Faixa[] = [];
  for (let f = 0; f < nFaixas; f++) {
    const raios: number[] = new Array<number>(n);
    for (let k = 0; k < n; k++) raios[k] = Math.sqrt(r2[f * n + k]!);
    faixas.push({ y0: yMin + f * alturaFaixa, y1: f === nFaixas - 1 ? yMax : yMin + (f + 1) * alturaFaixa, raios });
  }
  return faixas;
}
