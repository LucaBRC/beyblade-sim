// claude---(metal-d) Os 5 beys Poison da trilha: a Oficina os monta como o jogo (a roda Poison só trava o par medido do Poison Serpent).
import { beforeAll, describe, expect, it } from 'vitest';
import type { Dados } from '../../src/content/carregar.ts';
import { atributosEfetivos } from '../../src/content/atributos-rodada.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { montarCombo } from '../../src/content/oficina-combo.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { POISON_D } from '../ids-metal-d.ts';

let dados: Dados;
beforeAll(async () => {
  dados = await carregarDadosNode();
  expect(dados.erros).toEqual([]);
});

describe('metal-d: os Poison de fábrica na Oficina', () => {
  it('os 5 montam, e a spec e os atributos saem iguais aos do bey de fábrica', () => {
    expect(POISON_D).toHaveLength(5);
    for (const id of POISON_D) {
      const bey = dados.beys.get(id)!;
      expect(bey.pecas.metalWheel, id).toBe('poison');
      const r = montarCombo(dados, bey.pecas);
      expect(r.ok, `${id}: ${r.ok ? '' : r.erros.join('; ')}`).toBe(true);
      if (!r.ok) continue;
      expect(r.spec, id).toStrictEqual(compilarBey(id, dados));
      expect(r.atributos, id).toStrictEqual(atributosEfetivos(dados, id));
    }
  });

  it('o par medido do Serpent continua com a montagem dele, e o anel do Serpent com outra face vai pelo assento, sem a medida', () => {
    const serpent = dados.beys.get('poison-serpent-sw145sd')!;
    const par = montarCombo(dados, serpent.pecas);
    expect(par.ok).toBe(true);
    if (!par.ok) return;
    expect(par.spec).toStrictEqual(compilarBey(serpent.id, dados));
    const outraFace = montarCombo(dados, { ...serpent.pecas, face: 'pegasus' });
    expect(outraFace.ok, outraFace.ok ? '' : outraFace.erros.join('; ')).toBe(true);
    if (outraFace.ok) expect(outraFace.spec).not.toStrictEqual(par.spec);
  });
});
