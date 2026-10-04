// claude---(integra-assets)
// Os dois estádios modelados do acervo do dono (data/estadios/estadio-*.ts): a parede medida no mapa bate com a ficha.json.
import { describe, expect, it } from 'vitest';
import { compilarArena } from '../../src/content/compilar-arena.ts';
import { compilarEstadio } from '../../src/content/compilar-estadio.ts';
import { medirParede } from '../../src/content/medir-parede.ts';
import { idsDosEstadios } from '../../src/tools/visao/ciclo-estadio.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';

const dados = await carregarDadosNode();
// raio interno da parede (ficha.json, mm) e o raio externo do sólido (hexágono do ikpoo; cilindro de 172,5 do Cardavid)
const FICHA: Record<string, { interno: number; externo: number }> = {
  'estadio-ikpoo-modular': { interno: 154.5, externo: 188.5 },
  'estadio-cardavid3234': { interno: 162.5, externo: 172.5 },
};

describe('estádios do acervo', () => {
  it('carregam sem erro, entram no ciclo da tecla E depois dos laboratórios e usam o contato do BB-10', () => {
    expect(dados.erros).toEqual([]);
    expect(idsDosEstadios(dados).filter((id) => id.startsWith('estadio-')).sort()).toEqual(Object.keys(FICHA).sort());
    for (const id of Object.keys(FICHA)) expect(dados.estadios.get(id)!.contato).toEqual(dados.estadios.get('bb10')!.contato);
  });

  for (const [id, f] of Object.entries(FICHA)) {
    it(`${id}: a parede medida no mapa bate com a ficha e o raio de fora cobre o sólido`, () => {
      const p = medirParede(compilarEstadio(id, dados));
      expect(p.interno * 1000).toBeGreaterThan(f.interno - 4);
      expect(p.interno * 1000).toBeLessThan(f.interno + 4);
      expect(compilarArena(id, dados).raioFora * 1000).toBeGreaterThan(f.externo - 1);
    });
  }
});
