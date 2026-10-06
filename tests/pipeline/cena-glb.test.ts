// claude---(leva-lancador-cenario)
// Os glb de cena (lançador 3D e os 7 cenários do 3DS, pipeline/modelos-cena.ts): existem no acervo, abrem (cabeçalho glTF 2, JSON e BIN),
// têm malha, e os cenários levam a textura de cor; as medidas são as que a tela espera (raio da parede ≈ 1 m, gramado em y = 0; lançador
// com a origem no alto do bey). Pula sem o acervo. O glb instalado em public/modelos (não versionado), se existir, é cópia do acervo.
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ACERVO } from '../../pipeline/fontes.ts';
import { lerGlb } from '../../pipeline/glb.ts';
import { CENARIOS, MODELOS_CENA } from '../../pipeline/modelos-cena.ts';
import { CENARIOS_3DS } from '../../src/tools/visao/cenario/lista.ts';

const RAIZ = fileURLToPath(new URL('../../', import.meta.url));
const temAcervo = existsSync(ACERVO);
const abrir = (nome: string) => lerGlb(readFileSync(join(ACERVO, MODELOS_CENA[nome]!)));

interface Material { pbrMetallicRoughness?: { baseColorTexture?: unknown } }
interface GlbCompleto {
  materials?: Material[]; images?: unknown[]; textures?: unknown[]; meshes: { primitives: { attributes: { POSITION: number } }[] }[];
  nodes: { name?: string }[]; accessors: { min?: number[]; max?: number[] }[]
}

/** a caixa (m) de todas as malhas, pelos min/max dos acessores de posição (sem transformações: o exportador as aplicou) */
function caixa(g: GlbCompleto): { min: number[]; max: number[] } {
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (const m of g.meshes) for (const p of m.primitives) {
    const a = g.accessors[p.attributes.POSITION]!;
    for (let i = 0; i < 3; i++) { min[i] = Math.min(min[i]!, a.min![i]!); max[i] = Math.max(max[i]!, a.max![i]!); }
  }
  return { min, max };
}

describe('lista dos cenários: pipeline e tela dizem o mesmo', () => {
  it('os 7 ids, na ordem da opção da janela J, e cada um tem o glb no mapa de instalação', () => {
    expect(CENARIOS.map((c) => c.id)).toEqual(CENARIOS_3DS.map((c) => c.id));
    for (const c of CENARIOS) expect(MODELOS_CENA[c.id], c.id).toBe(`modelagem/cenarios/${c.id}.glb`);
    expect(MODELOS_CENA.lancador).toBe('modelagem/lancador/lancador.glb');
  });
});

describe.skipIf(!temAcervo)('glb do lançador', () => {
  it.skipIf(!existsSync(join(ACERVO, MODELOS_CENA.lancador!)))('abre, tem o ripper e o corpo, e a origem no alto do bey (eixo em x = z = 0)', () => {
    const { json, bin } = abrir('lancador');
    const g = json as unknown as GlbCompleto;
    expect(bin).not.toBeNull();
    const nomes = g.nodes.map((n) => n.name);
    for (const n of ['lancador', 'lancador-corpo', 'ripper', 'corpo-caixa', 'corpo-tampa', 'corpo-cabo', 'corpo-suporte']) expect(nomes, n).toContain(n);
    expect(g.meshes.length).toBe(5);
    const c = caixa(g);
    // y: do fundo das pernas do suporte (−9 mm) ao alto da caixa (+24,8 mm); x: do fundo do ripper recolhido ao anel (−30 a +209 mm); z: a empunhadura
    expect(c.min[1]! * 1000).toBeGreaterThan(-9.5); expect(c.min[1]! * 1000).toBeLessThan(-8.5);
    expect(c.max[1]! * 1000).toBeGreaterThan(24); expect(c.max[1]! * 1000).toBeLessThan(25.5);
    expect(c.max[0]! * 1000).toBeGreaterThan(205); expect(c.min[0]! * 1000).toBeLessThan(-25);
    expect(c.max[2]! * 1000).toBeGreaterThan(95); // a empunhadura pende em +z
    expect(c.min[2]! * 1000).toBeGreaterThan(-30);
    expect(g.materials!.length).toBe(3); // azul, branco e o cinza do suporte
  });
});

for (const c of CENARIOS) {
  describe.skipIf(!temAcervo || !existsSync(join(ACERVO, MODELOS_CENA[c.id]!)))(`glb do cenário ${c.id}`, () => {
    it('abre, tem malha, material com a textura de cor e imagem embutida; parede de ~1 m de raio e gramado em y = 0', () => {
      const { json, bin } = abrir(c.id);
      const g = json as unknown as GlbCompleto;
      expect(bin).not.toBeNull();
      expect(g.meshes.length).toBeGreaterThanOrEqual(2);
      expect((g.images ?? []).length).toBeGreaterThanOrEqual(2);
      expect(g.materials!.length).toBe(g.meshes.length);
      for (const m of g.materials!) expect(m.pbrMetallicRoughness?.baseColorTexture, 'material sem textura de cor').toBeDefined();
      const b = caixa(g);
      for (const i of [0, 2]) { expect(b.max[i]!).toBeGreaterThan(0.99); expect(b.max[i]!).toBeLessThan(1.2); expect(b.min[i]!).toBeLessThan(-0.99); }
      expect(b.min[1]!).toBeGreaterThan(-0.05); // o gramado em y = 0 (a parede desce no máximo 4 cm no bg4/bg5)
      expect(b.max[1]!).toBeGreaterThan(1.2); // a cúpula do céu acima da parede
    });

    it('o glb instalado em public/modelos, se existir, é a cópia do acervo', () => {
      const instalado = join(RAIZ, 'public/modelos', `${c.id}.glb`);
      if (!existsSync(instalado)) return;
      expect(readFileSync(instalado).equals(readFileSync(join(ACERVO, MODELOS_CENA[c.id]!)))).toBe(true);
    });
  });
}
