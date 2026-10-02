// claude---(trava-fidelidade)
// Hash de cada tests/fidelidade/*.ts: limites e métricas. Rodar só num commit próprio, com o OK do dono: é o que libera mudar um limite.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const PASTA = 'tests/fidelidade';

export function hashesFidelidade(): Record<string, string> {
  const saida: Record<string, string> = {};
  for (const nome of readdirSync(PASTA).filter((n) => n.endsWith('.ts')).sort()) {
    const texto = readFileSync(`${PASTA}/${nome}`, 'utf8').replace(/\r\n/g, '\n'); // CRLF do Windows não conta
    saida[nome] = createHash('sha256').update(texto).digest('hex');
  }
  return saida;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  writeFileSync(`${PASTA}/trava.json`, `${JSON.stringify(hashesFidelidade(), null, 2)}\n`);
  console.log('trava regravada: commit próprio, com o OK do dono');
}
