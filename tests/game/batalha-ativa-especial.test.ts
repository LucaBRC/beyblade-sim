// claude---(batalha-ativa) proposta D, o Especial (investida-especial.ts): uma Investida completa que gasta giro, não barra. Desligado, nada sai.
import { describe, it, expect } from 'vitest';
import { Controles } from '../../src/game/controles.ts';
import { cpuEspecial } from '../../src/game/cpu-ativa.ts';
import { motivoSemEspecial, paramsDoEspecial } from '../../src/game/investida-especial.ts';
import type { ParamsControles } from '../../src/game/controles-tipos.ts';
import type { Comando, ComandoGolpe, ComandoImpulso } from '../../src/sim/comandos.ts';
import { DT, SO_INVESTIDA, corpo, foto } from './controles-base.ts';

const P: ParamsControles = { ...SO_INVESTIDA, especial: { ...SO_INVESTIDA.especial, ligado: 1 } };
const E = P.especial, PREP = Math.round(E.preparacaoS / DT);

function jogar(p: ParamsControles, giro = 400, giroInicial = 500, ate = 10 + PREP + 3) {
  const c = new Controles(p, 1, [false, false]);
  c.barra[0] = 1;
  const cmds: { t: number; c: Comando }[] = [];
  for (let t = 0; t < ate; t++) {
    if (t === 10) c.pedirEspecial(0);
    for (const x of c.aoTick(foto(corpo(0, 0, { giro, giroInicial }), corpo(0.1, 0), t), [])) cmds.push({ t, c: x });
  }
  return { c, cmds };
}

describe('D: Especial', () => {
  it('gating: desligado, Investida desligada, barra e giro mínimo', () => {
    const me = corpo(0, 0, { giro: 400, giroInicial: 500 });
    expect(motivoSemEspecial(me, 1, P)).toBeNull();
    expect(motivoSemEspecial(me, 1, SO_INVESTIDA)).toBe('Especial desligado');
    expect(motivoSemEspecial(me, 1, { ...P, investida: { ...P.investida, ligado: 0 } })).toBe('Especial desligado');
    expect(motivoSemEspecial(me, 0.99, P)).toBe('barra não está cheia');
    expect(motivoSemEspecial(corpo(0, 0, { giro: 299, giroInicial: 500 }), 1, P)).toBe('giro abaixo do mínimo'); // 0,6 × 500 = 300
    expect(motivoSemEspecial(corpo(0, 0, { giro: 300, giroInicial: 500 }), 1, P)).toBeNull();
    expect(motivoSemEspecial(corpo(0, 0, { giro: 10 }), 1, P)).toBeNull(); // sem o giro de lançamento na foto, sem a condição
  });
  it('a estocada sai depois de 0,45 s com ataque 1,6, teto ×5 e custoGiro 8%; a barra não é gasta', () => {
    const { c, cmds } = jogar(P);
    const janela = cmds.find((x) => x.c.tipo === 'golpe')!, imp = cmds.find((x) => x.c.tipo === 'impulso')!;
    expect(janela.t).toBe(10 + PREP);
    expect(janela.c).toMatchObject({ golpe: 'investida', ataque: E.ataque, teto: E.tetoChoque });
    expect((imp.c as ComandoImpulso).custoGiro).toBe(E.custoGiro);
    expect(c.barra[0]).toBe(1); // cheia e intacta
    expect((janela.c as ComandoGolpe).ataque).toBeGreaterThan(P.investida.ataque);
  });
  it('giro baixo ou barra incompleta: recusa, sem comando', () => {
    const { c, cmds } = jogar(P, 200, 500);
    expect(cmds).toHaveLength(0);
    expect(c.ver().recusa?.motivo).toBe('Especial: giro abaixo do mínimo');
  });
  it('desligado: a tecla não faz nada', () => {
    const { c, cmds } = jogar(SO_INVESTIDA);
    expect(cmds).toHaveLength(0);
    expect(c.ver().fase[0]).toBeNull();
  });
  it('os números do Especial só trocam a Investida (a recuperação e o resto ficam)', () => {
    const q = paramsDoEspecial(P);
    expect(q.investida).toMatchObject(
      {
        preparacaoS: E.preparacaoS, ataque: E.ataque, tetoChoque: E.tetoChoque, custoGiro: E.custoGiro, recuperacaoErroS: P.investida.recuperacaoErroS,
        impulso: P.investida.impulso
      }
    );
  });
  it('a CPU: exposto (recuperando ou lento), perto e girando mais; senão não', () => {
    const f = (riv: Parameters<typeof corpo>[2], d = 0.05) => foto(corpo(0, 0, { giro: 450, giroInicial: 500 }), corpo(d, 0, { giro: 300, ...riv }));
    expect(cpuEspecial(0, f({}), 1, P, null)).toBe(true); // parado
    expect(cpuEspecial(0, f({ vx: 1 }), 1, P, 'recuperando')).toBe(true);
    expect(cpuEspecial(0, f({ vx: 1 }), 1, P, null)).toBe(false); // vem rápido
    expect(cpuEspecial(0, f({}, 0.5), 1, P, null)).toBe(false); // longe
    expect(cpuEspecial(0, f({ giro: 600 }), 1, P, null)).toBe(false); // ele gira mais
    expect(cpuEspecial(0, f({}), 0.9, P, null)).toBe(false);
    expect(cpuEspecial(0, f({}), 1, SO_INVESTIDA, null)).toBe(false); // desligado
  });
});
