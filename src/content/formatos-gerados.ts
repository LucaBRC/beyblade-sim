// claude---(content-formatos-gerados)
// Formato dos arquivos que o pipeline/ escreve em data/ (*.gerado.ts). Não editar à mão.

/** data/geometria/<id>.gerado.ts — propriedades de massa da malha como sólido uniforme. */
export interface Geometria {
  readonly id: string;
  /** arquivo de origem, relativo ao acervo */
  readonly origem: string;
  /** m³ */
  readonly volume: number;
  /** centroide no quadro da malha, m */
  readonly centro: { readonly x: number; readonly y: number; readonly z: number };
  /** tensor de inércia em torno do centroide dividido pela densidade, m⁵ */
  readonly inerciaPorDensidade: {
    readonly xx: number; readonly yy: number; readonly zz: number;
    readonly xy: number; readonly yz: number; readonly xz: number;
  };
  /** extensão vertical no quadro da malha, m */
  readonly yMin: number;
  readonly yMax: number;
  /** maior distância de um vértice ao eixo Y, m */
  readonly raioMax: number;
  // claude---(massa-aberta) como o volume e a inércia foram obtidos; ausentes nos arquivos antigos
  /** 'divergencia' (malha fechada) ou 'voxel' (enrolamento generalizado, malha aberta) */
  readonly metodo?: 'divergencia' | 'voxel';
  /** aresta do voxel, mm (só com metodo 'voxel') */
  readonly passoMm?: number;
  /** sha256 (16 hex) dos triângulos de entrada: amarra o arquivo ao acervo sem recalcular */
  readonly malhaHash?: string;
  /** claude---(pilha-assento) topo e fundo por célula, para assentar as peças da pilha; ausente = cilindro de raioMax */
  readonly perfil?: PerfilGerado;
}

// claude---(pilha-assento)
/**
 * Topo e fundo da peça por célula quadrada do plano xz, no quadro da malha. A célula (i, j) cobre
 * x ∈ [i·passoMm, (i+1)·passoMm) e z ∈ [j·passoMm, (j+1)·passoMm); topo e fundo são o maior e o menor y em que o
 * raio vertical pelo centro da célula cruza a malha. A grade vem recortada: i = i0 … i0+nx−1, j = j0 … j0+nz−1.
 */
export interface PerfilGerado {
  /** aresta da célula, mm */
  readonly passoMm: number;
  readonly i0: number;
  readonly j0: number;
  readonly nx: number;
  readonly nz: number;
  /** y da unidade 0, mm */
  readonly baseMm: number;
  /** valor de 1 unidade do Uint16, mm */
  readonly unidadeMm: number;
  /** Uint16 little-endian em base64; índice (i − i0)·nz + (j − j0); 65535 = célula sem material */
  readonly topo: string;
  readonly fundo: string;
}

/** data/estadios/<id>.alturas.gerado.ts — mapa de altura em grade quadrada. */
export interface AlturasGeradas {
  readonly id: string;
  readonly origem: string;
  /** amostras por lado; índice = iz·n + ix */
  readonly n: number;
  /** espaçamento da grade, mm */
  readonly passoMm: number;
  /** coordenada x e z da amostra (0, 0), mm */
  readonly origemMm: number;
  /** valor de 1 unidade do Uint16, mm */
  readonly unidadeMm: number;
  /** desfoque gaussiano aplicado, mm */
  readonly sigmaMm: number;
  /** malhas incluídas */
  readonly malhas: readonly string[];
  /** Uint16 little-endian em base64 */
  readonly base64: string;
  /** claude---(soleira-ajuste) a soleira dos bolsos como ajuste (só o arena): a compilação soma (valor − assada) × perfil */
  readonly soleira?: RelevoAjustavel;
}

/** claude---(soleira-ajuste) relevo linear num ajuste: quanto 1 mm do ajuste sobe cada célula (esparso, só as ≠ 0) */
export interface RelevoAjustavel {
  /** o valor do ajuste já assado em `base64`, mm */
  readonly assadaMm: number;
  /** valor de 1 unidade do Uint16 de `valores`, mm de relevo por mm de ajuste */
  readonly unidade: number;
  /** índices das células (iz·n + ix), Uint32 little-endian em base64 */
  readonly indices: string;
  /** contribuição de cada célula, Uint16 little-endian em base64 (mesma ordem de `indices`) */
  readonly valores: string;
}

// claude---(contratos-1b)
/**
 * data/contornos/<id>.gerado.ts — contorno externo da peça em fatias horizontais (mesmo id da
 * geometria). Quadro da malha, eixo = Y da malha (o mesmo do raioMax da Geometria).
 * Amostra k de cada fatia está no ângulo θ = 2πk/n, de +x para +z.
 */
export interface ContornoGerado {
  readonly id: string;
  readonly origem: string;
  /** amostras por volta */
  readonly n: number;
  /** fatias de baixo para cima, contíguas; raio 0 onde a fatia não tem material naquele ângulo */
  readonly faixas: readonly {
    /** m, no quadro da malha */
    readonly y0: number;
    readonly y1: number;
    /** n raios, m */
    readonly raios: readonly number[];
  }[];
  /**
   * Só na peça com borracha (L-Drago II): contorno da malha de borracha, nas MESMAS fatias de `faixas`
   * (mesmos y0/y1 e n). Raio 0 onde não há borracha naquele ângulo e altura.
   */
  readonly borracha?: readonly {
    readonly y0: number;
    readonly y1: number;
    readonly raios: readonly number[];
  }[];
}
