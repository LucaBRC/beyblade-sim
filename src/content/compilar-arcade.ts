// claude---(arcade-choque)
// As regras arcade que só a batalha aplica (data/arcade.ts → SI). A bancada, a calibração, a fidelidade e os replays
// não chamam isto: rodam a física pura (decisão de 03-10-2026; senão a calibração reajustaria o ar e desfaria o botão).
// O sim valida as regras no criarMundo (src/sim/arcade.ts); aqui só os números.
import { resolver } from './carregar.ts';
import type { Dados } from './carregar.ts';
import type { BeySpec } from '../sim/bey-spec.ts';
import type { RegrasArcade } from '../sim/arcade.ts';

export interface ArcadeDaBatalha {
  /** vai para OpcoesMundo.arcade */
  readonly regras: RegrasArcade;
  /** multiplica o arrasto do ar de cada bey (1 = a física; menor = o giro dura mais) */
  readonly escalaAr: number;
  /** claude---(arcade-feel) segundos de sim por segundo real na tela (não é física: o laço da visão, main.ts); 1 = tempo real */
  readonly velocidade: number;
}

export const ARCADE_NEUTRO: ArcadeDaBatalha = { regras: { forcaChoque: null, giroPonta: null, giroPancada: null, firmeza: null, tracaoPonta: null }, escalaAr: 1, velocidade: 1 }; // claude---(arcade-feel)

/** Chaves do tuning: `arcade.choque.forca` (N), `arcade.giro.ar`, `.ponta` e `.pancada`, `arcade.estabilidade.firmeza` (1/s), `arcade.ponta.tracao`, `arcade.jogo.velocidade`.
 * Sem o arquivo ou o campo: neutro. */
export function compilarArcade(dados: Dados): ArcadeDaBatalha {
  const a = dados.arcade;
  if (!a) return ARCADE_NEUTRO;
  return {
    regras: {
      forcaChoque: a.choque ? resolver(a.choque.forca, 'arcade.choque.forca', dados.tuning) : null,
      giroPonta: a.giro?.ponta ? resolver(a.giro.ponta, 'arcade.giro.ponta', dados.tuning) : null,
      giroPancada: a.giro?.pancada ? resolver(a.giro.pancada, 'arcade.giro.pancada', dados.tuning) : null,
      firmeza: a.estabilidade ? resolver(a.estabilidade.firmeza, 'arcade.estabilidade.firmeza', dados.tuning) : null, // claude---(arcade-feel)
      tracaoPonta: a.ponta ? resolver(a.ponta.tracao, 'arcade.ponta.tracao', dados.tuning) : null, // claude---(arcade-feel)
    },
    escalaAr: a.giro ? resolver(a.giro.ar, 'arcade.giro.ar', dados.tuning) : 1,
    velocidade: a.jogo ? resolver(a.jogo.velocidade, 'arcade.jogo.velocidade', dados.tuning) : 1, // claude---(arcade-feel)
  };
}

/** O bey com o ar da camada arcade (o mesmo objeto se a escala é 1). */
export const comArcade = (spec: BeySpec, a: ArcadeDaBatalha): BeySpec =>
  a.escalaAr === 1 ? spec : { ...spec, ar: { ...spec.ar, c: spec.ar.c * a.escalaAr } };
