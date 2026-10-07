// claude---(pilha-assento)
// Assento de uma peça sobre outra por célula do plano xz: decodifica o perfil (topo e fundo por célula), erode e acha a
// folga mínima entre o topo da de baixo e o fundo da de cima. Usado pelo content (compilar-bey) e pelo pipeline (manifesto).
// Unidade: mm. Célula (i, j) cobre x ∈ [i·passo, (i+1)·passo), z ∈ [j·passo, (j+1)·passo); índice (i − i0)·nz + (j − j0).

/** Valor do Uint16 que marca célula sem material. */
export const VAZIO_PERFIL = 65535;
/** Aresta da célula do perfil gerado pelo pipeline, mm (a mesma grade do voxel da massa). */
export const PASSO_PERFIL_MM = 0.25;
/**
 * Erosão do contato, em células. Uma interferência de até 2 células (0,5 mm) numa parede vertical não sustenta a peça:
 * malhas de fontes diferentes não concordam melhor que isso. k = 1 reproduz o bey montado dos STLs (Rock e Flame) a 0,05 mm;
 * k = 0 e k = 2 erram (pipeline/LEIA-ME.md).
 */
export const EROSAO_CELULAS = 1;

/** Formato gravado (o PerfilGerado de src/content/formatos-gerados.ts tem esta forma). */
export interface PerfilCodificado {
  readonly passoMm: number;
  readonly i0: number;
  readonly j0: number;
  readonly nx: number;
  readonly nz: number;
  readonly baseMm: number;
  readonly unidadeMm: number;
  readonly topo: string;
  readonly fundo: string;
}

/** Topo e fundo por célula, mm. Célula vazia: topo −∞ e fundo +∞. */
export interface MapaDeAltura {
  readonly passoMm: number;
  readonly i0: number;
  readonly j0: number;
  readonly nx: number;
  readonly nz: number;
  readonly topo: Float64Array;
  readonly fundo: Float64Array;
}

function decodificarCanal(b64: string, n: number, base: number, unidade: number, vazio: number): Float64Array {
  const texto = atob(b64);
  if (texto.length !== 2 * n) throw new Error(`perfil: ${texto.length} bytes, esperado ${2 * n}`);
  const out = new Float64Array(n);
  for (let k = 0; k < n; k++) {
    const v = texto.charCodeAt(2 * k) + 256 * texto.charCodeAt(2 * k + 1);
    out[k] = v === VAZIO_PERFIL ? vazio : base + v * unidade;
  }
  return out;
}

let EROSOES: WeakMap<MapaDeAltura, Map<number, MapaDeAltura>> | null = null;
let DECODIFICADOS: WeakMap<PerfilCodificado, MapaDeAltura> | null = null;
/**
 * claude---(desempenho-boot) Enquanto roda `f`, o mesmo perfil decodifica uma vez e a mesma erosão sai uma vez (o catálogo compila 157 beys com peças
 * repetidas); no fim o cache some. Fora daqui nada é guardado.
 */
export function comCacheDeMapas<T>(f: () => T): T {
  const antes = [DECODIFICADOS, EROSOES] as const;
  DECODIFICADOS = antes[0] ?? new WeakMap(); EROSOES = antes[1] ?? new WeakMap();
  try { return f(); } finally { DECODIFICADOS = antes[0]; EROSOES = antes[1]; }
}

export function decodificarPerfil(p: PerfilCodificado): MapaDeAltura {
  const feito = DECODIFICADOS?.get(p);
  if (feito) return feito;
  const mapa = decodificarPerfilSemCache(p);
  DECODIFICADOS?.set(p, mapa);
  return mapa;
}

function decodificarPerfilSemCache(p: PerfilCodificado): MapaDeAltura {
  const n = p.nx * p.nz;
  return {
    passoMm: p.passoMm, i0: p.i0, j0: p.j0, nx: p.nx, nz: p.nz,
    topo: decodificarCanal(p.topo, n, p.baseMm, p.unidadeMm, -Infinity),
    fundo: decodificarCanal(p.fundo, n, p.baseMm, p.unidadeMm, Infinity),
  };
}

/** Cilindro de eixo Y: células com o centro a até `raioMm` do eixo, com topo yMax e fundo yMin. */
export function mapaDeCilindro(raioMm: number, yMinMm: number, yMaxMm: number, passoMm: number): MapaDeAltura {
  const m = Math.ceil(raioMm / passoMm);
  const nx = 2 * m, r2 = (raioMm / passoMm) * (raioMm / passoMm);
  const topo = new Float64Array(nx * nx).fill(-Infinity), fundo = new Float64Array(nx * nx).fill(Infinity);
  for (let a = 0; a < nx; a++) {
    for (let b = 0; b < nx; b++) {
      const ci = a - m + 0.5, cj = b - m + 0.5;
      if (ci * ci + cj * cj <= r2) { topo[a * nx + b] = yMaxMm; fundo[a * nx + b] = yMinMm; }
    }
  }
  return { passoMm, i0: -m, j0: -m, nx, nz: nx, topo, fundo };
}

/**
 * Erosão de k células na vizinhança (2k+1)²: o topo vira o mínimo e o fundo o máximo; vizinho vazio ou fora da grade
 * conta como vazio. Uma saliência de até 2k células de largura some do contato; superfície plana não muda.
 */
export function erodir(m: MapaDeAltura, k: number): MapaDeAltura {
  if (k === 0) return m;
  const guardado = EROSOES?.get(m)?.get(k);
  if (guardado) return guardado;
  const novo = erodirSemCache(m, k);
  if (EROSOES) { const porK = EROSOES.get(m) ?? new Map<number, MapaDeAltura>(); porK.set(k, novo); EROSOES.set(m, porK); }
  return novo;
}

function erodirSemCache(m: MapaDeAltura, k: number): MapaDeAltura {
  const topo = new Float64Array(m.nx * m.nz), fundo = new Float64Array(m.nx * m.nz);
  for (let a = 0; a < m.nx; a++) {
    for (let b = 0; b < m.nz; b++) {
      let t = Infinity, f = -Infinity;
      for (let da = -k; da <= k; da++) {
        for (let db = -k; db <= k; db++) {
          const aa = a + da, bb = b + db;
          const dentro = aa >= 0 && bb >= 0 && aa < m.nx && bb < m.nz;
          t = Math.min(t, dentro ? (m.topo[aa * m.nz + bb] as number) : -Infinity);
          f = Math.max(f, dentro ? (m.fundo[aa * m.nz + bb] as number) : Infinity);
        }
      }
      topo[a * m.nz + b] = t;
      fundo[a * m.nz + b] = f;
    }
  }
  return { ...m, topo, fundo };
}

/**
 * Menor (fundo de `cima` − topo de `baixo`) nas células em que as duas têm material, com as duas no próprio quadro.
 * Com `baixo` deslocada db e `cima` dc, a folga vira esta + dc − db; encostar = folga 0. Sem célula comum: +∞.
 */
export function folgaMinima(baixo: MapaDeAltura, cima: MapaDeAltura): number {
  if (baixo.passoMm !== cima.passoMm) throw new Error(`perfis com passos diferentes (${baixo.passoMm} e ${cima.passoMm} mm)`);
  const i0 = Math.max(baixo.i0, cima.i0), i1 = Math.min(baixo.i0 + baixo.nx, cima.i0 + cima.nx);
  const j0 = Math.max(baixo.j0, cima.j0), j1 = Math.min(baixo.j0 + baixo.nz, cima.j0 + cima.nz);
  let folga = Infinity;
  for (let i = i0; i < i1; i++) {
    for (let j = j0; j < j1; j++) {
      const t = baixo.topo[(i - baixo.i0) * baixo.nz + (j - baixo.j0)] as number;
      const f = cima.fundo[(i - cima.i0) * cima.nz + (j - cima.j0)] as number;
      if (t === -Infinity || f === Infinity) continue;
      if (f - t < folga) folga = f - t;
    }
  }
  return folga;
}
