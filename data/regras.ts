// claude---(content-regras)
// Pontuação da partida. Fonte: spec §5; regras do WBO (um ponto por ring-out e por sleep-out, três para vencer).
import { regras } from '../src/content/autoria.ts';

export default regras({
  pontosRingOut: 1,
  pontosSleepOut: 1,
  pontosParaVencer: 3,
});
