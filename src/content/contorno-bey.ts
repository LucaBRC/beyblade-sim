// claude---(content-contorno-bey)
// Contorno de colisão do bey: empilha o contorno da track, da roda de metal e da clear wheel
// (com os mesmos deslocamentos de compilarBey) e reamostra em fatias de 1 mm.
import type { FaixaContorno, Material } from '../sim/bey-spec.ts';
import type { Dados } from './carregar.ts';
import { AMOSTRAS_CILINDRO } from './contorno-cilindro.ts';
import { fatiasDaPeca } from './contorno-peca.ts';
import type { PecaDoContorno } from './contorno-peca.ts';

export { AMOSTRAS_CILINDRO, contornoDeCilindros } from './contorno-cilindro.ts';
export type { Cilindro } from './contorno-cilindro.ts';

/** Espessura das faixas do bey, m. */
export const FATIA_DO_BEY = 1e-3;
/** Sobreposição menor que isto (1 nm) é arredondamento, não contato entre fatias. */
const EPS = 1e-9;

export interface PecasDoContorno {
  readonly track: PecaDoContorno;
  /** roda de metal */
  readonly roda: PecaDoContorno;
  readonly clearWheel: PecaDoContorno;
}

// claude---(pilha-assento) os deslocamentos vêm da pilha (content/pilha-bey.ts), não de uma regra fixa aqui
/** Deslocamento em y (m) de cada peça, do quadro dela ao quadro do bey (y = 0 no fundo da ponta). */
export interface DeslocamentosDoContorno {
  readonly track: number;
  readonly roda: number;
  readonly clearWheel: number;
}

/**
 * Faixas do bey de baixo para cima, contíguas, de 1 mm (a última termina no topo).
 * Cada peça entra com o seu deslocamento (os da pilha de compilarBey). claude---(pilha-assento)
 * Em cada faixa e ângulo vale o maior raio entre as fatias das peças que a tocam, com o material dele.
 * Altura sem nenhuma peça: raio 0 e material `plastico` (o sim ignora raio 0; o material é só um valor válido).
 * Todas as peças com contorno gerado precisam ter o mesmo n; peça sem contorno vira cilindro nesse n.
 */
export function contornoDoBey(
  pecas: PecasDoContorno,
  dy: DeslocamentosDoContorno,
  dados: Pick<Dados, 'contornos'>,
): FaixaContorno[] {
  const { track, roda, clearWheel } = pecas;
  const ns = [track, roda, clearWheel].flatMap((p) => dados.contornos.get(p.id)?.n ?? []);
  const n = ns[0] ?? AMOSTRAS_CILINDRO;
  if (ns.some((x) => x !== n)) {
    throw new Error(`contorno do bey: as peças precisam ter o mesmo n (achei ${[...new Set(ns)].join(' e ')})`);
  }

  const fatias = [
    ...fatiasDaPeca(track, dy.track, 'plastico', dados.contornos, n),
    ...fatiasDaPeca(roda, dy.roda, 'metal', dados.contornos, n),
    ...fatiasDaPeca(clearWheel, dy.clearWheel, 'plastico', dados.contornos, n),
  ];
  const base = Math.min(...fatias.map((f) => f.y0));
  const topo = Math.max(...fatias.map((f) => f.y1));

  const faixas: FaixaContorno[] = [];
  for (let i = 0; base + i * FATIA_DO_BEY < topo - EPS; i++) {
    const y0 = base + i * FATIA_DO_BEY;
    const y1 = Math.min(base + (i + 1) * FATIA_DO_BEY, topo);
    const tocam = fatias.filter((f) => f.y1 > y0 + EPS && f.y0 < y1 - EPS);
    const raios = new Array<number>(n).fill(0);
    const materiais = new Array<Material>(n).fill('plastico');
    for (const f of tocam) {
      for (let k = 0; k < n; k++) {
        const r = f.raios[k] as number;
        if (r > (raios[k] as number)) { raios[k] = r; materiais[k] = f.materiais[k] as Material; }
      }
    }
    faixas.push({ y0, y1, raios, materiais });
  }
  return faixas;
}
