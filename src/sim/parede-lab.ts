// claude---(arena-lab)
// A parede do estádio de laboratório como sólido analítico (não entra no campo de altura: lá uma face íngreme
// de altura finita dá coice vertical de mentira; ver src/tools/diag/parede-campo.ts). Cada segmento é um
// setor de anel: face de dentro em cone (β da horizontal, 90° = cilindro) a partir do pé (raio do piso, na
// altura do piso ali), topo plano na altura do segmento, face de fora no raio externo e, se não é o anel
// inteiro, as duas pontas (planos radiais, as bordas das aberturas). A penetração de um ponto é o mínimo das
// distâncias às faces (positiva dentro); a união dos segmentos é o máximo. Só + − × ÷ e √.

import type { Material } from './bey-spec.ts';
import type { ParContato } from './materiais.ts';

/** Setor do segmento: meio e cosseno da meia largura (para dentro/fora) e as pontas, vetores unitários. */
export interface SetorLab {
  readonly mx: number; readonly mz: number; readonly cosMeia: number;
  /** ponta do começo (ângulo menor, de +x para +z) e do fim */
  readonly ax: number; readonly az: number;
  readonly bx: number; readonly bz: number;
}

export interface SegmentoLab {
  /** altura do topo acima do pé da parede, m */
  readonly altura: number;
  /** null: o anel inteiro (parede sem aberturas) */
  readonly setor: SetorLab | null;
}

export interface ParedeLabParams {
  /** seno e cosseno da inclinação da face de dentro, da horizontal (vertical: 1 e 0) */
  readonly sen: number;
  readonly cos: number;
  /** raio da face de fora, m (o raio de fora da arena) */
  readonly externo: number;
  readonly segmentos: readonly SegmentoLab[];
  /** atrito e restituição do contorno do bey contra a parede, pelo material do bey */
  readonly contato: Readonly<Record<Material, ParContato>>;
}

/** A parede montada: os parâmetros, o raio do pé e a altura do pé (a do piso ali). */
export interface ParedeLab extends ParedeLabParams {
  readonly raio: number;
  readonly base: number;
}

/** Saída de penetracaoParede: penetração (m, > 0 dentro) e a normal para fora do sólido. */
export interface PontoParede { g: number; nx: number; ny: number; nz: number }

export const LONGE = -1e9;

function segmento(w: ParedeLab, s: SegmentoLab, x: number, y: number, z: number, r: number, o: PontoParede): void {
  // face de dentro
  let g = (r - w.raio) * w.sen - (y - w.base) * w.cos, nx = (-w.sen * x) / r, ny = w.cos, nz = (-w.sen * z) / r;
  const topo = w.base + s.altura - y;
  if (topo < g) { g = topo; nx = 0; ny = 1; nz = 0; }
  const fora = w.externo - r;
  if (fora < g) { g = fora; nx = x / r; ny = 0; nz = z / r; }
  const k = s.setor;
  if (k) {
    const pa = x * k.ax + z * k.az, la = k.ax * z - k.az * x; // la > 0: do lado de dentro da ponta a
    const pb = x * k.bx + z * k.bz, lb = k.bx * z - k.bz * x; // lb < 0: do lado de dentro da ponta b
    let ponta: number, px: number, pz: number;
    if (x * k.mx + z * k.mz >= r * k.cosMeia) {
      // dentro do setor a distância à ponta é |lateral| (num setor de mais de 180°, o plano da outra ponta
      // pode passar do lado de cá do ponto; a face dela fica do outro lado da abertura)
      const da = pa >= 0 ? (la < 0 ? -la : la) : r, db = pb >= 0 ? (lb < 0 ? -lb : lb) : r;
      if (da <= db) { ponta = da; px = k.az; pz = -k.ax; } else { ponta = db; px = -k.bz; pz = k.bx; }
    } else if (pa >= pb) {
      if (pa < 0) { o.g = LONGE; return; }
      ponta = la; px = k.az; pz = -k.ax;
    } else {
      if (pb < 0) { o.g = LONGE; return; }
      ponta = -lb; px = -k.bz; pz = k.bx;
    }
    if (ponta < g) { g = ponta; nx = px; ny = 0; nz = pz; }
  }
  o.g = g; o.nx = nx; o.ny = ny; o.nz = nz;
}

const RASCUNHO: PontoParede = { g: 0, nx: 0, ny: 0, nz: 0 };

/** Penetração do ponto (x, y, z) na parede (> 0 dentro; < 0 a folga até a face mais próxima) e a normal. */
export function penetracaoParede(w: ParedeLab, x: number, y: number, z: number, out: PontoParede): PontoParede {
  out.g = LONGE; out.nx = 0; out.ny = 1; out.nz = 0;
  const r = Math.sqrt(x * x + z * z);
  if (r < 1e-9) return out;
  for (const s of w.segmentos) {
    segmento(w, s, x, y, z, r, RASCUNHO);
    if (RASCUNHO.g > out.g) { out.g = RASCUNHO.g; out.nx = RASCUNHO.nx; out.ny = RASCUNHO.ny; out.nz = RASCUNHO.nz; }
  }
  return out;
}
