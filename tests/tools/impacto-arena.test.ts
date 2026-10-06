// claude---(impacto-arena)
// O look de impacto (src/tools/visao/impacto/): soco e tremor proporcionais ao impulso e os decaimentos, o alvo e o raio da
// câmera viva, as ondas (trem, nascimento a 22%, sen(π·t)), o fim da rodada (blackout, câmera lenta que alcança o sim sem salto).
import { describe, expect, it } from 'vitest';
import { Abalo, P97, SOCO, TREMOR, forcaDoImpulso } from '../../src/tools/visao/impacto/abalo.ts';
import { CameraViva, VIVA, alvoDoFoco, espalhamento } from '../../src/tools/visao/impacto/camera-viva.ts';
import { FIM, FimRodada } from '../../src/tools/visao/impacto/fim-rodada.ts';
import { ONDA, Ondas, opacidadeOnda, raioOnda } from '../../src/tools/visao/impacto/ondas.ts';
import { Reacao } from '../../src/tools/visao/impacto/reacao.ts';
import { RelogioVisual, TAXA_ALCANCE } from '../../src/tools/visao/vfx/relogio.ts';
import type { Evento } from '../../src/tools/visao/vfx/evento.ts';

const passos = (dt: number, s: number, f: (dt: number) => void): void => { for (let t = 0; t < s - 1e-9; t += dt) f(dt); };

describe('abalo: soco e tremor', () => {
  it('a força é o impulso sobre o p97, com teto 1,5', () => {
    expect(forcaDoImpulso(P97)).toBeCloseTo(1, 12);
    expect(forcaDoImpulso(P97 / 4)).toBeCloseTo(0.25, 12);
    expect(forcaDoImpulso(10)).toBe(1.5);
    expect(forcaDoImpulso(-1)).toBe(0);
  });
  it('todo choque soma proporcional (até o toque mexe), com teto; o forte e o fortíssimo saturam', () => {
    const a = new Abalo();
    a.choque(P97 * 0.1, 0);
    expect(a.soco).toBeCloseTo(0.035, 9);
    expect(a.tremor).toBeCloseTo(0.002, 9);
    const b = new Abalo();
    for (let i = 0; i < 20; i++) b.choque(P97 * 0.5, 2);
    expect(b.soco).toBe(1);
    expect(b.tremor).toBeCloseTo(TREMOR.teto, 12);
    const f = new Abalo(); f.choque(P97, 3);
    expect(f.soco).toBe(SOCO.forte); expect(f.tremor).toBe(TREMOR.forte);
    const ff = new Abalo(); ff.choque(P97 * 1.2, 4);
    expect(ff.soco).toBe(1); expect(ff.tremor).toBe(TREMOR.fortissimo);
  });
  it('decai em tempo de parede: soco cheio some em ~0,42 s, tremor no teto em ~0,41 s', () => {
    const a = new Abalo();
    a.soco = 1; a.tremor = TREMOR.teto;
    passos(1 / 120, 0.4, (dt) => a.passo(dt));
    expect(a.soco).toBeGreaterThan(0); expect(a.tremor).toBeGreaterThan(0);
    passos(1 / 120, 0.03, (dt) => a.passo(dt));
    expect(a.soco).toBe(0); expect(a.tremor).toBe(0);
  });
  it('o roll e o pitch ficam dentro do teto (~4,6° e ~1,8°) e são zero sem tremor', () => {
    const a = new Abalo();
    expect(a.roll()).toBe(0);
    a.tremor = TREMOR.teto;
    let max = 0, maxP = 0;
    for (let i = 0; i < 1000; i++) { a.t = i * 0.001; max = Math.max(max, Math.abs(a.roll())); maxP = Math.max(maxP, Math.abs(a.pitch())); }
    expect(max * 180 / Math.PI).toBeCloseTo(4.64, 1);
    expect(maxP * 180 / Math.PI).toBeLessThan(1.81);
    expect(maxP).toBeGreaterThan(0.03);
  });
});

describe('câmera viva', () => {
  const R = 0.185;
  it('o alvo é o meio dos beys a 55% do caminho a partir do centro; o raio abre com a distância entre eles', () => {
    const a = alvoDoFoco([{ x: 0.1, y: 0.02, z: 0 }, { x: 0.1, y: 0.02, z: 0.1 }]);
    expect(a.x).toBeCloseTo(0.055, 12); expect(a.z).toBeCloseTo(0.0275, 12); expect(a.y).toBeCloseTo(0.02, 12);
    expect(espalhamento([{ x: 0, y: 0, z: 0 }, { x: 0.03, y: 1, z: 0.04 }])).toBeCloseTo(0.05, 12);
    const perto = new CameraViva(), longe = new CameraViva();
    perto.entrar(R); longe.entrar(R);
    passos(
      1 / 60, 5,
      (dt) => {
        perto.passo(dt, R, [{ x: 0, y: 0, z: 0 }, { x: 0.02, y: 0, z: 0 }], 0); longe.passo(dt, R, [{ x: -0.15, y: 0, z: 0 }, { x: 0.15, y: 0, z: 0 }], 0);
      }
    );
    expect(perto.raio).toBeCloseTo(VIVA.raioBase * R + VIVA.raioDist * 0.02, 3);
    expect(longe.raio).toBeCloseTo(VIVA.raioBase * R + VIVA.raioDist * 0.3, 3);
  });
  it('a entrada começa 35% mais aberta e avança; mais perto que a câmera fixa de antes (3,2 R)', () => {
    const c = new CameraViva();
    c.entrar(R);
    const d0 = Math.hypot(c.pos.x - c.foco.x, c.pos.y - c.foco.y, c.pos.z - c.foco.z);
    passos(1 / 60, 3, (dt) => c.passo(dt, R, [], 0));
    const d1 = Math.hypot(c.pos.x - c.foco.x, c.pos.y - c.foco.y, c.pos.z - c.foco.z);
    expect(c.raio).toBeLessThan(VIVA.raioBase * R * 1.01);
    expect(d1).toBeLessThan(d0);
    expect(d1 / R).toBeLessThan(2.3);
    expect(d1 / R).toBeGreaterThan(1.8);
  });
  it('a elevação nunca cai abaixo de ~26°, mesmo aberta ao máximo', () => {
    const c = new CameraViva();
    c.entrar(R);
    let min = 90;
    passos(
      1 / 60, 30,
      (dt) => {
        c.passo(dt, R, [{ x: -0.3, y: 0, z: 0 }, { x: 0.3, y: 0, z: 0.2 }], 0); min = Math.min(min, Math.atan2(c.pos.y - c.foco.y, c.raio) * 180 / Math.PI);
      }
    );
    expect(min).toBeGreaterThan(26);
  });
  it('o soco aproxima (−12%) e fecha o FOV (−3,6°); a órbita anda 0,09 rad/s; não depende da taxa de quadros', () => {
    const a = new CameraViva(), b = new CameraViva();
    a.entrar(R); b.entrar(R);
    passos(1 / 60, 4, (dt) => a.passo(dt, R, [], 1));
    passos(1 / 144, 4, (dt) => b.passo(dt, R, [], 1));
    expect(a.raio).toBeCloseTo(VIVA.raioBase * R * 0.88, 3);
    expect(a.fov).toBeCloseTo(45 - 3.6, 2);
    expect(a.angulo).toBeCloseTo(0.36, 6);
    expect(a.raio).toBeCloseTo(b.raio, 4); expect(a.pos.y).toBeCloseTo(b.pos.y, 4);
  });
  it('retomar continua de onde o mouse deixou a câmera (sem salto)', () => {
    const c = new CameraViva();
    c.retomar({ x: 0.3, y: 0.2, z: 0 }, { x: 0, y: 0.02, z: 0 }, 45);
    expect(c.pos.x).toBeCloseTo(0.3, 12); expect(c.pos.z).toBeCloseTo(0, 12); expect(c.pos.y).toBeCloseTo(0.2, 12);
    c.passo(1 / 60, R, [], 0);
    expect(Math.abs(c.pos.x - 0.3)).toBeLessThan(0.01);
  });
});

describe('ondas', () => {
  it('cada frente nasce a 22% do alcance, abre com saída suave e acende no meio do voo (sen π·t)', () => {
    expect(raioOnda(1, 0)).toBeCloseTo(ONDA.nasce, 12);
    expect(raioOnda(1, 1)).toBeCloseTo(1, 12);
    expect(raioOnda(1, 0.5)).toBeCloseTo(0.22 + 0.78 * 0.75, 12);
    expect(opacidadeOnda(0.5, 0)).toBe(0); expect(opacidadeOnda(0.5, 0.5)).toBeCloseTo(0.5, 12); expect(opacidadeOnda(0.5, 1)).toBe(0);
  });
  it('o trem tem as frentes 55 ms uma da outra, menores e mais fracas, e todas morrem depois da vida', () => {
    const o = new Ondas();
    o.trem(0, 0, 0, 0.05, 3, 0.6);
    const vivas = (): number => o.marcas.filter((m) => m.viva && m.atraso <= 0).length;
    expect(vivas()).toBe(1);
    o.passo(0.06); expect(vivas()).toBe(2);
    o.passo(0.06); expect(vivas()).toBe(3);
    const [a, b, c] = o.marcas;
    expect(b!.alcance).toBeCloseTo(0.05 * 0.84, 12); expect(c!.pico).toBeCloseTo(0.6 * 0.56, 12);
    expect(a!.idade).toBeCloseTo(0.12, 9); expect(b!.idade).toBeCloseTo(0.065, 9);
    o.passo(ONDA.vida);
    expect(o.marcas.some((m) => m.viva)).toBe(false);
  });
});

describe('reação aos eventos', () => {
  const lim = {
    impulsoBeyBey: { leve: 0.012, medio: 0.046, forte: 0.1202, fortissimo: 0.1343 }, forcaEstadio: { leve: 0.2, medio: 0.3, forte: 1.5, fortissimo: 17 },
    deslizamentoMinimo: 0.15
  };
  const ev = (o: Partial<Evento>): Evento => (
    {
      tipo: 'choque', tick: 100, x: 0, y: 0.02, z: 0, nx: 1, ny: 0, nz: 0, magnitude: 0, par: 'bey-bey', materiais: ['metal', 'metal'], deslizamento: 0, a: 0,
      b: 1, ...o
    }
  );
  it('um toque soca sem onda; o forte faz trem de 2 frentes, poça e clarão; a rajada da mesma batida não repete', () => {
    const r = new Reacao(lim), piso = (): number => 0;
    r.evento(ev({ magnitude: 0.005 }), piso);
    expect(r.abalo.soco).toBeGreaterThan(0);
    expect(r.ondas.marcas.some((m) => m.viva)).toBe(false);
    r.evento(ev({ magnitude: 0.125, tick: 200 }), piso);
    expect(r.ondas.marcas.filter((m) => m.viva && m.tipo === 'onda')).toHaveLength(2);
    expect(r.ondas.marcas.filter((m) => m.viva && m.tipo === 'poca')).toHaveLength(1);
    expect(r.tirarClarao().clarao).toBeGreaterThan(0);
    expect(r.luzes.bey[0]).toBeGreaterThan(0.9);
    r.evento(ev({ magnitude: 0.121, tick: 210 }), piso); // 5 ms depois, mesmo nível: mesma batida
    expect(r.ondas.marcas.filter((m) => m.viva)).toHaveLength(3);
  });
  it('o impacto de teste (I) mantém o nível dos limiares de data/ na escala da reação', () => {
    const arc = { ...lim, impulsoBeyBey: { leve: 0.026, medio: 0.053, forte: 0.124, fortissimo: 0.162 } };
    const r = new Reacao(arc, lim.impulsoBeyBey);
    r.evento(ev({ tipo: 'teste', magnitude: lim.impulsoBeyBey.fortissimo }), () => 0);
    expect(r.ondas.marcas.filter((m) => m.viva && m.tipo === 'onda')).toHaveLength(3); // fortíssimo: 3 frentes (sem o remapa, 0,1343 seria forte)
  });
  it('as luzes apagam em ~0,3 s', () => {
    const r = new Reacao(lim);
    r.evento(ev({ magnitude: 0.13 }), () => 0);
    passos(1 / 60, 0.3, (dt) => r.passo(dt, dt));
    expect(r.luzes.bey[0]).toBeLessThan(0.06);
  });
});

describe('fim da rodada', () => {
  it('blackout: −55% na ambiente e −50% na principal, de volta em 0,55 s', () => {
    const f = new FimRodada();
    expect(f.fatorHemi()).toBe(1);
    f.disparar();
    expect(f.fatorHemi()).toBeCloseTo(0.45, 12); expect(f.fatorSol()).toBeCloseTo(0.5, 12);
    f.passo(FIM.blackout);
    expect(f.fatorHemi()).toBe(1); expect(f.fatorSol()).toBe(1);
  });
  it('câmera lenta só do render: 0,35× por 1,15 s, depois acelera sem salto e alcança o sim', () => {
    const rel = new RelogioVisual(), f = new FimRodada(), dt = 1 / 60;
    let tSim = 2, ritmo = 0;
    rel.tRender = tSim;
    f.disparar();
    let maxVel = 0, minVel = 9, anterior = rel.tRender, alcancou = -1, salto = 0, velAnt = 1;
    for (let q = 0; q < 60 * 8; q++) {
      rel.ritmo = f.ritmo();
      tSim += dt; // o sim anda no ritmo de sempre
      rel.avancar(dt, 1, tSim);
      f.passo(dt);
      const vel = (rel.tRender - anterior) / dt;
      if (q < 60) { maxVel = Math.max(maxVel, vel); minVel = Math.min(minVel, vel); }
      if (q > 0 && alcancou < 0 && tSim - rel.tRender > 1e-6) salto = Math.max(salto, Math.abs(vel - velAnt));
      velAnt = vel; anterior = rel.tRender;
      if (alcancou < 0 && rel.ritmo === null && tSim - rel.tRender < 1e-9) alcancou = q * dt;
      ritmo = Math.max(ritmo, tSim - rel.tRender);
    }
    expect(minVel).toBeCloseTo(FIM.lento, 9); expect(maxVel).toBeCloseTo(FIM.lento, 9);
    expect(ritmo).toBeLessThan(1); // atraso máximo ~0,9 s de sim: dentro do anel de poses (2 s)
    expect(salto).toBeLessThan(0.1); // até alcançar, a velocidade do render muda aos poucos (a rampa); ao encostar, volta a 1×
    expect(alcancou).toBeGreaterThan(FIM.segura);
    expect(alcancou).toBeLessThan(5);
    expect(rel.tRender).toBeCloseTo(tSim, 9);
  });
  it('sem fim, o ritmo é nulo e o relógio acompanha o sim como antes (até 1,5× para alcançar)', () => {
    const rel = new RelogioVisual();
    expect(new FimRodada().ritmo()).toBeNull();
    rel.tRender = 0;
    expect(rel.avancar(0.1, 1, 1)).toBeCloseTo(0.1 * TAXA_ALCANCE, 12);
  });
});
