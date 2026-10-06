// claude---(assets-medida)
// Perfil radial (r → y) dos estádios de fã, comparado ao do nosso BB-10 (dump bb_1). Só medição: não toca em data/ nem no sim.
//   node pipeline/quina/estadio-assets.ts [--saida <pasta>]     imprime as tabelas e grava PNG (mapa de altura) e SVG (perfis).
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ACERVO } from '../fontes.ts';
import { rasterizarAlturas } from '../estadio.ts';
import { gerarAlturasBb10, GRADE_BB10 } from '../alturas-bb10.ts';
import { RAIZ_ASSETS } from './inventario.ts';
import { lerMalhaDoAcervo } from './lerarq.ts';
import { pngAltura } from './png.ts';

const GRADE = GRADE_BB10; // n = 451, passo 1 mm, origem −225: a mesma grade do nosso mapa
export interface Mapa { readonly nome: string; readonly alt: Float64Array }

export const carregar = (rel: string): Float64Array => lerMalhaDoAcervo(join(RAIZ_ASSETS, rel));

/** Mapa de altura (y = z do arquivo) com a tigela em (0, 0); `centro` em mm no referencial do arquivo. */
export function mapaDoArquivo(tri: Float64Array, centro: readonly [number, number]): Float64Array {
  const t = tri.slice();
  for (let i = 0; i < t.length; i += 3) {
    const x = t[i]!, y = t[i + 1]!, z = t[i + 2]!;
    t[i] = x - centro[0];
    t[i + 1] = z;
    t[i + 2] = y - centro[1];
  }
  return rasterizarAlturas([t], GRADE);
}

const amostra = (a: Float64Array, x: number, z: number): number => {
  const { n, passo, origem } = GRADE;
  const fx = (x - origem) / passo, fz = (z - origem) / passo;
  const ix = Math.floor(fx), iz = Math.floor(fz), ax = fx - ix, az = fz - iz;
  const g = (p: number, q: number) => a[q * n + p]!;
  return (1 - ax) * (1 - az) * g(ix, iz) + ax * (1 - az) * g(ix + 1, iz) + (1 - ax) * az * g(ix, iz + 1) + ax * az * g(ix + 1, iz + 1);
};

/** Alturas numa circunferência de raio r, `passo` graus. */
export const anel = (a: Float64Array, r: number, passo = 5): number[] =>
  Array.from({ length: 360 / passo }, (_, i) => amostra(a, r * Math.cos((i * passo * Math.PI) / 180), r * Math.sin((i * passo * Math.PI) / 180)));

export const mediana = (v: readonly number[]): number => [...v].sort((p, q) => p - q)[v.length >> 1]!;
/** Perfil: mediana das alturas de cada anel (a mediana ignora as paredes, que ocupam < 50 % do anel dentro da tigela). */
export const perfil = (a: Float64Array, rs: readonly number[]): number[] => rs.map((r) => mediana(anel(a, r)));

/** Centro da tigela: média (x, y) dos vértices da superfície numa faixa de altura z (um anel inteiro dá o centro). */
export function centroDoAnel(tri: Float64Array, zMin: number, zMax: number): [number, number] {
  let sx = 0, sy = 0, n = 0;
  for (let i = 0; i < tri.length; i += 3) {
    if (tri[i + 2]! >= zMin && tri[i + 2]! <= zMax) { sx += tri[i]!; sy += tri[i + 1]!; n++; }
  }
  return [sx / n, sy / n];
}

export interface Resumo {
  arcos: [number, number][]; alturaParede: number; alturaPiso: number; raioFora: number; degrau: { r: number; dy: number }; y0: number; irregular: number
}

/**
 * Paredes (arcos acima do ponto médio entre a parede e o piso no anel `rAnel`), raio de fora, y(0), irregularidade do anel
 * de 100 mm (desvio padrão entre azimutes: mede se o centro está certo) e o maior degrau radial em r ∈ [60, 145]:
 * subida em 4 mm menos a que a inclinação média da tigela daria.
 */
export function resumir(a: Float64Array, rAnel: number): Resumo {
  const v = anel(a, rAnel, 1);
  const lim = (Math.max(...v) + Math.min(...v)) / 2;
  const arcos: [number, number][] = [];
  for (let i = 0; i < v.length; i++) {
    if (v[i]! > lim && v[(i + v.length - 1) % v.length]! <= lim) { let j = i; while (v[(j + 1) % v.length]! > lim) j++; arcos.push([i, j + 1]); }
  }
  let raioFora = 0;
  for (let r = rAnel; r < 224; r += 0.5) if (anel(a, r, 10).some((h) => h > 1)) raioFora = r;
  const prof = (r: number) => mediana(anel(a, r, 10));
  const m100 = anel(a, 100, 5), mu = m100.reduce((p, q) => p + q, 0) / m100.length;
  const inc = (prof(140) - prof(60)) / 80;
  let degrau = { r: 0, dy: -Infinity };
  for (let r = 62; r <= 143; r += 0.5) { const dy = prof(r + 2) - prof(r - 2) - 4 * inc; if (dy > degrau.dy) degrau = { r, dy }; }
  return {
    arcos, alturaParede: Math.max(...v), alturaPiso: Math.min(...v), raioFora, degrau, y0: prof(0),
    irregular: Math.sqrt(m100.reduce((p, q) => p + (q - mu) ** 2, 0) / m100.length)
  };
}

export function svgPerfis(series: readonly { nome: string; cor: string; ys: readonly number[] }[], rs: readonly number[]): string {
  const W = 900, H = 460, x0 = 60, y0 = 30, w = 810, h = 380;
  const ymax = Math.max(...series.flatMap((s) => s.ys)) * 1.05, rmax = rs[rs.length - 1]!;
  const X = (r: number) => (x0 + (r / rmax) * w).toFixed(1), Y = (y: number) => (y0 + h - (y / ymax) * h).toFixed(1);
  const eixos = [0, 20, 40, 60, 80].map(
    (y) => `<line x1="${x0}" x2="${x0 + w}" y1="${Y(y)}" y2="${Y(y)}" stroke="#ddd"/><text x="${x0 - 6}" y="${
      Number(Y(y)) + 4
    }" font-size="11" text-anchor="end">${y}</text>`
  )
    .concat(
      [0, 50, 100, 150].map(
        (r) => `<line x1="${X(r)}" x2="${X(r)}" y1="${y0}" y2="${y0 + h}" stroke="#eee"/><text x="${X(r)}" y="${
          y0 + h + 16
        }" font-size="11" text-anchor="middle">${r}</text>`
      )
    );
  const linhas = series.map(
    (s, i) => `<polyline fill="none" stroke="${s.cor}" stroke-width="2" points="${
      rs.map((r, k) => `${X(r)},${Y(s.ys[k]!)}`).join(' ')
    }"/><text x="${x0 + 10}" y="${y0 + 16 + 16 * i}" font-size="13" fill="${s.cor}">${s.nome}</text>`
  );
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="sans-serif"><rect width="${W}" height="${H}" fill="#fff"/>${
    eixos.join('')
  }${
    linhas.join('')
  }<text x="${x0 + w / 2}" y="${H - 8}" font-size="12" text-anchor="middle">r (mm) · y acima do plano de apoio (mm), mediana nos azimutes</text></svg>\n`;
}

if (process.argv[1]?.endsWith('estadio-assets.ts')) {
  const i = process.argv.indexOf('--saida');
  const saida = i >= 0 ? process.argv[i + 1]! : join(ACERVO, 'mockups-arte/quina/assets');
  mkdirSync(saida, { recursive: true });
  const nosso = gerarAlturasBb10();
  const card = 'zips/Cardavid3234/beyblade-stadium-3d-model/BeybladeStadium.3mf', ws = 'zips/ikpoo/beyblade-stadium-ikpoo/WS.stl';
  const tc = carregar(card), tw = carregar(ws);
  const escolher = (t: Float64Array, c: [number, number][]) => c.reduce(
    (m, x) => (resumir(mapaDoArquivo(t, x), 100).irregular < resumir(mapaDoArquivo(t, m), 100).irregular ? x : m)
  );
  const caixa = (t: Float64Array): [number, number] => {
    const mn = [Infinity, Infinity], mx = [-Infinity, -Infinity];
    for (let i = 0; i < t.length; i += 3) for (let k = 0; k < 2; k++) {
      mn[k] = Math.min(mn[k]!, t[i + k]!); mx[k] = Math.max(mx[k]!, t[i + k]!);
    } return [(mn[0]! + mx[0]!) / 2, (mn[1]! + mx[1]!) / 2];
  };
  const cc = escolher(tc, [caixa(tc), centroDoAnel(tc, 15, 25)]), cw = escolher(tw, [caixa(tw), centroDoAnel(tw, 28, 32)]); // centro com a tigela mais redonda
  console.log(`centros: Cardavid ${cc.map((x) => x.toFixed(2))}, ikpoo WS ${cw.map((x) => x.toFixed(2))}`);
  const mapas: Mapa[] = [
    { nome: 'nosso bb10 (dump, bruto)', alt: nosso.bruta }, { nome: 'Cardavid3234', alt: mapaDoArquivo(tc, cc) },
    { nome: 'ikpoo WS', alt: mapaDoArquivo(tw, cw) }
  ];
  const rs = Array.from({ length: 91 }, (_, k) => 2 * k);
  const cores = ['#000', '#d62728', '#1f77b4'];
  const series = mapas.map((m, k) => ({ nome: m.nome, cor: cores[k]!, ys: perfil(m.alt, rs) }));
  console.log('| r | ' + mapas.map((m) => `${m.nome}: y (y − y(0))`).join(' | ') + ' |\n|---|' + '---|'.repeat(mapas.length));
  rs.filter((r) => r % 10 === 0 || (r >= 100 && r <= 170)).forEach(
    (r) => { const k = r / 2; console.log(`| ${r} | ` + series.map((s) => `${s.ys[k]!.toFixed(2)} (${(s.ys[k]! - s.ys[0]!).toFixed(2)})`).join(' | ') + ' |'); }
  );
  const rAn = [170, 170, 160];
  mapas.forEach((m, k) => {
    const r = resumir(m.alt, rAn[k]!);
    console.log(`
${m.nome} (anel de ${rAn[k]} mm): paredes ${r.arcos.length}: ${
  r.arcos.map(([a, b]) => `${a}°–${b}° (${b - a}°)`).join(", ")
}; altura parede/piso ${
  r.alturaParede.toFixed(1)
} / ${
  r.alturaPiso.toFixed(1)
}; raio de fora ${r.raioFora.toFixed(1)}; degrau radial ${
  r.degrau.dy.toFixed(2)
} mm em r = ${r.degrau.r}; y(0) = ${r.y0.toFixed(2)}; irregularidade no anel de 100 mm ${r.irregular.toFixed(3)} mm`);
  });
  mapas.forEach(
    (m, k) => writeFileSync(
      join(saida, `mapa-${['nosso-bb10', 'cardavid', 'ikpoo-ws'][k]}.png`), pngAltura(m.alt, GRADE.n, 0, m.alt.reduce((p, q) => Math.max(p, q), 0))
    )
  );
  writeFileSync(join(saida, 'perfis-estadio.svg'), svgPerfis(series.map((s) => ({ ...s, ys: s.ys })), rs));
}
