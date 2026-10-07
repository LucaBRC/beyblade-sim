// claude---(sfx-bonitos)
// O banco de sons "CC0" (opção `arcade.som.banco` = 1, desligada por padrão): WAV mono feitos por receita a partir de pacotes CC0 da Kenney
// (acervo/sfx/banco-cc0/processar.py; licenças e receitas em acervo/sfx/banco-cc0/LICENCA.txt). O manifesto é o MESMO de `npm run sfx`
// (public/sfx/manifesto.json): as chaves `cc0_*` apontam para /sfx/cc0/<nome>.wav e só tocam com a opção ligada (src/tools/visao/sfx/banco.ts).
// Os sons do banco NÃO são obrigatórios no pacote (electron/recursos.mjs): sem eles, o jogo cai nos sons de hoje (comFallbackBanco).
import fs from 'node:fs';
import path from 'node:path';
import type { ManifestoSfx } from './sfx-lista.ts';

export const DIR_BANCO_CC0 = 'D:\\beyblade\\acervo\\sfx\\banco-cc0\\wav';
export const PASTA_BANCO_CC0 = 'cc0';
export const PREFIXO_BANCO = 'cc0_';

/** Os 33 sons do banco (nome do WAV sem .wav). O pipeline não importa de src/tools (fronteiras): o teste confere que é a lista de banco.ts. */
export const NOMES_BANCO: readonly string[] = [
  ...['leve', 'medio', 'forte', 'fortissimo'].flatMap((n) => [1, 2, 3].map((i) => `choque_${n}_${i}`)),
  ...['leve', 'forte'].flatMap((n) => [1, 2, 3].map((i) => `borracha_${n}_${i}`)),
  'parede_1', 'parede_2', 'parede_3', 'lancamento_1', 'lancamento_2', 'lancamento_3', 'ringout_1', 'ringout_2', 'parou_1', 'parou_2',
  'contagem_321', 'contagem_go', 'ui_pausa', 'ui_confirma', 'ui_cursor',
];

/** As entradas do manifesto (`cc0_<nome>`, pitch 1, sem loop) dos nomes que têm arquivo. Puro: não toca em disco. */
export function manifestoBanco(existentes: ReadonlySet<string>): ManifestoSfx {
  const m: ManifestoSfx = {};
  for (const nome of NOMES_BANCO) {
    if (existentes.has(nome)) m[PREFIXO_BANCO + nome] = { url: `/sfx/${PASTA_BANCO_CC0}/${nome}.wav`, pitch: 1, loop: false };
  }
  return m;
}

/** Copia os WAV do acervo para `<destino>/cc0/` e devolve as entradas do manifesto; sem o acervo, avisa e devolve vazio (valem os sons de hoje). */
export function gerarBancoCc0(origem: string, destino: string): ManifestoSfx {
  const arquivos = fs.existsSync(origem) ? fs.readdirSync(origem).filter((a) => a.endsWith('.wav')) : [];
  const nomes = new Set(arquivos.map((a) => a.slice(0, -4)));
  const faltam = NOMES_BANCO.filter((n) => !nomes.has(n));
  if (faltam.length > 0) console.warn(`AVISO: banco CC0 incompleto em ${origem}: faltam ${faltam.length} de ${NOMES_BANCO.length}; valem os de hoje`);
  const m = manifestoBanco(nomes);
  if (Object.keys(m).length === 0) return m;
  fs.mkdirSync(path.join(destino, PASTA_BANCO_CC0), { recursive: true });
  for (const chave of Object.keys(m)) {
    const nome = chave.slice(PREFIXO_BANCO.length);
    fs.copyFileSync(path.join(origem, `${nome}.wav`), path.join(destino, PASTA_BANCO_CC0, `${nome}.wav`));
  }
  return m;
}
