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
import * as config from '../../src/tools/visao/sfx/config.ts';

const LIMS = limiaresDe(IMPACTOS);

describe('sfx-mapa', () => {
  it('choque abaixo de leve não toca nada', () => {
    expect(disparosDoChoque(config.LIMIARES_CHOQUE.leve - 0.001, ['metal', 'metal'], 0)).toEqual([]);
  });

  it('choque no limiar exato sobe de nível (ex: leve)', () => {
    const d = disparosDoChoque(config.LIMIARES_CHOQUE.leve, ['metal', 'metal'], 0);
    expect(d.length).toBe(1);
    expect(d[0]?.nome).toBe('choque_leve_1');
    expect(d[0]?.volume).toBeDefined();
  });

  it('choque médio faz rodízio', () => {
    const d1 = disparosDoChoque(config.LIMIARES_CHOQUE.medio, ['metal', 'metal'], 0);
    const d2 = disparosDoChoque(config.LIMIARES_CHOQUE.medio, ['metal', 'metal'], 1);
    const d3 = disparosDoChoque(config.LIMIARES_CHOQUE.medio, ['metal', 'metal'], 2);
    expect(d1[0]?.nome).toBe('choque_medio_1');
    expect(d2[0]?.nome).toBe('choque_medio_2');
    expect(d3[0]?.nome).toBe('choque_medio_3');
  });

  it('choque troca para borracha se algum material for borracha', () => {
    expect(disparosDoChoque(config.LIMIARES_CHOQUE.leve, ['borracha', 'metal'], 0)[0]?.nome).toBe('borracha_leve_1');
    expect(disparosDoChoque(config.LIMIARES_CHOQUE.forte, ['metal', 'borracha'], 1)[0]?.nome).toBe('borracha_forte_2');
  });

  it('volume cresce e respeita 0..1', () => {
    const lim = config.LIMIARES_CHOQUE;
    const vLeve = disparosDoChoque(lim.leve, ['metal', 'metal'], 0)[0]!.volume;
    const vMedio = disparosDoChoque(lim.medio, ['metal', 'metal'], 0)[0]!.volume;
    const vForte = disparosDoChoque(lim.forte, ['metal', 'metal'], 0)[0]!.volume;
    const vFortissimo = disparosDoChoque(lim.fortissimo + 100, ['metal', 'metal'], 0)[0]!.volume;
    
    // claude---(sfx-gemini) o degrau entre níveis mora no WAV (alvo -27/-22/-18/-15 LUFS em gerar-final.ts); o volume
    // em tempo de jogo só não pode descer entre níveis e tem que crescer dentro do nível
    expect(vLeve).toBeLessThanOrEqual(vMedio);
    expect(vMedio).toBeLessThanOrEqual(vForte);
    expect(vForte).toBeLessThanOrEqual(vFortissimo);
    const meioLeve = disparosDoChoque((lim.leve + lim.medio) / 2, ['metal', 'metal'], 0)[0]!.volume;
    expect(vLeve).toBeLessThan(meioLeve);
    expect(vFortissimo).toBeLessThanOrEqual(1.0);
  });

  it('parede ignora contato abaixo de forte', () => {
    const lim = LIMS.forcaEstadio;
    expect(disparosDaParede(lim.medio, lim, 0)).toEqual([]);
  });

  it('parede usa o som fortíssimo', () => {
    const lim = LIMS.forcaEstadio;
    const d1 = disparosDaParede(lim.forte, lim, 0);
    expect(d1.length).toBe(1);
    expect(d1[0]?.nome).toBe('choque_fortissimo_1');
    const d2 = disparosDaParede(lim.forte, lim, 1);
    expect(d2[0]?.nome).toBe('choque_fortissimo_2');
  });

  it('eventos removidos não tocam', () => {
    const dTombou = disparosDoFato({ tick: 0, tipo: 'parou', corpo: 1, motivo: 'tombou' }, false);
    expect(dTombou).toEqual([]);
    
    // Outros removidos (faísca, vitoria, giro, mesa) nem entram no fato, mas
    // têm validação de que não são mais despachados.
  });

  it('dispara para fatos corretos', () => {
    const dLancou1 = disparosDoFato({ tick: 0, tipo: 'lancou', corpo: 1 }, true);
    expect(dLancou1.map(x => x.nome)).toEqual(['lancamento', 'contagem_go']); // contagem_go é o som de lançamento no config
    
    const dLancou2 = disparosDoFato({ tick: 0, tipo: 'lancou', corpo: 2 }, false);
    expect(dLancou2.map(x => x.nome)).toEqual(['lancamento']);

    const dSaiu = disparosDoFato({ tick: 0, tipo: 'saiu', corpo: 1, saida: 0 }, false);
    expect(dSaiu.map(x => x.nome)).toEqual(['ringout']);

    const dParou = disparosDoFato({ tick: 0, tipo: 'parou', corpo: 1, motivo: 'sem-giro' }, false);
    expect(dParou.map(x => x.nome)).toEqual(['parou']);
  });

  it('podeTocar testa o cooldown puro', () => {
    expect(podeTocar(undefined, 10, 0.5)).toBe(true);
    expect(podeTocar(10, 10.49, 0.5)).toBe(false);
    expect(podeTocar(10, 10.5, 0.5)).toBe(true);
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
