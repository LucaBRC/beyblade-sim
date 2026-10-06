// claude---(arcade-regras)
// Duração e fins da BATALHA arcade (o caminho da visão: novaRodada + avancar de src/tools/visao/batalha.ts), por par de
// tipos, e a perda de giro de cada lado por sequência de choque (Δ|giro| do tick antes do 1º contato ao tick em que o par
// se solta). Medida pesada: pela fila.
//   npm run medir -- arcade:duracao -- --par 0 --sementes 8 [--teto 40] [--sem-atributos]
// --par i: 0 ataque × stamina, 1 ataque × defesa, 2 stamina × stamina, 3 defesa × ataque (lista PARES abaixo).
// --antes: a batalha de antes do modo Arcade (data/arcade.ts sem os grupos vida, dano, atracao e atributos: as regras novas
// ficam null, que é a física de antes bit a bit; os replays conferem). Sem ela: o modo Arcade com os atributos de cada lado.
// A rodada é a de novaRodada (batalha.ts), mas com comArcade(spec, arcade, lado): o ar de cada lado com o STA dele.
import { DT } from '../../../sim/mundo.ts';
import { giro } from '../../../sim/corpo.ts';
import { criarContexto, avancar, CADA_CONTATO, type Contexto, type Rodada } from '../../visao/batalha.ts';
import { enfileirar } from '../../../sim/mundo.ts';
import { criarMundoDeJogo } from '../../../regras/mundo.ts'; // claude---(a2-ganchos)
import { compilarBey } from '../../../content/compilar-bey.ts';
import { comArcade, type ArcadeDaBatalha } from '../../../content/compilar-arcade.ts';
import { arcadeDaRodada } from '../../../content/atributos-rodada.ts';
import { lancamento, perturbar } from '../../bancada/lancamentos.ts';
import { criarPrng } from '../../../core/prng.ts';
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { compilarArcade } from '../../../content/compilar-arcade.ts';
import type { BeySpec } from '../../../sim/bey-spec.ts';
import { percentil } from '../percentis.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';

const PARES: readonly (readonly [string, string, string])[] = [
  ['ataque × stamina', 'storm-pegasus-105rf', 'flame-libra-t125es'],
  ['ataque × defesa', 'storm-pegasus-105rf', 'rock-leone-145wb'],
  ['stamina × stamina', 'flame-libra-t125es', 'burn-fireblaze-135ms'],
  ['defesa × ataque', 'rock-leone-145wb', 'galaxy-pegasus-w105r2f'],
];
const args = process.argv.slice(2);
const opcao = (nome: string, padrao: number): number => { const i = args.indexOf(`--${nome}`); return i >= 0 ? Number(args[i + 1]) : padrao; };
const PAR = opcao('par', 0), SEMENTES = opcao('sementes', 8), TETO = opcao('teto', 40);
const ANTES = args.includes('--antes');

const dados = await carregarDadosNode();
// --tuning chave=valor[,chave=valor]: sobrepõe o data/tuning só nesta medida (calibração; nada é gravado)
const iT = args.indexOf('--tuning');
if (iT >= 0) for (const kv of args[iT + 1]!.split(',')) { const [k, x] = kv.split('='); dados.tuning[k!] = Number(x); }
const ctx = criarContexto(dados);
const [nomePar, a, b] = PARES[PAR]!;
const semNovos = { ...dados, arcade: dados.arcade && { ...dados.arcade, vida: undefined, dano: undefined, atracao: undefined, atributos: undefined } };
const base = compilarArcade(ANTES ? semNovos : dados);

/** novaRodada (batalha.ts) com o índice do lado no comArcade. */
function rodada(c: Contexto, semente: number, arcade: ArcadeDaBatalha): Rodada {
  const specs = [a, b].map((id, lado) => comArcade(compilarBey(id, c.dados), arcade, lado)) as [BeySpec, BeySpec];
  const mundo = criarMundoDeJogo(
    {
      chao: c.chao, beys: specs, semente, materiais: c.materiais, arena: c.arena, fatosContato: { cada: CADA_CONTATO }, arcade: arcade.regras,
      ...(c.mesa ? { posRodada: { mesa: c.mesa } } : {})
    }
  );
  const prng = criarPrng(semente);
  specs.forEach(
    (spec, lado) => enfileirar(
      mundo, { tick: 0, tipo: 'lancar', corpo: lado, params: perturbar(lancamento(spec, lado as 0 | 1, 'normal', c.omegaLancador), prng) }
    )
  );
  return { mundo, semente, specs, fatos: [], ultimos: [], resultado: null, velocidade: arcade.velocidade };
}
const duracoes: number[] = [], perdas: [number, number][] = [];
const fins = { giro: 0, saida: 0, empate: 0, teto: 0 };
let saidaCedo = 0;
const t0 = performance.now();
for (let s = 1; s <= SEMENTES; s++) {
  const r = rodada(ctx, s * 7919, ANTES ? base : arcadeDaRodada(dados, base, [a, b]));
  let primeiro = -1, inicio: [number, number] | null = null, antes: [number, number] = [0, 0];
  while (!r.resultado && r.mundo.tick < TETO / DT) {
    avancar(r, ctx);
    const [c0, c1] = r.mundo.corpos as [typeof r.mundo.corpos[0], typeof r.mundo.corpos[0]];
    const agora: [number, number] = [Math.abs(giro(c0)), Math.abs(giro(c1))];
    const junto = r.mundo.emContato.size > 0;
    if (junto && !inicio) { inicio = antes; if (primeiro < 0) primeiro = r.mundo.tick; }
    if (!junto && inicio) { perdas.push([inicio[0] - agora[0], inicio[1] - agora[1]]); inicio = null; }
    antes = agora;
  }
  const res = r.resultado;
  if (!res) { fins.teto++; duracoes.push(TETO); continue; } // conta como TETO s nos percentis (≥)
  duracoes.push(res.tick * DT);
  if (res.finalizacao === 'ring-out') { fins.saida++; if (primeiro >= 0 && (res.tick - primeiro) * DT <= 1.5) saidaCedo++; }
  else if (res.finalizacao === 'sleep-out') fins.giro++;
  else fins.empate++;
}
duracoes.sort((x, y) => x - y);
const p = (q: number): string => (duracoes.length ? percentil(duracoes, q).toFixed(1) : '—');
const fortes = perdas.filter(([x, y]) => x + y > 5); // sequências com perda visível (> 5 rad/s somados)
const soma = fortes.reduce((acc, [x, y]) => [acc[0] + x, acc[1] + y], [0, 0]);
const razoes = fortes.map(([x, y]) => y / Math.max(x, 1e-9)).sort((x, y) => x - y);
console.log(`[medida] ${rotulo(carimbar())} ${ANTES ? '(antes do modo Arcade)' : '(modo Arcade)'}${iT >= 0 ? ` tuning ${args[iT + 1]}` : ''}`);
console.log(`${nomePar}: ${a} × ${b}, ${SEMENTES} sementes, teto ${TETO} s, ${((performance.now() - t0) / 1000).toFixed(0)} s de máquina`);
console.log(`duração (s): p10 ${p(10)} · p50 ${p(50)} · p90 ${p(90)}`);
console.log(
  `fins: giro ${fins.giro} · saída ${fins.saida} · empate ${fins.empate} · teto ${fins.teto} · ring out ≤ 1,5 s do 1º choque ${saidaCedo}/${SEMENTES}`
);
console.log(
  `sequências de choque com perda > 5 rad/s: ${fortes.length}; perda somada ${a} ${soma[0]!.toFixed(0)} · ${b} ${soma[1]!.toFixed(0)} rad/s (razão ${
    (soma[1]! / Math.max(soma[0]!, 1e-9)).toFixed(2)
  }); razão por sequência p50 ${
    razoes.length ? percentil(razoes, 50).toFixed(2) : '—'
  }`
);
