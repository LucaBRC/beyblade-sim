// claude---(testes-camadas) L2 (pesada): manifesto da pilha para todos os beys (acervo) e o glb instalado em public/modelos.
// L2: não roda no vitest comum (vite.config.ts exclui *.pesado.test.ts); roda por npm run testes:pesados e pelo portão. Scripts presentes: modelos-glb.test.ts.
// Falta de recurso: pula; com PORTAO_EXIGE_ASSETS=1 (o portão) falha, listando o que falta (exige-assets.ts).
// claude---(modelos-glb)
// Os modelos .glb: pilha igual à da física e (se já gerado) o cabeçalho e os nós do glb.
// Não exige o Blender: o glb só é conferido se existir (ou falha, com PORTAO_EXIGE_ASSETS=1).
import { describe, it, expect } from 'vitest';
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ACERVO, FONTES, carregarTriangulos, deslocamentoYMm } from '../../pipeline/fontes.ts'; // claude---(beys-lote-b)
import { limites } from '../../pipeline/malha.ts'; // claude---(beys-lote-b)
import { manifestoDoBey, idsDosBeys } from '../../pipeline/manifesto-bey.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { pilhaDoBey } from '../../src/content/pilha-bey.ts'; // claude---(pilha-assento)
import { ausentes, describeAssets, itAssets } from './exige-assets.ts';

const RAIZ = fileURLToPath(new URL('../../', import.meta.url));
const GLB = join(RAIZ, 'public/modelos/storm-pegasus-105rf.glb');

describeAssets('manifesto: a pilha é a da física', ausentes(ACERVO), () => {
  // claude---(pilha-assento) a altura esperada é a da pilha do content (pilhaDoBey), a mesma que compilarBey usa
  // claude---(juntar-6) claude---(leva-dump-combos) // claude---(integra-modelos) claude---(integra-stl) 24 // claude---(beys-lote-a) claude---(beys-lote-b)
  // claude---(sistema-4d)
  it('as 5 peças (4 no fundo 4D), na ordem e na altura de compilar-bey.ts, para todos os beys', async () => {
    const dados = await carregarDadosNode();
    const ids = idsDosBeys();
    // claude---(testes-invariantes) o manifesto tem um bey por arquivo de data/beys, nem um a mais nem a menos (era uma lista de ids por leva)
    expect([...ids].sort()).toEqual([...dados.beys.keys()].sort());
    for (const id of ids) {
      const bey = dados.beys.get(id)!;
      const g = (tipo: 'tips' | 'tracks' | 'metalWheels' | 'clearWheels' | 'faces', pid: string) => {
        const peca = dados[tipo].get(pid)!;
        return { id: peca.geometria, geo: dados.geometrias.get(peca.geometria)! };
      };
      const p = bey.pecas;
      const dy = pilhaDoBey(id, dados);
      const esperado: (readonly [string, number])[] = [ // claude---(sistema-4d) fundo 4D: sem o track
        [g('tips', p.tip).id, dy.ponta], ...(p.track !== undefined ? [[g('tracks', p.track).id, dy.track!] as const] : []),
        [g('metalWheels', p.metalWheel).id, dy.roda], [g('clearWheels', p.clearWheel).id, dy.clearWheel], [g('faces', p.face).id, dy.face],
      ];
      const m = manifestoDoBey(id);
      expect(m.pecas.map((x) => x.id)).toEqual(esperado.map((e) => e[0]));
      // claude---(beys-lote-b) o Blender abre o OBJ cru: a fonte com baseNoZero leva a translação dela no dyM
      const desloc = (pid: string): number => deslocamentoYMm(FONTES.find((f) => f.id === pid)!) / 1000;
      m.pecas.forEach((x, i) => expect(x.dyM, `${id} ${x.id}`).toBeCloseTo(esperado[i]![1] + desloc(x.id), 6));
    }
    // claude---(testes-camadas) timeout só deste teste: ~90 s sozinho (--maxWorkers=2), 126 s com outros agentes testando; os 120 s do config não dão folga
  }, 300_000);

  // claude---(beys-lote-b) a translação só em y do MW_Gravity não mexe nas outras peças nem em x e z
  // claude---(integra-assets)
  it('baseNoZero: o mw-gravity e os dumps do acervo; yMin vai a 0, x e z ficam; as outras fontes saem idênticas ao arquivo cru', () => {
    const base = FONTES.filter((f) => f.baseNoZero).map((f) => f.id);
    expect(base).toContain('mw-gravity');
    for (const id of base) expect(id === 'mw-gravity' || FONTES.find((f) => f.id === id)!.origem.startsWith('dump-3ds/'), id).toBe(true);
    for (const f of FONTES.filter((x) => !x.baseNoZero)) expect(deslocamentoYMm(f), f.id).toBe(0);
    const g = FONTES.find((f) => f.id === 'mw-gravity')!;
    const cru = carregarTriangulos({ id: g.id, origem: g.origem });
    const pronto = carregarTriangulos(g);
    expect(deslocamentoYMm(g)).toBeCloseTo(3.0556, 4); // MW_Gravity: yMin −3,0556 mm na pose do dump
    expect(limites(pronto).min[1]).toBeCloseTo(0, 12);
    expect(pronto).toHaveLength(cru.length);
    for (let i = 0; i < cru.length; i += 3) {
      expect(pronto[i]).toBe(cru[i]);
      expect(pronto[i + 2]).toBe(cru[i + 2]);
    }
    expect(manifestoDoBey('gravity-destroyer-ad145wd').pecas.find((p) => p.id === 'mw-gravity')!.recentrar).toBe(false);
  });
});

// claude---(modelos-novos) o F:D é a malha do X:D escalada só na física: o manifesto leva a escala para o Blender
describeAssets('manifesto: escala do F:D', ausentes(ACERVO), () => {
  it('só o bo-f-d tem escala (27,78 mm de largura, 21,18 de altura) e não é recentrado', () => {
    const fd = manifestoDoBey('big-bang-pegasis-f-d').pecas.find((p) => p.id === 'bo-f-d')!;
    const f = FONTES.find((x) => x.id === 'bo-f-d')!;
    const cru = limites(carregarTriangulos({ id: f.id, origem: f.origem }));
    expect(fd.recentrar).toBe(false);
    expect(Math.max(cru.max[0] - cru.min[0], cru.max[2] - cru.min[2]) * fd.escala!.h).toBeCloseTo(27.78, 6);
    expect((cru.max[1] - cru.min[1]) * fd.escala!.v).toBeCloseTo(21.18, 6);
    for (const id of idsDosBeys().filter((b) => b !== 'big-bang-pegasis-f-d')) {
      expect(manifestoDoBey(id).pecas.every((p) => p.escala === undefined), id).toBe(true);
    }
    // claude---(testes-camadas) timeout só deste teste: o laço refaz o manifesto de todos os beys (~93 s com a máquina disputada); 120 s não dão folga
  }, 300_000);
});

describe('glb gerado', () => {
  itAssets('cabeçalho glTF binário válido, 5 nós nomeados e pilha em metros', ausentes(GLB), () => {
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
