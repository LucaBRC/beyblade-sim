// claude---(modos-motor) modos que trocam a clear wheel e o track: `geometriaDaClear`, `giroDaClear`, `geometriaDoTrack`, `alturaDoTrack` e a
// restrição de par `soComRoda`. Dados sintéticos (cilindros), para cada campo mudar a spec como deve e a carga recusar o dado errado.
import { describe, expect, it } from 'vitest';
import { bey, clearWheel, faixaMm, fonte, g, graus, mm, track } from '../../src/content/autoria.ts';
import { validarModulos } from '../../src/content/carregar.ts';
import type { Dados } from '../../src/content/carregar.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { AMOSTRAS_CILINDRO } from '../../src/content/contorno-cilindro.ts';
import { montarBey, montarCombo } from '../../src/content/oficina-combo.ts';
import { validarEncaixe } from '../../src/content/oficina-encaixe.ts';
import { errosDoBey } from '../../src/content/referencias-bey.ts';
import type { Bey, ModoBey, Tip, Track } from '../../src/content/tipos.ts';
import { CILINDROS, geometriaCilindro, modulosMinimos } from './fixtures.ts';

const F = fonte('medicao', 'teste');
const mod = (valor: unknown) => ({ default: valor });
const N = AMOSTRAS_CILINDRO;

// uma clear wheel com o contorno gerado assimétrico (metade das amostras mais larga), para o giro mudar alguma coisa
const CW2 = { id: 'g-cw2', raio: 0.0225, altura: 0.002, yMin: 0.01, gramas: 2.9 };
const TR2 = { id: 'g-track2', raio: 0.011, altura: 0.0105, yMin: -0.05, gramas: 1.1 };
const contornoCw = {
  id: CILINDROS.cw.id, origem: 'sintetico', n: N,
  faixas: [{ y0: CILINDROS.cw.yMin, y1: CILINDROS.cw.yMin + CILINDROS.cw.altura, raios: Array.from({ length: N }, (_, k) => (k < N / 2 ? 0.021 : 0.016)) }],
};
const pecaBase = (id: string, c: { id: string; gramas: number }) => ({ id, nome: id, massa: g(c.gramas, F), geometria: c.id });

type Extremos = NonNullable<Track['faixaDeAltura']>;
const extremos = (de: number, ate: number): Extremos => ({ de: mm(de, F), ate: mm(ate, F) });

function carregar(modos: ModoBey[], opcoes: { faixaDeAltura?: Extremos | null } = {}): Dados {
  const faixaDeAltura = opcoes.faixaDeAltura === null ? undefined : (opcoes.faixaDeAltura ?? extremos(10.5, 16.0));
  const modulos: Record<string, unknown> = {
    ...modulosMinimos(),
    [`/data/geometria/${CW2.id}.gerado.ts`]: mod(geometriaCilindro(CW2)),
    [`/data/geometria/${TR2.id}.gerado.ts`]: mod(geometriaCilindro(TR2)),
    [`/data/contornos/${CILINDROS.cw.id}.gerado.ts`]: mod(contornoCw),
    '/data/parts/tracks/t1.ts': mod(track({ ...pecaBase('t1', CILINDROS.track), altura: mm(10.5, F), ...(faixaDeAltura ? { faixaDeAltura } : {}) })),
    '/data/parts/tracks/t2.ts': mod(track({ ...pecaBase('t2', TR2), altura: mm(10.5, F) })),
    '/data/parts/clear-wheels/cw2.ts': mod(clearWheel(pecaBase('cw2', CW2))),
    '/data/beys/bp.ts': mod(bey({
      id: 'bp', nome: 'BP', sentido: 'direita', tipo: 'ataque', fonteTipo: F, alturaDaRoda: mm(15, F), modos,
      pecas: { face: 'f1', clearWheel: 'cw1', metalWheel: 'mw1', track: 't1', tip: 'lf' },
    })),
  };
  delete modulos['/data/beys/b1.ts']; // o b1 tem as mesmas peças do bp e viria primeiro como modelo da Oficina
  return validarModulos(modulos);
}

const PADRAO: ModoBey = { id: 'padrao', nome: 'Padrão' };
type Spec = ReturnType<typeof compilarBey>;
/** Quantas amostras (faixa × ângulo) do contorno têm raio diferente nas duas specs. */
const amostrasQueMudam = (a: Spec, b: Spec): number => {
  let n = 0;
  a.contorno.forEach((f, i) => f.raios.forEach((r, k) => { if (Math.abs(r - b.contorno[i]!.raios[k]!) > 1e-9) n++; }));
  return n;
};
const semModos = (d: Dados, id: string): Dados => {
  const { modos: _modos, ...resto } = d.beys.get(id)!;
  return { ...d, beys: new Map(d.beys).set(id, resto as Bey) };
};

describe('modo 0 = o bey sem modos (os campos novos só valem nos outros modos)', () => {
  const todos: ModoBey[] = [
    PADRAO,
    { id: 'clear', nome: 'Clear', geometriaDaClear: CW2.id, giroDaClear: graus(180, F) },
    { id: 'track', nome: 'Track', geometriaDoTrack: TR2.id, alturaDoTrack: mm(13, F) },
  ];
  it('o 1º modo compila igual ao bey sem modos, mesmo com os outros modos usando os campos novos', () => {
    const d = carregar(todos);
    expect(d.erros).toEqual([]);
    expect(compilarBey('bp', d)).toEqual(compilarBey('bp', semModos(d, 'bp')));
    expect(compilarBey('bp', d, 'padrao')).toEqual(compilarBey('bp', semModos(d, 'bp')));
    expect(compilarBey('bp', d, 'clear')).not.toEqual(compilarBey('bp', d, 'padrao'));
    expect(compilarBey('bp', d, 'track')).not.toEqual(compilarBey('bp', d, 'padrao'));
  });
});

describe('giroDaClear', () => {
  const d = carregar([PADRAO, { id: 'girado', nome: 'Girado', giroDaClear: graus(180, F) }]);
  it('gira só o contorno da clear wheel (180° = N/2 amostras); massa, inércia e centro ficam', () => {
    expect(d.erros).toEqual([]);
    const a = compilarBey('bp', d, 'padrao'), b = compilarBey('bp', d, 'girado');
    expect([b.massa, b.I1, b.I3, b.l, b.ponta, b.roda, b.sentido]).toEqual([a.massa, a.I1, a.I3, a.l, a.ponta, a.roda, a.sentido]);
    expect(b.contorno.map((f) => f.y0)).toEqual(a.contorno.map((f) => f.y0));
    let mudaram = 0;
    a.contorno.forEach((f, i) => {
      const girada = b.contorno[i]!;
      if (girada.raios.every((r, k) => r === f.raios[k])) return; // faixa do track ou da roda: não gira
      mudaram++;
      f.raios.forEach((r, k) => expect(girada.raios[(k + N / 2) % N]).toBe(r));
    });
    expect(mudaram).toBeGreaterThan(0);
  });
  it('giro que não cai numa amostra é erro, com o bey e o modo', () => {
    const ruim = carregar([PADRAO, { id: 'torto', nome: 'Torto', giroDaClear: graus(1, F) }]);
    expect(() => compilarBey('bp', ruim, 'torto')).toThrow(/giro de .* rad não cai numa das 64 amostras/);
  });
  it('a chave do tuning é <bey>.modos.<modo>.giroDaClear (faixa: o tuning escolhe dentro dela)', () => {
    const f = carregar([PADRAO, { id: 'girado', nome: 'Girado', giroDaClear: { min: 0, max: Math.PI, fonte: F } }]);
    const meio = compilarBey('bp', f, 'girado'), cento = compilarBey('bp', { ...f, tuning: { 'bp.modos.girado.giroDaClear': Math.PI } }, 'girado');
    expect(meio.contorno).not.toEqual(cento.contorno); // sem tuning vale o meio (90°); com a chave, os 180°
    expect(cento.contorno).toEqual(compilarBey('bp', d, 'girado').contorno);
  });
});

describe('geometriaDaClear', () => {
  it('outra malha para a clear wheel: mesma massa, outra forma (contorno e inércia); a pilha é a da pose de fábrica', () => {
    const d = carregar([PADRAO, { id: 'outra', nome: 'Outra', geometriaDaClear: CW2.id }]);
    expect(d.erros).toEqual([]);
    const a = compilarBey('bp', d, 'padrao'), b = compilarBey('bp', d, 'outra');
    expect(b.massa).toBe(a.massa);
    expect(b.sentido).toBe(a.sentido);
    expect(b.ponta).toEqual(a.ponta);
    expect(b.l).toBe(a.l); // a malha nova tem a mesma altura e o mesmo centro em y
    expect(b.I3).not.toBe(a.I3); // mas outro raio: outra inércia
    expect(b.I1).not.toBe(a.I1);
    expect(amostrasQueMudam(a, b)).toBeGreaterThan(0);
    expect(b.contorno.map((f) => f.y0)).toEqual(a.contorno.map((f) => f.y0));
  });
  it('geometria que não existe é erro na carga, com o campo', () => {
    expect(carregar([PADRAO, { id: 'x', nome: 'X', geometriaDaClear: 'g-nao-existe' }]).erros).toEqual(
      [expect.stringMatching(/data\/beys\/bp\.ts → modos\.1\.geometriaDaClear: geometria 'g-nao-existe' não existe/)]
    );
  });
});

describe('geometriaDoTrack', () => {
  it('outra malha para o track: mesma massa, outro contorno nas faixas do track', () => {
    const d = carregar([PADRAO, { id: 'outro', nome: 'Outro', geometriaDoTrack: TR2.id }]);
    expect(d.erros).toEqual([]);
    const a = compilarBey('bp', d, 'padrao'), b = compilarBey('bp', d, 'outro');
    expect(b.massa).toBe(a.massa);
    expect(b.I3).not.toBe(a.I3);
    expect(amostrasQueMudam(a, b)).toBeGreaterThan(0);
    expect(b.contorno.map((f) => f.y0)).toEqual(a.contorno.map((f) => f.y0));
  });
  it('geometria que não existe é erro na carga, com o campo', () => {
    expect(carregar([PADRAO, { id: 'x', nome: 'X', geometriaDoTrack: 'g-nao-existe' }]).erros).toEqual(
      [expect.stringMatching(/modos\.1\.geometriaDoTrack: geometria 'g-nao-existe' não existe/)]
    );
  });
  it('modo de track em bey sem track (fundo 4D) é erro, nos dois campos', () => {
    const fundo4d = { fundo4d: { contornoAcimaDe: mm(4, F) } } as Tip;
    const sem4d: Bey = {
      id: 'x', nome: 'X', sentido: 'direita', tipo: 'ataque', fonteTipo: F, alturaDaRoda: mm(15, F),
      pecas: { face: 'f1', clearWheel: 'cw1', metalWheel: 'mw1', tip: 'fd' },
      modos: [{ id: 'a', nome: 'A', geometriaDoTrack: 'g' }, { id: 'b', nome: 'B', alturaDoTrack: mm(12, F) }],
    };
    expect(errosDoBey(sem4d, () => true, () => fundo4d, () => undefined)).toEqual([
      ['modos.0.geometriaDoTrack', expect.stringMatching(/o bey não tem track/)],
      ['modos.1.alturaDoTrack', expect.stringMatching(/o bey não tem track/)],
    ]);
  });
});

describe('alturaDoTrack', () => {
  const ALTO = 13; // mm, dentro de [10,5 · 16]
  const d = carregar([PADRAO, { id: 'alto', nome: 'Alto', alturaDoTrack: mm(ALTO, F) }]);
  it('o track mais alto sobe a roda, a clear wheel, a face e o track: l e I1 mudam, massa e I3 não; a ponta fica', () => {
    expect(d.erros).toEqual([]);
    const a = compilarBey('bp', d, 'padrao'), b = compilarBey('bp', d, 'alto');
    const delta = (ALTO - 10.5) / 1000;
    expect(b.roda.alturaBase - a.roda.alturaBase).toBeCloseTo(delta, 12);
    expect(b.massa).toBe(a.massa);
    expect(b.I3).toBe(a.I3);
    expect(b.ponta).toEqual(a.ponta);
    const mPonta = CILINDROS.tip.gramas / 1000;
    expect(b.l - a.l).toBeCloseTo((delta * (a.massa - mPonta)) / a.massa, 12); // tudo sobe Δ, menos a ponta
    expect(b.I1).not.toBe(a.I1);
    expect(Math.min(...b.contorno.map((f) => f.y0)) - Math.min(...a.contorno.map((f) => f.y0))).toBeCloseTo(delta, 12);
    expect(b.contorno.map((f) => f.raios)).toEqual(a.contorno.map((f) => f.raios)); // sobe junto: a forma é a mesma
  });
  it('na altura de fábrica o modo compila igual ao padrão (Δ = 0)', () => {
    const e = carregar([PADRAO, { id: 'baixo', nome: 'Baixo', alturaDoTrack: mm(10.5, F) }]);
    expect(compilarBey('bp', e, 'baixo')).toEqual(compilarBey('bp', e, 'padrao'));
  });
  it('fora da faixa da peça, abaixo e acima, é erro na carga, com os mm', () => {
    for (const pedido of [9, 17]) {
      expect(carregar([PADRAO, { id: 'x', nome: 'X', alturaDoTrack: mm(pedido, F) }]).erros).toEqual(
        [expect.stringMatching(new RegExp(`modos\\.1\\.alturaDoTrack: ${pedido} mm fora da faixa do track 't1' \\(10,5 a 16 mm\\)`))]
      );
    }
  });
  it('um valor em faixa (tuning) tem de caber inteiro na faixa da peça', () => {
    expect(carregar([PADRAO, { id: 'x', nome: 'X', alturaDoTrack: faixaMm(12, 15, F) }]).erros).toEqual([]);
    expect(carregar([PADRAO, { id: 'x', nome: 'X', alturaDoTrack: faixaMm(12, 17, F) }]).erros).toEqual(
      [expect.stringMatching(/modos\.1\.alturaDoTrack: 12 a 17 mm fora da faixa do track 't1'/)]
    );
  });
  it('track sem faixa de altura é erro: a peça tem de declarar até onde vai', () => {
    expect(carregar([PADRAO, { id: 'x', nome: 'X', alturaDoTrack: mm(12, F) }], { faixaDeAltura: null }).erros).toEqual(
      [expect.stringMatching(/modos\.1\.alturaDoTrack: o track 't1' não declara faixa de altura/)]
    );
  });
  it('a faixa da peça tem de conter a altura de fábrica (esquema do track)', () => {
    // o track recusado sai do mapa, e o bey que o usa também (segundo erro): é a regra de carga de sempre
    expect(carregar([PADRAO], { faixaDeAltura: extremos(11, 16) }).erros).toEqual([
      expect.stringMatching(/data\/parts\/tracks\/t1\.ts → faixaDeAltura: a faixa de altura tem de conter a altura de fábrica/),
      expect.stringMatching(/data\/beys\/bp\.ts → pecas\.track: peça 't1' não existe/),
    ]);
  });
});

describe('soComRoda: modo que só existe com uma roda (o Boost do BD145 só funciona com a Hades)', () => {
  it('a carga recusa o bey cujo modo pede outra roda', () => {
    expect(carregar([PADRAO, { id: 'boost', nome: 'Boost', soComRoda: 'hades' }]).erros).toEqual(
      [expect.stringMatching(/modos\.1\.soComRoda: o modo só existe com a roda 'hades', e este bey usa a 'mw1'/)]
    );
    expect(carregar([PADRAO, { id: 'boost', nome: 'Boost', soComRoda: 'mw1' }]).erros).toEqual([]);
  });
  it('Oficina: o encaixe com um modo desses e outra roda é erro, pelo mesmo caminho do par exclusivo', () => {
    const d = carregar([PADRAO]);
    const pecas = { face: 'f1', clearWheel: 'cw1', metalWheel: 'mw1', track: 't1', tip: 'lf' };
    expect(validarEncaixe(d, pecas, [{ id: 'boost', nome: 'Boost', soComRoda: 'hades' }]).erros).toEqual(
      [expect.stringMatching(/modo 0: o modo só existe com a roda 'hades', e este bey usa a 'mw1'/)]
    );
    expect(validarEncaixe(d, pecas, [{ id: 'ok', nome: 'Ok', soComRoda: 'mw1' }]).erros).toEqual([]);
  });
});

describe('Oficina: o combo só herda o modo cujas peças continuam as do bey modelo', () => {
  const modos: ModoBey[] = [
    PADRAO,
    { id: 'alto', nome: 'Alto', alturaDoTrack: mm(13, F) },
    { id: 'outra-clear', nome: 'Outra clear', geometriaDaClear: CW2.id },
    { id: 'girado', nome: 'Girado', giroDaClear: graus(180, F) },
    { id: 'outro-track', nome: 'Outro track', geometriaDoTrack: TR2.id },
  ];
  const d = carregar(modos);
  const base = { face: 'f1', clearWheel: 'cw1', metalWheel: 'mw1', track: 't1', tip: 'lf' };
  const ids = (r: ReturnType<typeof montarBey>): string[] => ('bey' in r ? (r.bey.modos ?? []).map((m) => m.id) : ['erro']);
  const avisos = (r: ReturnType<typeof montarBey>): string[] => ('avisos' in r ? r.avisos : []);

  it('as mesmas peças do modelo: todos os modos', () => {
    expect(ids(montarBey(d, base))).toEqual(['padrao', 'alto', 'outra-clear', 'girado', 'outro-track']);
  });
  it('outro track: saem os modos do track (altura e malha), ficam os da clear wheel, e o aviso diz por quê', () => {
    const r = montarBey(d, { ...base, track: 't2' });
    expect(ids(r)).toEqual(['padrao', 'outra-clear', 'girado']);
    expect(avisos(r)).toEqual(expect.arrayContaining([expect.stringMatching(/modo 'alto' descartado: .*track 't2'/)]));
  });
  it('outra clear wheel: saem os modos da clear wheel (malha e giro), ficam os do track', () => {
    const r = montarBey(d, { ...base, clearWheel: 'cw2' });
    expect(ids(r)).toEqual(['padrao', 'alto', 'outro-track']);
    expect(avisos(r)).toEqual(expect.arrayContaining([expect.stringMatching(/modo 'girado' descartado: .*clear wheel 'cw2'/)]));
  });
  it('pedir o modo que foi descartado é erro legível, não "modo não existe"', () => {
    const r = montarCombo(d, { ...base, track: 't2' }, { modo: 'alto' });
    expect(r.ok).toBe(false);
    expect(!r.ok && r.erros.join(' ')).toMatch(/modo 'alto' descartado: .*track 't2'/);
  });
});
