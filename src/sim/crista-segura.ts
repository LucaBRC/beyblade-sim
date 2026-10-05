// claude---(calibrar-pontas)
// "Crista que segura" (pedido do dono, 05-10-2026): a Tornado Ridge real prende a ponta, e o bey não passa para o lado de
// fora andando. No sim, os beys baixos (track 85, x-d) cruzam a crista a 0,1–0,3 m/s apoiados na ponta ou na roda, rodam
// em r = 128–141 mm raspando a roda na tigela (o "pião roda") e tombam ou saem sozinhos. Os 2,12 mm da crista não seguram:
// a ponta muitas vezes nem está no chão (o bey cruza apoiado na roda, ou ainda no ar, caindo do lançamento perto da
// crista). Regra de jogo, não física medida:
// - na faixa [raio − largura, raio] (a subida curta da crista, por dentro), quem vai PARA FORA com velocidade radial
//   abaixo de vPassa perde essa velocidade a uma taxa a = vPassa²/(2·largura), sem passar de zero: para antes do pico.
//   Quem chega com vPassa ou mais passa sem perder nada (a saída por golpe cruza a 0,5–3 m/s). A faixa é estreita de propósito: a parede precisa dar a curva de quem corre colado nela (v²/r ≈ 16 m/s² a
//   1,4 m/s em r = 125 mm); com a faixa no flanco de fora (17 mm, 1ª tentativa) o freio era ~10 m/s² e o xf passava;
// - por que segurar antes do pico: por fora da crista (ponta a 130–135 mm) a tigela sobe 10–14 mm sob a borda da roda,
//   e a roda dos beys baixos fica a 8,6 (85) a 12,7 mm (x-d) acima da ponta: ali eles só ficam apoiados na roda;
// - quase só tira energia: o alvo do freio não é v_radial = 0, e sim −v_t²·dt/(2r), o mínimo para o passo em linha reta
//   não afastar o bey do centro (sem isso, quem corre colado na crista a 1,3 m/s deriva ~3 mm/s para fora e escapa:
//   Mercury 85XF, semente 2). É a curva que a parede dá; quem volta de fora entra sem ganhar velocidade;
// - 2ª versão: a 1ª só freava quem estava apoiado, e o bey que caía do lançamento já na crista passava no ar e ficava
//   preso do lado de fora (Diablo X:D, semente 4).
// Só + − × ÷ e sqrt (regra 7). Sem estado entre ticks. Sem a opção (Arena sem `cristaSegura`), nada.
import { v } from '../core/vec3.ts';
import type { Corpo } from './corpo.ts';

export interface CristaSegura {
  /** raio do pico da crista (fim da faixa), m */
  readonly raio: number;
  /** largura da faixa que freia (a subida de dentro da crista), m */
  readonly largura: number;
  /** velocidade radial (m/s) a partir da qual o bey passa a crista sem perder nada */
  readonly vPassa: number;
}

/** Freia a velocidade radial para fora (abaixo de vPassa) de quem está na faixa. `fora`: corpos encerrados (pós-rodada). */
export function segurarNaCrista(corpos: readonly Corpo[], crista: CristaSegura | undefined, fora: ReadonlyMap<number, number>, dt: number): void {
  if (!crista) return;
  const a = (crista.vPassa * crista.vPassa) / (2 * crista.largura), ini = crista.raio - crista.largura;
  corpos.forEach((c, i) => {
    if (!c.ativo || fora.has(i)) return;
    const d2 = c.p.x * c.p.x + c.p.z * c.p.z;
    if (d2 < ini * ini || d2 > crista.raio * crista.raio) return;
    const d = Math.sqrt(d2), rx = c.p.x / d, rz = c.p.z / d;
    const vr = c.v.x * rx + c.v.z * rz;
    if (vr >= crista.vPassa) return;
    const vt2 = c.v.x * c.v.x + c.v.z * c.v.z - vr * vr, alvo = -(vt2 * dt) / (2 * d);
    if (!(vr > alvo)) return;
    const dv = Math.min(vr - alvo, a * dt);
    c.v = v(c.v.x - dv * rx, c.v.y, c.v.z - dv * rz);
  });
}
