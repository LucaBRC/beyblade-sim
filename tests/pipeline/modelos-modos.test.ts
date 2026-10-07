// claude---(modos-malhas)
// O glb de cada modo com malha própria (pipeline/modelos-modos.ts): todo modo com geometriaDaRoda ou giroDaRoda de um bey com glb pronto tem
// a entrada (o nome que a visão pede é <bey>--<modo>, src/tools/visao/modelo-do-modo.ts), e cada glb do acervo entra na pilha como o de fábrica.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ACERVO } from '../../pipeline/fontes.ts';
import { gravarGlb, lerGlb, raizes } from '../../pipeline/glb.ts';
import { MODELOS_DE_MODO, girarNo } from '../../pipeline/modelos-modos.ts';
import { glbsDeModo } from '../../pipeline/modelos-modos-tabela.ts';
import { trocarMalha } from '../../pipeline/glb-transplante.ts';
import { MODELOS_PRONTOS, glbNaPilha } from '../../pipeline/modelos-prontos.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { glbsDosModos, modeloDoModo } from '../../src/tools/visao/modelo-do-modo.ts';
import { idsDosGlbs } from './exige-assets.ts';
// @ts-expect-error TS7016: electron/recursos.mjs é JavaScript sem .d.mts (como em pacote-recursos/sons.ts)
import { idsDoPacote as idsDoPacoteJs } from '../../electron/recursos.mjs';
const idsDoPacote = idsDoPacoteJs as (dados: unknown) => string[];

describe('glb de modo: a tabela casa com os modos', () => {
  it('todo modo com malha própria tem o glb; toda entrada é um modo com malha própria de um bey com glb pronto', async () => {
    const dados = await carregarDadosNode(), faltam: string[] = [], sobram: string[] = [];
    for (const [id, bey] of dados.beys) {
      for (const m of bey.modos ?? []) {
        if (modeloDoModo(dados, id, m.id) !== null && !MODELOS_DE_MODO[id]?.[m.id]) faltam.push(`${id}--${m.id}`); // claude---(modos-malhas)
      }
    }
    for (const [id, modos] of Object.entries(MODELOS_DE_MODO)) {
      for (const [m, e] of Object.entries(modos)) {
        if (modeloDoModo(dados, id, m) === null) sobram.push(`${id}--${m}`);
        if (typeof e === 'string' && !MODELOS_PRONTOS[id]) sobram.push(`${id} (glb do acervo sem glb pronto)`);
        // claude---(modos-malhas) o giro do nó é o mesmo giroDaRoda da física (o glb mostra o que o contorno usa)
        const g = dados.beys.get(id)?.modos?.find((x) => x.id === m)?.giroDaRoda as { si?: number } | undefined;
        if (typeof e !== 'string' && 'graus' in e &&
          Math.abs((g?.si ?? NaN) - (e.graus * Math.PI) / 180) > 1e-9) sobram.push(`${id}--${m} (giro ≠ giroDaRoda)`);
      }
    }
    expect(faltam).toEqual([]);
    expect(sobram).toEqual([]);
  });

  // claude---(modos-malhas) a lista que os testes do portão exigem (pela tabela) é a do pacote (electron/recursos.mjs, pelo TEM_MALHA)
  it('a lista dos glb de modo da tabela é a do TEM_MALHA dos dados', async () => {
    const dados = await carregarDadosNode();
    expect(glbsDeModo([...dados.beys.keys()]).sort()).toEqual(glbsDosModos(dados));
    expect(glbsDosModos(dados)).toContain('fang-leone-w105r2f--counter');
  });

  // claude---(modos-malhas) a lista que o app:pacote confere (electron/recursos.mjs) é a que o portão exige: tirar os modos de lá reprova
  it('idsDoPacote do electron/recursos.mjs é o idsDosGlbs do portão (beys e glb de modo)', async () => {
    const dados = await carregarDadosNode();
    expect([...idsDoPacote(dados)].sort()).toEqual(idsDosGlbs().sort());
    expect(idsDoPacote(dados)).toContain('diablo-nemesis-x-d--ub');
  });
});

describe.skipIf(!existsSync(ACERVO))('glb de modo do acervo na pilha', () => {
  for (const [id, modos] of Object.entries(MODELOS_DE_MODO)) {
    for (const [modo, rel] of Object.entries(modos)) {
      if (typeof rel !== 'string') continue; // claude---(modos-malhas) o giro de um nó sai do glb de fábrica instalado (teste abaixo)
      it(`${id}--${modo}: existe e tem os nós raiz e a translação do glb de fábrica`, () => {
        expect(existsSync(join(ACERVO, rel)), rel).toBe(true);
        const nos = raizes(lerGlb(glbNaPilha(id, rel)).json), fab = raizes(lerGlb(glbNaPilha(id)).json);
        expect([...nos.keys()].sort()).toEqual([...fab.keys()].sort());
        for (const [p, no] of nos) expect(no.translation, p).toEqual(fab.get(p)!.translation);
      });
    }
  }
});

describe('glb de modo pelo giro de um nó', () => {
  const glb = (): Buffer => Buffer.from(gravarGlb({ json: { scenes: [{ nodes: [0, 1] }], nodes: [{ name: 'mw-x', translation: [0, 0.01, 0] }, { name: 'cw-x' }],
    meshes: [], accessors: [] } as never, bin: null }));
  it('gira só o nó pedido, em y, e mantém a translação', () => {
    const r = raizes(lerGlb(girarNo(glb(), { no: 'mw-x', graus: 60 })).json);
    expect(r.get('mw-x')!.rotation!.map((x) => Number(x.toFixed(6)))).toEqual([0, 0.5, 0, Number(Math.cos(Math.PI / 6).toFixed(6))]);
    expect(r.get('mw-x')!.translation).toEqual([0, 0.01, 0]);
    expect(r.get('cw-x')!.rotation).toBeUndefined();
  });
  it('nó que falta é erro', () => { expect(() => girarNo(glb(), { no: 'mw-y', graus: 60 })).toThrow(/mw-y/); });
});

// claude---(modos-malhas) o Fang Leone W105R2F Counter: a malha do nó vem de outro glb, o material e a translação ficam os do alvo
describe('glb de modo pela troca da malha de um nó', () => {
  /** glb com o nó 'mw-x' (malha de um triângulo cujo y vai até `y`, material `mat`) e o nó 'cw-x' */
  const glb = (y: number, mat: number): Buffer => {
    const bin = Buffer.alloc(36);
    [0, 0, 0, 1, 0, 0, 0, y, 1].forEach((v, i) => bin.writeFloatLE(v, i * 4));
    return gravarGlb({ json: { scenes: [{ nodes: [0, 1] }], nodes: [{ name: 'mw-x', mesh: 0, translation: [0, 0.01, 0] }, { name: 'cw-x' }],
      meshes: [{ primitives: [{ attributes: { POSITION: 0 }, material: mat }] }], buffers: [{ byteLength: 36 }],
      bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: 36 }],
      accessors: [{ bufferView: 0, componentType: 5126, count: 3, type: 'VEC3', min: [0, 0, 0], max: [1, y, 1] }] } as never, bin });
  };
  it('a malha é a do doador; o material, a translação e o resto, os do alvo', () => {
    const r = lerGlb(trocarMalha(glb(1, 0), glb(2, 7), 'mw-x'));
    const j = r.json as unknown as { meshes: { primitives: { attributes: { POSITION: number }; material: number }[] }[]; buffers: { byteLength: number }[] };
    const no = raizes(r.json).get('mw-x')!, p = j.meshes[no.mesh!]!.primitives[0]!;
    expect(r.json.accessors[p.attributes.POSITION]!.max).toEqual([1, 2, 1]);
    expect(p.material).toBe(0);
    expect(no.translation).toEqual([0, 0.01, 0]);
    expect(j.buffers[0]!.byteLength).toBe(r.bin!.length);
    expect(r.bin!.readFloatLE(r.bin!.length - 36 + 28)).toBe(2);
  });
  it('nó que falta é erro', () => { expect(() => trocarMalha(glb(1, 0), glb(2, 0), 'cw-x')).toThrow(/cw-x/); });
});
