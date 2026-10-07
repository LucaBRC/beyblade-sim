// claude---(modelos-glb)
// npm run pipeline:modelos [-- --bey <id>] [--pecas [<arquivo>]] [--sem-pecas] [--variante a|b|c] [--saida <pasta>] [--png <arquivo>] [--vista az,el]
// [--amostras N] [--escala %]
// OBJ do dump (mm) -> public/modelos/<bey>.glb (m, Y para cima, um nó por peça), pelo Blender SEM janela
// (-b --factory-startup). Nunca abra o Blender com interface: ele rouba o mouse do dono.
// Com --png (um bey só), renderiza o glb gerado (Eevee, GPU) e grava o PNG. Os glb não são versionados.
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { idsDosBeys, manifestoDoBey } from './manifesto-bey.ts';
import { MODELOS_PRONTOS, instalarPronto } from './modelos-prontos.ts'; // claude---(integra-modelos)
import { instalarModos } from './modelos-modos.ts'; // claude---(modos-malhas)
import { instalarCena } from './modelos-cena.ts'; // claude---(leva-lancador-cenario)
import { gerarPecas } from './gerar-pecas.ts'; // claude---(oficina-visual)

const RAIZ = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const BLENDER = process.env.BLENDER_EXE ?? 'C:/Program Files/Blender Foundation/Blender 5.2/blender.exe';
const SCRIPTS = join(RAIZ, 'pipeline/blender');
const TETO_MS = 600_000;

function arg(nome: string, padrao?: string): string | undefined {
  const i = process.argv.indexOf(`--${nome}`);
  return i >= 0 ? process.argv[i + 1] : padrao;
}

/** Roda um script no Blender em segundo plano, 2 threads; devolve a saída para o log. */
function blender(script: string, args: string[]): void {
  const r = spawnSync(BLENDER, ['-b', '--factory-startup', '-t', '2', '-P', join(SCRIPTS, script), '--', ...args], {
    encoding: 'utf8', timeout: TETO_MS, maxBuffer: 64 * 1024 * 1024, windowsHide: true,
  });
  const saida = `${r.stdout ?? ''}${r.stderr ?? ''}`;
  const uteis = saida.split('\n').filter((l) => l.startsWith('[modelos]')).join('\n');
  if (uteis) console.log(uteis);
  // claude---(modelos-novos) o Blender sai 0 mesmo com erro de script
  if (r.status !== 0 || saida.includes('Traceback (most recent call last)')) throw new Error(
    `blender ${script} saiu com ${r.status ?? r.signal}:\n${saida.slice(-1500)}`);
}

const variante = arg('variante', 'a')!;
const saida = arg('saida', join(RAIZ, 'public/modelos'))!;
const png = arg('png');
const amostras = arg('amostras', '48')!;
const escala = arg('escala', '100')!; // % da resolução, para provas rápidas
const vista = (arg('vista') ?? '').split(',').filter((x) => x !== ''); // claude---(modelos-novos) --vista az,el (graus); padrão 30,30
const escolhido = arg('bey');
// claude---(oficina-visual) --pecas [<arquivo>]: só os glb de peça (public/modelos/pecas); sem --bey e sem --sem-pecas, os beys e depois as peças
const soPecas = process.argv.includes('--pecas');
const beys = soPecas ? [] : escolhido ? [escolhido] : idsDosBeys();
if (png && beys.length !== 1) throw new Error('--png só com --bey <id>');
if (!['a', 'b', 'c'].includes(variante)) throw new Error(`variante '${variante}' não existe (a, b ou c)`);

mkdirSync(saida, { recursive: true });
// claude---(leva-lancador-cenario)
if (!escolhido) console.log(`cena (lançador e cenários): ${instalarCena(saida).join(', ') || 'nenhum no acervo (npm run pipeline:cena)'}`);
const tmp = mkdtempSync(join(tmpdir(), 'modelos-'));
for (const id of beys) {
  const manifesto = join(tmp, `${id}.json`);
  const glb = join(saida, `${id}.glb`);
  if (MODELOS_PRONTOS[id]) { // claude---(integra-modelos) glb feito à mão: só entra na pilha da física
    instalarPronto(id, saida);
    console.log(`${id}: ${glb} (pronto, ${(statSync(glb).size / 1024).toFixed(0)} KiB)`);
    for (const m of instalarModos(id, saida)) console.log(`${id}: ${m} (modo)`); // claude---(modos-malhas) o glb de cada modo com malha própria
    if (png) blender('render-bey.py', [glb, png, amostras, escala, ...vista]);
    continue;
  }
  writeFileSync(manifesto, JSON.stringify(manifestoDoBey(id), null, 1));
  blender('montar-bey.py', [manifesto, glb, variante]);
  console.log(`${id}: ${glb} (${(statSync(glb).size / 1024).toFixed(0)} KiB)`);
  for (const m of instalarModos(id, saida)) console.log(`${id}: ${m} (modo)`); // claude---(modos-malhas) o giro de um nó do glb montado (Meteo)
  if (png) {
    mkdirSync(join(png, '..'), { recursive: true });
    blender('render-bey.py', [glb, png, amostras, escala, ...vista]); // claude---(modelos-novos)
    console.log(`${id}: ${png}`);
  }
}
if (soPecas || (!escolhido && !process.argv.includes('--sem-pecas'))) { // claude---(oficina-visual) um glb por peça de data/parts
  const alvo = process.argv[process.argv.indexOf('--pecas') + 1];
  gerarPecas(join(saida, 'pecas'), soPecas && alvo !== undefined && !alvo.startsWith('--') ? alvo : undefined);
}
