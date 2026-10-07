// claude---(vfx-opus)
// O núcleo puro das direções de arte do VFX: pool de partículas, rajada fundida e o despacho do motor (quando cada efeito sai).
import { describe, expect, it } from 'vitest';
import { DT } from '../../src/sim/mundo.ts';
import type { Evento } from '../../src/tools/visao/vfx/evento.ts';
import type { LimiaresVfx } from '../../src/tools/visao/vfx/niveis.ts';
import type { Direcao } from '../../src/tools/visao/vfx/direcoes/direcao.ts';
import { DIRECOES } from '../../src/tools/visao/vfx/direcoes/index.ts';
import { MotorDirecoes } from '../../src/tools/visao/vfx/direcoes/motor.ts';
import { CURVA, Particulas, moldeVazio, opacidade } from '../../src/tools/visao/vfx/direcoes/particulas.ts';
import { JANELA_RAJADA, Rajada } from '../../src/tools/visao/vfx/direcoes/rajada.ts';
import { limiaresDaUrl } from '../../src/tools/visao/vfx/direcoes/ponte.ts';

const LIM: LimiaresVfx = {
  impulsoBeyBey: { leve: 0.01, medio: 0.05, forte: 0.1, fortissimo: 0.2 }, forcaEstadio: { leve: 0.4, medio: 3, forte: 10, fortissimo: 40 },
  deslizamentoMinimo: 0.4
};
const ev = (o: Partial<Evento>): Evento => (
  {
    tipo: 'choque', tick: 0, x: 0, y: 0.03, z: 0, nx: 1, ny: 0, nz: 0, magnitude: 0, par: 'bey-bey', materiais: ['metal', 'metal'], deslizamento: 0, a: 0, b: 1,
    ...o
  }
);

function espia(): { d: Direcao; chamadas: string[] } {
  const chamadas: string[] = [];
  const reg = (nome: string) => (...a: unknown[]): number => {
    chamadas.push(nome === 'choque' || nome === 'parede' ? `${nome}:${String(a[2])}` : nome); return 0;
  };
  const d = { sigla: 'A', nome: 'espia', palco: { fundo: 0, hemi: 1, sol: 1, bloom: null }, fita: null, fitaNoPiso: false,
    choque: reg('choque'), atrito: reg('atrito'), parede: reg('parede'), poeira: reg('poeira'), voo: reg('voo'), pouso: reg('pouso'), ringOut: reg('ringOut'),
    parou: reg('parou') } as unknown as Direcao;
  return { d, chamadas };
}

describe('pool das direções', () => {
  it('emite até o teto, troca a de menor vida restante e mata as vencidas', () => {
    const p = new Particulas(2), m = moldeVazio();
    m.vida = 1; p.emitir(m); m.vida = 0.1; p.emitir(m); m.vida = 0.5; p.emitir(m);
    expect(p.n).toBe(2);
    p.atualizar(0.6);
    expect(p.n).toBe(1); // a de 0,5 s (que tomou o lugar da de 0,1 s) morreu; a de 1 s vive
  });
  it('as curvas de opacidade começam cheias (a da fumaça entra suave) e terminam em zero', () => {
    for (const c of Object.values(CURVA)) expect(opacidade(c, 0.999)).toBeLessThan(0.02);
    expect(opacidade(CURVA.cel, 0.5)).toBe(1);
    expect(opacidade(CURVA.fumaca, 0)).toBe(0);
  });
});

describe('rajada', () => {
  it('dentro da janela só passa um choque de nível maior; fora dela, passa de novo', () => {
    const r = new Rajada();
    expect(r.deixa(1, 0, 2)).toBe(true);
    expect(r.deixa(1, 0.01, 2)).toBe(false);
    expect(r.deixa(1, 0.015, 3)).toBe(true);
    expect(r.deixa(2, 0.016, 1)).toBe(true); // outro par
    expect(r.deixa(1, 0.015 + JANELA_RAJADA + 0.001, 1)).toBe(true);
  });
});

describe('motor das direções', () => {
  it('choque: toque não sai, a rajada vira um efeito, o nível vem dos limiares', () => {
    const { d, chamadas } = espia(), m = new MotorDirecoes(LIM, [[1, 0, 0], [0, 0, 1]], 10 * DT);
    m.direcao = d;
    m.evento(ev({ magnitude: 0.005 }));
    m.evento(ev({ tick: 100, magnitude: 0.12 }));
    m.evento(ev({ tick: 104, magnitude: 0.06 }));
    m.evento(ev({ tick: 108, magnitude: 0.25 }));
    expect(chamadas).toEqual(['choque:3', 'choque:4']);
  });
  it('estádio: ponta abaixo do deslize mínimo não levanta poeira; batida de parede respira; sleep-out e ring-out chegam', () => {
    const { d, chamadas } = espia(), m = new MotorDirecoes(LIM, [[1, 0, 0], [0, 0, 1]], 10 * DT);
    m.direcao = d;
    m.evento(ev({ tipo: 'contato', par: 'ponta-chao', deslizamento: 0.2, b: -1 }));
    m.evento(ev({ tipo: 'contato', par: 'ponta-chao', deslizamento: 0.6, b: -1 }));
    m.evento(ev({ tipo: 'contato', par: 'roda-chao', magnitude: 12, deslizamento: 1, b: -1, tick: 1000 }));
    m.evento(ev({ tipo: 'contato', par: 'roda-chao', magnitude: 12, deslizamento: 1, b: -1, tick: 1010 }));
    m.evento(ev({ tipo: 'parou', par: 'saiu', b: -1 }));
    m.evento(ev({ tipo: 'saiu', par: 'saiu', b: -1 }));
    expect(chamadas).toEqual(['poeira', 'parede:3', 'parede:1', 'parou', 'ringOut']);
  });
  it('lançamento: voo enquanto a ponta está no ar, um pouso só; sem direção, nada', () => {
    const { d, chamadas } = espia(), m = new MotorDirecoes(LIM, [[1, 0, 0], [0, 0, 1]], 10 * DT);
    m.quadro(0.01, 0.01, () => 0);
    m.direcao = d;
    Object.assign(m.poses[0]!, { ativo: true, py: 0.02 });
    m.quadro(0.01, 0.02, () => 0);
    m.poses[0]!.py = 0;
    m.quadro(0.01, 0.03, () => 0); m.quadro(0.01, 0.04, () => 0);
    expect(chamadas).toEqual(['voo', 'pouso']);
  });
  it('as direções existem (D = impacto, o padrão; A, B, C, M, CMF, FP, Q), e nenhuma pede tremor acima do teto da câmera (4 mm)', () => {
    // claude---(vfx-quarks) Q = Partículas (quarks); claude---(vfx-bonitos) GM, EN; claude---(vfx-arquitetura) comentário acima (teto de 160 colunas)
    expect(DIRECOES.map((x) => x.sigla)).toEqual(['D', 'A', 'B', 'C', 'M', 'CMF', 'FP', 'Q', 'GM', 'EN']);
    const m = new MotorDirecoes(LIM, [[1, 0, 0], [0, 0, 1]], 10 * DT);
    for (const x of DIRECOES) {
      m.direcao = x;
      m.evento(ev({ magnitude: 1, tick: 5000 }));
      m.evento(ev({ tipo: 'saiu', par: 'saiu', b: -1 }));
      expect(m.tirarTremor()).toBeLessThanOrEqual(0.004);
    }
  });
  it('?limiares= troca só o impulso, e só com 4 números positivos', () => {
    expect(limiaresDaUrl('?limiares=0.026,0.053,0.124,0.162', LIM).impulsoBeyBey.forte).toBe(0.124);
    expect(limiaresDaUrl('?limiares=1,2', LIM)).toBe(LIM);
  });
});
