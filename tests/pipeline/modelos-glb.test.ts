// claude---(modelos-glb)
// Os modelos .glb: scripts presentes, pilha igual à da física e (se já gerado) o cabeçalho e os nós do glb.
// Não exige o Blender: o glb só é conferido se existir.
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ACERVO } from '../../pipeline/fontes.ts';
import { manifestoDoBey, idsDosBeys } from '../../pipeline/manifesto-bey.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { resolver } from '../../src/content/carregar.ts';

const RAIZ = fileURLToPath(new URL('../../', import.meta.url));
const temAcervo = existsSync(ACERVO);
const GLB = join(RAIZ, 'public/modelos/storm-pegasus-105rf.glb');

describe('scripts dos modelos', () => {
  it('os scripts, o npm script e o .gitignore existem', () => {
    for (const f of ['pipeline/blender/montar-bey.py', 'pipeline/blender/materiais.py', 'pipeline/blender/render-bey.py', 'pipeline/gerar-modelos.ts']) {
      expect(existsSync(join(RAIZ, f)), f).toBe(true);
    }
    const pkg = JSON.parse(readFileSync(join(RAIZ, 'package.json'), 'utf8')) as { scripts: Record<string, string> };
    expect(pkg.scripts['pipeline:modelos']).toMatch(/gerar-modelos\.ts/);
    expect(readFileSync(join(RAIZ, '.gitignore'), 'utf8')).toMatch(/^public\/modelos\/$/m);
  });
});

describe.skipIf(!temAcervo)('manifesto: a pilha é a da física', () => {
  it('as 5 peças, na ordem e na altura de compilar-bey.ts, para os 4 beys', async () => {
    const dados = await carregarDadosNode();
    const ids = idsDosBeys();
    expect([...ids].sort()).toEqual(['flame-libra-t125es', 'meteo-l-drago-lw105lf', 'rock-leone-145wb', 'storm-pegasus-105rf']);
    for (const id of ids) {
      const bey = dados.beys.get(id)!;
      const g = (tipo: 'tips' | 'tracks' | 'metalWheels' | 'clearWheels' | 'faces', pid: string) => {
        const peca = dados[tipo].get(pid)!;
        return { id: peca.geometria, geo: dados.geometrias.get(peca.geometria)! };
      };
      const p = bey.pecas;
      const ponta = g('tips', p.tip), track = g('tracks', p.track), mw = g('metalWheels', p.metalWheel);
      const cw = g('clearWheels', p.clearWheel), face = g('faces', p.face);
      const hR = resolver(bey.alturaDaRoda, `${id}.alturaDaRoda`, dados.tuning);
      const mwTopo = hR + (mw.geo.yMax - mw.geo.yMin);
      const cwTopo = mwTopo + (cw.geo.yMax - cw.geo.yMin) / 2;
      const esperado = [
        [ponta.id, -ponta.geo.yMin], [track.id, hR - track.geo.yMax], [mw.id, hR - mw.geo.yMin],
        [cw.id, mwTopo - (cw.geo.yMin + cw.geo.yMax) / 2], [face.id, cwTopo - face.geo.yMax],
      ] as const;
      const m = manifestoDoBey(id);
      expect(m.pecas.map((x) => x.id)).toEqual(esperado.map((e) => e[0]));
      m.pecas.forEach((x, i) => expect(x.dyM, `${id} ${x.id}`).toBeCloseTo(esperado[i]![1], 6));
    }
  });
});

describe('glb gerado', () => {
  it.skipIf(!existsSync(GLB))('cabeçalho glTF binário válido, 5 nós nomeados e pilha em metros', () => {
    const b = readFileSync(GLB);
    expect(b.toString('latin1', 0, 4)).toBe('glTF');
    expect(b.readUInt32LE(4)).toBe(2);
    expect(b.readUInt32LE(8)).toBe(statSync(GLB).size);
    const n = b.readUInt32LE(12);
    expect(b.readUInt32LE(16)).toBe(0x4e4f534a); // 'JSON'
    const j = JSON.parse(b.toString('utf8', 20, 20 + n)) as {
      nodes: { name: string; mesh?: number; translation?: number[] }[];
      meshes: { primitives: { attributes: { POSITION: number } }[] }[];
      accessors: { min: number[]; max: number[] }[];
    };
    expect(j.nodes.map((x) => x.name).sort()).toEqual(['bo-rf', 'cw-pegasus', 'fo-pegasus', 'mw-storm', 'tr-105']);
    // y no mundo da roda de metal = translação do nó + faixa do POSITION: base em hR = 15 mm, topo 8,12 mm acima.
    const mw = j.nodes.find((x) => x.name === 'mw-storm')!;
    const acc = j.meshes[mw.mesh!]!.primitives.map((p) => j.accessors[p.attributes.POSITION]!);
    const y0 = Math.min(...acc.map((a) => a.min[1]!)) + (mw.translation?.[1] ?? 0);
    const y1 = Math.max(...acc.map((a) => a.max[1]!)) + (mw.translation?.[1] ?? 0);
    expect(y0).toBeCloseTo(0.015, 5);
    expect(y1).toBeCloseTo(0.015 + 0.0081, 4);
  });
});
