// claude---(leva-efeitos-sons)
// Os 13 efeitos do 3DS (acervo/dump-3ds/romfs/beyeffect, convertidos por bcres2obj.py para public/vfx/3ds/modelos/). Puro.
// Cada .bcres é uma malha plana ou cônica com texturas e DUAS animações que o script não lê: a rolagem de UV e a visibilidade.
// Aqui elas viram números à mão: `rola` (UV por segundo), `entra`/`sai` (fade, s) e `cresce` (escala relativa, do começo ao fim).
// Escala: o modelo mede `diam` unidades (medidas.csv: diâmetro da caixa em xz; no boost, o comprimento) e vira 45 mm × `fator`.

export const NOMES_EFEITO = [
  'attack01', 'attack02', 'attack03', 'impact01', 'impact02', 'impact03',
  'wind01', 'wind02', 'wind03', 'boost01', 'blue', 'red', 'gold',
] as const;
export type NomeEfeito = (typeof NOMES_EFEITO)[number];

/** como o efeito se vira: livre (irradia do ponto), camera (o prato de frente para a tela), atras (o comprimento, +Z, para trás do bey) */
export type Orientacao = 'livre' | 'camera' | 'atras';

export interface DefEfeito {
  /** diâmetro da caixa em xz (comprimento, no boost), unidades do modelo: medidas.csv */
  readonly diam: number;
  /** tamanho final = 45 mm × fator */
  readonly fator: number;
  /** o ponto do modelo que cai no ponto do efeito (centro da caixa, para o prato do choque) */
  readonly centro: readonly [number, number, number];
  readonly orientacao: Orientacao;
  /** vida, s; entra e sai são o fade (visibilidade) */
  readonly vida: number; readonly entra: number; readonly sai: number;
  /** rolagem do UV, voltas por segundo (u, v) */
  readonly rola: readonly [number, number];
  /** escala relativa no começo e no fim da vida */
  readonly cresce: readonly [number, number];
  readonly alfa: number;
  /** quanto o efeito toma da cor do bey (0 = a textura pura; as brancas pedem tinta para aparecer no estádio claro) */
  readonly tinta: number;
  /** quantos podem viver juntos */
  readonly vagas: number;
  /** o modelo sobe tanto em unidades (o piso dos ventos fica 26 abaixo da origem) */
  readonly sobe: number;
}

export const EFEITOS: Readonly<Record<NomeEfeito, DefEfeito>> = {
  // faíscas de ataque: o ponto brilhante rola ao longo de cada risco (V), o risco some em ~0,3 s
  attack01: {
    diam: 86.877, fator: 5, centro: [0, 0, 0], orientacao: 'livre', vida: 0.32, entra: 0.03, sai: 0.18, rola: [0, 3], cresce: [0.5, 1], alfa: 1, tinta: 0,
    vagas: 4, sobe: 0
  },
  attack02: {
    diam: 1058.557, fator: 4.5, centro: [0, 0, 0], orientacao: 'livre', vida: 0.4, entra: 0.04, sai: 0.22, rola: [0, 2.5], cresce: [0.4, 1], alfa: 1, tinta: 0,
    vagas: 3, sobe: 0
  },
  attack03: {
    diam: 1136.644, fator: 5.5, centro: [0, 0, 0], orientacao: 'livre', vida: 0.5, entra: 0.04, sai: 0.28, rola: [0, 2.5], cresce: [0.4, 1], alfa: 1, tinta: 0,
    vagas: 3, sobe: 0
  },
  // onda de choque do especial: o prato abre de frente para a câmera e some
  impact01: {
    diam: 54.3, fator: 2, centro: [0, 22.7, 18.8], orientacao: 'camera', vida: 0.4, entra: 0.04, sai: 0.28, rola: [0.4, 0], cresce: [0.45, 1.15], alfa: 0.9,
    tinta: 0.5, vagas: 3, sobe: 0
  },
  impact02: {
    diam: 54.3, fator: 2.6, centro: [0, 22.7, 18.8], orientacao: 'camera', vida: 0.5, entra: 0.04, sai: 0.34, rola: [0.4, 0], cresce: [0.45, 1.2], alfa: 0.95,
    tinta: 0.4, vagas: 3, sobe: 0
  },
  impact03: {
    diam: 94.804, fator: 3.4, centro: [0, 22.7, 0], orientacao: 'camera', vida: 0.7, entra: 0.05, sai: 0.45, rola: [0.4, 0], cresce: [0.4, 1.2], alfa: 1,
    tinta: 0.4, vagas: 2, sobe: 0
  },
  // vento do giro: a rolagem em U roda o redemoinho em volta do eixo
  wind01: {
    diam: 90.359, fator: 1.5, centro: [0, 0, 0], orientacao: 'livre', vida: 0.6, entra: 0.1, sai: 0.35, rola: [1.4, 0], cresce: [0.8, 1.1], alfa: 1, tinta: 0.5,
    vagas: 2, sobe: 26
  },
  wind02: {
    diam: 90.359, fator: 1.5, centro: [0, 0, 0], orientacao: 'livre', vida: 0.5, entra: 0.08, sai: 0.3, rola: [-1.8, 0], cresce: [0.8, 1.1], alfa: 1,
    tinta: 0.5, vagas: 2, sobe: 26
  },
  wind03: {
    diam: 127.027, fator: 2.1, centro: [0, 0, 0], orientacao: 'livre', vida: 0.8, entra: 0.1, sai: 0.5, rola: [1.2, 0], cresce: [0.5, 1.15], alfa: 1,
    tinta: 0.5, vagas: 2, sobe: 26
  },
  // rastro da corrida e do lançamento: o comprimento (+Z) para trás do bey
  boost01: {
    diam: 32.942, fator: 3.4, centro: [0, 0, 0], orientacao: 'atras', vida: 0.22, entra: 0.03, sai: 0.14, rola: [0, -2], cresce: [1, 0.8], alfa: 0.9,
    tinta: 0.8, vagas: 4, sobe: 0
  },
  // aura: rajada curta presa ao bey (a aura constante o dono cortou em 03-10), a chama sobe pela rolagem em V
  blue: {
    diam: 82.118, fator: 2, centro: [0, 0, 0], orientacao: 'livre', vida: 0.9, entra: 0.12, sai: 0.5, rola: [0, -1.2], cresce: [0.85, 1], alfa: 0.85, tinta: 0,
    vagas: 1, sobe: 8
  },
  red: {
    diam: 82.118, fator: 2, centro: [0, 0, 0], orientacao: 'livre', vida: 0.9, entra: 0.12, sai: 0.5, rola: [0, -1.2], cresce: [0.85, 1], alfa: 0.85, tinta: 0,
    vagas: 1, sobe: 8
  },
  gold: {
    diam: 82.118, fator: 2.4, centro: [0, 0, 0], orientacao: 'livre', vida: 1.1, entra: 0.1, sai: 0.6, rola: [0, -1.6], cresce: [0.8, 1.05], alfa: 0.95,
    tinta: 0, vagas: 2, sobe: 8
  },
};

/** diâmetro de um bey, m */
export const DIAMETRO_BEY = 0.045;
/** metros por unidade do modelo */
export const escalaDe = (d: DefEfeito): number => (DIAMETRO_BEY * d.fator) / d.diam;
/** a aura de cada lado: lado 0 = vermelho, lado 1 = azul (as cores do main); a dourada é do especial */
export const AURA_DO_LADO: readonly NomeEfeito[] = ['red', 'blue'];

/** Opacidade ao longo da vida: sobe em `entra`, segura, desce nos últimos `sai` segundos. */
export function envelope(d: DefEfeito, idade: number): number {
  if (idade <= 0 || idade >= d.vida) return 0;
  const sobe = d.entra > 0 ? Math.min(1, idade / d.entra) : 1;
  const desce = d.sai > 0 ? Math.min(1, (d.vida - idade) / d.sai) : 1;
  return sobe * desce * d.alfa;
}

/** Escala relativa ao longo da vida (abre rápido no começo e assenta). */
export function crescimento(d: DefEfeito, idade: number): number {
  const t = Math.min(1, Math.max(0, idade / d.vida)), s = 1 - (1 - t) * (1 - t);
  return d.cresce[0] + (d.cresce[1] - d.cresce[0]) * s;
}
