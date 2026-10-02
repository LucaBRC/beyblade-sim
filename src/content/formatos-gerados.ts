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
}
