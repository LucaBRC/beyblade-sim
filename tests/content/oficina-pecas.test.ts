// claude---(oficina-tela)
// A lista de peças por encaixe da Oficina (com o motivo do cadeado) e a troca de peça (ponta 4D tira o track e devolve depois).
import { describe, expect, it } from 'vitest';
import { conferir, origemDaPeca, pecasDisponiveis, trocarPeca, motivoCurto } from '../../src/content/oficina-pecas.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';

const dados = await carregarDadosNode();
const galaxy = { pecas: { ...dados.beys.get('galaxy-pegasus-w105r2f')!.pecas } };

describe('oficina: peças por encaixe', () => {
  it('toda peça de data/ aparece no encaixe dela, com o bey de origem; as do próprio bey encaixam', () => {
    const t0 = performance.now();
    for (
      const [encaixe, mapa] of [
        ['face', dados.faces], ['clearWheel', dados.clearWheels], ['metalWheel', dados.metalWheels], ['track', dados.tracks], ['tip', dados.tips]
      ] as const
    ) {
      const lista = pecasDisponiveis(dados, galaxy, encaixe);
      expect(lista.map((p) => p.id).sort()).toEqual([...mapa.keys()].sort());
      expect(lista.find((p) => p.id === galaxy.pecas[encaixe])?.bloqueio).toBeNull();
      // claude---(oficina-soltas) claude---(juntar-6) peça solta: sem bey de origem (quem exige que ela monte um combo é o teste abaixo)
      for (const p of lista) if (p.origem) expect(p.origem.pecas[encaixe], p.id).toBe(p.id);
    }
    expect(performance.now() - t0).toBeLessThan(5000); // a grade inteira sem compilar (a tela refaz a cada troca)
  });

  // claude---(oficina-soltas) toda peça de data/ monta ao menos um combo válido com peças do jogo (o bey de fábrica dela ou outro), ou está
  // aqui com o motivo: peça que só encaixa com o próprio core/bey (ex.: roda 4D de cubo fechado sem o bey que a mede)
  const EXCECOES: Readonly<Record<string, string>> = { // claude---(juntar-6) claude---(leva-dump-soltas)
    'clearWheel:destructor-dump': "L-Drago Destructor do dump: giro esquerdo e 4D, 'não mistura' (PECAS_DO_L_DRAGO_DUMP), e nenhum bey de fábrica a usa",
    'metalWheel:l-drago-destructor-dump':
      "L-Drago Destructor do dump: giro esquerdo e 4D, 'não mistura' (PECAS_DO_L_DRAGO_DUMP), e nenhum bey de fábrica a usa",
  };
  it('toda peça monta pelo menos um combo válido com peças do jogo, ou está na lista de exceções com motivo', () => {
    const bases = [...dados.beys.values()].map((b) => ({ pecas: { ...b.pecas } }));
    const sem: string[] = [];
    for (
      const [encaixe, mapa] of [
        ['face', dados.faces], ['clearWheel', dados.clearWheels], ['metalWheel', dados.metalWheels], ['track', dados.tracks], ['tip', dados.tips]
      ] as const
    ) {
      for (const id of mapa.keys()) {
        const monta = bases.some((b) => conferir(dados, trocarPeca(dados, b, encaixe, id).pecas).erro === null);
        if (!monta && !EXCECOES[`${encaixe}:${id}`]) sem.push(`${encaixe}:${id}`);
        if (monta && EXCECOES[`${encaixe}:${id}`]) sem.push(`${encaixe}:${id} (exceção desnecessária)`);
      }
    }
    expect(sem).toEqual([]);
  });

  it('a roda de cubo fechado do L-Drago Destroy com as peças do Galaxy: cadeado "L-Drago Destroy não mistura", com o motivo inteiro', () => {
    const roda = pecasDisponiveis(dados, galaxy, 'metalWheel').find((p) => p.id === 'l-drago-destroy')!;
    expect(roda.bloqueio?.curto).toBe('L-Drago Destroy não mistura');
    expect(roda.bloqueio?.completo).toMatch(/não mistura/); // claude---(oficina-regras) regra 3 do dono
    expect(origemDaPeca(dados, 'metalWheel', 'l-drago-destroy')?.id).toBe('l-drago-destroy-f-s');
  });

  // claude---(juntar-6)
  it('a origem da peça compartilhada é o nativo de peca-nativa.ts, não o primeiro por id; o rótulo e o trocarPeca batem com a malha', () => {
    // a Ionis é do Forbidden Ionis ED145FB e do 130D: o primeiro por id é o 130D, o nativo (a malha mostrada) é o ED145FB
    expect(origemDaPeca(dados, 'face', 'ionis')?.id).toBe('forbidden-ionis-ed145fb');
    expect(origemDaPeca(dados, 'metalWheel', 'ray')?.id).toBe('ray-unicorno-d125cs');
    // a W2D é do Divine Fox (track 90, primeiro por id) e do Fang Leone (nativo, track 130): sem track guardado, a ponta devolve o do nativo
    expect(origemDaPeca(dados, 'tip', 'w2d')?.id).toBe('fang-leone-130w2d');
    const sem = { pecas: { face: 'pegasus', clearWheel: 'pegasus', metalWheel: 'storm', tip: 'rf' } } as const;
    expect(trocarPeca(dados, sem, 'tip', 'w2d').pecas.track).toBe('130');
    // peça de um bey só: esse bey
    expect(origemDaPeca(dados, 'metalWheel', 'l-drago-destroy')?.id).toBe('l-drago-destroy-f-s');
  });

  it('Hybrid com clear wheel comum: monta, sem aviso (a peça não fica cinza; o aviso do par Hybrid saiu)', () => { // claude---(oficina-sem-hybrid)
    const merc = pecasDisponiveis(dados, galaxy, 'metalWheel').find((p) => p.id === 'mercury')!;
    expect(merc.bloqueio).toBeNull();
    expect(merc.aviso).toBeNull();
  });
});

describe('oficina: regras do dono (03-10-2026)', () => { // claude---(oficina-regras)
  it('peça só de bey bloqueado exige o bey pronto; peça comum segue livre', () => {
    const gd = dados.beys.get('gravity-destroyer-ad145wd')!;
    expect(conferir(dados, gd.pecas).erro).toBeNull();
    const erro = conferir(dados, { ...galaxy.pecas, metalWheel: gd.pecas.metalWheel }).erro;
    expect(erro).toMatch(/que não mistura/);
    expect(motivoCurto(dados, erro!)).toMatch(/não mistura$/);
    expect(conferir(dados, galaxy.pecas).erro).toBeNull();
  });
});

describe('oficina: bey bloqueado v2 igual ao v1', () => { // claude---(juntar-6) leva 8a: as v2 dividem peças com a v1 (a regra é do bey)
  it('a v1 e a v2 do Gravity Destroyer e do Meteo L-Drago montam como bey pronto; qualquer mistura com a peça deles é recusada; o nome vem da v1', () => {
    for (const id of ['gravity-destroyer-ad145wd', 'gravity-destroyer-ad145wd-v2', 'meteo-l-drago-lw105lf', 'meteo-l-drago-lw105lf-v2']) {
      expect(conferir(dados, dados.beys.get(id)!.pecas).erro, id).toBeNull();
    }
    for (const [v1, roda] of [['gravity-destroyer-ad145wd', 'gravity'], ['meteo-l-drago-lw105lf', 'meteo']] as const) {
      const erro = conferir(dados, { ...galaxy.pecas, metalWheel: roda }).erro;
      expect(erro, v1).toMatch(/que não mistura/);
      expect(erro, v1).toContain(dados.beys.get(v1)!.nome); // a v1, não a v2, por ordem de id
      // a v2 com a ponta de outro bey: mistura, recusada (a v2 só difere da v1 na face)
      const v2 = dados.beys.get(`${v1}-v2`)!;
      expect(conferir(dados, { ...v2.pecas, tip: galaxy.pecas.tip }).erro, `${v2.id} + ponta do Galaxy`).not.toBeNull();
    }
  });

  it('combo salvo igual a um bloqueado não destrava a peça dele (claude---(oficina-brecha), conferente Opus)', () => {
    const gd = dados.beys.get('gravity-destroyer-ad145wd')!;
    const comCombo = { ...dados, beys: new Map([...dados.beys, ['combo-meu-gravity', { ...gd, id: 'combo-meu-gravity' }]]) };
    expect(conferir(comCombo, { ...galaxy.pecas, metalWheel: 'gravity' }).erro).toMatch(/que não mistura/);
  });
});

describe('oficina: troca de peça', () => {
  it('ponta 4D tira o track (guarda); com ela, os tracks ficam bloqueados; ponta comum devolve o guardado', () => {
    const a = trocarPeca(dados, galaxy, 'tip', 'x-d');
    expect(a.pecas.track).toBeUndefined();
    expect(a.trackGuardado).toBe('w105');
    expect(conferir(dados, { ...a.pecas, metalWheel: 'diablo' }).erro).toMatch(/não mistura/); // claude---(oficina-regras) a X:D é do Diablo, bloqueado
    expect(pecasDisponiveis(dados, a, 'track').every((p) => p.bloqueio?.curto === 'ponta 4D: sem track')).toBe(true);
    const b = trocarPeca(dados, a, 'tip', 'rf');
    expect(b.pecas).toEqual({ ...galaxy.pecas, tip: 'rf' });
    expect(b.trackGuardado).toBeUndefined();
  });

  it('ponta comum num combo 4D sem track guardado: o track do bey de fábrica da ponta', () => {
    const fd = { pecas: { ...dados.beys.get('big-bang-pegasis-f-d')!.pecas } };
    expect(trocarPeca(dados, fd, 'tip', 'r2f').pecas.track).toBe('w105');
  });
});
