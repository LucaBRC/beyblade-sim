// claude---(fidelidade-decisoes)
// Comportamento 18: lançado do centro rumo a cada saída do BB-10, o Pegasus (RF) chega a sair? Por saída e por velocidade de
// lançamento: o raio máximo atingido, se saiu e por qual saída, e o tick em que a velocidade radial inverte. Variantes: dado,
// sem Tornado Ridge e raioFora/saídas lidos da arena. O teste usa 1,5 m/s, inclinação 10°, 1 s.
//   node src/tools/diag/fidelidade-decisoes/saida-rf.ts [--bey id] [--velocidades 1.5,2.5,4]
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { bancadaVariante } from '../variante.ts';
import type { Variante } from '../variante.ts';
import { rodarSolo } from '../../bancada/duelo.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';

const args = process.argv.slice(2);
const op = (n: string, p: string) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1]! : p; };
const bey = op('bey', 'storm-pegasus-105rf'), velocidades = op('velocidades', '1.5,2.5,4').split(',').map(Number);
const dados = await carregarDadosNode();
const grau = Math.PI / 180;
console.log(rotulo(carimbar()), `${bey}: lançado do centro, inclinação 10°, 1 s`);
for (const v of ['dado', 'sem-crista'] as Variante[]) {
  const banc = bancadaVariante(dados, v);
  console.log(
    `\n== BB-10 ${v}: raioFora ${(banc.arena.raioFora * 1000).toFixed(0)} mm, saídas ${
      banc.arena.saidas.map((s) => `${(s.angulo / grau).toFixed(0)}°`).join(' ')
    }`
  );
  console.log('velocidade (m/s) | alvo | r máx (mm) | saiu | fim');
  for (const vel of velocidades) for (const [i, s] of banc.arena.saidas.entries()) {
    let rMax = 0;
    const solo = rodarSolo(banc, bey, 1, {
      params: { x: 0, z: 0, inclinacao: 10 * grau, direcao: s.angulo, velocidade: vel, omega: banc.omegaLancador, alturaQueda: 0.01 }, tetoSegundos: 1,
      aoPasso: (m) => { rMax = Math.max(rMax, Math.sqrt(m.corpos[0]!.p.x ** 2 + m.corpos[0]!.p.z ** 2) * 1000); },
    });
    const saiu = solo.fatos.find((f) => f.tipo === 'saiu');
    console.log(
      `${vel} | saída ${i} (${(s.angulo / grau).toFixed(0)}°) | ${rMax.toFixed(0)} | ${
        saiu && saiu.tipo === 'saiu' ? `pela ${saiu.saida}` : 'não'
      } | ${solo.fim ? solo.fim.tipo : 'girando'}`
    );
  }
}

// velocidade mínima de lançamento (bissecção, 0,05 m/s) para sair pela saída 0, e o perfil de altura que explica a conta
console.log('\n== velocidade mínima para sair (saída 0, 1 s) e energia: ½mv² contra m·g·Δh do centro ao raioFora');
for (const v of ['dado', 'sem-crista'] as Variante[]) {
  const banc = bancadaVariante(dados, v), s = banc.arena.saidas[0]!;
  const saiu = (vel: number) => rodarSolo(
    banc, bey, 1,
    { params: { x: 0, z: 0, inclinacao: 10 * grau, direcao: s.angulo, velocidade: vel, omega: banc.omegaLancador, alturaQueda: 0.01 }, tetoSegundos: 1 }
  ).fatos.some((f) => f.tipo === 'saiu');
  let lo = 0.5, hi = 6;
  while (hi - lo > 0.05) { const mid = (lo + hi) / 2; if (saiu(mid)) hi = mid; else lo = mid; }
  const h = (r: number) => banc.chao.altura(r * Math.cos(s.angulo), r * Math.sin(s.angulo)) * 1000;
  const m = banc.spec(bey).massa, dh = (h(0.185) - h(0)) / 1000, vEner = Math.sqrt(2 * 9.81 * dh);
  console.log(
    `${v}: sai a partir de ${hi.toFixed(2)} m/s; Δh centro → 185 mm = ${(dh * 1000).toFixed(1)} mm (só a energia: ${vEner.toFixed(2)} m/s, ${
      (m * 9.81 * dh * 1000).toFixed(1)
    } mJ); alturas do chão: 0 ${h(0).toFixed(1)}, 95 ${
      h(0.095).toFixed(1)
    }, 120 ${h(0.12).toFixed(1)}, 125 ${h(0.125).toFixed(1)}, 140 ${h(0.14).toFixed(1)}, 185 ${h(0.185).toFixed(1)} mm`
  );
}
