// claude---(leva-dump-soltas)
// Leva do dump (Crown, Gil, Fox, Ionis, Orso, Divine, Forbidden, TR145, F, FB): os 6 beys fecham com as massas da Fandom, o L-Drago Destructor do
// dump fica bloqueado na Oficina (sem bey de fábrica) e o modo S da HF/S existe sem mexer no modo padrão.
import { describe, expect, it } from 'vitest';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { conferir, motivoCurto, pecasDisponiveis } from '../../src/content/oficina-pecas.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { BEYS_DUMP_SOLTAS } from '../pipeline/massas-dump-soltas.ts';

const dados = await carregarDadosNode();

/** massa do combo (g) pelas páginas da Fandom, a soma que cada arquivo de bey traz no comentário */
const COMBOS: Record<string, { g: number; tipo: string; face: string }> = {
  'divine-crown-tr145d': { g: 38.8, tipo: 'defesa', face: 'crown' },
  'divine-fox-90w2d': { g: 36.3, tipo: 'defesa', face: 'fox' },
  'forbidden-ionis-ed145fb': { g: 39.7, tipo: 'equilibrio', face: 'ionis' },
  'forbidden-ionis-130d': { g: 37.5, tipo: 'equilibrio', face: 'ionis' },
  'ray-gil-100rsf': { g: 34.9, tipo: 'ataque', face: 'gil' },
  'rock-orso-d125b': { g: 37.8, tipo: 'defesa', face: 'orso' },
};

describe('leva dump-soltas: os 6 beys', () => {
  it('a lista da leva e a dos combos são as mesmas', () => {
    expect([...BEYS_DUMP_SOLTAS].sort()).toEqual(Object.keys(COMBOS).sort());
  });

  for (const [id, c] of Object.entries(COMBOS)) {
    it(`${id}: carrega, giro à direita, tipo ${c.tipo}, massa ${c.g} g, a face leva o emblema do bey`, () => {
      const b = dados.beys.get(id)!;
      expect(b, id).toBeDefined();
      expect(b.sentido).toBe('direita');
      expect(b.tipo).toBe(c.tipo);
      expect(b.pecas.face).toBe(c.face);
      expect(compilarBey(id, dados).massa * 1000).toBeCloseTo(c.g, 6);
    });
  }
});

describe('leva dump-soltas: L-Drago Destructor do dump (giro esquerdo) segue bloqueado na Oficina', () => {
  const pecas = { face: 'pegasus', clearWheel: 'destructor-dump', metalWheel: 'l-drago-destructor-dump', track: '145', tip: 'd' };

  it('nenhum bey de fábrica as usa; a roda do dump não monta com track e ponta comuns', () => {
    for (const b of dados.beys.values()) {
      expect(b.pecas.metalWheel).not.toBe('l-drago-destructor-dump');
      expect(b.pecas.clearWheel).not.toBe('destructor-dump');
    }
    expect(conferir(dados, pecas).erro).toMatch(/que não mistura/); // a clear wheel e a roda do dump: a regra da leva
    expect(conferir(dados, { ...pecas, clearWheel: 'pegasus' }).erro).toMatch(/não está em nenhum bey de fábrica|que não mistura/);
    // a clear wheel do dump (giro esquerdo) não vai para o Storm (giro direito): sem a regra, ela montaria, porque nenhum bey a usa
    const erro = conferir(dados, { ...pecas, metalWheel: 'storm' }).erro;
    expect(erro).toMatch(/que não mistura/);
    expect(motivoCurto(dados, erro!)).toBe('L-Drago não mistura');
  });

  it('a Oficina lista as peças, cada uma bloqueada ("L-Drago não mistura") e sem bey de origem', () => {
    const base = { pecas: { ...dados.beys.get('galaxy-pegasus-w105r2f')!.pecas } };
    const roda = pecasDisponiveis(dados, base, 'metalWheel').find((p) => p.id === 'l-drago-destructor-dump')!;
    expect(roda.origem).toBeUndefined();
    expect(roda.bloqueio?.curto).toBe('L-Drago não mistura');
    expect(pecasDisponiveis(dados, base, 'clearWheel').find((p) => p.id === 'destructor-dump')!.bloqueio?.curto).toBe('L-Drago não mistura');
    expect(pecasDisponiveis(dados, base, 'clearWheel').some((p) => p.id === 'destructor-dump')).toBe(true);
  });

  it('o bey de fábrica do L-Drago (STL do dono) continua sendo o único dono do bloqueio: as peças dele não mudaram', () => {
    expect(dados.beys.get('l-drago-destroy-f-s')!.pecas).toEqual({ face: 'l-drago-iii', clearWheel: 'l-drago-destroy', metalWheel: 'l-drago-destroy', tip: 'f-s' });
  });
});

describe('leva dump-soltas: modo S da HF/S (Storm Aquario)', () => {
  it('o modo padrão é o HF, igual ao de antes (plana); o modo S só troca o contato para a afiada', () => {
    const padrao = compilarBey('storm-aquario-100hf-s', dados);
    expect(compilarBey('storm-aquario-100hf-s', dados, 'hf')).toEqual(padrao);
    const s = compilarBey('storm-aquario-100hf-s', dados, 's');
    expect(padrao.ponta.forma).toBe('flat');
    expect(s.ponta.forma).toBe('afiada');
    expect({ ...s, ponta: padrao.ponta }).toEqual(padrao); // massa, inércia, contorno e hR iguais
  });
});
