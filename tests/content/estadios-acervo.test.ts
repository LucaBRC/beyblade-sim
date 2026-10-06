// claude---(integra-assets)
// Os dois estádios modelados do acervo do dono (data/estadios/estadio-*.ts): a parede medida no mapa bate com a ficha.json.
import { describe, expect, it } from 'vitest';
import { compilarArena } from '../../src/content/compilar-arena.ts';
import { compilarEstadio } from '../../src/content/compilar-estadio.ts';
import { alturaNaGrade, medirParede } from '../../src/content/medir-parede.ts';
import { idsDosEstadios } from '../../src/tools/visao/ciclo-estadio.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';

const dados = await carregarDadosNode();
// raio interno da parede (ficha.json, mm) e o raio externo do sólido (hexágono do ikpoo; cilindro de 172,5 do Cardavid)
const FICHA: Record<string, { interno: number; externo: number }> = {
  'estadio-ikpoo-modular': { interno: 154.5, externo: 188.5 },
  'estadio-cardavid3234': { interno: 162.5, externo: 172.5 },
};

// claude---(estadios-ajuste) pedido do dono (04-10-2026): maiores (Ø do lab-padrao, ~60 cm) e mais inclinados; rampa média do piso
// (centro até o pé do degrau, em mm do mapa) pelo mapa compilado, antes do ajuste: ikpoo 6,2°, cardavid 12,0°
const DEGRAU: Record<string, number> = { 'estadio-ikpoo-modular': 124.75, 'estadio-cardavid3234': 114.25 };
const RAMPA_ANTES: Record<string, number> = { 'estadio-ikpoo-modular': 6.2, 'estadio-cardavid3234': 12.0 };
const ALVO_RAMPA: Record<string, [number, number]> = { 'estadio-ikpoo-modular': [10, 12], 'estadio-cardavid3234': [14, 16] };
const media = (id: string, r: number): number => {
  const g = compilarEstadio(id, dados); let s = 0;
  for (let k = 0; k < 360; k++) { const a = (k * Math.PI) / 180; s += alturaNaGrade(g, r * Math.cos(a), r * Math.sin(a)); }
  return s / 360;
};

describe('estádios do acervo: tamanho e inclinação', () => {
  for (const id of Object.keys(FICHA)) {
    it(`${id}: Ø interno de 56–60 cm e a rampa média do piso entre ${ALVO_RAMPA[id]!.join(' e ')}°`, () => {
      const p = medirParede(compilarEstadio(id, dados));
      expect(p.interno * 2000).toBeGreaterThan(560);
      expect(p.interno * 2000).toBeLessThan(600);
      const esc = dados.estadios.get(id)!.escala.si;
      const r0 = 0.01 * esc, r1 = ((DEGRAU[id]! - 3) * esc) / 1000;
      const graus = (Math.atan((media(id, r1) - media(id, r0)) / (r1 - r0)) * 180) / Math.PI;
      expect(graus).toBeGreaterThan(ALVO_RAMPA[id]![0]);
      expect(graus).toBeLessThan(ALVO_RAMPA[id]![1]);
      expect(graus).toBeGreaterThan(RAMPA_ANTES[id]!);
    });
    it(`${id}: o raio de fora cresce com a escala e cobre a parede`, () => {
      const esc = dados.estadios.get(id)!.escala.si, p = medirParede(compilarEstadio(id, dados));
      expect(compilarArena(id, dados).raioFora).toBeGreaterThan(p.externo + 0.0028 * esc - 1e-9);
      expect(compilarArena(id, dados).raioFora).toBeLessThan(p.externo + 0.01 * esc + 1e-9);
    });
  }
  it('a faixa de estádios fica com BB-10, BB-10 sem a bacia, BB-10 tigela lisa, laboratório padrão e os dois do acervo', () => { // claude---(bb10-variantes)
    expect([...dados.laboratorios.keys()]).toEqual(['lab-padrao']);
    // claude---(leva-estadios-dump) + os do dump do 3DS (data/estadios/dump-*.ts; tests/content/estadios-dump.test.ts)
    // claude---(leva-estadios-outros) + os 10 do DS, do Thingiverse e do Tinkercad (tests/content/estadios-outros.test.ts)
    const outros = [
      'burst-custom', 'caneruyank-octogono', 'ds-dead-or-alive', 'ds-gravel', 'ds-ice', 'ds-normal', 'ds-tournament', 'hexagono-fixed', 'hexagono-flatbottom',
      'pigworthy-centro'
    ];
    // claude---(estadio-arena) + o arena claude---(tigela-lisa) + o bb10-liso
    expect(idsDosEstadios(dados).sort()).toEqual(
      [
        'arena', 'bb10-liso', 'bb10-sem-bacia', 'dump-bb2', 'dump-bb3', 'dump-bb4', 'dump-bb4-sem-bolsos', 'dump-bb5', 'dump-bb6', 'estadio-cardavid3234',
        'estadio-ikpoo-modular', 'lab-padrao', ...outros
      ].sort()
    );
  });
});

describe('estádios do acervo', () => {
  it('carregam sem erro, entram no ciclo da tecla E depois dos laboratórios e usam o contato do BB-10', () => {
    expect(dados.erros).toEqual([]);
    expect(idsDosEstadios(dados).filter((id) => id.startsWith('estadio-')).sort()).toEqual(Object.keys(FICHA).sort());
    for (const id of Object.keys(FICHA)) expect(dados.estadios.get(id)!.contato).toEqual(dados.estadios.get('bb10')!.contato);
  });

  for (const [id, f] of Object.entries(FICHA)) {
    it(`${id}: a parede medida no mapa bate com a ficha e o raio de fora cobre o sólido`, () => {
      const p = medirParede(compilarEstadio(id, dados));
      const esc = dados.estadios.get(id)!.escala.si; // claude---(estadios-ajuste) a ficha é do mapa em mm reais: a mesma tolerância, vezes a escala
      expect(p.interno * 1000).toBeGreaterThan((f.interno - 4) * esc);
      expect(p.interno * 1000).toBeLessThan((f.interno + 4) * esc);
      expect(compilarArena(id, dados).raioFora * 1000).toBeGreaterThan((f.externo - 1) * esc);
    });
  }
});
