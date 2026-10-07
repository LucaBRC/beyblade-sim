// claude---(modos-motor) Os modos que o combo da Oficina herda do bey modelo: só os cujas peças continuam as do modelo.
// O modo que troca a ponta, a clear wheel ou o track vale para aquela peça; com outra no combo, ele não faz sentido e sai (com o motivo no aviso).
import type { PecasDoCombo } from './oficina-encaixe.ts';
import type { ModoBey, Tip } from './tipos.ts';

/** Por que o modo não vale neste combo, ou null se vale. `modelo` são as peças do bey de fábrica de onde o combo herda os modos. */
export function motivoDoDescarte(m: ModoBey, p: PecasDoCombo, modelo: PecasDoCombo | undefined, tip: Tip): string | null {
  if (m.ponta !== undefined && !Object.hasOwn(tip.variantes ?? {}, m.ponta)) return `a ponta '${p.tip}' não tem a variante '${m.ponta}'`;
  const mudaTrack = m.geometriaDoTrack !== undefined || m.alturaDoTrack !== undefined;
  if (mudaTrack && p.track !== modelo?.track) return `o modo muda o track '${modelo?.track}' do bey modelo, e o combo usa o track '${p.track}'`;
  const mudaClear = m.geometriaDaClear !== undefined || m.giroDaClear !== undefined;
  if (mudaClear && p.clearWheel !== modelo?.clearWheel) {
    return `o modo muda a clear wheel '${modelo?.clearWheel}' do bey modelo, e o combo usa a clear wheel '${p.clearWheel}'`;
  }
  if (m.soComRoda !== undefined && m.soComRoda !== p.metalWheel) return `o modo só existe com a roda '${m.soComRoda}', e o combo usa a '${p.metalWheel}'`;
  return null;
}
