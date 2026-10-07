// claude---(catalogo)
// Camada arcade: os botões de jogo (data/arcade.ts), fora da física base. O sim não conhece este arquivo: o content
// compila os números para BeySpec, Arena e o giro do lançador (compilar-lancador.ts). Só tipo e esquema aqui,
// para o carregar.ts importar sem ciclo.
import { z } from 'zod';
import type { Faixa, Fonte, Valor } from './autoria.ts'; // claude---(preset-realista) Fonte
import { esquemaFaixa, esquemaFonte, esquemaValor } from './esquemas.ts'; // claude---(preset-realista) esquemaFonte

export interface Arcade {
  readonly lancador: {
    /** giro máximo do lançador, rad/s (a camada arcade pode passar da faixa real da WBO) */
    readonly rpmMax: Valor;
    /** fração de rpmMax no puxão mais fraco, adimensional */
    readonly forcaMin: Faixa;
    /** fração de rpmMax no puxão mais forte, adimensional */
    readonly forcaMax: Faixa;
    readonly ligado?: Faixa; // claude---(lancamento-forca)
    readonly forcaJogador?: Faixa; // claude---(lancamento-forca)
  };
  // claude---(arcade-choque) só a batalha aplica (compilar-arcade.ts); ausente = a física pura
  /** choque bey × bey: força normal máxima do par, N (src/regras/arcade.ts) */
  readonly choque?: { readonly forca: Faixa }; // claude---(opcoes-j) o soPrimeiro saiu
  /** giro: multiplicador do arrasto do ar de cada bey, adimensional (1 = a física; menor = o giro dura mais) */
  readonly giro?: {
    readonly ar: Faixa;
    /** multiplicador do atrito de giro da ponta */
    readonly ponta?: Faixa;
    /** fração da perda de giro por batida bey × bey que fica */
    readonly pancada?: Faixa;
    readonly teto?: Faixa; // claude---(teto-devolucao)
    readonly parede?: Faixa; // claude---(perda-de-giro)
  };
  /** claude---(arcade-feel) estabilidade: taxa com que o L vai para a vertical no giro alto, 1/s (src/regras/arcade-estabilidade.ts) */
  readonly estabilidade?: { readonly firmeza: Faixa; readonly amortecimento?: Faixa }; // claude---(firmeza-eixo) amortecimento claude---(opcoes-j) sem a folga
  /** claude---(arcade-feel) ponta: multiplicador do atrito de translação da ponta no chão, adimensional */
  readonly ponta?: { readonly tracao: Faixa };
  /** claude---(arcade-feel) jogo: segundos de sim por segundo real na batalha, adimensional (não é física) */
  readonly jogo?: { readonly velocidade: Faixa };
  // claude---(arcade-regras) o modo Arcade (spec 2026-10-03-modo-arcade-design.md); ausente = a física de antes
  /** vida: divide a perda passiva (ar + ponta), adimensional */
  readonly vida?: { readonly hp: Faixa };
  /** dano extra do choque: rad/s por N·s, teto (fração do giro de lançamento), rampa (s) */
  readonly dano?: { readonly escalaDano: Faixa; readonly tetoDano: Faixa; readonly rampa: Faixa };
  /** atração entre os beys, N */
  readonly atracao?: { readonly forca: Faixa; readonly familia?: Faixa }; // claude---(busca-familia) familia
  /** claude---(ima-centro) ímã do centro: toggle 0/1, aceleração (m/s²), início (fração do raio), velocidade de referência (m/s) */
  readonly imaCentro?: { readonly ligado: Faixa; readonly aceleracao: Faixa; readonly inicio: Faixa; readonly vReferencia: Faixa };
  // claude---(opcoes-j) o grupo `status` (modelo dos status e handicap de massa) saiu
  /**
   * claude---(balanceamento-v3) equilíbrio de massa no choque: recuo e inclinação (β de 0 a 4 cada), elástico (κ, 1/s) e o teto dele (fração); tudo em 0 = hoje
   */
  readonly equilibrio?: { readonly recuo: Faixa; readonly inclinacao: Faixa; readonly elastico: Faixa; readonly tetoElastico: Faixa };
  /** claude---(triangulo-tipos) o dano cresce com a velocidade de aproximação: toggle 0/1, ganho (adimensional), velocidade de referência (m/s) */
  // claude---(triangulo-tipos-2) pressão (ganho), janela (s) e desgaste (fração do dano), 0 = desligado
  readonly triangulo?: {
    readonly ligado: Faixa; readonly ganho: Faixa; readonly vReferencia: Faixa; readonly pressao?: Faixa; readonly janela?: Faixa; readonly desgaste?: Faixa
  };
  /** claude---(oficina-tela) a Oficina de combos na seleção: toggle 0/1 (só a tela lê; nada da física) */
  readonly oficina?: { readonly ligado: Faixa };
  /** claude---(selecao-c-padrao) a paleta do layout C da tela de seleção (1 a 3; só a tela lê; nada da física). O layout C é a única tela: não há toggle */
  // claude---(comparacao-3d) toggle 0/1: a vista 3D da comparação do Tab; claude---(variacoes-grade) 0 = variações soltas na grade, 1 = agrupadas
  readonly selecao?: { readonly paleta: Faixa; readonly comparacao3d?: Faixa; readonly variacoes?: Faixa };
  /** claude---(leva-efeitos-sons) os efeitos e os sons do 3DS: toggles 0/1 (só a tela e o som leem; nada da física) */
  readonly ds3?: { readonly efeitos: Faixa; readonly sons: Faixa };
  /** claude---(sfx-bonitos) só o som: o banco de sons da batalha (0 = os de hoje, 1 = o banco CC0); nada da física */
  readonly som?: { readonly banco: Faixa };
  /** claude---(ux-efeitos) só desenho: o efeito da batalha (0 = o padrão, n = o n-ésimo da lista do V) e a câmera orbital (0/1); nada da física */
  readonly visual?: { readonly efeito: Faixa; readonly cameraOrbital: Faixa };
  /** claude---(leva-lancador-cenario) só desenho: o lançador 3D (toggle 0/1) e o cenário do 3DS em volta do estádio (0 = nenhum, 1 a 7); nada da física */
  readonly lancador3d?: { readonly ligado: Faixa };
  readonly cenario?: { readonly escolha: Faixa };
  /**
   * claude---(batalha-serie-relogio) a partida ao vivo: série (toggle 0/1), tempo da rodada (s; 0 = sem relógio) e folga do desempate (fração da barra de giro)
   */
  readonly partida?: { readonly serie: Faixa; readonly relogioS: Faixa; readonly folgaGiro: Faixa };
  /** claude---(atributos-v4) as regras do v4 (data/_arcade-v4.ts), por regra: o T1 (choque) */
  readonly v4?: {
    readonly choque: Readonly<Record<(typeof CAMPOS_CHOQUE_V4)[number], Faixa>>;
    readonly tombo?: { readonly inclinacao: Faixa; readonly kD: Faixa; readonly gMax?: Faixa }; // claude---(atributos-v4) T3 e o gMax
    // claude---(atributos-v4) T4 e T5
    readonly triangulo?: { readonly ganho: Faixa; readonly vRef: Faixa; readonly pressao: Faixa; readonly janela: Faixa; readonly desgaste: Faixa };
    readonly notaKSta?: Faixa;
    readonly coice?: { readonly kE: Faixa; readonly kR: Faixa }; // claude---(atributos-v4) T2
  };
  /** atributos ATK/DEF/STA das peças (src/content/atributos-arcade.ts) */
  readonly atributos?: Readonly<Record<(typeof CAMPOS_ATRIBUTOS)[number], Valor>>;
}

/** claude---(atributos-v4) os campos de arcade.v4.choque */
// claude---(atributos-v4) o soPrimeiroTick saiu (Crivo, 07-10)
export const CAMPOS_CHOQUE_V4 = ['fRef', 'muRef', 'vRef', 'fMax', 'fAbertura', 'aberturaS', 'piso', 'fMin'] as const;

/** claude---(arcade-regras) os campos do grupo `atributos` */
export const CAMPOS_ATRIBUTOS = ['pisoAtributo', 'tetoAtributo', 'empurraoTipo', 'limiteMin', 'limiteMax', 'atkBase', 'atkTopo', 'defBase', 'defTopo',
  'staBase', 'staTopo', 'pesoSmash', 'pesoRedonda', 'pesoForma', 'pesoBorracha',
  // claude---(opcoes-j) a fórmula por tipo (formulaTipo, amplitude, presaMin/Max, base por tipo) e o coice por ATK/DEF saíram; as âncoras ficam
  'modelo', 'notaK', // claude---(atributos-v3)
  'coiceBase', 'coiceRearme', 'coiceVmin', // claude---(coice-base)
  'medianaAtk', 'escalaAtk', 'medianaDef', 'escalaDef', 'medianaSta', 'escalaSta',
  'staRelativa' /* claude---(sta-relativa) */] as const;

export const esquemaArcade: z.ZodType<Arcade> = z.strictObject({
  // claude---(lancamento-forca) ligado, forcaJogador
  lancador: z.strictObject(
    { rpmMax: esquemaValor, forcaMin: esquemaFaixa, forcaMax: esquemaFaixa, ligado: esquemaFaixa.optional(), forcaJogador: esquemaFaixa.optional() }
  ),
  choque: z.strictObject({ forca: esquemaFaixa }).optional(), // claude---(arcade-choque) claude---(opcoes-j)
  // claude---(arcade-choque)
  giro: z.strictObject(
    {
      ar: esquemaFaixa, ponta: esquemaFaixa.optional(), pancada: esquemaFaixa.optional(),
      teto: esquemaFaixa.optional() /* claude---(teto-devolucao) */, parede: esquemaFaixa.optional()
    }
  ).optional(),
  // claude---(firmeza-eixo) // claude---(arcade-feel)
  estabilidade: z.strictObject({ firmeza: esquemaFaixa, amortecimento: esquemaFaixa.optional() }).optional(), // claude---(opcoes-j)
  ponta: z.strictObject({ tracao: esquemaFaixa }).optional(), // claude---(arcade-feel)
  jogo: z.strictObject({ velocidade: esquemaFaixa }).optional(), // claude---(arcade-feel)
  vida: z.strictObject({ hp: esquemaFaixa }).optional(), // claude---(arcade-regras)
  dano: z.strictObject({ escalaDano: esquemaFaixa, tetoDano: esquemaFaixa, rampa: esquemaFaixa }).optional(),
  atracao: z.strictObject({ forca: esquemaFaixa, familia: esquemaFaixa.optional() }).optional(), // claude---(busca-familia)
  // claude---(ima-centro)
  imaCentro: z.strictObject({ ligado: esquemaFaixa, aceleracao: esquemaFaixa, inicio: esquemaFaixa, vReferencia: esquemaFaixa }).optional(),
  // claude---(balanceamento-v3)
  equilibrio: z.strictObject({ recuo: esquemaFaixa, inclinacao: esquemaFaixa, elastico: esquemaFaixa, tetoElastico: esquemaFaixa }).optional(),
  // claude---(triangulo-tipos) claude---(triangulo-tipos-2)
  triangulo: z.strictObject(
    {
      ligado: esquemaFaixa, ganho: esquemaFaixa, vReferencia: esquemaFaixa, pressao: esquemaFaixa.optional(), janela: esquemaFaixa.optional(),
      desgaste: esquemaFaixa.optional()
    }
  ).optional(),
  oficina: z.strictObject({ ligado: esquemaFaixa }).optional(), // claude---(oficina-tela)
  // claude---(selecao-c-padrao) claude---(comparacao-3d) claude---(variacoes-grade)
  selecao: z.strictObject({ paleta: esquemaFaixa, comparacao3d: esquemaFaixa.optional(), variacoes: esquemaFaixa.optional() }).optional(),
  ds3: z.strictObject({ efeitos: esquemaFaixa, sons: esquemaFaixa }).optional(), // claude---(leva-efeitos-sons)
  visual: z.strictObject({ efeito: esquemaFaixa, cameraOrbital: esquemaFaixa }).optional(), // claude---(ux-efeitos)
  som: z.strictObject({ banco: esquemaFaixa }).optional(), // claude---(sfx-bonitos)
  // claude---(leva-lancador-cenario)
  lancador3d: z.strictObject({ ligado: esquemaFaixa }).optional(), cenario: z.strictObject({ escolha: esquemaFaixa }).optional(),
  partida: z.strictObject({ serie: esquemaFaixa, relogioS: esquemaFaixa, folgaGiro: esquemaFaixa }).optional(), // claude---(batalha-serie-relogio)
  // claude---(atributos-v4)
  v4: z.strictObject({
    choque: z.strictObject(
      Object.fromEntries(CAMPOS_CHOQUE_V4.map((k) => [k, esquemaFaixa])) as Record<(typeof CAMPOS_CHOQUE_V4)[number], typeof esquemaFaixa>
    ),
    tombo: z.strictObject({ inclinacao: esquemaFaixa, kD: esquemaFaixa, gMax: esquemaFaixa.optional() }).optional(), // claude---(atributos-v4) T3 e o gMax
    // claude---(atributos-v4) T4 e T5
    triangulo: z.strictObject(
      { ganho: esquemaFaixa, vRef: esquemaFaixa, pressao: esquemaFaixa, janela: esquemaFaixa, desgaste: esquemaFaixa },
    ).optional(),
    notaKSta: esquemaFaixa.optional(),
    coice: z.strictObject({ kE: esquemaFaixa, kR: esquemaFaixa }).optional(), // claude---(atributos-v4) T2
  }).optional(),
  atributos: z.strictObject(
    Object.fromEntries(CAMPOS_ATRIBUTOS.map((k) => [k, esquemaValor])) as Record<(typeof CAMPOS_ATRIBUTOS)[number], typeof esquemaValor>
  ).optional(),
});

// claude---(preset-realista) presets da batalha (data/presets-arcade.ts): valores por cima do tuning e os grupos desligados
/** Os grupos opcionais de data/arcade.ts (um preset pode desligar qualquer um: fica null, como em SEM_ARCADE). */
// claude---(ima-centro) imaCentro claude---(opcoes-j) o `status` saiu com o grupo
export const GRUPOS_OPCIONAIS = ['choque', 'giro', 'estabilidade', 'ponta', 'jogo', 'vida', 'dano', 'atracao', 'imaCentro', 'atributos'] as const;
export type GrupoOpcional = (typeof GRUPOS_OPCIONAIS)[number];

export interface PresetArcade {
  readonly nome: string;
  readonly fonte: Fonte;
  /** chave do tuning → valor em SI (por cima de data/tuning/; dentro da faixa) */
  readonly tuning: Readonly<Record<string, number>>;
  readonly sem: readonly GrupoOpcional[];
}

export const esquemaPresetsArcade: z.ZodType<Record<string, PresetArcade>> = z.record(z.string().regex(/^[a-z][a-z0-9-]*$/), z.strictObject({
  nome: z.string().min(1), fonte: esquemaFonte, tuning: z.record(z.string().regex(/^arcade\./), z.number()), sem: z.array(z.enum(GRUPOS_OPCIONAIS)),
}));
