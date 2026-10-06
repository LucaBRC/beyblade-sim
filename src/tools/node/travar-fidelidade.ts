// claude---(trava-fidelidade)
// Hash de cada tests/fidelidade/*.ts (limites e métricas) e, claude---(fidelidade-honesta), dos arquivos de que eles dependem
// (lançamento, teto do duelo, placar, regras, include da config). Rodar só num commit próprio, com o OK do dono: é o que libera mudar um limite.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const PASTA = 'tests/fidelidade';

/** claude---(fidelidade-honesta) caminhos (a partir da raiz) que definem o que os .fid.ts medem, além dos próprios .fid.ts */
export const DEPENDENCIAS: readonly string[] = [
  'src/tools/bancada/lancamentos.ts',
  'src/tools/bancada/duelo.ts',
  'src/game/placar.ts',
  'data/regras.ts',
  'vite.fidelidade.config.ts',
];

const hashDe = (caminho: string): string => {
  const texto = readFileSync(caminho, 'utf8').replace(/\r\n/g, '\n'); // CRLF do Windows não conta
  return createHash('sha256').update(texto).digest('hex');
};

export function hashesFidelidade(): Record<string, string> {
  const saida: Record<string, string> = {};
  for (const nome of readdirSync(PASTA).filter((n) => n.endsWith('.ts')).sort()) saida[nome] = hashDe(`${PASTA}/${nome}`);
  for (const caminho of DEPENDENCIAS) saida[caminho] = hashDe(caminho); // claude---(fidelidade-honesta)
  return saida;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  writeFileSync(`${PASTA}/trava.json`, `${JSON.stringify(hashesFidelidade(), null, 2)}\n`);
  console.log('trava regravada: commit próprio, com o OK do dono');
}
