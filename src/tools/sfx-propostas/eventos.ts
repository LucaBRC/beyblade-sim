// claude---(sfx-novo)
// Os eventos de som que cada direção cobre (os de hoje e os novos do pós-rodada), com o alvo de loudness.
// Som curto: alvo em LUFS momentâneo máximo (bloco de 400 ms mais alto); loop: LUFS integrado.
// Os alvos são iguais nas 3 direções, para a comparação ser de timbre e não de volume. Ficam ~3 dB abaixo do que
// seria natural para caber no teto de −1 dBFS com o fator de crista alto dos choques; a demo sobe tudo junto.

export interface Evento {
  readonly id: string;
  readonly rotulo: string;
  readonly grupo: string;
  readonly alvo: number;
  readonly loop?: boolean;
  readonly novo?: boolean;
}

export const PONTAS = ['plastico', 'borracha', 'metal'] as const;
export type MaterialPonta = (typeof PONTAS)[number];
export const RPMS = [2000, 5000, 8000] as const;

/** Nível do giro pelo rpm: −22 LUFS a 8000 rpm, 12 dB por década abaixo (o bey lento é bem mais quieto). */
export const alvoGiro = (rpm: number) => Math.round(10 * (-22 + 12 * Math.log10(Math.max(rpm, 200) / 8000))) / 10;

const giros: Evento[] = PONTAS.flatMap((p) => RPMS.map((r) => ({
  id: `giro_${p}_${r}`, rotulo: `${p} ${r} rpm`, grupo: 'Giro contínuo (loop)', alvo: alvoGiro(r), loop: true, novo: true,
})));

export const EVENTOS: readonly Evento[] = [
  { id: 'contagem_321', rotulo: '3-2-1', grupo: 'Contagem', alvo: -19 },
  { id: 'contagem_go', rotulo: 'Go shoot!', grupo: 'Contagem', alvo: -17 },
  { id: 'lancamento', rotulo: 'lançamento', grupo: 'Lançamento', alvo: -18 },
  { id: 'choque_leve', rotulo: 'leve', grupo: 'Choque bey × bey', alvo: -27 },
  { id: 'choque_medio_1', rotulo: 'médio 1', grupo: 'Choque bey × bey', alvo: -22 },
  { id: 'choque_medio_2', rotulo: 'médio 2', grupo: 'Choque bey × bey', alvo: -22 },
  { id: 'choque_medio_3', rotulo: 'médio 3', grupo: 'Choque bey × bey', alvo: -22 },
  { id: 'choque_forte', rotulo: 'forte', grupo: 'Choque bey × bey', alvo: -18 },
  { id: 'choque_fortissimo', rotulo: 'fortíssimo', grupo: 'Choque bey × bey', alvo: -15 },
  { id: 'faisca', rotulo: 'faísca (camada do fortíssimo)', grupo: 'Choque bey × bey', alvo: -24 },
  { id: 'borracha_leve', rotulo: 'borracha leve', grupo: 'Choque com borracha', alvo: -26 },
  { id: 'borracha_forte', rotulo: 'borracha forte', grupo: 'Choque com borracha', alvo: -19 },
  { id: 'raspao_loop', rotulo: 'raspão (loop)', grupo: 'Raspão', alvo: -26, loop: true },
  { id: 'parede', rotulo: 'parede', grupo: 'Parede', alvo: -20 },
  { id: 'ringout', rotulo: 'ring-out', grupo: 'Fim da rodada', alvo: -17 },
  { id: 'parou', rotulo: 'parou (sem giro)', grupo: 'Fim da rodada', alvo: -24 },
  { id: 'tombou', rotulo: 'tombou', grupo: 'Fim da rodada', alvo: -22 },
  { id: 'mesa_madeira', rotulo: 'cai e quica na mesa de madeira', grupo: 'Pós-rodada', alvo: -19, novo: true },
  { id: 'vitoria', rotulo: 'stinger de vitória', grupo: 'Pós-rodada', alvo: -17, novo: true },
  ...giros,
];

export type Gerador = (id: string) => Float32Array;

/** Uma direção: o nome, o que muda nela e um gerador por evento (mono, 48 kHz, ainda sem normalizar). */
export interface Direcao {
  readonly letra: 'A' | 'B' | 'C';
  readonly nome: string;
  readonly resumo: string;
  readonly gerar: Gerador;
  /** giro de um bey com o rpm variando (rpm por amostra), para a demo */
  readonly giroContinuo: (rpm: Float32Array, ponta: MaterialPonta, semente: number) => Float32Array;
}
