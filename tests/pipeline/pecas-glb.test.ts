// claude---(oficina-visual)
// Um glb por peça de data/parts (public/modelos/pecas/<prefixo><id>.glb), pintado: o plano cobre toda peça, nenhuma sai com o material de
// "sem cor" de reserva e o quadro do glb é o da geometria da física. O plano e o detector de cor de reserva rodam sempre; o conteúdo dos
// glb só se o `npm run pipeline:modelos` já os gerou (como modelos-glb.test.ts: não exige o Blender).
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ACERVO } from '../../pipeline/fontes.ts';
import { COR_RESERVA_LINEAR, materiaisSemCor } from '../../pipeline/glb-cor.ts';
import { faixaY, lerGlb, raizes } from '../../pipeline/glb.ts';
import type { Glb } from '../../pipeline/glb.ts';
import { TIPOS, planoDasPecas, usuariosDasPecas } from '../../pipeline/pecas-plano.ts';
import { beyNativo } from '../../src/core/peca-nativa.ts';
import { pilhaDoBey } from '../../src/content/pilha-bey.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';

const RAIZ = fileURLToPath(new URL('../../', import.meta.url));
const PASTA = join(RAIZ, 'public/modelos/pecas');
const temAcervo = existsSync(ACERVO);
const glbDe = (arquivo: string): Glb => lerGlb(readFileSync(join(PASTA, `${arquivo}.glb`)));

describe.skipIf(!temAcervo)('plano dos glb de peça', () => {
  it('cobre toda peça de data/parts, com nome único e o nativo da tabela', async () => {
    const dados = await carregarDadosNode();
    const plano = planoDasPecas();
    const total = TIPOS.reduce(
      (s, t) => s + dados[{ face: 'faces', clearWheel: 'clearWheels', metalWheel: 'metalWheels', track: 'tracks', tip: 'tips' }[t.encaixe] as 'faces'].size, 0
    );
    expect(plano.length).toBe(total);
    expect(new Set(plano.map((p) => p.arquivo)).size).toBe(total);
    const usuarios = usuariosDasPecas();
    for (const p of plano) {
      expect(p.nativo, p.arquivo).toBe(beyNativo(p.encaixe, p.id, usuarios.get(`${p.encaixe}:${p.id}`) ?? []));
      expect(p.geometria, p.arquivo).toBe(p.arquivo); // nó do glb = id da geometria = prefixo + id da peça
    }
  });

  it('as peças sem bey de fábrica existem (a Oficina as mostra) e não têm nativo', () => {
    const soltas = planoDasPecas().filter((p) => p.nativo === undefined).map((p) => p.arquivo);
    expect(soltas.length).toBeGreaterThan(0);
    // claude---(juntar-6) o Herculeo e o Cyclone ganharam o bey 105F: saem das soltas; claude---(combos-extras) a Cyber ganhou o Cyber Pegasus 105F: sai das
    // soltas
    for (const s of ['mw-clay', 'tr-s130', 'bo-sf'])
      expect(soltas, s).toContain(s);
  });
});

describe('cor de reserva', () => {
  const glb = (materiais: object[]): Glb => (
    { json: { scenes: [], nodes: [], meshes: [], accessors: [], materials: materiais } as unknown as Glb['json'], bin: null }
  );
  it('acha o material sem textura com a COR_PADRAO do materiais.py e deixa passar o pintado', () => {
    const reserva = { name: 'reserva', pbrMetallicRoughness: { baseColorFactor: [...COR_RESERVA_LINEAR, 1] } };
    const pintado = { name: 'pintado', pbrMetallicRoughness: { baseColorFactor: [0.2, 0.01, 0.01, 1] } };
    const comTextura = { name: 'adesivo', pbrMetallicRoughness: { baseColorTexture: { index: 0 }, baseColorFactor: [...COR_RESERVA_LINEAR, 1] } };
    expect(materiaisSemCor(glb([reserva, pintado, comTextura]))).toEqual(['reserva']);
  });
});

describe.skipIf(!existsSync(PASTA))('glb gerados das peças', () => {
  it('toda peça de data/parts tem glb, com a raiz da geometria e nenhum material de reserva', () => {
    const faltam: string[] = [], semCor: string[] = [], semRaiz: string[] = [];
    for (const p of planoDasPecas()) {
      if (!existsSync(join(PASTA, `${p.arquivo}.glb`))) { faltam.push(p.arquivo); continue; }
      const g = glbDe(p.arquivo);
      if (!raizes(g.json).has(p.geometria)) semRaiz.push(p.arquivo);
      if (materiaisSemCor(g).length > 0) semCor.push(p.arquivo);
    }
    expect(faltam, 'sem glb (npm run pipeline:modelos)').toEqual([]);
    expect(semRaiz, 'sem a raiz com o id da geometria').toEqual([]);
    expect(semCor, 'material de reserva (sem cor)').toEqual([]);
  });

  it('a peça solta sai com cor e as 12 de hoje não são disco: têm malha', () => {
    for (const p of planoDasPecas().filter((x) => x.nativo === undefined)) {
      const g = glbDe(p.arquivo);
      expect(g.json.meshes.length, p.arquivo).toBeGreaterThan(0);
      expect(((g.json.materials as unknown[] | undefined) ?? []).length, p.arquivo).toBeGreaterThan(0);
    }
  });
});

describe.skipIf(!existsSync(PASTA) || !existsSync(join(RAIZ, 'public/modelos/rock-leone-145wb.glb')) || !temAcervo)('quadro do glb da peça', () => {
  /** o fundo (y mínimo, m) do nó da peça no glb do bey, já com a translação da pilha dele */
  const fundoNoBey = (bey: string, geometria: string): number => {
    const g = lerGlb(readFileSync(join(RAIZ, `public/modelos/${bey}.glb`)));
    const no = raizes(g.json).get(geometria)!;
    return (no.translation?.[1] ?? 0) + faixaY(g.json, no)[0];
  };
  const NA_PILHA = { face: 'face', clearWheel: 'clearWheel', metalWheel: 'roda', track: 'track', tip: 'ponta' } as const;

  it('fundo do glb da peça + pilha do bey nativo = fundo do nó no glb do bey (blender, baseNoZero, escala e glb pronto)', async () => {
    const dados = await carregarDadosNode();
    const plano = planoDasPecas();
    // tr-145: dump pelo Blender; mw-gravity: baseNoZero; bo-f-d: pronto com escala; cw-cygnus e fo-cetus: glb pronto do dono
    for (const arquivo of ['tr-145', 'mw-gravity', 'bo-f-d', 'cw-cygnus', 'fo-cetus']) {
      const p = plano.find((x) => x.arquivo === arquivo)!;
      expect(p.nativo, arquivo).toBeDefined();
      const noPeca = raizes(glbDe(arquivo).json).get(p.geometria)!;
      expect(noPeca.translation?.[1] ?? 0, `${arquivo}: nó na origem`).toBe(0);
      const fundoPeca = faixaY(glbDe(arquivo).json, noPeca)[0];
      const pilha = pilhaDoBey(p.nativo!, dados)[NA_PILHA[p.encaixe]]!;
      expect(fundoPeca + pilha, arquivo).toBeCloseTo(fundoNoBey(p.nativo!, p.geometria), 5); // 5 casas: diferença < 5 µm
    }
  });
});
