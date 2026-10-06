// claude---(wd-crista)
// Tick a tick do bey 0 no duelo da semente do dono (caminho da batalha): em cada tick em que o passo dá ao bey um Δv vertical
// > --limiar m/s (descontada a gravidade), imprime o estado ANTES do passo e o contato da ponta que o sim monta (centro da bola,
// normal do chão ali, penetração) e o resultado DEPOIS. Só leitura. uso: node ticks-pulo.ts [--fisica] [--semente N] [--lado 0|1]
// [--limiar 0.05] [--de 0] [--ate 6] [--janela 3] [--max 6] [--estadio id] [--ticks A:B] (imprime todos os ticks de A a B com a penetração e a
// normal EXATAS (exato.ts) ao lado das do modelo, e a energia acumulada desde A)
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { compilarArcade, ARCADE_NEUTRO } from '../../../content/compilar-arcade.ts';
import { avancar, criarContexto, novaRodada } from '../../visao/batalha.ts';
import { DT, GRAVIDADE, inclinacao } from '../../../sim/mundo.ts';
import { energiaCinetica, giro } from '../../../sim/corpo.ts';
import { contatoDaPonta } from '../../../sim/contato-chao.ts';
import { add, rotate, v } from './util.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';
import { contatoExato } from './exato.ts';

const args = process.argv.slice(2);
const opc = (n: string, p: string): string => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1]! : p; };
const semente = Number(opc('semente', '543457')), a = opc('a', 'beat-lynx-th170wd'), b = opc('b', 'big-bang-pegasis-f-d');
const de = Number(opc("de", "0")), lado = Number(opc("lado", "0")), limiar = Number(opc('limiar', '0.05')), ate = Number(opc('ate', '6')),
janela = Number(opc('janela', '3')), max = Number(opc('max', '6'));
const dados = await carregarDadosNode();
if (args.includes('--ligar')) dados.tuning['fisica.contatoBolaExato'] = 1; // claude---(wd-crista) liga o toggle (contato exato no sim)
const ctx = criarContexto(dados, opc('estadio', 'bb10'));
const r = novaRodada(ctx, a, b, semente, args.includes('--fisica') ? ARCADE_NEUTRO : compilarArcade(dados));
const c = r.mundo.corpos[lado]!;
const f = (x: number, d = 2) => x.toFixed(d), mm = (x: number) => f(x * 1000, 3), gr = (x: number) => f((x * 180) / Math.PI, 1);
console.log(`${rotulo(carimbar())} bey ${lado} (${r.specs[lado]!.id}) ${
  args.includes('--fisica') ? 'FÍSICA PURA' : 'ARCADE'
} semente ${semente}; ponta ${c.spec.ponta.forma} R ${mm(c.spec.ponta.raio)} mm, l ${mm(c.spec.l)} mm, ` +
  `raioGiro ${mm(c.spec.ponta.raioGiro)} mm, restituição ${c.spec.restituicao}, μ ${c.spec.ponta.atrito}, m ${f(c.spec.massa * 1000, 1)} g`);
interface Linha { tick: number; txt: string; dvy: number }
const faixa = opc('ticks', '').split(':').map(Number); // --ticks A:B
const emFaixa = (t: number) => faixa.length === 2 && t >= faixa[0]! && t <= faixa[1]!;
let e0faixa = 0;
const hist: Linha[] = [];
const picos: number[] = [];
while (r.mundo.tick < ate / DT && !r.resultado) {
  const m = r.mundo, tick = m.tick;
  const antes = { p: c.p, v: c.v, e: energiaCinetica(c) + c.spec.massa * GRAVIDADE * c.p.y };
  const k = contatoDaPonta(c, m.chao);
  const R = c.spec.ponta.raio;
  const centro = add(c.p, rotate(c.q, v(0, -c.spec.l + R, 0)));
  const n = m.chao.normal(centro.x, centro.z), h = m.chao.altura(centro.x, centro.z);
  const rC = Math.hypot(centro.x, centro.z);
  const inclN = Math.acos(Math.min(1, n.y));
  const ex = emFaixa(tick) ? contatoExato(m.chao, centro, R) : null;
  if (tick === faixa[0]) e0faixa = antes.e;
  avancar(r, ctx);
  const dvy = c.v.y - antes.v.y + GRAVIDADE * DT, dvh = Math.hypot(c.v.x - antes.v.x, c.v.z - antes.v.z);
  const jn = c.contato ? c.contato.N * DT : 0;
  const bb = m.ultimoPasso?.coleta.pares.length ?? 0;
  const linha = `${tick} t=${f(tick * DT, 4)} rC ${f(rC * 1000, 2)} yCM ${mm(antes.p.y)} vh ${
    f(Math.hypot(antes.v.x, antes.v.z), 3)
  } vy ${f(antes.v.y, 3)} incl ${gr(inclinacao(c))}° | ` +
    `chão@centro h ${mm(h)} n.y ${f(n.y, 3)} (${gr(inclN)}°) dist ${mm((centro.y - h) * n.y)} pen ${
      k ? mm(k.profundidade) : '-'
    } | jn ${f(jn, 4)} Δvy ${f(dvy, 3)} Δvh ${f(dvh, 3)} → vy ${f(c.v.y, 3)} ` +
    `ΔE ${f((energiaCinetica(c) + c.spec.massa * GRAVIDADE * c.p.y - antes.e) * 1000, 2)} mJ ${bb ? '[bey×bey]' : ''}`;
  if (emFaixa(tick)) console.log(`${linha}
      EXATO: pen ${ex ? mm(ex.pen) : '-'} mm, n ${
  ex ? gr(Math.acos(ex.normal.y)) : '-'
}° | modelo: pen ${k ? mm(k.profundidade) : '-'} mm, n ${gr(inclN)}° | v ${
  f(Math.hypot(c.v.x, c.v.y, c.v.z), 3)
} m/s (h ${f(Math.hypot(c.v.x, c.v.z), 3)}, y ${f(c.v.y, 3)}) | giro ${f((giro(c) * 60) / (2 * Math.PI), 1)} rpm, cinética de translação ${
  f(0.5 * c.spec.massa * (c.v.x ** 2 + c.v.y ** 2 + c.v.z ** 2) * 1000, 2)
} mJ | E−E(A) ${
  f((energiaCinetica(c) + c.spec.massa * GRAVIDADE * c.p.y - e0faixa) * 1000, 2)
} mJ`);
  hist.push({ tick, txt: linha, dvy });
  if (dvy > limiar && !bb && tick * DT >= de) picos.push(hist.length - 1);
}
console.log(`ticks com Δvy > ${limiar} m/s sem bey×bey: ${picos.length}`);
let ultimo = -1e9, mostrados = 0;
for (const i of picos) {
  if (i - ultimo < 2 * janela + 1) { ultimo = i; continue; }
  if (mostrados++ >= max) break;
  console.log(`--- pico em ${hist[i]!.tick} (Δvy ${f(hist[i]!.dvy, 3)} m/s)`);
  for (let j = Math.max(0, i - janela); j <= Math.min(hist.length - 1, i + janela); j++) console.log((j === i ? '>> ' : '   ') + hist[j]!.txt);
  ultimo = i;
}
