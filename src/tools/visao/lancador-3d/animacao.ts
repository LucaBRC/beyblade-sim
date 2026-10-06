// claude---(leva-lancador-cenario)
// O tempo do lançador 3D, em segundos de tela (o dt real do quadro; nada do tempo do sim): a entrada (ele aparece segurando o bey) e a saída
// (no GO o ripper é puxado para trás e o lançador sobe, recua e some). Só desenho. Puro.

/** a entrada: desce e aparece */
export const ENTRADA_S = 0.35;
/** de quanto ele começa acima do ponto de lançamento, m */
export const ENTRADA_ALTURA = 0.05;
/** o ripper corre para trás em tanto tempo, e quanto (m: a cremalheira sai quase toda do corpo) */
export const PUXAR_S = 0.16;
export const PUXAR_M = 0.17;
/** o lançador começa a se afastar depois do 1º puxão, sobe e recua; some ao fim da saída */
export const ATRASO_RECUO_S = 0.05;
export const SAIDA_S = 0.5;
export const RECUO_M = 0.08;
export const SUBIDA_M = 0.06;
/** o fade só no último pedaço da saída */
export const FADE_S = 0.2;

const limitar = (x: number): number => Math.min(1, Math.max(0, x));
/** 0 → 1 desacelerando (cúbica) */
export const suave = (x: number): number => 1 - (1 - limitar(x)) ** 3;

export interface QuadroDoLancador {
  /** deslocamento do ripper ao longo de +x do glb (para trás), m */
  readonly ripper: number;
  /** deslocamento do corpo todo: para trás (+x do glb) e para cima (y do mundo), m */
  readonly recuo: number;
  readonly subida: number;
  readonly opacidade: number;
  readonly visivel: boolean;
}

/** `t`: segundos desde que o lançador entrou (a rodada nasceu). Parado no ponto, segurando o bey. */
export function entrada(t: number): QuadroDoLancador {
  const k = suave(t / ENTRADA_S);
  return { ripper: 0, recuo: 0, subida: ENTRADA_ALTURA * (1 - k), opacidade: k, visivel: true };
}

/** `t`: segundos desde o GO (o primeiro tick da rodada). */
export function saida(t: number): QuadroDoLancador {
  const recuo = suave((t - ATRASO_RECUO_S) / (SAIDA_S - ATRASO_RECUO_S));
  return {
    ripper: PUXAR_M * suave(t / PUXAR_S), recuo: RECUO_M * recuo, subida: SUBIDA_M * recuo,
    opacidade: 1 - limitar((t - (SAIDA_S - FADE_S)) / FADE_S), visivel: t < SAIDA_S,
  };
}
