// claude---(leva-efeitos-sons)
// O conjunto "sons do 3DS": WAV decodificados do BB3DS.bcsar (acervo/sfx/jogo, com indice.csv) ligados aos mesmos nomes lógicos do
// conjunto do Gemini (choque_leve_1, contagem_go...) com o prefixo `ds3_`, mais os sons que só o 3DS tem (parede, torcida, UI...).
// O manifesto é o MESMO de `npm run sfx` (public/sfx/manifesto.json): as chaves `ds3_*` apontam para /sfx/3ds/<arquivo>.wav e só
// tocam com a opção "Sons do 3DS" ligada (src/tools/visao/sfx/extras-3ds.ts). Sem a opção, o conjunto do Gemini toca como sempre.
// Cortados pelo dono em 03-10-2026: o zumbido do giro (bey_rolling_*) e a música de vitória. O zumbido segue no manifesto,
// DESLIGADO (nenhum código o chama); as músicas (strm_*, .bcstm) ficam no acervo e nem entram.
import fs from 'node:fs';
import path from 'node:path';
import { lerIndiceCsv } from './sfx-lista.ts';
import type { ManifestoSfx } from './sfx-lista.ts';

export const PREFIXO_3DS = 'ds3_';
export const DIR_JOGO_3DS = 'D:\\beyblade\\acervo\\sfx\\jogo';

export interface EntradaSom {
  /** nome lógico (sem o prefixo) */
  readonly nome: string;
  /** arquivo do acervo, sem .wav */
  readonly arquivo: string;
  /** multiplica o pitch do indice.csv (as 3 variantes do rodízio soam diferentes) */
  readonly fator?: number;
  readonly loop?: boolean;
}

const tres = (base: string, arquivo: string, fatores: readonly [number, number, number]): EntradaSom[] =>
  fatores.map((fator, i) => ({ nome: `${base}_${i + 1}`, arquivo, fator }));

export const CONJUNTO_3DS: readonly EntradaSom[] = [
  // os nomes do conjunto padrão (mapa.ts / config.ts): choques por força, borracha, contagem, lançamento, parou, ring out
  ...tres('choque_leve', 'bey_hit_mm_soft', [1, 0.94, 1.06]),
  ...tres('choque_medio', 'bey_hit_mm_mid', [1, 0.94, 1.07]),
  ...tres('choque_forte', 'bey_hit_mm_hard', [1, 0.95, 1.06]),
  ...tres('choque_fortissimo', 'bey_hit_mm_hard', [0.82, 0.78, 0.86]),
  // aproximação: o 3DS não tem som de borracha; o mesmo choque, mais grave e surdo
  ...tres('borracha_leve', 'bey_hit_mm_soft', [0.72, 0.68, 0.76]),
  ...tres('borracha_forte', 'bey_hit_mm_mid', [0.72, 0.68, 0.76]),
  { nome: 'contagem_321', arquivo: 'sy_count321' },
  { nome: 'contagem_go', arquivo: 'sy_count0' },
  { nome: 'lancamento', arquivo: 'bey_shoot' },
  { nome: 'parou', arquivo: 'bey_stop' },
  { nome: 'ringout', arquivo: 'bey_out_long' },
  // só do 3DS: o jogo toca estes em cima dos de cima (extras-3ds.ts)
  { nome: 'parede', arquivo: 'bey_hit_wall' },
  { nome: 'lancador', arquivo: 'bey_launcher' },
  { nome: 'caiu', arquivo: 'mg_action_bey_fall' },
  { nome: 'torcida', arquivo: 'ev_cheer' },
  { nome: 'multidao', arquivo: 'ev_crowd' },
  { nome: 'especial_impacto', arquivo: 'bey_spirit_hit' },
  // o Especial não tem fato nem sinal limpo no render (é uma Investida com um flag): carga e tiro ficam no manifesto, sem gatilho
  { nome: 'especial_carga', arquivo: 'bey_spirit_charge' },
  { nome: 'especial_tiro', arquivo: 'bey_spirit_shoot' },
  // interface (teclas Espaço, S e V; o R relança e o pararTudo cortaria o som)
  { nome: 'ui_pausa', arquivo: 'sy_pause' },
  { nome: 'ui_confirma', arquivo: 'sy_decide2' },
  { nome: 'ui_cursor', arquivo: 'sy_cursor' },
  // DESLIGADO: o zumbido do giro (soava como zumbido, não como giro: o dono cortou em 03-10-2026); nada o chama
  { nome: 'giro_loop', arquivo: 'bey_rolling_loop', loop: true },
  { nome: 'giro_rapido_loop', arquivo: 'bey_rolling_high_loop', loop: true },
];

/** Os arquivos (sem repetir) que o conjunto usa. */
export const ARQUIVOS_3DS: readonly string[] = [...new Set(CONJUNTO_3DS.map((e) => e.arquivo))];

/** As entradas do manifesto (`ds3_<nome>`), com o pitch do indice.csv × o fator da entrada. Puro: não toca em disco. */
export function manifesto3ds(indiceCsv: string): ManifestoSfx {
  const indice = lerIndiceCsv(indiceCsv);
  const m: ManifestoSfx = {};
  for (const e of CONJUNTO_3DS) {
    const info = indice.get(e.arquivo);
    if (!info) throw new Error(`som do 3DS fora do indice.csv: ${e.arquivo}`);
    m[PREFIXO_3DS + e.nome] = { url: `/sfx/3ds/${e.arquivo}.wav`, pitch: Math.round(info.pitch * (e.fator ?? 1) * 1000) / 1000, loop: e.loop === true };
  }
  return m;
}

/** Copia os WAV do acervo para `<destino>/3ds/` e devolve as entradas do manifesto; sem o acervo, avisa e devolve vazio. */
export function gerarConjunto3ds(origem: string, destino: string): ManifestoSfx {
  const csv = path.join(origem, 'indice.csv');
  if (!fs.existsSync(csv)) { console.warn(`AVISO: sons do 3DS não encontrados em ${origem}; o conjunto 3DS fica de fora`); return {}; }
  const m = manifesto3ds(fs.readFileSync(csv, 'utf8'));
  fs.mkdirSync(path.join(destino, '3ds'), { recursive: true });
  for (const a of ARQUIVOS_3DS) fs.copyFileSync(path.join(origem, `${a}.wav`), path.join(destino, '3ds', `${a}.wav`));
  return m;
}
