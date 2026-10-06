// claude---(wd-crista)
// A "penetração fantasma" do modelo de ponta de bola (src/sim/tips/bola.ts: chão = plano local no CENTRO da esfera) na crista.
// Faz uma esfera de raio R rolar na direção radial sobre o perfil do BB-10 (a grade de verdade, pelo mesmo Chao do sim), sempre
// assentada no chão exato (toca, penetração REAL = 0): em cada raio rC do centro, compara a penetração do modelo
// (R − (yc − h(rC))·n.y, o que o sim vê) com a real (0), a normal do modelo com a do ponto de contato real, e a direção/valor da
// velocidade de correção de Baumgarte (BETA/dt · (pen − FOLGA), teto 1 m/s). Só leitura.
// uso: node fantasma.ts [--estadio bb10] [--raios 4.6,6.5,8.26,8.625,10.35] [--de 118] [--ate 132] [--passo 0.25] [--sem-crista]
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarContexto } from '../../visao/batalha.ts';
import { BETA, FOLGA } from '../../../sim/preparar.ts';
import { DT } from '../../../sim/mundo.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';

const args = process.argv.slice(2);
const opc = (n: string, p: string): string => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1]! : p; };
const raios = opc('raios', '4.6,6.5,8.26,8.625,10.35').split(',').map(Number);
const de = Number(opc('de', '118')), ate = Number(opc('ate', '132')), passo = Number(opc('passo', '0.25'));
const ctx = criarContexto(await carregarDadosNode(), opc('estadio', 'bb10'));
const chao = ctx.chao;
const h = (r: number) => chao.altura(r / 1000, 0) * 1000; // mm, perfil radial em z = 0 (x = r)
const f = (x: number, d = 2) => x.toFixed(d);
console.log(
  `${rotulo(carimbar())} esfera assentada no perfil radial (z = 0) de ${
    opc('estadio', 'bb10')
  }; pen modelo = R − (yc − h)·n.y; BETA ${BETA}, DT ${DT}, FOLGA ${FOLGA * 1000} mm`
);
for (const R of raios) {
  console.log(
    `\nR = ${
      R
    } mm   rC(mm) | h(mm) | yc exato (mm) | n.y (°) modelo | normal REAL no contato (°, ponto) | pen modelo (mm) | Baumgarte v (m/s) e componente radial (m/s)`
  );
  let maxPen = 0, rMax = 0;
  for (let rc = de; rc <= ate + 1e-9; rc += passo) {
    // altura do centro com a esfera apoiada no perfil: max sobre x de h(x) + √(R² − (x − rc)²)
    let yc = -1e9, xTocado = rc;
    for (let x = rc - R; x <= rc + R + 1e-9; x += 0.01) {
      const y = h(x) + Math.sqrt(Math.max(0, R * R - (x - rc) * (x - rc)));
      if (y > yc) { yc = y; xTocado = x; }
    }
    const n = chao.normal(rc / 1000, 0);
    const nyModelo = n.y, ang = (Math.acos(nyModelo) * 180) / Math.PI;
    const angReal = (Math.atan2(rc - xTocado, yc - h(xTocado)) * 180) / Math.PI; // normal real = do ponto tocado ao centro
    const pen = R - (yc - h(rc)) * nyModelo;
    const vb = pen > FOLGA * 1000 ? Math.min(1, (BETA / DT) * (pen - FOLGA * 1000) / 1000) : 0;
    const nr = n.x; // componente radial da normal do modelo (+ = para fora)
    if (pen > maxPen) { maxPen = pen; rMax = rc; }
    if (pen > 0.01 || Math.abs(rc - 125) < 1) console.log(
      `  ${f(rc)} | ${f(h(rc), 3)} | ${f(yc, 3)} | ${
        f(nyModelo, 3)
      } (${f(ang, 1)}) | ${f(angReal, 1)} @${f(xTocado)} | ${f(pen, 3)} | ${f(vb, 3)} (radial ${f(vb * nr, 3)})`
    );
  }
  console.log(`  >> pen fantasma máxima ${f(maxPen, 3)} mm em rC = ${f(rMax)} mm`);
}
