// claude---(arena-lab)
// Painel da visão do laboratório: a URL vira valores (com padrão e limites), e qualquer combinação dos extremos
// dos sliders dá um EstadioLab que o esquema aceita e que compila (o bloco fica acima da parede, e a crista e o
// disco cabem no piso, e nenhum bloco cai numa abertura).
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { esquemaEstadioLab } from '../../src/content/esquema-lab.ts';
import { compilarEstadioLab } from '../../src/content/compilar-lab.ts';
import { valoresDaUrl, variante } from '../../src/tools/visao/lab/painel.ts';

const dados = await carregarDadosNode();
const base = dados.laboratorios.get('lab-padrao')!;

describe('painel do laboratório', () => {
  it('URL: padrão, valor lido e limite do slider', () => {
    expect(valoresDaUrl('')).toEqual({ altura: 45, inclinacao: 90, aberturas: 3, largura: 16, raio: 300, crista: 1, semente: 1 });
    const v = valoresDaUrl('?altura=12&aberturas=6&raio=9999&largura=abc');
    expect(v).toMatchObject({ altura: 12, aberturas: 6, raio: 400, largura: 16 });
  });

  it('os extremos dos sliders dão estádios válidos que compilam', () => {
    let casos = 0;
    for (const altura of [5, 120]) for (
      const inclinacao of [45, 90]
    ) for (const aberturas of [0, 1, 6]) for (const largura of [6, 50]) for (const raio of [150, 400]) for (const crista of [0, 1]) {
      const e = variante(base, { altura, inclinacao, aberturas, largura, raio, crista, semente: 1 });
      const r = esquemaEstadioLab.safeParse(e);
      expect(r.success, `${JSON.stringify({ altura, inclinacao, aberturas, largura, raio })}: ${r.error?.message}`).toBe(true);
      const lab = compilarEstadioLab(e, dados.tuning);
      expect(lab.arena.saidas).toHaveLength(aberturas);
      // nenhum bloco (segmento mais alto que a parede) tem o centro numa abertura
      const blocos = lab.parametros.parede!.segmentos.filter((g) => g.altura > altura / 1000 + 1e-9);
      for (const g of blocos) for (const sa of lab.arena.saidas) {
        const centro = Math.atan2(g.setor!.mz, g.setor!.mx);
        let d = Math.abs(centro - sa.angulo) % (2 * Math.PI);
        if (d > Math.PI) d = 2 * Math.PI - d;
        expect(d).toBeGreaterThanOrEqual(sa.largura / 2);
      }
      expect(lab.parametros.perfil.raioPiso).toBeCloseTo(raio / 1000, 12);
      expect(lab.parametros.cristas.length > 0).toBe(crista === 1 && (base.cristas ?? []).length > 0); // claude---(batalha-lab)
      casos++;
    }
    expect(casos).toBe(96);
  });
});
