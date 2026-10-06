// claude---(diag-saida)
// Choques bey × bey de um duelo: de onde vem a velocidade normal (centros de massa ou giro das bordas),
// a inclinação da normal e quanto o impulso normal pôs em translação. Para os ring-outs de duelo.
//   node src/tools/diag/saida/beys.ts <beyA> <beyB> <sementes,...> [--teto 30] [--jn 0.01]

import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarBancada, comandosDeLancamento } from '../../bancada/duelo.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';
import { rastrear } from './rastro.ts';
import { descreverFim } from './relatorio.ts';

const args = process.argv.slice(2);
const opcao = (nome: string, padrao: number): number => {
  const i = args.indexOf(`--${nome}`);
  return i >= 0 ? Number(args[i + 1]) : padrao;
};
const c = carimbar();
console.log(`[diag-saida] ${rotulo(c)} · ${c.ramo} · ${c.quando} · beys ${args.join(' ')}`);
const banc = criarBancada(await carregarDadosNode());
const specs = [banc.spec(args[0]!), banc.spec(args[1]!)] as const;
const limiar = opcao('jn', 0.01);
const grau = (x: number) => ((x * 180) / Math.PI).toFixed(0);
let jnTot = 0, jnGiro = 0, nTot = 0, nGiro = 0;
for (const s of args[2]!.split(',').map(Number)) {
  const r = rastrear(
    {
      chao: banc.chao, arena: banc.arena, materiais: banc.materiais, specs, comandos: comandosDeLancamento(banc, specs, s), semente: s,
      tetoSegundos: opcao('teto', 30)
    }
  );
  console.log(`\n== semente ${s}: ${descreverFim(r)} · divergências ${r.divergencias}`);
  for (let i = 0; i < r.ticks.length; i++) {
    const t = r.ticks[i]!;
    for (const k of t.contatos) {
      if (k.par !== 'bey' || k.jn <= 0) continue;
      jnTot += k.jn; nTot++;
      const giro = Math.abs(k.vnGiroA + k.vnGiroB) > Math.abs(k.vnCentros);
      if (giro) { jnGiro += k.jn; nGiro++; }
      if (k.jn < limiar) continue;
      const depois = r.ticks[Math.min(i + 1, r.ticks.length - 1)]!.corpos;
      console.log(`  t ${(t.tick / 2000).toFixed(3)} jn ${(k.jn * 1000).toFixed(1)} mN·s · n ${grau(Math.acos(k.normal.y))}° da vertical · ` +
        `vn0 ${k.vn0.toFixed(2)} = centros ${k.vnCentros.toFixed(2)} + giro A ${k.vnGiroA.toFixed(2)} + giro B ${k.vnGiroB.toFixed(2)} m/s · ` +
        `cos(n, borda) A ${k.cosBordaA.toFixed(2)} B ${k.cosBordaB.toFixed(2)} · e ${k.e.toFixed(2)} · ΔT normal ${(k.dTn * 1000).toFixed(1)} mJ · ` +
        `vy depois ${depois[0]!.vy.toFixed(2)} / ${depois[1]!.vy.toFixed(2)} m/s`);
    }
  }
}
console.log(`\nchoques com jn > 0: ${nTot}; com |vn do giro| > |vn dos centros|: ${nGiro} (${((100 * nGiro) / (nTot || 1)).toFixed(0)}%), ` +
  `${((100 * jnGiro) / (jnTot || 1)).toFixed(0)}% do jn`);
