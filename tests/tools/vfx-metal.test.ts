// claude---(vfx-astra)
import { describe, expect, it } from 'vitest';
import { MotorDirecoes } from '../../src/tools/visao/vfx/direcoes/motor.ts';
import { METAL } from '../../src/tools/visao/vfx/direcoes/metal.ts';
import { CAMPOS, FORMA, P } from '../../src/tools/visao/vfx/direcoes/particulas.ts';
import type { Evento } from '../../src/tools/visao/vfx/evento.ts';
import type { EstadoControles } from '../../src/game/controles-tipos.ts';
import { LeitorDeFatos } from '../../src/tools/visao/hud/eventos.ts';

const lim = { impulsoBeyBey: { leve: 0.01, medio: 0.05, forte: 0.1, fortissimo: 0.2 },
  forcaEstadio: { leve: 1, medio: 2, forte: 3, fortissimo: 4 }, deslizamentoMinimo: 0.4 };
const ev = (t: number, magnitude = 0.12, tipo: Evento['tipo'] = 'choque'): Evento => ({
  tipo, tick: Math.round(t * 2000), x: 0, y: 0.014, z: 0, nx: 0, ny: 0, nz: 1,
  magnitude, par: 'bey-bey', materiais: ['metal', 'metal'], a: 0, b: 1, deslizamento: 0,
});
function motor(): MotorDirecoes {
  const m = new MotorDirecoes(lim, [[1, 0.2, 0.1], [0.1, 0.3, 1]], 0.005);
  m.direcao = METAL; m.semVoo(); return m;
}
const formas = (m: MotorDirecoes): number[] => Array.from({ length: m.materia.n }, (_, i) => m.materia.d[i * CAMPOS + P.forma]!);

describe('Metal sob pressão', () => {
  it('toque e leve ficam silenciosos; médio não pede câmera nem chamada', () => {
    const m = motor(); m.evento(ev(1, 0.02)); expect(m.luz.n).toBe(0);
    m.evento(ev(2, 0.07)); m.quadro(0.01, 2.01, () => 0);
    expect(m.luz.n).toBe(1); expect(m.metal.acento).toBeNull(); expect(m.metal.chamada.texto).toBe('');
  });
  it('forte tem dois crescentes pela normal só após 80 ms; fortíssimo rompe antes e acrescenta oito riscos', () => {
    const a = motor(), b = motor(); a.evento(ev(1)); b.evento(ev(1, 0.3));
    a.quadro(0.05, 1.05, () => 0); b.quadro(0.05, 1.05, () => 0);
    expect(a.materia.n).toBe(0); expect(formas(b).filter((x) => x === FORMA.lasca)).toHaveLength(8);
    a.quadro(0.031, 1.081, () => 0);
    expect(formas(a).filter((x) => x === FORMA.crescente)).toHaveLength(2);
    expect(a.materia.d[P.ez]).toBe(1); expect(a.materia.d[CAMPOS + P.ez]).toBe(-1);
    expect(a.metal.rastroAte).toBe(-1); expect(b.metal.rastroAte).toBeCloseTo(1.17);
  });
  it('rajada promove o núcleo, sem duplicar câmera, texto ou ruptura', () => {
    const m = motor(); m.evento(ev(1)); const serial = m.metal.acento!.serial;
    m.evento(ev(1.012, 0.3)); m.evento(ev(1.02, 0.12));
    expect(m.luz.n).toBe(1); expect(m.metal.acento!.serial).toBe(serial);
    expect(m.metal.acento!.nivel).toBe(4);
    m.quadro(0.081, 1.081, () => 0);
    expect(m.metal.chamada.texto).toBe('PANCADA!');
    expect(formas(m).filter((x) => x === FORMA.crescente)).toHaveLength(2);
    m.evento(ev(1.15, 0.3)); expect(m.metal.acento!.serial).toBe(serial);
  });
  it('chamadas respeitam seis segundos e não repetem; contexto só na fase investindo', () => {
    const m = motor();
    const choque = (t: number, mag: number): void => { m.evento(ev(t, mag)); m.quadro(0.061, t + 0.061, () => 0); };
    choque(1, 0.12); const primeira = m.metal.chamada.serial;
    choque(3, 0.3); expect(m.metal.chamada.serial).toBe(primeira);
    choque(7, 0.12); expect(m.metal.chamada.serial).toBe(primeira);
    choque(8, 0.3); expect(m.metal.chamada.texto).toBe('PANCADA!');
    const estado: EstadoControles = { barra: [1, 1], golpe: ['investida', null], fase: ['investindo', null],
      mira: [[1, 0], null], ultimo: null, recusa: null, investidaFim: null };
    m.golpesMetal.registrar(28000, estado); choque(14, 0.3);
    expect(m.metal.chamada.texto).toBe('INVESTIDA!');
  });
  it('ring out recupera só poeira, oito grãos e clarão; sleep out tem quatro nuvens sem explosão', () => {
    const a = motor(), b = motor(); a.evento(ev(1, 0, 'saiu')); b.evento(ev(1, 0, 'parou'));
    expect(a.materia.n).toBe(32); expect(a.luz.n).toBe(1); expect(b.materia.n).toBe(4); expect(b.luz.n).toBe(0);
    expect(formas(a)).not.toContain(FORMA.anel);
    a.evento(ev(1.01, 0.3)); expect(a.metal.sequencia).toBeNull();
    a.quadro(0.121, 1.121, () => 0); b.quadro(0.181, 1.181, () => 0);
    expect(a.metal.chamada.texto).toBe('FORA!'); expect(b.metal.chamada.texto).toBe('SEM GIRO');
  });
  it('preserva o rastro do lançamento e dá um único sopro no primeiro pouso', () => {
    const m = motor(); m.novaRodada(); Object.assign(m.poses[0]!, { ativo: true, py: 0.02, vx: 0.8 });
    m.quadro(0.01, 0.01, () => 0); expect(m.materia.n).toBeGreaterThan(0);
    m.materia.limpar(); m.poses[0]!.py = 0; m.poses[0]!.vx = 0;
    m.quadro(0.01, 0.02, () => 0); expect(m.materia.n).toBe(25);
    m.quadro(0.01, 0.03, () => 0); expect(m.materia.n).toBe(25);
  });
  it('preparação espera seu tick e os tetos somam 96; nova rodada limpa apresentação', () => {
    const m = motor(), e: EstadoControles = { barra: [1, 1], golpe: ['investida', null], fase: ['preparando', null],
      mira: [[1, 0], null], ultimo: null, recusa: null, investidaFim: null };
    Object.assign(m.poses[0]!, { ativo: true }); m.golpesMetal.registrar(2000, e);
    m.quadro(0.01, 0.9, () => 0); expect(m.materia.n).toBe(0);
    m.quadro(0.01, 1, () => 0); expect(formas(m).filter((f) => f === FORMA.crescente)).toHaveLength(2);
    for (let i = 0; i < 100; i++) m.evento(ev(2 + i * 0.04, 0.3));
    expect(m.luz.n + m.materia.n + m.frente.n).toBeLessThanOrEqual(96);
    m.novaRodada(); expect(m.metal.sequencia).toBeNull(); expect(m.metal.chamada.texto).toBe('');
  });
  it('o feed não consome fatos futuros durante a câmera lenta', () => {
    const l = new LeitorDeFatos(lim), fatos = [{ tipo: 'saiu' as const, tick: 1000, corpo: 0, saida: null }];
    expect(l.novos(fatos, 999)).toEqual([]); expect(l.novos(fatos, 1000)).toHaveLength(1);
    expect(l.novos(fatos, 1100)).toEqual([]);
  });
});
