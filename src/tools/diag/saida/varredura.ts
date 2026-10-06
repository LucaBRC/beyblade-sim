// claude---(diag-saida)
// Hipótese (d): o lançamento perturbado sai forte demais? Parte do lançamento nominal (sem perturbação) e
// muda um fator por vez, dentro da faixa de perturbar() (lancamentos.ts). Pega o cadeado da fila.
//   node src/tools/diag/saida/varredura.ts <bey> [--teto 30]

import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarBancada, rodarSolo } from '../../bancada/duelo.ts';
import { lancamento } from '../../bancada/lancamentos.ts';
import type { LaunchParams } from '../../../sim/comandos.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';
import { comFila } from './fila-diag.ts';

const args = process.argv.slice(2);
const teto = args.includes('--teto') ? Number(args[args.indexOf('--teto') + 1]) : 30;
const grau = Math.PI / 180;

await comFila(`diag-saida varredura ${args.join(' ')}`, async () => {
  const c = carimbar();
  console.log(`[diag-saida] ${rotulo(c)} · ${c.ramo} · ${c.quando} · varredura ${args.join(' ')}`);
  const banc = criarBancada(await carregarDadosNode());
  const id = args[0]!;
  const base = lancamento(banc.spec(id), 0, 'normal', banc.omegaLancador);
  const casos: [string, (p: LaunchParams) => LaunchParams][] = [['nominal', (p) => p]];
  for (let k = 0; k < 8; k++) casos.push([`fase ${k * 45}°`, (p) => ({ ...p, fase: k * 45 * grau })]);
  for (const f of [-1, 1]) {
    casos.push([`ω ${f > 0 ? '+' : '−'}8%`, (p) => ({ ...p, omega: p.omega * (1 + 0.08 * f) })]);
    casos.push([`v ${f > 0 ? '+' : '−'}8%`, (p) => ({ ...p, velocidade: p.velocidade * (1 + 0.08 * f) })]);
    casos.push([`incl ${f > 0 ? '+' : '−'}3°`, (p) => ({ ...p, inclinacao: p.inclinacao + 3 * grau * f })]);
    casos.push([`dir ${f > 0 ? '+' : '−'}3°`, (p) => ({ ...p, direcao: p.direcao + 3 * grau * f })]);
    casos.push([`x ${f > 0 ? '+' : '−'}5mm`, (p) => ({ ...p, x: p.x + 0.005 * f })]);
  }
  for (const [nome, f] of casos) {
    let rMax = 0;
    const s = rodarSolo(
      banc, id, 1, { tetoSegundos: teto, params: f(base), aoPasso: (m) => { const p = m.corpos[0]!.p; rMax = Math.max(rMax, Math.hypot(p.x, p.z)); } }
    );
    const fim = s.fim?.tipo === 'saiu' ? `SAIU (saída ${s.fim.saida})` : s.fim?.tipo === 'parou' ? `parou (${s.fim.motivo})` : 'teto';
    console.log(`${nome.padEnd(10)} ${fim.padEnd(16)} aos ${(s.ticks / 2000).toFixed(2).padStart(6)} s · r máx ${(rMax * 1000).toFixed(1)} mm`);
  }
});
