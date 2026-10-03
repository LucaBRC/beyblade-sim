// claude---(sfx-gemini)
/** public/sfx/manifesto.json — cópia local do contrato para visao */
export interface SomManifesto {
  readonly url: string;
  readonly pitch: number;
  readonly loop: boolean;
}

export type ManifestoSfx = Record<string, SomManifesto>;
