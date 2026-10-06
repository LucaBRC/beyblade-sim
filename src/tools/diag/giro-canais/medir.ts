// claude---(giro-ldrago)
// Perda de giro por canal de um bey SOZINHO no BB-10 (spec do BeySpec do jogo), em física pura e no Arcade, por semente.
//   npm run medir -- diag:giro-canais -- --beys l-drago-destroy-f-s,storm-pegasus-105rf --sementes 5 --segundos 8 [--metal]
// --metal: troca a borracha do contorno por metal (contrafactual da hipótese das aletas). Imprime tabela markdown (rpm = rad/s·60/2π).
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';
import { criarContexto } from '../../visao/batalha.ts';
import { rodarCanais, type Saida } from './solo.ts';
import { CANAIS } from './canais.ts';

const args = process.argv.slice(2);
const opcao = (n: string, p: string): string => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1]! : p; };
const beys = opcao('beys', 'l-drago-destroy-f-s,storm-pegasus-105rf,rock-leone-145wb,flame-libra-t125es').split(',');
const nSem = Number(opcao('sementes', '5')), segundos = Number(opcao('segundos', '8'));
const metal = args.includes('--metal'), RPM = 60 / (2 * Math.PI);

const dados = await carregarDadosNode();
const ctx = criarContexto(dados, 'bb10');
console.log(`<!-- ${rotulo(carimbar())} BB-10, solo, ${nSem} sementes, ${segundos} s${metal ? ', borracha trocada por metal' : ''} -->`);
for (const arcade of [false, true]) {
  console.log(`\n### ${arcade ? 'Arcade' : 'Física pura'}: perda de giro por canal (rpm, média das sementes; + perdeu)\n`);
  console.log(`| bey | início | fim | ${CANAIS.join(' | ')} | resíduo−soma | incl.° | roda no piso (met/borr/plást) % | parede % | fim |`);
  console.log(`|${'---|'.repeat(CANAIS.length + 8)}`);
  for (const id of beys) {
    const rs = Array.from({ length: nSem }, (_, i) => rodarCanais(ctx, id, i + 1, arcade, segundos, metal));
    const m = (f: (s: Saida) => number): number => rs.reduce((a, s) => a + f(s), 0) / rs.length;
    const cs = CANAIS.map((c) => m((s) => s.canais[c]) * RPM);
    const fecha = m((s) => s.inicial - s.final) * RPM - cs.reduce((a, b) => a + b, 0);
    const pc = (k: string): string => (m((s) => (100 * (s.ticksRoda[k] ?? 0)) / s.ticks)).toFixed(1);
    console.log(
      `| ${id}${metal ? ' (metal)' : ''} | ${(m((s) => s.inicial) * RPM).toFixed(0)} | ${(m((s) => s.final) * RPM).toFixed(0)} | ${
        cs.map((x) => x.toFixed(0)).join(' | ')
      } | ${fecha.toFixed(1)} | ${m((s) => s.inclMedia).toFixed(1)} | ${pc('metal')}/${pc('borracha')}/${pc('plastico')} | ${pc('parede')} | ${
        [...new Set(rs.map((s) => s.fim))].join(',')
      } |`
    );
  }
}
