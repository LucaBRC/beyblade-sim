// claude---(sfx-novo)
// Gera as 3 propostas de SFX para o dono ouvir (etapa 1 da trilha sfx-novo): um WAV por evento por direção,
// a batalha-demo de cada uma, as medidas e a página de audição. Não toca nos sons da batalha.
//   npm run sfx:propostas [-- <pasta de saída>]
// Saída padrão: BEY_ACERVO/sons/propostas-2026-10-03 (fora do repositório).

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ACERVO } from './acervo.ts';
import { DIRECAO_A } from './direcao-a.ts';
import { DIRECAO_B } from './direcao-b.ts';
import { DIRECAO_C } from './direcao-c.ts';
import { EVENTOS } from './eventos.ts';
import { linhaDoTempo, REPLAY, CORTE } from './linha-do-tempo.ts';
import { mixarDemo, ALVO_DEMO } from './demo.ts';
import { medir, type Medida } from './medidas.ts';
import { normalizar } from './mix.ts';
import { pagina } from './pagina.ts';
import { TAXA, gravarWav } from './wav.ts';

const RAIZ = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..', '..');
const SAIDA = process.argv[2] ?? join(ACERVO, 'sons', 'propostas-2026-10-03');

export interface Linha { readonly direcao: string; readonly arquivo: string; readonly evento: string; readonly alvo: number | null; readonly m: Medida }

const fmt = (v: number, c = 1) => (Number.isFinite(v) ? v.toFixed(c) : '−∞');

async function principal() {
  const lt = await linhaDoTempo(RAIZ);
  const linhas: Linha[] = [], demos: { letra: string; ganhoDb: number; reducaoMaxDb: number; tReducaoMax: number; msAcima3: number }[] = [];
  for (const d of [DIRECAO_A, DIRECAO_B, DIRECAO_C]) {
    const pasta = join(SAIDA, d.letra);
    mkdirSync(pasta, { recursive: true });
    const sons = new Map<string, Float32Array>();
    for (const e of EVENTOS) {
      const x = normalizar(d.gerar(e.id), e.alvo, e.loop);
      sons.set(e.id, x);
      writeFileSync(join(pasta, `${e.id}.wav`), gravarWav({ taxa: TAXA, canais: [x] }));
      linhas.push({ direcao: d.letra, arquivo: `${d.letra}/${e.id}.wav`, evento: e.id, alvo: e.alvo, m: medir([x]) });
    }
    const demo = mixarDemo(d, lt, sons);
    writeFileSync(join(SAIDA, `demo-${d.letra}.wav`), gravarWav({ taxa: TAXA, canais: demo.canais }));
    linhas.push({ direcao: d.letra, arquivo: `demo-${d.letra}.wav`, evento: 'demo', alvo: ALVO_DEMO, m: medir(demo.canais) });
    demos.push({ letra: d.letra, ganhoDb: demo.ganhoDb, reducaoMaxDb: demo.reducaoMaxDb, tReducaoMax: demo.tReducaoMax, msAcima3: demo.msAcima3 });
    console.log(
      `${d.letra}: ${EVENTOS.length} eventos + demo (ganho ${fmt(demo.ganhoDb)} dB, limitador até ${fmt(demo.reducaoMaxDb)} dB em ${
        fmt(demo.tReducaoMax, 2)
      } s, ${fmt(demo.msAcima3, 0)} ms acima de 3 dB)`
    );
  }
  writeFileSync(join(SAIDA, 'medidas.json'), JSON.stringify({ replay: REPLAY, corte: CORTE, linhaDoTempo: lt.resumo, demos, linhas }, null, 1));
  writeFileSync(join(SAIDA, 'ouvir.html'), pagina([DIRECAO_A, DIRECAO_B, DIRECAO_C], linhas, lt.resumo, demos));
  for (const l of linhas) {
    const m = l.m;
    console.log([l.arquivo.padEnd(28), `pico ${fmt(m.pico)}`, `rms ${fmt(m.rms)}`, `I ${fmt(m.lufsI)}`, `M ${fmt(m.lufsM)}`,
      `alvo ${l.alvo ?? ''}`, `cent ${Math.round(m.centroide)}`, `dom ${Math.round(m.dominante)}`, `sat ${m.saturadas}`,
      `${m.duracao.toFixed(2)} s`].join('  '));
  }
  console.log(`saída: ${SAIDA}`);
}

await principal();
