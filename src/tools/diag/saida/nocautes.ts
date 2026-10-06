// claude---(diag-saida)
// Nocautes de diagnóstico: as mesmas sementes do solo com uma peça da física desligada por vez
// (variantes.ts). Pega o cadeado da fila de medição (fila.ts) enquanto roda.
//   node src/tools/diag/saida/nocautes.ts <bey> [--sementes 20] [--teto 30] [--so nome,nome]

import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarBancada, rodarSolo } from '../../bancada/duelo.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';
import { comFila } from './fila-diag.ts';
import { VARIANTES, prepararVariante } from './variantes.ts';

const args = process.argv.slice(2);
const opcao = (nome: string, padrao: number): number => {
  const i = args.indexOf(`--${nome}`);
  return i >= 0 ? Number(args[i + 1]) : padrao;
};

async function principal(): Promise<void> {
  const c = carimbar();
  console.log(`[diag-saida] ${rotulo(c)} · ${c.ramo} · ${c.quando} · nocautes ${args.join(' ')}`);
  const dados = await carregarDadosNode();
  const banc0 = criarBancada(dados);
  const id = args[0]!;
  const n = opcao('sementes', 20), teto = opcao('teto', 30);
  const so = args.includes('--so') ? args[args.indexOf('--so') + 1]!.split(',') : null;
  for (const va of VARIANTES) {
    if (so && !so.includes(va.nome)) continue;
    const { banc, spec: transformar, desfazer } = prepararVariante(dados, banc0, va.nome);
    const spec = transformar(banc.spec(id));
    const saiu: number[] = [], parou: number[] = [];
    let tSaida = 0, rMax = 0;
    for (let s = 1; s <= n; s++) {
      let r = 0;
      const solo = rodarSolo(banc, spec, s, { tetoSegundos: teto, aoPasso: (m) => { const p = m.corpos[0]!.p; r = Math.max(r, Math.hypot(p.x, p.z)); } });
      rMax += r;
      if (solo.fim?.tipo === 'saiu') { saiu.push(s); tSaida += solo.ticks / 2000; }
      else if (solo.fim?.tipo === 'parou') parou.push(s);
    }
    desfazer();
    console.log(`${va.nome.padEnd(18)} saiu ${String(saiu.length).padStart(2)}/${n} [${saiu.join(',')}] t médio ${
      (saiu.length ? tSaida / saiu.length : 0).toFixed(2)
    } s · ` +
      `parou ${parou.length} · teto ${n - saiu.length - parou.length} · r máx médio ${((rMax / n) * 1000).toFixed(1)} mm`);
  }
}

await comFila(`diag-saida nocautes ${args.join(' ')}`, principal);
