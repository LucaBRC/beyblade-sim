// claude---(sfx-gemini)
import { describe, it, expect } from 'vitest';
import IMPACTOS from '../../data/vfx/impactos.ts';
import { limiaresDe } from '../../src/tools/visao/vfx/niveis.ts';
import {
  disparosDoChoque,
  disparosDaParede,
  podeTocar,
  disparosDoFato,
  fatosNovos
} from '../../src/tools/visao/sfx/mapa.ts';

const LIMS = limiaresDe(IMPACTOS);

describe('sfx-mapa', () => {
  it('choque abaixo de leve não toca nada', () => {
    const lim = LIMS.impulsoBeyBey;
    expect(disparosDoChoque(lim.leve - 0.001, ['metal', 'metal'], lim, 0)).toEqual([]);
  });

  it('choque no limiar exato sobe de nível (ex: leve)', () => {
    const lim = LIMS.impulsoBeyBey;
    const d = disparosDoChoque(lim.leve, ['metal', 'metal'], lim, 0);
    expect(d.length).toBe(2);
    expect(d[0]?.nome).toBe('bey_hit_mm_soft');
    expect(d[0]?.volume).toBeDefined();
  });

  it('choque médio faz rodízio nos impactos procedurais', () => {
    const lim = LIMS.impulsoBeyBey;
    const d1 = disparosDoChoque(lim.medio, ['metal', 'metal'], lim, 0);
    const d2 = disparosDoChoque(lim.medio, ['metal', 'metal'], lim, 1);
    const d3 = disparosDoChoque(lim.medio, ['metal', 'metal'], lim, 2);
    expect(d1[1]?.nome).toBe('impacto_medio_1');
    expect(d2[1]?.nome).toBe('impacto_medio_2');
    expect(d3[1]?.nome).toBe('impacto_medio_3');
  });

  it('choque troca para borracha se algum material for borracha', () => {
    const lim = LIMS.impulsoBeyBey;
    expect(disparosDoChoque(lim.leve, ['borracha', 'metal'], lim, 0)[1]?.nome).toBe('borracha_leve');
    expect(disparosDoChoque(lim.forte, ['metal', 'borracha'], lim, 0)[1]?.nome).toBe('borracha_forte');
  });

  it('volume cresce e respeita 0..1', () => {
    const lim = LIMS.impulsoBeyBey;
    const vLeve = disparosDoChoque(lim.leve, ['metal', 'metal'], lim, 0)[0]!.volume;
    const vMedio = disparosDoChoque(lim.medio, ['metal', 'metal'], lim, 0)[0]!.volume;
    const vForte = disparosDoChoque(lim.forte, ['metal', 'metal'], lim, 0)[0]!.volume;
    const vFortissimo = disparosDoChoque(lim.fortissimo + 100, ['metal', 'metal'], lim, 0)[0]!.volume;
    
    expect(vLeve).toBeLessThan(vMedio);
    expect(vMedio).toBeLessThan(vForte);
    expect(vForte).toBeLessThan(vFortissimo);
    expect(vFortissimo).toBeLessThanOrEqual(1.0);
  });

  it('parede ignora contato abaixo de forte', () => {
    const lim = LIMS.forcaEstadio;
    expect(disparosDaParede(lim.medio, lim)).toEqual([]);
  });

  it('parede toca acima do corte', () => {
    const lim = LIMS.forcaEstadio;
    const d = disparosDaParede(lim.forte, lim);
    expect(d.length).toBe(1);
    expect(d[0]?.nome).toBe('bey_hit_wall');
  });

  it('podeTocar testa o cooldown puro', () => {
    expect(podeTocar(undefined, 10, 0.5)).toBe(true);
    expect(podeTocar(10, 10.49, 0.5)).toBe(false);
    expect(podeTocar(10, 10.5, 0.5)).toBe(true);
  });

  it('dispara para fatos corretos', () => {
    const dLancou1 = disparosDoFato({ tick: 0, tipo: 'lancou', corpo: 1 }, true);
    expect(dLancou1.map(x => x.nome)).toEqual(['bey_shoot', 'lancamento', 'sy_count0']);
    
    const dLancou2 = disparosDoFato({ tick: 0, tipo: 'lancou', corpo: 2 }, false);
    expect(dLancou2.map(x => x.nome)).toEqual(['bey_shoot', 'lancamento']);

    const dSaiu = disparosDoFato({ tick: 0, tipo: 'saiu', corpo: 1, saida: 0 }, false);
    expect(dSaiu.map(x => x.nome)).toEqual(['bey_out_long', 'ringout']);

    const dParou = disparosDoFato({ tick: 0, tipo: 'parou', corpo: 1, motivo: 'sem-giro' }, false);
    expect(dParou.map(x => x.nome)).toEqual(['bey_stop']);
    
    const dTombou = disparosDoFato({ tick: 0, tipo: 'parou', corpo: 1, motivo: 'tombou' }, false);
    expect(dTombou.map(x => x.nome)).toEqual(['mg_action_bey_fall']);
  });

  it('fatosNovos avanca cursor corretamente', () => {
    const fatos = [
      { tick: 0, tipo: 'lancou', corpo: 1 } as const,
      { tick: 1, tipo: 'saiu', corpo: 2, saida: null } as const
    ];
    let res = fatosNovos(fatos, 0);
    expect(res.novos.length).toBe(2);
    expect(res.novoCursor).toBe(2);
    
    res = fatosNovos(fatos, 2);
    expect(res.novos.length).toBe(0);
    expect(res.novoCursor).toBe(2);
  });
});
