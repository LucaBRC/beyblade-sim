// claude---(ferramenta-bancada)
// Bancada sem tela: um bey sozinho no estádio, do lançamento até parar.
// uso: node src/tools/bancada/solo.ts <bey> [--rpm 5500] [--inclinacao 10] [--direcao 90]
//        [--velocidade 0.5] [--x 120] [--z 0] [--semente 1] [--segundos 180]
// (inclinação e direção em graus; x e z em mm; velocidade em m/s)

import { carregarDadosNode } from '../node/carregar-dados.ts';
import { compilarBey } from '../../content/compilar-bey.ts';
import { compilarEstadio } from '../../content/compilar-estadio.ts';
import { resolver } from '../../content/carregar.ts';
import { criarChaoGrade } from '../../sim/chao-grade.ts';
import { giro } from '../../sim/corpo.ts';
import { criarMundo, enfileirar, passo, inclinacao, fundoDaPonta, DT } from '../../sim/mundo.ts';

const args = process.argv.slice(2);
const opcao = (nome: string, padrao: number): number => {
  const i = args.indexOf(`--${nome}`);
  return i >= 0 ? Number(args[i + 1]) : padrao;
};
const dados = await carregarDadosNode();
if (dados.erros.length > 0) console.warn('dados com erro:\n  ' + dados.erros.join('\n  '));
const id = args[0];
if (!id || id.startsWith('--') || !dados.beys.has(id)) {
  console.error(`uso: node src/tools/bancada/solo.ts <bey>   beys: ${[...dados.beys.keys()].join(', ')}`);
  process.exit(1);
}

const grau = Math.PI / 180;
const omegaPadrao = dados.fisica ? resolver(dados.fisica.lancadorRpm, 'fisica.lancadorRpm', dados.tuning) : 576;
const spec = compilarBey(id, dados);
const mundo = criarMundo({ chao: criarChaoGrade(compilarEstadio('bb10', dados)), beys: [spec], semente: opcao('semente', 1) });
enfileirar(mundo, {
  tick: 0, tipo: 'lancar', corpo: 0,
  params: {
    x: opcao('x', 120) / 1000, z: opcao('z', 0) / 1000,
    inclinacao: opcao('inclinacao', 10) * grau, direcao: opcao('direcao', 90) * grau,
    velocidade: opcao('velocidade', 0.5), omega: (opcao('rpm', (omegaPadrao * 60) / (2 * Math.PI)) * 2 * Math.PI) / 60,
    alturaQueda: 0.01,
  },
});

const c = mundo.corpos[0]!;
const rpm = () => (Math.abs(giro(c)) * 60) / (2 * Math.PI);
console.log(`${spec.nome}: ${(spec.massa * 1000).toFixed(1)} g, I3 ${spec.I3.toExponential(3)}, I1 ${spec.I1.toExponential(3)}, ` +
  `l ${(spec.l * 1000).toFixed(2)} mm, ponta ${spec.ponta.forma} μ ${spec.ponta.atrito.toFixed(2)}`);
let caminho = 0, maxInclinacao = 0, voltas = 0, saiu = false, fim = 'ainda girando';
let anterior = fundoDaPonta(c), angulo = 0;
for (let i = 1; i <= opcao('segundos', 180) / DT; i++) {
  const fatos = passo(mundo);
  const f = fundoDaPonta(c);
  caminho += Math.hypot(f.x - anterior.x, f.z - anterior.z);
  anterior = f;
  const a = Math.atan2(f.z, f.x);
  let d = a - angulo;
  if (d > Math.PI) d -= 2 * Math.PI;
  if (d < -Math.PI) d += 2 * Math.PI;
  voltas -= d / (2 * Math.PI); // girar em +Y (anti-horário visto de cima) diminui atan2(z, x)
  angulo = a;
  if (i > 200) maxInclinacao = Math.max(maxInclinacao, inclinacao(c));
  const r = Math.hypot(f.x, f.z);
  if (r > 0.18) saiu = true;
  if (i % (5 / DT) === 0) {
    console.log(`  ${(i * DT).toFixed(0).padStart(4)} s  ${rpm().toFixed(0).padStart(5)} rpm  r ${(r * 1000).toFixed(0).padStart(4)} mm  ` +
      `incl ${(inclinacao(c) / grau).toFixed(1).padStart(5)}°  voltas ${voltas.toFixed(1)}`);
  }
  const parou = fatos.find((x) => x.tipo === 'parou');
  if (parou && parou.tipo === 'parou') {
    fim = `parou aos ${(i * DT).toFixed(2)} s (${parou.motivo})`;
    break;
  }
}
console.log(`\n${fim}${saiu ? ' · SAIU do estádio (r > 180 mm; o solo roda sem arena, então não há paredes nem saídas)' : ''}`);
console.log(`caminho da ponta ${caminho.toFixed(2)} m · inclinação máxima ${(maxInclinacao / grau).toFixed(1)}° · ` +
  `voltas em torno do centro ${voltas.toFixed(1)} (positivo = anti-horário visto de cima)`);
