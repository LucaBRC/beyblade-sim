// claude---(modelos-glb)
// Os modelos .glb: scripts presentes, pilha igual à da física e (se já gerado) o cabeçalho e os nós do glb.
// Não exige o Blender: o glb só é conferido se existir.
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ACERVO } from '../../pipeline/fontes.ts'; // claude---(beys-lote-b)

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
    // y no mundo da roda de metal = translação do nó + faixa do POSITION: a borda em hR = 15 mm e o cubo (yMin) 0,50 mm
    // abaixo, em 14,5 mm (claude---(pilha-assento): hR da fonte = fundo da borda); topo 8,12 mm acima do cubo.
    const mw = j.nodes.find((x) => x.name === 'mw-storm')!;
    const acc = j.meshes[mw.mesh!]!.primitives.map((p) => j.accessors[p.attributes.POSITION]!);
    const y0 = Math.min(...acc.map((a) => a.min[1]!)) + (mw.translation?.[1] ?? 0);
    const y1 = Math.max(...acc.map((a) => a.max[1]!)) + (mw.translation?.[1] ?? 0);
    expect(y0).toBeCloseTo(0.0145, 5);
    expect(y1).toBeCloseTo(0.0145 + 0.0081, 4);
  });
});
