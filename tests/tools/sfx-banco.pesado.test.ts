// claude---(sfx-bonitos)
// O banco de sons CC0 no disco (lê o acervo, por isso é pesado): cada som da lista existe em D:\beyblade\acervo\sfx\banco-cc0\wav como WAV mono de 16 bits
// a 44,1 kHz, curto, sem silêncio no começo, sem estourar, e o nível sobe com a força (leve < médio < forte < fortíssimo); os pacotes de origem têm a
// licença CC0 anotada. E, com `npm run sfx` rodado, todo `cc0_*` do manifesto gerado aponta para um WAV que existe (o do banco ser antigo não reprova).
// Escolha deliberada: o bloco do acervo usa `skipIf` (como o ds3-sons), não `describeAssets`: o banco é opcional (fora de SONS_OBRIGATORIOS, com fallback
// para os sons de hoje), então a falta dele no acervo pula em vez de reprovar o portão com PORTAO_EXIGE_ASSETS=1; o aviso do pulo sai impresso.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import { DIR_BANCO_CC0 } from '../../pipeline/sfx-banco.ts';
import { NOMES_BANCO, PREFIXO_BANCO } from '../../src/tools/visao/sfx/banco.ts';
import { EXIGE_ASSETS, ausentes, itAssets } from '../pipeline/exige-assets.ts';

const RAIZ_BANCO = join(DIR_BANCO_CC0, '..'), ACERVO_SFX = join(RAIZ_BANCO, '..');
const PACOTES = ['kenney-impact-sounds', 'kenney-sci-fi-sounds', 'kenney-interface-sounds'];
const temAcervo = existsSync(DIR_BANCO_CC0);
if (!temAcervo) console.warn(`[sfx-banco] pulo os testes do acervo: falta ${DIR_BANCO_CC0} (python -I ${join(RAIZ_BANCO, 'processar.py')})`);

interface Wav { readonly canais: number; readonly taxa: number; readonly bits: number; readonly amostras: Float64Array; readonly bytes: number }

/** Lê um WAV PCM de 16 bits (as amostras do primeiro canal, de -1 a 1). */
function lerWav(arquivo: string): Wav {
  const b = readFileSync(arquivo);
  expect([b.toString('ascii', 0, 4), b.toString('ascii', 8, 12)], arquivo).toEqual(['RIFF', 'WAVE']);
  let canais = 0, taxa = 0, bits = 0, amostras = new Float64Array(0);
  for (let p = 12; p + 8 <= b.length;) {
    const id = b.toString('ascii', p, p + 4), tam = b.readUInt32LE(p + 4);
    if (id === 'fmt ') {
      expect(b.readUInt16LE(p + 8), `${arquivo}: PCM`).toBe(1);
      canais = b.readUInt16LE(p + 10); taxa = b.readUInt32LE(p + 12); bits = b.readUInt16LE(p + 22);
    }
    if (id === 'data') {
      amostras = new Float64Array(Math.floor(tam / (2 * canais)));
      for (let i = 0; i < amostras.length; i++) amostras[i] = b.readInt16LE(p + 8 + i * 2 * canais) / 32768;
    }
    p += 8 + tam + (tam % 2);
  }
  return { canais, taxa, bits, amostras, bytes: b.length };
}

const rmsDb = (x: Float64Array): number => 10 * Math.log10(x.reduce((s, v) => s + v * v, 0) / x.length || 1e-12);
const picoDb = (x: Float64Array): number => 20 * Math.log10(x.reduce((m, v) => Math.max(m, Math.abs(v)), 0) || 1e-6);

describe.skipIf(!temAcervo)('banco CC0: os WAV do acervo', () => {
  const wavs = new Map<string, Wav>();
  beforeAll(() => { for (const n of NOMES_BANCO) wavs.set(n, lerWav(join(DIR_BANCO_CC0, `${n}.wav`))); });

  it('a pasta tem exatamente os sons da lista (nenhum faltando, nenhum sobrando) e cada um é mono, 16 bits, 44,1 kHz', () => {
    expect(readdirSync(DIR_BANCO_CC0).sort()).toEqual(NOMES_BANCO.map((n) => `${n}.wav`).sort());
    for (const [n, w] of wavs) expect([w.canais, w.taxa, w.bits], n).toEqual([1, 44100, 16]);
  });

  it('curtos (0,03 a 2 s), sem silêncio no começo (o som passa de -50 dBFS em 5 ms), sem estourar (pico até -0,9 dBFS) e audíveis', () => {
    for (const [n, w] of wavs) {
      const seg = w.amostras.length / w.taxa;
      expect(seg, n).toBeGreaterThan(0.03);
      expect(seg, n).toBeLessThan(2);
      const inicio = w.amostras.findIndex((v) => Math.abs(v) > 10 ** (-50 / 20));
      expect(inicio, `${n}: começo`).toBeGreaterThanOrEqual(0);
      expect(inicio / w.taxa, `${n}: silêncio inicial`).toBeLessThan(0.005);
      expect(picoDb(w.amostras), `${n}: pico`).toBeLessThanOrEqual(-0.9);
      expect(rmsDb(w.amostras), `${n}: nível`).toBeGreaterThan(-40);
    }
  });

  it('o nível sobe com a força: leve < médio < forte < fortíssimo (média das 3 variações) e a borracha leve < borracha forte', () => {
    const media = (base: string): number => [1, 2, 3].reduce((s, i) => s + rmsDb(wavs.get(`${base}_${i}`)!.amostras), 0) / 3;
    const niveis = ['leve', 'medio', 'forte', 'fortissimo'].map((n) => media(`choque_${n}`));
    for (let i = 1; i < niveis.length; i++) expect(niveis[i]!, `choque nível ${i}`).toBeGreaterThan(niveis[i - 1]!);
    expect(media('borracha_forte')).toBeGreaterThan(media('borracha_leve'));
  });

  it('o tamanho total fica pequeno (até 2,5 MB, para o pacote do app) e as variações de cada som não são cópias umas das outras', () => {
    expect([...wavs.values()].reduce((s, w) => s + w.bytes, 0)).toBeLessThan(2.5 * 1024 * 1024);
    for (const base of ['choque_leve', 'choque_medio', 'choque_forte', 'choque_fortissimo', 'borracha_leve', 'borracha_forte', 'parede', 'lancamento']) {
      const tam = new Set([1, 2, 3].map((i) => wavs.get(`${base}_${i}`)!.amostras.length));
      expect(tam.size, `${base}: três durações diferentes`).toBeGreaterThan(1);
    }
  });

  it('a receita, os níveis medidos e a licença CC0 de cada pacote de origem estão no acervo', () => {
    for (const a of ['processar.py', 'niveis.json', 'LICENCA.txt']) expect(existsSync(join(RAIZ_BANCO, a)), a).toBe(true);
    const niveis = JSON.parse(readFileSync(join(RAIZ_BANCO, 'niveis.json'), 'utf8')) as Record<string, { fontes: string[] }>;
    expect(Object.keys(niveis).sort()).toEqual([...NOMES_BANCO].sort());
    for (const p of PACOTES) {
      const licenca = readFileSync(join(ACERVO_SFX, p, 'LICENCA.txt'), 'utf8');
      expect(licenca, p).toMatch(/CC0/);
      expect(licenca, p).toMatch(/kenney\.nl/);
      expect(existsSync(join(ACERVO_SFX, p, 'License.txt')), `${p}: a licença original do autor`).toBe(true);
    }
    const usados = new Set(Object.values(niveis).flatMap((n) => n.fontes.map((f) => f.split('/')[0])));
    for (const p of usados) expect(PACOTES, `pacote de origem fora da lista: ${p}`).toContain(p);
  });
});

const MANIFESTO = fileURLToPath(new URL('../../public/sfx/manifesto.json', import.meta.url));
// claude---(sfx-fecho) pasta public/, tirada do caminho literal acima: `new URL` com caminho calculado (template) o fecho de imports do portão não lê
// (src/tools/portao/fecho.ts só segue texto literal ./ ou ../) e o tests/tools/portao-fecho.test.ts reprova; não volte a calculá-lo com new URL
const PUBLIC = dirname(dirname(MANIFESTO));
const faltaManifesto = ausentes(MANIFESTO);
if (faltaManifesto.exigidas.length > 0 && !EXIGE_ASSETS) console.warn(`[sfx-banco] pulo o teste do manifesto gerado: falta ${MANIFESTO} (npm run sfx)`);

itAssets('o manifesto gerado: toda chave cc0_ aponta para um WAV que existe e as de hoje seguem fora de /sfx/cc0/', faltaManifesto, () => {
  const m = JSON.parse(readFileSync(MANIFESTO, 'utf8')) as Record<string, { url: string; pitch: number; loop: boolean }>;
  for (const [k, s] of Object.entries(m)) {
    if (!k.startsWith(PREFIXO_BANCO)) { expect(s.url.startsWith('/sfx/cc0/'), k).toBe(false); continue; }
    const arquivo = join(PUBLIC, s.url); // claude---(sfx-fecho) sem new URL calculado
    expect(NOMES_BANCO, k).toContain(k.slice(PREFIXO_BANCO.length));
    expect(s.url, k).toBe(`/sfx/cc0/${k.slice(PREFIXO_BANCO.length)}.wav`);
    expect(existsSync(arquivo) && statSync(arquivo).size > 44, k).toBe(true);
    expect(readFileSync(arquivo).toString('ascii', 0, 4), k).toBe('RIFF');
  }
});
