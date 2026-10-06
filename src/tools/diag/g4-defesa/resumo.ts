// claude---(g4-defesa)
// Resumo das medidas do g4-defesa: por variante, a vitória da stamina (Wilson), os fins, a duração, o giro de cada tipo e o orçamento de perda.
//   node src/tools/diag/g4-defesa/resumo.ts <json...>   (vários arquivos: os duelos se juntam; saem uma tabela por conjunto de pares)
import { readFileSync } from 'node:fs';
import { PASSO_S } from './duelo.ts';
import { media, percentil, sobrepoe, textoTaxa } from './estatistica.ts';
import { VARIANTES } from './variantes.ts';
import type { DueloG4 } from './trabalhador.ts';

const arquivos = process.argv.slice(2);
const todos: DueloG4[] = [];
let cpu = 0;
for (const a of arquivos) { const j = JSON.parse(readFileSync(a, 'utf8')) as { duelos: DueloG4[]; cpuS: number }; todos.push(...j.duelos); cpu += j.cpuS; }

/** quem é a stamina neste duelo (lado) */
const ladoS = (d: DueloG4): 0 | 1 => (d.ids[0] === d.stamina ? 0 : 1);
const venceu = (d: DueloG4): 'S' | 'D' | null => (d.vencedor === null ? null : d.vencedor === ladoS(d) ? 'S' : 'D');
const FIMS = ['ring-out', 'tombou', 'sem giro', 'empate', 'teto'];
/** fonte → grupo do orçamento */
const GRUPOS: readonly [string, readonly string[]][] = [
  ['ponta', ['ponta']], ['pancada', ['impacto', 'continuo', 'roubo', 'outros']], ['devolução', ['devolucaoPancada', 'devolucaoPonta', 'devolucaoHpSta']],
  ['dano extra', ['danoExtra']], ['ar+eixo', ['ar', 'eixo']], ['resíduo', ['residuo', 'comandos']],
];

export function porVariante(ds: readonly DueloG4[], id: string, filtro: (d: DueloG4) => boolean = () => true): DueloG4[] {
  return ds.filter((d) => d.variante === id && filtro(d));
}

function tabelaDeFins(ds: readonly DueloG4[]): string {
  const c = (f: string): number => ds.filter((d) => d.fim === f).length;
  const dePerdedor = (t: 'S' | 'D'): string => {
    const perdidos = ds.filter((d) => venceu(d) !== null && venceu(d) !== t);
    return `${t === 'S' ? 'stamina' : 'defesa'} perde: ${
      perdidos.length ? FIMS.slice(0, 3).map((f) => `${f} ${perdidos.filter((d) => d.fim === f).length}`).join(', ') : '–'
    }`;
  };
  return `${FIMS.map((f) => `${f} ${c(f)}`).join(' | ')} || ${dePerdedor('S')}; ${dePerdedor('D')}`;
}

/** perda por fonte, % do giro inicial por s de duelo (soma das perdas ÷ soma das durações), por tipo */
function orcamento(ds: readonly DueloG4[], t: 'S' | 'D'): string {
  const dur = ds.reduce((a, d) => a + d.duracao, 0) || 1;
  const lado = (d: DueloG4): 0 | 1 => (t === 'S' ? ladoS(d) : ((1 - ladoS(d)) as 0 | 1));
  const total = ds.reduce((a, d) => a + Object.values(d.fontes[lado(d)] ?? {}).reduce((x, y) => x + y, 0), 0);
  const g = GRUPOS.map(
    ([nome, fs]) => `${nome} ${((100 * ds.reduce((a, d) => a + fs.reduce((x, f) => x + (d.fontes[lado(d)]?.[f] ?? 0), 0), 0)) / dur).toFixed(2)}`
  );
  return `${g.join(' | ')} | total ${((100 * total) / dur).toFixed(2)}`;
}

function bloco(ds: readonly DueloG4[], id: string, base: readonly DueloG4[]): string[] {
  if (ds.length === 0) return [];
  const v = VARIANTES.find((x) => x.id === id);
  const kS = ds.filter((d) => venceu(d) === 'S').length, kD = ds.filter((d) => venceu(d) === 'D').length;
  const out = [
    `\n#### ${v?.texto ?? id}`,
    `- duelos ${ds.length}; vitória da STAMINA ${textoTaxa(kS, ds.length)}; da defesa ${textoTaxa(kD, ds.length)}; sem vencedor ${ds.length - kS - kD}`
  ];
  if (id !== 'base' && id !== 'e3' && base.length) {
    const kb = base.filter((d) => venceu(d) === 'S').length;
    out.push(
      `- contra a referência (base; e3 para as e3*) (${textoTaxa(kb, base.length)}): ${
        sobrepoe(kS, ds.length, kb, base.length) ? 'IC sobrepõem (sem efeito demonstrado)' : 'IC NÃO sobrepõem (efeito)'
      }`
    );
  }
  out.push(`- fins: ${tabelaDeFins(ds)}`);
  const dur = ds.map((d) => d.duracao);
  out.push(`- duração s: p25 ${percentil(dur, 0.25).toFixed(1)} · p50 ${percentil(dur, 0.5).toFixed(1)} · p75 ${percentil(dur, 0.75).toFixed(1)}`);
  const t50 = (t: 'S' | 'D'): string => {
    const v50 = ds.map((d) => d.t50[t === 'S' ? ladoS(d) : 1 - ladoS(d)]).filter((x): x is number => x !== null);
    return `${t === 'S' ? 'stamina' : 'defesa'} ${v50.length}/${ds.length}${v50.length ? ` (mediana ${percentil(v50, 0.5).toFixed(1)} s)` : ''}`;
  };
  out.push(`- duelos em que a barra de giro cai a 50% (mediana do instante): ${t50('S')} · ${t50('D')}`);
  const barraFim = (t: 'S' | 'D'): number => media(ds.map((d) => (d.barra[d.barra.length - 1] ?? [NaN, NaN])[t === 'S' ? ladoS(d) : 1 - ladoS(d)] as number));
  const curva = (t: 'S' | 'D'): string => [5, 10, 20, 30, 45, 60, 75].map((s) => {
    const v = ds.filter((d) => d.barra.length >= s / PASSO_S).map(
      (d) => (d.barra[s / PASSO_S - 1] as readonly [number, number])[t === 'S' ? ladoS(d) : 1 - ladoS(d)] as number
    );
    return v.length === ds.length ? `${s}s ${media(v).toFixed(2)}` : '';
  }).filter((x) => x).join(' · ');
  out.push(`- barra média ao longo do tempo (só onde todos os duelos chegaram): stamina ${curva('S')}`, `  defesa ${curva('D')}`);
  out.push(`- barra de giro na última amostra (média; quem perdeu está perto de 0): stamina ${barraFim('S').toFixed(2)} · defesa ${barraFim('D').toFixed(2)}`);
  const dif = ds.map(
    (d) => { const b = d.barra[d.barra.length - 1] ?? [NaN, NaN]; return (b[ladoS(d)] as number) - (b[1 - ladoS(d)] as number); }
  ).filter((x) => !Number.isNaN(x));
  const m = media(dif), dp = Math.sqrt(dif.reduce((a, x) => a + (x - m) ** 2, 0) / Math.max(1, dif.length - 1)),
  tc = dif.length <= 10 ? 2.262 : dif.length <= 30 ? 2.045 : 1.96;
  const aFrente = dif.filter((x) => x >= 0.03).length, atras = dif.filter((x) => x <= -0.03).length;
  out.push(
    `- barra da stamina menos a da defesa na última amostra: ${m >= 0 ? '+' : ''}${m.toFixed(3)} ± ${
      ((tc * dp) / Math.sqrt(dif.length)).toFixed(3)
    } (IC95, t); stamina à frente por ≥ 3 pontos em ${aFrente}, atrás em ${atras}, de ${dif.length} (a regra do relógio, F2)`
  );
  out.push(`- perda de giro, % do giro do começo por s de duelo (${GRUPOS.map(([n]) => n).join(' | ')} | total):`);
  out.push(`  - stamina: ${orcamento(ds, 'S')}`, `  - defesa:  ${orcamento(ds, 'D')}`);
  const teto = ds.filter((d) => d.fim === 'teto');
  if (teto.length) {
    const aFrente = teto.filter((d) => { const b = d.barra[d.barra.length - 1]!; return (b[ladoS(d)] as number) > (b[1 - ladoS(d)] as number); }).length;
    out.push(`- nos ${teto.length} que chegaram ao teto: a stamina estava com a barra maior em ${aFrente}`);
  }
  return out;
}

const conjuntos = [...new Set(todos.map((d) => `${d.defesa} × ${d.stamina}`))];
console.log(`CPU gasta nos duelos destes arquivos: ${cpu.toFixed(0)} s; ${todos.length} duelos; ${conjuntos.length} pares`);
const ordem = VARIANTES.map((v) => v.id).filter((id) => todos.some((d) => d.variante === id));
const grupos: [string, (d: DueloG4) => boolean][] = [
  ['TODOS OS PARES JUNTOS', () => true],
  ...(conjuntos.length > 1 ? conjuntos.map((c): [string, (d: DueloG4) => boolean] => [c, (d) => `${d.defesa} × ${d.stamina}` === c]) : [])
];
for (const [nome, f] of grupos) {
  console.log(`\n### ${nome}`);
  const ref = (id: string): DueloG4[] => porVariante(todos, id.startsWith('e3') ? 'e3' : 'base', f);
  for (const id of ordem) for (const l of bloco(porVariante(todos, id, f), id, ref(id))) console.log(l);
}
