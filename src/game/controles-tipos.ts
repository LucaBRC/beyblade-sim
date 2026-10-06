// claude---(controles-manuais)
// Os tipos dos golpes manuais do modo Arcade (src/game/controles.ts): o que o game lê do mundo (a `Foto`, só leitura, montada por
// src/tools/controles/foto.ts) e os números (`ParamsControles`: o mesmo desenho de content/compilar-controles.ts, campo a campo;
// o game não importa o content). Tudo em SI.
import type { NomeGolpe } from '../sim/comandos.ts';

export type Lado = 0 | 1;
/** claude---(controles-manuais) as fases da Investida (src/game/investida.ts) */
export type FaseInvestida = 'preparando' | 'investindo' | 'recuperando';

/** O que a barra, a CPU e a mira veem de um corpo, no tick de fora do passo. */
export interface CorpoFoto {
  readonly ativo: boolean;
  /** posição horizontal do centro, m (o estádio é centrado na origem) e velocidade horizontal, m/s */
  readonly x: number; readonly z: number; readonly vx: number; readonly vz: number;
  /** |giro|, rad/s */
  readonly giro: number;
  readonly massa: number;
  /** claude---(batalha-ativa) ATK e SPD do corpo (1 = neutro; SPD só existe com o modelo dos status ligado): o status por golpe lê */
  readonly atk?: number; readonly spd?: number;
  /** claude---(batalha-ativa) |giro| de lançamento, rad/s (o Especial só destrava com uma fração dele); ausente = sem a condição */
  readonly giroInicial?: number;
  /** o golpe com janela aberta agora (lida do sim), ou null */
  readonly golpe: NomeGolpe | null;
}

export interface Foto {
  /** o tick que o próximo passo vai simular: os comandos do game saem com ele */
  readonly tick: number;
  /** s por tick */
  readonly dt: number;
  /** o centro que passou deste raio saiu do estádio, m */
  readonly raioFora: number;
  readonly corpos: readonly [CorpoFoto, CorpoFoto];
}

export interface ParamsControles {
  // claude---(batalha-ativa) vazia: toggle, a barra começa em 0
  readonly barra: { readonly inicial: number; readonly enchePorSegundo: number; readonly porBatida: number; readonly vazia: number };
  // claude---(golpes-patch)
  readonly investida: { readonly custo: number; readonly duracao: number; readonly impulso: number; readonly custoGiro: number; readonly ataque: number;
    readonly defesa: number; readonly previsao: number; readonly puxada: number; readonly ligado: number; readonly tetoChoque: number;
    // claude---(controles-manuais) as fases (investida.ts): preparação, estocada (`duracao`), recuperação
    readonly preparacaoS: number; readonly recuperacaoS: number; readonly recuperacaoErroS: number; readonly recuperacaoAtrito: number;
    readonly recuperacaoDefesa: number; readonly recuperacaoErroDefesa: number;
    // claude---(investida-guiada) a guia da estocada (investida-guia.ts): toggle, cadência dos impulsos (s) e aceleração máxima (m/s²)
    readonly teleguiada: number; readonly guiaCadaS: number; readonly guiaAceleracao: number;
    // claude---(batalha-ativa) duas fases (investida-toque.ts): toggle, fim da preparação com a mira travada (s), cone (cosseno), custo do toque (barra), seno
    // do giro do toque; status por golpe (investida-status.ts): toggle, k, ganho máximo da preparação (s)
    readonly duasFases: number; readonly travaS: number; readonly coneCos: number; readonly toqueCusto: number; readonly toqueSen: number;
    readonly statusGolpe: number; readonly statusK: number; readonly statusPrepS: number;
  };
  // claude---(gameplay-v2) ligado ≥ 0,5
  readonly bloqueio: {
    readonly custo: number; readonly duracao: number; readonly custoGiro: number; readonly ataque: number; readonly defesa: number; readonly coice: number;
    readonly atrito: number; readonly devolve: number; readonly perfeitoS: number; readonly perfeitoMult: number; readonly ligado: number
  };
  readonly desvio: {
    readonly custo: number; readonly duracao: number; readonly impulso: number; readonly velocidadeMax: number; readonly afastar: number;
    readonly bordaFracao: number;
    readonly puxadaCentro: number; readonly ataque: number; readonly defesa: number; readonly coice: number; readonly atrito: number;
    readonly giroPonta: number; readonly ligado: number;
  };
  // claude---(batalha-ativa) Especial (investida-especial.ts)
  readonly especial: {
    readonly ligado: number; readonly giroMin: number; readonly custoGiro: number; readonly preparacaoS: number; readonly tetoChoque: number;
    readonly ataque: number
  };
  readonly orbita: { readonly ligado: number; readonly aceleracao: number; readonly cadaS: number }; // claude---(batalha-ativa) Inclinar (orbita.ts)
  readonly cpu: { readonly cadencia: number; readonly alcance: number; readonly perdendo: number; readonly pBloqueio: number; readonly erroLeitura: number;
    readonly cedeS: number; readonly ligado: number;
    // claude---(cpu-esperta) 0 = a CPU de sempre; 1/2/3 = fácil/média/difícil (cpu-esperta.ts)
    readonly nivel: number; readonly reacaoFacil: number; readonly reacaoMedio: number; readonly reacaoDificil: number; readonly erroFacil: number;
    readonly erroMedio: number; readonly erroDificil: number; readonly velRapida: number; readonly velLenta: number };
}

/** O que o HUD mostra: a barra de cada lado (0 a 1), o golpe em uso e o último pedido recusado. */
export interface EstadoControles {
  readonly barra: readonly [number, number];
  readonly golpe: readonly [NomeGolpe | null, NomeGolpe | null];
  /** claude---(controles-manuais) a fase da Investida de cada lado (null = fora dela) e a mira travada na preparação (x, z unitário) */
  readonly fase: readonly [FaseInvestida | null, FaseInvestida | null];
  readonly mira: readonly [readonly [number, number] | null, readonly [number, number] | null];
  /** como a última Investida acabou a estocada (acertou ou errou) */
  readonly investidaFim: { readonly lado: Lado; readonly tick: number; readonly acertou: boolean } | null;
  /** o último golpe iniciado (para o realce do HUD) */
  readonly ultimo: { readonly lado: Lado; readonly golpe: NomeGolpe; readonly tick: number } | null;
  /** o último pedido humano que não saiu (sem barra, golpe em curso...) */
  readonly recusa: { readonly lado: Lado; readonly golpe: NomeGolpe; readonly tick: number; readonly motivo: string } | null;
}

/** claude---(gameplay-v2) cada golpe tem o seu toggle `ligado` (>= 0,5 = ligado). Padrão: todos desligados (regra do dono: função nova
 *  só vira padrão depois que ele aprovar); o plano v2 testa a Investida primeiro. */
export const golpeLigado = (p: ParamsControles, g: NomeGolpe): boolean => p[g].ligado >= 0.5;
