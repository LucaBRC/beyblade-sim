// claude---(calibrar-pontas)
// "Crista que segura" (pedido do dono, 05-10-2026): a Tornado Ridge real prende a ponta, e o bey não passa para o lado de
// fora andando. No sim, os beys baixos (track 85, x-d) cruzam a crista a 0,1–0,3 m/s apoiados na ponta ou na roda, rodam
// em r = 128–141 mm raspando a roda na tigela (o "pião roda") e tombam ou saem sozinhos. Os 2,12 mm da crista não seguram:
// a ponta muitas vezes nem está no chão (o bey cruza apoiado na roda, ou ainda no ar, caindo do lançamento perto da
// crista). Regra de jogo, não física medida:
// - na faixa [raio − largura, raio] (a subida curta da crista, por dentro), quem vai PARA FORA com velocidade radial
//   abaixo de vPassa tem essa velocidade DESVIADA para a tangente a uma taxa a = vPassa²/(2·largura): para de ir para
//   fora antes do pico. A rapidez horizontal |v| fica a mesma (o que sai da radial entra na tangencial) e o giro não é
//   tocado: a crista guia, não freia (pedido do dono: a pista real é feita para o bey seguir dentro sem perder momento
//   nem giro). Sem parte tangencial (bey indo reto para fora), a radial é refletida: volta com a mesma rapidez.
//   Quem chega com vPassa ou mais passa sem perder nada (a saída por golpe cruza a 0,5–3 m/s). A faixa é estreita de propósito: a parede precisa dar a curva de quem corre colado nela (v²/r ≈ 16 m/s² a
//   1,4 m/s em r = 125 mm); com a faixa no flanco de fora (17 mm, 1ª tentativa) o freio era ~10 m/s² e o xf passava;
// - por que segurar antes do pico: por fora da crista (ponta a 130–135 mm) a tigela sobe 10–14 mm sob a borda da roda,
//   e a roda dos beys baixos fica a 8,6 (85) a 12,7 mm (x-d) acima da ponta: ali eles só ficam apoiados na roda;
// - o alvo do desvio não é v_radial = 0, e sim −v_t²·dt/(2r), o mínimo para o passo em linha reta não afastar o bey do
//   centro (sem isso, quem corre colado na crista a 1,3 m/s deriva ~3 mm/s para fora e escapa: Mercury 85XF, semente 2).
//   É a curva que a parede dá. Quem volta de fora entra sem mudança;
// - 3ª versão freava (tirava a radial e não devolvia): o bey perdia rapidez na crista. Esta (4ª) conserva |v|.
// - 2ª versão: a 1ª só freava quem estava apoiado, e o bey que caía do lançamento já na crista passava no ar e ficava
//   preso do lado de fora (Diablo X:D, semente 4).
// Só + − × ÷ e sqrt (regra 7). Sem estado entre ticks. Sem a opção (Arena sem `cristaSegura`), nada.
import { v } from '../core/vec3.ts';
import type { Corpo } from './corpo.ts';
import type { CristaSegura } from './arena.ts'; // o contrato mora no arena.ts (o content conhece)
export type { CristaSegura } from './arena.ts';

/** Desvia para a tangente a velocidade radial para fora (abaixo de vPassa) de quem está na faixa, com |v_h| igual. `fora`: corpos encerrados (pós-rodada). */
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
    const novo = vr - Math.min(vr - alvo, a * dt);
    const tx = c.v.x - vr * rx, tz = c.v.z - vr * rz, t2 = tx * tx + tz * tz;
    if (t2 === 0) { c.v = v(c.v.x - 2 * vr * rx, c.v.y, c.v.z - 2 * vr * rz); return; } // reto para fora: reflete
    const k = Math.sqrt(Math.max(0, vr * vr + t2 - novo * novo) / t2); // |v_h| igual: o que sai da radial vai para a tangencial
    c.v = v(novo * rx + k * tx, c.v.y, novo * rz + k * tz);
  });
}
