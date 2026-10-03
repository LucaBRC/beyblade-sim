// claude---(sfx-novo)
// Lê os 25 sons de hoje do acervo (BEY_ACERVO/sfx), já em 48 kHz mono e com o pitch que o jogo aplica
// (coluna `pitch` do indice.csv: HIT_MM_MID 1,1x, COUNT321 1,1x...), para a direção B partir do que o jogo toca.
// tools não importa pipeline/, então o caminho e o índice são lidos aqui de novo.

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { TAXA, lerWav, mono, reamostrar } from './wav.ts';

export const ACERVO = process.env['BEY_ACERVO'] ?? 'D:\\beyblade\\acervo';
const DIR = join(ACERVO, 'sfx');

let pitches: Map<string, number> | null = null;

/** nome do arquivo (sem .wav) → multiplicador de pitch do jogo. As 8 primeiras colunas não têm vírgula. */
function pitchDoJogo(nome: string): number {
  if (!pitches) {
    pitches = new Map();
    const linhas = readFileSync(join(DIR, 'jogo', 'indice.csv'), 'utf8').trim().split(/\r?\n/).slice(1);
    for (const l of linhas) {
      const c = l.split(',');
      pitches.set((c[1] ?? '').replace(/\.wav$/, ''), Number(c[7]) || 1);
    }
  }
  return pitches.get(nome) ?? 1;
}

const cache = new Map<string, Float32Array>();

/**
 * Um dos 25 sons (procurado em jogo/ e depois em procedural/), mono a 48 kHz, com o pitch do jogo.
 * `canal`: usa só esse canal em vez da média (o sy_count0 estéreo perde ~2 dB de médios na média: fase oposta em parte).
 */
export function somDoAcervo(nome: string, canal?: number): Float32Array {
  const chave = `${nome}#${canal ?? ''}`, ja = cache.get(chave);
  if (ja) return ja.slice();
  const jogo = join(DIR, 'jogo', `${nome}.wav`), proc = join(DIR, 'procedural', `${nome}.wav`);
  const caminho = existsSync(jogo) ? jogo : proc;
  if (!existsSync(caminho)) throw new Error(`som do acervo não encontrado: ${nome} (em ${DIR})`);
  const s = lerWav(readFileSync(caminho));
  const fonte = canal !== undefined ? s.canais[Math.min(canal, s.canais.length - 1)]! : mono(s);
  const x = reamostrar(fonte, s.taxa, TAXA, caminho === jogo ? pitchDoJogo(nome) : 1);
  cache.set(chave, x);
  return x.slice();
}
