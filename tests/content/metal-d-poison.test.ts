// claude---(metal-d) A roda Poison só trava o par medido do Poison Serpent (face e anel dele); os outros Poison de fábrica montam pela Oficina como o jogo.
// claude---(testes-invariantes) Que todo Poison de fábrica monte com a spec e os atributos do bey (o falso positivo que travava a roda inteira) está no laço
// genérico de oficina-combo.test.ts ("spec e atributos idênticos, bit a bit, em todo modo de todo bey"); aqui fica só o fato próprio da roda: o par medido.
import { beforeAll, describe, expect, it } from 'vitest';
import type { Dados } from '../../src/content/carregar.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { montarCombo } from '../../src/content/oficina-combo.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';

let dados: Dados;
beforeAll(async () => {
  dados = await carregarDadosNode();
  expect(dados.erros).toEqual([]);
});

describe('metal-d: a roda Poison e o par medido do Serpent', () => {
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
