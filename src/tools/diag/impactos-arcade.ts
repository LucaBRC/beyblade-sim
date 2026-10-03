// claude---(vfx-opus)
// Distribuição dos choques NA BATALHA DE VERDADE (com a camada arcade de data/arcade.ts + data/tuning/arcade.ts), pelo
// mesmo caminho da visão: `novaRodada` + `avancar` de src/tools/visao/batalha.ts. O impactos-vfx.ts mede a física pura;
// lá os limiares de data/vfx/impactos.ts saíram antes do teto de força do choque arcade, e na batalha todo choque caía em "leve".
// Rodar pela fila:  npm run medir -- vfx:impactos-arcade
// uso direto: node src/tools/diag/impactos-arcade.ts [--sementes 5] [--segundos 60] [--pares 8] [--de 0] [--saida lote.json]
// Um duelo leva ~50 s de CPU: em lotes (--de/--pares) cabe no teto de 600 s por comando; --saida junta os lotes depois.

import { DT } from '../../sim/mundo.ts';
import { classificar } from '../visao/vfx/niveis.ts';
import { criarContexto, novaRodada, avancar } from '../visao/batalha.ts';
import { carregarDadosNode } from '../node/carregar-dados.ts';
import { resumir } from './percentis.ts';
import { writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const opcao = (nome: string, padrao: number): number => {
  const i = args.indexOf(`--${nome}`);
  return i >= 0 ? Number(args[i + 1]) : padrao;
};
const SEMENTES = opcao('sementes', 5), TETO_S = opcao('segundos', 60), N_PARES = opcao('pares', 8), DE = opcao('de', 0);
const SAIDA = args.includes('--saida') ? args[args.indexOf('--saida') + 1] : undefined; // JSON com as amostras cruas (para juntar lotes)
const PERC = [25, 50, 75, 85, 90, 95, 97, 99, 99.5];

const dados = await carregarDadosNode();
const ctx = criarContexto(dados);
const ids = [...dados.beys.keys()].sort();
// pares fixos e espalhados pela lista (ataque, defesa, stamina, borracha): i e i + metade, girando
const pares: [string, string][] = [];
for (let i = DE; i < DE + N_PARES; i++) pares.push([ids[(i * 3) % ids.length]!, ids[(i * 3 + Math.floor(ids.length / 2)) % ids.length]!]);

const am = new Map<string, number[]>();
const guardar = (k: string, x: number): void => { let v = am.get(k); if (!v) am.set(k, (v = [])); v.push(x); };
const lim = dados.vfx!;
const niveisVelhos = [0, 0, 0, 0, 0];
const intervalos: number[] = [];
const choques: [number, number, number, number, string][] = [];
let duelos = 0, segundos = 0;

for (const [a, b] of pares) {
  for (let s = 1; s <= SEMENTES; s++) {
    const r = novaRodada(ctx, a, b, s * 7919);
    let ultimo = -1;
    while (!r.resultado && r.mundo.tick < TETO_S / DT) {
      avancar(r, ctx);
      for (const f of r.ultimos) {
        if (f.tipo === 'choque') {
          const livre = f.impulsoLivre ?? f.impulso, m = f.materiais;
          const classe = m.includes('borracha') ? 'borracha' : m[0] === 'metal' && m[1] === 'metal' ? 'metal×metal' : 'misto';
          guardar('livre (N·s)', livre); guardar(`livre ${classe} (N·s)`, livre); guardar('com teto (N·s)', f.impulso);
          niveisVelhos[classificar(livre, lim.impulsoBeyBey)]!++;
          if (ultimo >= 0) intervalos.push((f.tick - ultimo) * DT);
          ultimo = f.tick;
          choques.push([duelos, f.tick, livre, f.impulso, classe]); // um registro por choque: os lotes juntam rajadas depois
        }
        else if (f.tipo === 'contato' && f.par !== 'bey-bey') {
          guardar(`${f.par} força (N)`, f.forca);
          guardar(`${f.par} desliz. (m/s)`, f.deslizamento);
        } else if (f.tipo === 'contato') guardar('bey-bey contínuo força (N)', f.forca);
      }
    }
    duelos++; segundos += r.mundo.tick * DT;
    console.log(`duelo ${duelos} ${a} × ${b} s${s}: ${(r.mundo.tick * DT).toFixed(1)} s ${r.resultado ? r.resultado.finalizacao : '[teto]'}`);
  }
}

const f = (x: number): string => (Number.isFinite(x) ? x.toPrecision(4) : '—');
console.log(`\n${duelos} duelos com arcade, ${segundos.toFixed(0)} s de batalha, ${pares.length} pares × ${SEMENTES} sementes`);
for (const k of [...am.keys()].sort()) {
  const r = resumir(am.get(k)!, PERC);
  console.log(`${k.padEnd(34)} n=${String(r.n).padStart(6)} (${(r.n / duelos).toFixed(1)}/duelo) min ${f(r.min)} ` +
    Object.entries(r.p).map(([q, x]) => `${q} ${f(x)}`).join(' ') + ` máx ${f(r.max)}`);
}
console.log(`\nníveis pelos limiares atuais (toque, leve, médio, forte, fortíssimo): ${niveisVelhos.join(' / ')}`);
const iv = resumir(intervalos, [10, 25, 50]);
console.log(`intervalo entre choques: p10 ${f(iv.p['p10']!)} · p25 ${f(iv.p['p25']!)} · p50 ${f(iv.p['p50']!)} s`);
const todos = am.get('livre (N·s)') ?? [];
const pr = resumir(todos, PERC);
for (const [q, x] of Object.entries(pr.p)) {
  const acima = todos.filter((y) => y >= x).length;
  console.log(`${q} = ${f(x)} N·s: ${acima} choques (${(acima / duelos).toFixed(2)}/duelo, 1 a cada ${(segundos / Math.max(1, acima)).toFixed(1)} s)`);
}
if (SAIDA) writeFileSync(SAIDA, JSON.stringify({ duelos, segundos, pares, amostras: Object.fromEntries(am), intervalos, choques }));
