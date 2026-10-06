// claude---(leva-lancador-cenario)
// npm run pipeline:cena [-- --so lancador|cenarios|instalar]
// Faz os glb de cena no acervo, pelo Blender SEM janela (-b --factory-startup; nunca a sessão aberta do dono):
//   - lancador: os STL do Thingiverse 6092199 → `modelagem/lancador/lancador.glb` (blender/montar-lancador.py);
//   - cenários: bg1 a bg6 e o bg da demo do 3DS → OBJ com as texturas (dump-3ds/_scripts/bcres2obj.py, em `dump-3ds/obj/cenario/`) →
//     `modelagem/cenarios/<id>.glb` (blender/montar-cenario.py, raio da parede = 1 m).
// No fim copia os glb para public/modelos (não versionado), sem passar pelos 46 beys do `pipeline:modelos`; `--so instalar` só copia. Os glb não são
// versionados.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ACERVO } from './fontes.ts';
import { CENARIOS, MODELOS_CENA, instalarCena } from './modelos-cena.ts';

const RAIZ = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const BLENDER = process.env.BLENDER_EXE ?? 'C:/Program Files/Blender Foundation/Blender 5.2/blender.exe';
const TETO_MS = 600_000;
const THING = 'malhas-imprimiveis/thingiverse-6092199-functional-beyblade-metal-galaxy-pegasus-with-co';
const so = process.argv.includes('--so') ? process.argv[process.argv.indexOf('--so') + 1] : undefined;

function executar(exe: string, args: string[]): string {
  const r = spawnSync(exe, args, { encoding: 'utf8', timeout: TETO_MS, maxBuffer: 64 * 1024 * 1024, windowsHide: true });
  const saida = `${r.stdout ?? ''}${r.stderr ?? ''}`;
  if (r.status !== 0 || saida.includes('Traceback (most recent call last)')) throw new Error(
    `${exe} ${args.join(' ')} saiu com ${r.status ?? r.signal}:\n${saida.slice(-1500)}`
  );
  return saida;
}

function blender(script: string, args: string[]): void {
  const saida = executar(BLENDER, ['-b', '--factory-startup', '-t', '2', '-P', join(RAIZ, 'pipeline/blender', script), '--', ...args]);
  console.log(saida.split('\n').filter((l) => l.startsWith('[modelos]')).join('\n'));
}

if (!existsSync(ACERVO)) throw new Error(`acervo não encontrado: ${ACERVO} (BEY_ACERVO)`);
if (so !== 'cenarios' && so !== 'instalar') blender('montar-lancador.py', [join(ACERVO, THING), join(ACERVO, MODELOS_CENA.lancador!)]);
if (so !== 'lancador' && so !== 'instalar') {
  const dump = join(ACERVO, 'dump-3ds');
  for (const c of CENARIOS) {
    const objeto = join(dump, 'obj/cenario', c.obj);
    if (!existsSync(objeto)) { // o conversor do dump (numpy e Pillow): bg1/bg1.obj fica em obj/cenario/bg1/bg1/
      const pasta = join(dump, 'obj/cenario', c.obj.split('/')[0]!);
      executar('python', [join(dump, '_scripts/bcres2obj.py'), join(dump, 'romfs', c.bcres), pasta]);
      if (!existsSync(objeto)) throw new Error(`${c.bcres}: o conversor não gerou ${objeto}`);
    }
    blender('montar-cenario.py', [objeto, join(ACERVO, MODELOS_CENA[c.id]!), String(c.escala)]);
  }
}
console.log(`instalados em public/modelos: ${instalarCena(join(RAIZ, 'public/modelos')).join(', ')}`);
