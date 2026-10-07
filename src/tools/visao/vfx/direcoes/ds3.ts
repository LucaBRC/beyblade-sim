// claude---(leva-efeitos-sons)
// Direção "impacto + 3DS" (opção `arcade.ds3.efeitos` ou ?efeitos3ds=1, desligada): envolve a direção D (impacto, ou o épico) com a
// MESMA sigla, então o look de impacto continua inteiro (câmera viva, soco, ondas, luzes, fim de rodada) e ganha por cima os efeitos
// do jogo do 3DS (ds3/: malhas e texturas dos .bcres, rolagem de UV e fade à mão). Os pedidos vão ao poolDs3; a camada (TelaDirecoes)
// desenha. Desligada, cada método só repassa à direção de baixo: nada muda. Puro (sem three).

import { opcoes3ds } from '../../opcoes-3ds.ts';
import * as g from '../ds3/gatilhos.ts';
import type { Direcao } from './direcao.ts';

export function comEfeitos3ds(base: Direcao): Direcao {
  const liga = (): boolean => opcoes3ds.efeitos;
  return {
    sigla: base.sigla,
    get nome() { return liga() ? `${base.nome} + 3DS` : base.nome; },
    get titulo() { return liga() ? `${base.titulo} + 3DS` : base.titulo; }, descricao: base.descricao, // claude---(ux-efeitos)
    palco: base.palco, fita: base.fita, fitaNoPiso: base.fitaNoPiso,
    choque(p, l, n) { if (liga()) g.choque(l, n); return base.choque(p, l, n); },
    atrito(p, l, dt) { if (liga()) g.atrito(l); base.atrito(p, l, dt); },
    parede(p, l, n, dt) { if (liga()) g.parede(l, n, dt); return base.parede(p, l, n, dt); },
    poeira(p, l, dt) { if (liga()) g.poeira(l); base.poeira(p, l, dt); },
    voo(p, l, forca, dt) { if (liga()) g.voo(l, forca); base.voo(p, l, forca, dt); },
    pouso(p, l) { if (liga()) g.pouso(l); return base.pouso(p, l); },
    ringOut(p, l) { if (liga()) g.ringOut(l); return base.ringOut(p, l); },
    parou(p, l) { if (liga()) g.parou(l); return base.parou(p, l); },
  };
}
