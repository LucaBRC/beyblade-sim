// claude---(fidelidade-decisoes)
// Comportamentos 22 e 23: como cada duelo termina e onde o giro vai. Por duelo: finalização, tempo, vencedor, nº de sequências de
// choque, giro de cada lado no 1º choque e no fim, e a perda de giro dentro das sequências de choque × a passiva (fora delas).
//   node src/tools/diag/fidelidade-decisoes/duelo-duracao.ts <bey A> <bey B> [--sementes 10] [--teto 300]
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarBancada, rodarDuelo } from '../../bancada/duelo.ts';
import { giro, omega } from '../../../sim/corpo.ts';
import { inclinacao } from '../../../sim/mundo.ts';
import { DT } from '../../../sim/mundo.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';

const args = process.argv.slice(2);
const op = (n: string, p: number) => { const i = args.indexOf(`--${n}`); return i >= 0 ? Number(args[i + 1]) : p; };
const [A = 'flame-libra-t125es', B = 'rock-leone-145wb'] = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1]!.startsWith('--')));
const [nSem, teto] = [op('sementes', 10), op('teto', 300)];
const serie = args.includes('--serie');
const base = criarBancada(await carregarDadosNode());
// contrafactuais só em memória: atrito (--mm-atrito) e restituição (--mm-rest) do par metal × metal
const mm = base.materiais['metal-metal'], novoMu = op('mm-atrito', mm.atrito), novoE = op('mm-rest', mm.restituicao);
const zero = args.includes('--sem-atrito-bey-bey'); // todos os pares sem atrito: separa o torque da normal nos flancos do contorno
const tab = { ...base.materiais, 'metal-metal': { ...mm, atrito: novoMu, restituicao: novoE } };
if (zero) for (const k of Object.keys(tab) as (keyof typeof tab)[]) tab[k] = { ...tab[k], atrito: 0 };
const banc = { ...base, materiais: tab };
console.log(`metal × metal: atrito ${novoMu} (dado ${mm.atrito}), restituição ${novoE} (dado ${mm.restituicao})`);
const rpm = (w: number) => (Math.abs(w) * 60) / (2 * Math.PI);
console.log(rotulo(carimbar()), `${A} (0) × ${B} (1), ${nSem} sementes, teto ${teto} s`);
console.log(
  '\nsemente | fim | t (s) | vencedor | choques (sequências) | t 1º choque (s) | rpm A/B antes do 1º choque → no fim | rpm logo depois da 1ª sequência de choque'
);
const tempos: number[] = [];
for (let s = 1; s <= nSem; s++) {
  let antes = '', wn: string[] = [], seq = 0, dentro = false, t1 = NaN, wAntes = [NaN, NaN], wUlt = [NaN, NaN], ate = 0, tSeq = NaN;
  let wSeq = null as number[] | null;
  const d = rodarDuelo(banc, A, B, s, { tetoSegundos: teto, aoPasso: (m, fatos) => {
    const w = [giro(m.corpos[0]!), giro(m.corpos[1]!)];
    const agora = m.corpos.map(
      (c) => `|ω| ${rpm(Math.hypot(omega(c).x, omega(c).y, omega(c).z)).toFixed(0)} inc ${(inclinacao(c) * 180 / Math.PI).toFixed(0)}°`
    ).join(' / ');
    if (serie && m.emContato.has(1) && !wSeq) console.log(`    t ${(m.tick * DT).toFixed(4)}: ${agora}`);
    if (fatos.some((f) => f.tipo === 'choque') && Number.isNaN(t1)) wn = [antes, agora];
    antes = agora;
    if (fatos.some((f) => f.tipo === 'choque')) { if (!dentro) seq++; if (Number.isNaN(t1)) { t1 = m.tick * DT; wAntes = wUlt; } }
    const antesDentro = dentro;
    dentro = m.emContato.has(1);
    if (dentro) ate = m.tick;
    if (antesDentro && !dentro && !wSeq) { wSeq = w; tSeq = m.tick * DT; }
    wUlt = w;
  } });
  const t = (d.resultado ? d.resultado.tick : d.ticks) * DT;
  tempos.push(t);
  const r = d.resultado;
  console.log(
    `${s} | ${r?.finalizacao ?? 'teto'} | ${t.toFixed(1)} | ${
      r ? (r.vencedor === null ? '—' : r.vencedor === 0 ? 'A' : 'B') : '—'
    } | ${seq} | ${t1.toFixed(2)} | ${
      wAntes.map(rpm).map((x) => x.toFixed(0)).join('/')
    } → ${wUlt.map(rpm).map((x) => x.toFixed(0)).join('/')} | logo depois da 1ª sequência ${
      wn.length > 1 ? `[antes ${wn[0]} → depois ${wn[1]}] ` : ''
    }${
      wSeq ? `${wSeq.map(rpm).map((x) => x.toFixed(0)).join('/')} (contato de ${(t1).toFixed(2)} a ${tSeq.toFixed(3)} s)` : 'o duelo acabou dentro dela'
    }`
  );
}
const o = [...tempos].sort((a, b) => a - b);
console.log(`\nmediana ${((o[(o.length - 1) >> 1]! + o[o.length >> 1]!) / 2).toFixed(1)} s, mín ${o[0]!.toFixed(1)}, máx ${o.at(-1)!.toFixed(1)}`);
