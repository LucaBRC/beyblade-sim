// claude---(teto-devolucao)
// de onde sai o giro: perda de |giro| nos ticks com bey × bey em contato (pancada) × nos outros (ponta, ar, parede)
// uso: node orcamento.ts <fatia> <fatias> --tuning '{}' --beys a,b,c --sementes 1,2 --teto 120
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarContexto, novaRodada, avancar } from '../../visao/batalha.ts';
import { DT } from '../../../sim/mundo.ts';
import { giro } from '../../../sim/corpo.ts';
const arg = (n: string, p: string): string => { const i = process.argv.indexOf(n); return i < 0 ? p : process.argv[i + 1]!; };
const [fatia, fatias] = process.argv.slice(2, 4).map(Number) as [number, number];
const lidos = await carregarDadosNode();
const ctx = criarContexto({ ...lidos, tuning: { ...lidos.tuning, ...(JSON.parse(arg('--tuning', '{}')) as Record<string, number>) } });
const beys = arg('--beys', 'rock-leone-145wb,storm-pegasus-105rf-v2').split(','), sem = arg('--sementes', '1').split(',').map(Number);
const teto = Number(arg('--teto', '120'));
let k = 0;
for (let i = 0; i < beys.length; i++) for (let j = i + 1; j < beys.length; j++) for (const s of sem) {
  if (k++ % fatias !== fatia) continue;
  const r = novaRodada(ctx, beys[i]!, beys[j]!, s);
  const w0 = [0, 0]; // o giro de lançamento: o maior |giro| nos primeiros 0,2 s (no tick 0 o bey ainda não foi lançado)
  let prev = [0, 0];
  const pan = [0, 0], pas = [0, 0], gan = [0, 0]; let choques = 0, rec = 0;
  while (!r.resultado && r.mundo.tick * DT < teto) {
    avancar(r, ctx);
    choques += r.ultimos.filter((f) => f.tipo === 'choque').length;
    const emC = r.mundo.emContato.size > 0;
    if (emC) rec = 4; else if (rec > 0) rec--;
    r.mundo.corpos.forEach((c, n) => {
      if (!c.ativo) return;
      const w = Math.abs(giro(c)), d = w - prev[n]!;
      if (r.mundo.tick * DT < 0.2) { w0[n] = Math.max(w0[n]!, w); prev[n] = w; return; }
      if (d > 0) gan[n]! += d; else if (rec > 0) pan[n]! -= d; else pas[n]! -= d;
      prev[n] = w;
    });
  }
  const pct = (x: number, n: number) => +(100 * x / w0[n]!).toFixed(1);
  console.log(JSON.stringify({ a: beys[i], b: beys[j], s, fim: r.resultado ? +(r.resultado.tick * DT).toFixed(1) : null,
    como: r.resultado?.finalizacao ?? 'teto', choques,
    pancada: [pct(pan[0]!, 0), pct(pan[1]!, 1)], passiva: [pct(pas[0]!, 0), pct(pas[1]!, 1)], ganho: [pct(gan[0]!, 0), pct(gan[1]!, 1)] }));
}
