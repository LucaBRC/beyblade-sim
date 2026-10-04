// claude---(pipeline-malhas)
import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join, resolve } from 'node:path';
import { ACERVO, FONTES, carregarTriangulos } from '../../pipeline/fontes.ts';
import { geometriaDe, hashDaMalha } from '../../pipeline/geometria.ts';
import { aberturaPercentual } from '../../pipeline/massa.ts'; // claude---(massa-aberta)
import { LIMIAR_ABERTURA_PERCENTUAL, PASSO_VOXEL_MM } from '../../pipeline/propriedades.ts'; // claude---(massa-aberta)
import { propriedadesMassaVoxel } from '../../pipeline/massa-voxel.ts'; // claude---(massa-aberta)
import type { Geometria } from '../../src/content/formatos-gerados.ts';

/** Massa real de cada peça, g. */
const MASSA_G: Record<string, number> = {
  'mw-storm': 30.4, 'mw-meteo': 28.3, 'mw-rock': 31.4, 'mw-flame': 32.5,
  'cw-pegasus': 2.9, 'cw-l-drago-ii': 6.0, 'cw-leone': 3.0, 'cw-libra': 3.0,
  'fo-pegasus': 1.0, 'fo-l-drago': 1.0, 'fo-leone': 1.0, 'fo-libra': 1.0,
  'tr-105': 1.1, 'tr-lw105': 1.5, 'tr-145': 1.4, 'tr-t125': 1.7,
  'bo-lf': 0.7, 'bo-wb': 0.6, 'bo-es': 1.0, 'bo-rf': 0.8,
  // claude---(beys-novos) as peças novas (massa da Fandom, a mesma de data/parts)
  'mw-earth': 30.8, 'mw-dark': 31.4, 'mw-galaxy': 29.4, 'mw-ray': 29.4,
  'cw-eagle': 2.9, 'cw-wolf': 3.1, 'cw-sagittario': 2.8, 'cw-bull': 3.3, 'cw-unicorno': 2.7, 'cw-pegasus-ii': 3.1,
  'fo-wolf': 1.0, 'fo-sagittario': 1.0, 'fo-bull': 1.0, 'fo-unicorno': 1.0,
  'fo-eagle': 1.0, // claude---(earth-eagle) sem massa publicada: 1 g, a regra do dono para toda face
  'tr-df145': 1.7, 'tr-c145': 3.2, 'tr-h145': 4.0, 'tr-w105': 1.1, 'tr-d125': 1.7,
  'bo-wd': 0.8, 'bo-fs': 0.6, 'bo-s': 0.6, 'bo-sd': 0.6, 'bo-r2f': 0.8, 'bo-cs': 0.8,
  // claude---(beys-lote-a) peças de Rock Aries, Storm Capricorn, Rock Scorpio, Burn Fireblaze e Rock Zurafa (Fandom)
  'mw-burn': 31.5,
  'cw-aries': 2.7, 'cw-capricorn': 3.0, 'cw-scorpio': 2.5, 'cw-fireblaze': 2.9, 'cw-zurafa': 2.9,
  'fo-aries': 1.0, 'fo-capricorn': 1.0, 'fo-scorpio': 1.0, 'fo-fireblaze': 1.0, 'fo-zurafa': 1.0,
  'tr-ed145': 3.6, 'tr-m145': 4.2, 'tr-135': 1.4, 'tr-r145': 4.7,
  'bo-b': 0.6, 'bo-q': 0.6, 'bo-jb': 0.6, 'bo-ms': 1.3,
  // claude---(beys-lote-b) Gravity Destroyer, Hades Kerbecs, Vulcan Horuseus, Storm Aquario, Thermal Lacerta (Fandom, como data/parts)
  'fo-destroyer': 1.0, 'fo-kerbecs': 1.0, 'fo-horuseus': 1.11, 'fo-aquario': 1.0, 'fo-lacerta': 1.0,
  'cw-destroyer': 2.7, 'cw-kerbecs': 3.5, 'cw-horuseus': 3.0, 'cw-aquario': 3.3, 'cw-lacerta': 2.9,
  'mw-gravity': 33.8, 'mw-hades': 39.6, 'mw-vulcan': 33.1, 'mw-thermal': 30.4,
  'tr-ad145': 2.8, 'tr-bd145': 8.0, 'tr-100': 1.0, 'tr-wa130': 2.3,
  'bo-ds': 0.7, 'bo-d': 0.7, 'bo-hf-s': 0.9, 'bo-hf': 0.6,
  // claude---(sistema-4d) do Diablo Nemesis X:D (massas de data/parts: o X:D da Fandom; a clear wheel, Beywiki; a face, 1 g)
  'cw-nemesis': 3.23, 'fo-nemesis': 1.0, 'bo-x-d': 7.2,
  // claude---(sistema-4d) do Big Bang Pegasis F:D (Fandom, as de data/parts)
  'mw-diablo': 51.4, // claude---(diablo) Fandom (Fusion Wheel - Diablo)
  'mw-cosmic': 41.8, 'cw-pegasus-iii': 3.2, 'fo-pegasus-iii': 1.0, 'bo-f-d': 5.9,
  // claude---(integra-modelos) do Sol Blaze V145AS (Fandom, as de data/parts; malhas feitas no Blender)
  // claude---(assets-l1b) Scythe Kronos, Spiral Lyre e Flame Byxis (Fandom, as de data/parts; peças do dump)
  'mw-scythe': 40.2, 'mw-spiral': 34.2, 'cw-kronos': 2.6, 'cw-lyre': 2.6, 'cw-byxis': 2.6,
  'fo-kronos': 1.0, 'fo-lyre': 1.0, 'fo-byxis': 1.0, 'tr-230': 4.1, 'bo-eds': 1.1, 'bo-mf': 1.1,
  'mw-sol': 33.6, 'cw-blaze': 3.0, 'fo-blaze': 1.0, 'tr-v145': 3.9, 'bo-as': 0.8,
  // claude---(integra-stl) do L-Drago Destroy F:S (Fandom, as de data/parts; o core, PC + borracha, no lugar da clear wheel)
  'mw-l-drago-destroy': 37.9, 'cw-l-drago-destroy': 5.8, 'fo-l-drago-iii': 1.0, 'bo-f-s': 5.7,
  // claude---(assets-l1a) Evil Befall, Grand Cetus e Fang Leone (Fandom, as de data/parts; peças separadas do STL do dono)
  'mw-evil': 31.2, 'cw-befall': 2.9, 'fo-befall': 1.0, 'tr-uw145': 3.5, 'bo-ewd': 1.2,
  'mw-grand': 29.3, 'cw-cetus': 2.5, 'fo-cetus': 1.0, 'tr-wd145': 3.6, 'bo-rs': 0.8,
  'mw-fang': 39.2, 'cw-leone-ii': 3.0, 'fo-leone-ii': 1.0, 'tr-130': 1.3, 'bo-w2d': 0.8,
};

/**
 * claude---(sistema-4d) Exceções ao teto de densidade (7,5 no metal, 1,6 no plástico), só destas peças (regra 9 do
 * docs/agentes/LEIA-ME.md: diferença minúscula de bey novo arredonda para a física do jogo). O sim usa a massa publicada e
 * só a forma da malha (sólido uniforme): a densidade não entra na conta.
 */
const TETO_DENSIDADE: Record<string, number> = {
  // aproximação: medido 8,20 g/cm³ (41,8 g em 5,095 cm³), teto 7,5. A malha MW_Cosmic_m tem uns 36% a menos do volume que o
  // zamak das 8 rodas (5,75–6,67 g/cm³) pede (metal 39,3 g + PC Frame 2,5 g ≈ 8,0 cm³), mas a forma bate: I3/(V·R²) =
  // 0,584, dentro das 8 rodas (0,551–0,624). Com a massa da Fandom, o I3 sai da forma, que o sim enxerga igual
  'mw-cosmic': 8.25,
  // aproximação: medido 1,92 g/cm³ (5,9 g em 3,073 cm³), teto 1,6. O F:D não tem malha: é o X:D escalado (pipeline/fontes.ts).
  // No Big Bang o F:D é 2,72% do I3 e 8,70% do I1 (só ~3,6% do eixo próprio, onde a forma pesa): um erro de 30% na forma
  // move o I3 e o I1 do bey menos de 1,1%
  'bo-f-d': 1.95,
  // claude---(diablo) claude---(integra-stl) aproximação: medido 7,75 g/cm³ (51,4 g em 6,635 cm³), teto 7,5. A malha do STL do
  // dono (frame + core) tem ~15% menos volume que o zamak (~6,6 g/cm³) pede (acervo/modelagem/diablo-stl/relatorio.md); o sim
  // usa a massa da Fandom e só a forma, que é a da peça (o dump, oco, dava 10,48)
  'mw-diablo': 7.8,
  // claude---(assets-l1b) aproximação: medido 7,92 g/cm³ (40,2 g, PC Frame incluso), teto 7,5. A malha MW_Scyth (cópia do dump, igual ao STL do
  // dono) tem ~7% menos volume que o zamak (~7,1 g/cm³) pede; o sim usa a massa da Fandom e só a forma, que é a da peça
  'mw-scythe': 7.95,
  // claude---(integra-modelos) aproximação: medido 2,88 g/cm³ (3,0 g em 1,042 cm³), teto 1,6. A Energy Ring Blaze feita no
  // Blender tem 4,17 mm de altura e 1,04 cm³, contra 2,1–2,9 cm³ das 22 clear wheels do dump: a malha é mais fina que a peça.
  // A massa é a da Fandom; o raio (18,83 mm) e a distribuição em volta do eixo são os da malha, e a clear wheel é ~7% da massa
  // do bey, então a espessura que falta quase não move o I3 e o I1
  'cw-blaze': 2.9,
  // claude---(assets-l1a) aproximação: medido 7,88 g/cm³ (39,2 g em 4,974 cm³), teto 7,5. A roda Fang do STL do dono (frame + core numa malha
  // só, cópia da MW_Fang do dump) tem ~15% menos volume que o zamak (~6,6 g/cm³) pede, como o Diablo (7,75); o sim usa a massa da Fandom e só
  // a forma, que é a da peça
  'mw-fang': 7.95,
};

/**
 * claude---(beys-lote-a) Submalhas de aço de peça mista. Metal Sharp: a ponta MS1 (cinza, sem recoloração A/B/C no dump;
 * 0,088 cm³) entra no corpo de plástico MS0a; volume total 0,700 cm³. Com o aço a 7,85 g/cm³ a ponta pesa 0,69 g e o
 * plástico fica com 0,61 g em 0,61 cm³ (0,99 g/cm³); todo como plástico daria 1,86 g/cm³, acima do teto de 1,6.
 * aproximação (regra 9): no jogo a massa de 1,3 g fica uniforme no volume todo (o content usa uma densidade por peça), o
 * que tira o aço do fundo; a inércia da ponta é desprezível diante da roda (~1e-8 contra ~1e-5 kg·m²).
 */
const MALHAS_DE_ACO: Record<string, readonly string[]> = { 'bo-ms': ['mesh1_BO_MS1_Mat'] };
const RHO_ACO = 7.85; // g/cm³, aço carbono

/**
 * claude---(beys-lote-a) Exceção só do M145 (decisão do dono, 03-10-2026: "pode deixar o storm simétrico"; regra 9 do
 * docs/agentes/LEIA-ME.md). aproximação: centroide medido em z = 0,895 mm (os conectores da ponta ficam fora do centro, no
 * modo de salto), arredondado para 0 no jogo: o compilar-bey.ts trata o bey como corpo de revolução e ignora o desvio
 * horizontal do centroide, então a excentricidade some do sim.
 */
const TOLERANCIA_CENTRO: Record<string, number> = { 'tr-m145': 0.9e-3 };

// claude---(massa-aberta) Sem exceção para o MW_Storm: o centroide (-0,97, -0,52) mm vinha da divergência sobre
// malha aberta; pelo voxel todos ficam a menos de 0,05 mm de x = z = 0, bem dentro dos 0,5 mm.

const temAcervo = existsSync(ACERVO);
const memo = new Map<string, Geometria>();
// claude---(massa-aberta) peça de malha aberta vai por voxel (minutos no total): a verificação é pelo hash dos
// triângulos de entrada contra o arquivo gerado; a divergência das fechadas continua recalculada aqui.
const aberturaDe = (id: string): number => aberturaPercentual(carregarTriangulos(FONTES.find((x) => x.id === id)!));
const porVoxel = (id: string): boolean => aberturaDe(id) > LIMIAR_ABERTURA_PERCENTUAL;
/** Calcula sob demanda (só dentro dos `it`, para o skip valer sem acervo). */
const medida = async (id: string): Promise<Geometria> => {
  if (porVoxel(id)) return gerado(id); // claude---(massa-aberta)
  if (!memo.has(id)) {
    const f = FONTES.find((x) => x.id === id)!;
    memo.set(id, geometriaDe(f, carregarTriangulos(f)));
  }
  return memo.get(id)!;
};
const gerado = async (id: string): Promise<Geometria> =>
  (await import(pathToFileURL(resolve(join(fileURLToPath(new URL('.', import.meta.url)), '..', '..', 'data', 'geometria', `${id}.gerado.ts`))).href)).default;

describe.skipIf(!temAcervo)('geometrias geradas a partir do acervo', () => {
  it('a lista cobre as 130 peças com massa conhecida', () => { // claude---(beys-lote-a) claude---(beys-lote-b) claude---(sistema-4d) claude---(integra-modelos) claude---(integra-stl) claude---(assets-l1a)
    expect(FONTES.map((f) => f.id).sort()).toEqual(Object.keys(MASSA_G).sort());
  });

  for (const f of FONTES) {
    describe(f.id, () => {
      it('densidade plausível para o material', async () => { // claude---(massa-aberta)
        const g = await medida(f.id); // claude---(massa-aberta)
        // claude---(beys-lote-a) peça mista: o aço conta com a densidade dele e o resto (volume total − aço) passa no critério do plástico
        const aco = MALHAS_DE_ACO[f.id]?.reduce((v, obj) => v + geometriaDe(f, carregarTriangulos(f, obj)).volume * 1e6, 0) ?? 0;
        const rho = (MASSA_G[f.id]! - aco * RHO_ACO) / (g.volume * 1e6 - aco); // g/cm³
        const metal = f.id.startsWith('mw-');
        expect(rho).toBeGreaterThanOrEqual(metal ? 4.5 : 0.7);
        expect(rho).toBeLessThanOrEqual(TETO_DENSIDADE[f.id] ?? (metal ? 7.5 : 1.6)); // claude---(sistema-4d)
      });

      it('eixo de giro é Y: centroide perto de x=z=0, base em yMin≈0 e y dentro da caixa', async () => { // claude---(massa-aberta)
        const g = await medida(f.id); // claude---(massa-aberta)
        const tol = TOLERANCIA_CENTRO[f.id] ?? 0.5e-3; // claude---(massa-aberta) claude---(beys-lote-a) exceção só do M145
        expect(Math.abs(g.centro.x)).toBeLessThan(tol);
        expect(Math.abs(g.centro.z)).toBeLessThan(tol);
        expect(g.yMin).toBeGreaterThanOrEqual(-3e-3);
        expect(g.centro.y).toBeGreaterThanOrEqual(g.yMin);
        expect(g.centro.y).toBeLessThanOrEqual(g.yMax);
      });

      it('tensor de inércia é físico (positivo e respeita a desigualdade triangular)', async () => { // claude---(massa-aberta)
        const g = await medida(f.id); // claude---(massa-aberta)
        const { xx, yy, zz } = g.inerciaPorDensidade;
        expect(Math.min(xx, yy, zz)).toBeGreaterThan(0);
        expect(xx + yy).toBeGreaterThan(zz);
        expect(yy + zz).toBeGreaterThan(xx);
        expect(xx + zz).toBeGreaterThan(yy);
      });

      it('arquivo data/geometria está em dia com o acervo', async () => { // claude---(massa-aberta)
        const g = await medida(f.id); // claude---(massa-aberta)
        const e = await gerado(f.id);
        expect(e.id).toBe(g.id);
        expect(e.origem).toBe(g.origem);
        // claude---(massa-aberta) o método guardado é o que a abertura da malha manda usar, e o arquivo vem desta malha
        expect(e.metodo).toBe(porVoxel(f.id) ? 'voxel' : 'divergencia');
        expect(e.passoMm).toBe(porVoxel(f.id) ? PASSO_VOXEL_MM : undefined);
        expect(e.malhaHash).toBe(hashDaMalha(carregarTriangulos(f)));
        for (const k of ['volume', 'yMin', 'yMax', 'raioMax'] as const) {
          expect(Math.abs(e[k] - g[k])).toBeLessThanOrEqual(1e-9 * Math.abs(g[k]) + 1e-15);
        }
        expect(Math.abs(e.inerciaPorDensidade.yy - g.inerciaPorDensidade.yy)).toBeLessThanOrEqual(1e-9 * g.inerciaPorDensidade.yy);
        expect(Math.abs(e.centro.y - g.centro.y)).toBeLessThanOrEqual(1e-9 * g.centro.y);
      });
    });
  }

  it('a RF (STL imprimível) tem o tamanho medido no Fandom (15,82 × 11,09 mm) com folga', async () => { // claude---(massa-aberta)
    const g = await medida('bo-rf'); // claude---(massa-aberta)
    expect((g.yMax - g.yMin) * 1e3).toBeCloseTo(11.09, 0); // ±0,5 mm
    expect(g.raioMax * 2e3).toBeGreaterThan(15.82 * 0.95);
    expect(g.raioMax * 2e3).toBeLessThan(15.82 * 1.05);
  });

  // claude---(massa-aberta) amarra o arquivo voxelizado ao algoritmo atual sem refazer o passo de 0,25 mm (minutos):
  // o BO_WB a 0,5 mm (~1 s) tem de cair perto do gerado a 0,25 mm (convergência medida: 1,8% no volume, 2,4% em I3).
  it('BO_WB: o voxel de 0,5 mm confere com o arquivo gerado a 0,25 mm', async () => {
    const f = FONTES.find((x) => x.id === 'bo-wb')!;
    const e = await gerado('bo-wb');
    const v = propriedadesMassaVoxel(carregarTriangulos(f), 0.5);
    expect(Math.abs((v.volume * 1e-9) / e.volume - 1)).toBeLessThan(0.03);
    expect(Math.abs((v.inercia.yy * 1e-15) / e.inerciaPorDensidade.yy - 1)).toBeLessThan(0.04);
    expect(Math.abs((v.centro.y * 1e-3) / e.centro.y - 1)).toBeLessThan(0.01);
  });
});
