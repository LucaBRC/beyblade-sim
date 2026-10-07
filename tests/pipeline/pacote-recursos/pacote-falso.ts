// claude---(pacote-no-portao)
// Um pacote de mentira numa pasta temporária (nunca o public/ real): 3 beys em data/beys (um com glb de modo), o glb de cada um,
// o manifesto de sons (todo nome que o app:pacote exige, todos no mesmo wav) e o wav.
// Quem chama apaga a pasta (rmSync) no fim. É a "cópia" em que os testes apagam um glb para ver o portão ficar vermelho.
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { SONS_OBRIGATORIOS } from './sons.ts';

export const BEYS_FALSOS = ['bey-a', 'bey-b'] as const;
/** claude---(modos-malhas) um bey de verdade com modo de malha própria na tabela (pipeline/modelos-modos-tabela.ts): o pacote exige também o glb do modo */
export const BEY_COM_MODO = 'diablo-nemesis-x-d', GLB_DE_MODO = `${BEY_COM_MODO}--ub`;

/** Cabeçalho glTF binário mínimo e válido (a checagem de electron/politica.cjs: 'glTF', versão 2, comprimento = tamanho do arquivo). */
export const GLB_VALIDO = ((): Buffer => {
  const b = Buffer.alloc(12);
  b.write('glTF', 0, 'ascii'); b.writeUInt32LE(2, 4); b.writeUInt32LE(12, 8);
  return b;
})();

const WAV_VALIDO = ((): Buffer => {
  const b = Buffer.alloc(44);
  b.write('RIFF', 0, 'ascii'); b.write('WAVE', 8, 'ascii');
  return b;
})();

export function montarPacoteFalso(): string {
  const raiz = mkdtempSync(join(tmpdir(), 'pacote-falso-'));
  for (const d of ['data/beys', 'public/modelos', 'public/sfx']) mkdirSync(join(raiz, d), { recursive: true });
  for (const id of BEYS_FALSOS) {
    writeFileSync(join(raiz, 'data/beys', `${id}.ts`), '// bey de mentira\n');
    writeFileSync(join(raiz, 'public/modelos', `${id}.glb`), GLB_VALIDO);
  }
  writeFileSync(join(raiz, 'data/beys', `${BEY_COM_MODO}.ts`), '// bey de mentira com o id de um bey com modo\n');
  for (const g of [BEY_COM_MODO, GLB_DE_MODO]) writeFileSync(join(raiz, 'public/modelos', `${g}.glb`), GLB_VALIDO);
  const manifesto = Object.fromEntries(SONS_OBRIGATORIOS.map((nome) => [nome, { url: '/sfx/som.wav' }]));
  writeFileSync(join(raiz, 'public/sfx/manifesto.json'), JSON.stringify(manifesto));
  writeFileSync(join(raiz, 'public/sfx/som.wav'), WAV_VALIDO);
  return raiz;
}
