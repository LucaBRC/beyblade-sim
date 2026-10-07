// claude---(leva-lancador-cenario)
// claude---(testes-camadas) L2 (pesada): lê o acervo; roda por npm run testes:pesados e pelo portão, não no vitest comum (vite.config.ts).
// A lista dos cenários (pipeline × tela, sem abrir glb) está no cena-glb.test.ts, da camada comum.
// Os glb de cena (lançador 3D e os 7 cenários do 3DS, pipeline/modelos-cena.ts): existem no acervo, abrem (cabeçalho glTF 2, JSON e BIN),
// têm malha, e os cenários levam a textura de cor; as medidas são as que a tela espera (raio da parede ≈ 1 m, gramado em y = 0; lançador
// com a origem no alto do bey). Pula sem o acervo. O glb instalado em public/modelos (não versionado), se existir, é cópia do acervo.
import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ACERVO } from '../../pipeline/fontes.ts';
import { lerGlb } from '../../pipeline/glb.ts';
import { CENARIOS, MODELOS_CENA } from '../../pipeline/modelos-cena.ts';
import { ausentes, describeAssets, itAssets } from './exige-assets.ts'; // claude---(testes-camadas)

const RAIZ = fileURLToPath(new URL('../../', import.meta.url));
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

describeAssets('glb do lançador', ausentes(ACERVO), () => {
  itAssets('abre, tem o ripper e o corpo, e a origem no alto do bey (eixo em x = z = 0)', ausentes(join(ACERVO, MODELOS_CENA.lancador!)), () => {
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
  describeAssets(`glb do cenário ${c.id}`, ausentes(ACERVO, join(ACERVO, MODELOS_CENA[c.id]!)), () => {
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

    // claude---(slot-teste) antes, um return calado quando o glb não estava instalado passava sem conferir nada.
    // O glb de cenário está fora do pacote (recursosObrigatorios): é opcional, e sem ele o teste pula com o motivo impresso (sob o portão), e não falha.
    const instalado = join(RAIZ, 'public/modelos', `${c.id}.glb`);
    itAssets('o glb instalado em public/modelos, se existir, é a cópia do acervo', ausentes(instalado), () => {
      expect(readFileSync(instalado).equals(readFileSync(join(ACERVO, MODELOS_CENA[c.id]!)))).toBe(true);
    });
  });
}
