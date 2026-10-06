// claude---(oficina-visual)
// Um glb por peça de data/parts em public/modelos/pecas/<prefixo><id>.glb (fora do git), pintado, no quadro da geometria da física
// (y = pilha da peça no bey, somada por quem monta o combo). Chamado pelo `npm run pipeline:modelos` (veja gerar-modelos.ts):
//   - bey nativo com glb pronto: o nó da peça sai do glb dele (glb-extrair.ts), pintado pelo dono;
//   - o resto: Blender sem janela (montar-bey.py, em lote) com a malha e as texturas do dump e a paleta do bey nativo; peça sem
//     bey nativo pega a cor da própria peça (paleta.py `da_peca(None, ...)`, paleta_pecas.py). O STL com `preparar` (rotação,
//     recentrar) vai já preparado num STL temporário: o manifesto de bey só sabe translação.
// Peça que sai com o material de reserva (sem textura e sem cor) é erro: falta uma linha em paleta_pecas.py.
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { glbDaRaiz } from './glb-extrair.ts';
import { materiaisSemCor } from './glb-cor.ts';
import { lerGlb } from './glb.ts';
import { ACERVO, carregarTriangulos, deslocamentoYMm } from './fontes.ts';
import { glbNaPilha } from './modelos-prontos.ts';
import { escalaDaPeca } from './manifesto-bey.ts';
import { planoDasPecas } from './pecas-plano.ts';
import type { PecaDoPlano } from './pecas-plano.ts';
import { stlBinario } from './stl-escrever.ts';

const RAIZ = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const BLENDER = process.env.BLENDER_EXE ?? 'C:/Program Files/Blender Foundation/Blender 5.2/blender.exe';
const LOTE = 40, TETO_MS = 600_000;

function blenderLote(manifesto: string): void {
  const r = spawnSync(BLENDER, ['-b', '--factory-startup', '-t', '2', '-P', join(RAIZ, 'pipeline/blender/montar-bey.py'), '--', manifesto, 'x.glb', 'a'], {
    encoding: 'utf8', timeout: TETO_MS, maxBuffer: 64 * 1024 * 1024, windowsHide: true,
  });
  const saida = `${r.stdout ?? ''}${r.stderr ?? ''}`;
  if (r.status !== 0 || saida.includes('Traceback (most recent call last)')) throw new Error(
    `blender montar-bey.py (peças) saiu com ${r.status ?? r.signal}:\n${saida.slice(-1500)}`
  );
}

/** O item de manifesto (uma peça por glb) da peça que passa pelo Blender. */
function itemDoManifesto(p: PecaDoPlano, saida: string, tmp: string): object {
  const f = p.fonte, stl = f.origem.endsWith('.stl');
  const preparadoNoNode = stl && f.preparar !== undefined; // rotação e recentrar: o Blender só translada
  let arquivo = join(ACERVO, f.origem);
  if (preparadoNoNode) {
    arquivo = join(tmp, `${p.arquivo}.stl`);
    writeFileSync(arquivo, stlBinario(carregarTriangulos(f)));
  }
  return {
    bey: p.nativo ?? null, saida: join(saida, `${p.arquivo}.glb`),
    pecas: [{
      id: p.geometria, categoria: p.categoria, arquivo, recentrar: false, assar: true, dyM: preparadoNoNode ? 0 : deslocamentoYMm(f) / 1000,
      ...(stl ? {} : escalaDaPeca(f)), ...(f.malhaBorracha !== undefined ? { malhaBorracha: f.malhaBorracha } : {}),
    }],
  };
}

export function gerarPecas(saida: string, so?: string): void {
  mkdirSync(saida, { recursive: true });
  const plano = planoDasPecas().filter((p) => so === undefined || p.arquivo === so);
  if (so !== undefined && plano.length === 0) throw new Error(`peça '${so}' não existe em data/parts`);
  const tmp = mkdtempSync(join(tmpdir(), 'pecas-'));
  const prontos = new Map<string, ReturnType<typeof lerGlb>>();
  for (const p of plano.filter((x) => x.via === 'extrair')) {
    if (!prontos.has(p.nativo!)) prontos.set(p.nativo!, lerGlb(glbNaPilha(p.nativo!)));
    writeFileSync(join(saida, `${p.arquivo}.glb`), glbDaRaiz(prontos.get(p.nativo!)!, p.geometria));
  }
  const pelaBlender = plano.filter((x) => x.via === 'blender');
  for (let i = 0; i < pelaBlender.length; i += LOTE) {
    const manifesto = join(tmp, `lote-${i}.json`);
    writeFileSync(manifesto, JSON.stringify({ lote: pelaBlender.slice(i, i + LOTE).map((p) => itemDoManifesto(p, saida, tmp)) }));
    blenderLote(manifesto);
  }
  const semCor = plano.filter((p) => materiaisSemCor(lerGlb(readFileSync(join(saida, `${p.arquivo}.glb`)))).length > 0).map((p) => p.arquivo);
  console.log(`peças: ${plano.length} glb em ${saida} (${plano.length - pelaBlender.length} extraídas de glb pronto, ${pelaBlender.length} pelo Blender)`);
  if (semCor.length > 0) throw new Error(
    `peças sem cor (material de reserva): ${semCor.join(', ')}. Dê a cor em pipeline/blender/paleta_pecas.py (com a fonte).`
  );
}
