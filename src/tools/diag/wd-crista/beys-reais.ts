// claude---(wd-crista)
// Beys REAIS de cada ponta de bola (e uma afiada de controle) sozinhos no BB-10, física pura, mesmas sementes, com e sem a crista:
// saltos (CM > 36 mm do chão), energia injetada pelo chão e maior Δvy num tick. Mostra que o salto cresce com o raio da bola e some sem a crista.
// uso: node beys-reais.ts [--sementes 8] [--ate 4] [--ligar] (--ligar liga o toggle fisica.contatoBolaExato) // claude---(wd-crista)
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';
import { compilarBey } from '../../../content/compilar-bey.ts';
import { correrSolo } from './corrida.ts';

const args = process.argv.slice(2);
const opc = (n: string, p: string): string => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1]! : p; };
const N = Number(opc('sementes', '8')), ate = Number(opc('ate', '4'));
const dados = await carregarDadosNode();
if (args.includes('--ligar')) dados.tuning['fisica.contatoBolaExato'] = 1; // claude---(wd-crista)
const beys = ['rock-aries-ed145b', 'phantom-orion-b-d', 'rock-leone-145wb', 'rock-zurafa-r145wb', 'rock-scorpio-t125jb', 'dark-bull-h145sd',
  'vulcan-horuseus-145d', 'proto-nemesis-ad145d',
  'beat-lynx-th170wd', 'earth-eagle-145wd', 'kreis-cygnus-145wd', 'fang-leone-130w2d', 'evil-befall-uw145ewd', 'storm-pegasus-105rf'];
const f = (x: number, d = 1) => x.toFixed(d);
console.log(
  `${
    rotulo(carimbar())
  } solo, física pura, BB-10, sementes 543457 e 1..${N}, ${ate} s. Colunas: bey (ponta, R mm) | COM crista: saltos, altMáx, inj, Δvy máx | SEM crista: o mesmo`
);
for (const id of beys) {
  const p = compilarBey(id, dados).ponta;
  const cols = [false, true].map((sem) => {
    const ms = [543457, ...Array.from({ length: N }, (_, i) => i + 1)].map(
      (semente) => correrSolo({ dados, a: id, semente, fisica: true, ate, semCrista: sem })
    );
    return `saltos ${ms.reduce((a, m) => a + m.saltos, 0)} altMáx ${f(Math.max(...ms.map((m) => m.alturaMax)))} mm inj ${
      f(ms.reduce((a, m) => a + m.injecao, 0) / ms.length)
    } mJ Δvy máx ${f(Math.max(...ms.map((m) => m.maiorDvy)), 2)}`;
  });
  console.log(`${id.padEnd(24)} (${p.forma} R ${f(p.raio * 1000, 2)}) | COM: ${cols[0]} | SEM: ${cols[1]}`);
}
