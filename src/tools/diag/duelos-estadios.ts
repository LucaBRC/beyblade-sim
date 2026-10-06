// claude---(estadios-ajuste) Duelos sem tela nos estádios de grade: duração, fim, e se a parede segura (o corpo não passa do topo
// nem do raio de fora sem o fato 'saiu'). Uso: node src/tools/diag/duelos-estadios.ts [id ...]
import { carregarDadosNode } from '../node/carregar-dados.ts';
import { compilarEstadio } from '../../content/compilar-estadio.ts';
import { criarBancada, rodarDuelo } from '../bancada/duelo.ts';
import type { Estilo } from '../bancada/lancamentos.ts';

const dados = await carregarDadosNode();
const PARES: [string, string][] = [
  ['storm-pegasus-105rf', 'meteo-l-drago-lw105lf'], ['rock-leone-145wb', 'storm-pegasus-105rf'], ['meteo-l-drago-lw105lf', 'rock-leone-145wb']
];
const ESTILOS: Estilo[] = ['normal', 'sliding'];
for (const id of process.argv.slice(2).length ? process.argv.slice(2) : ['bb10', 'estadio-ikpoo-modular', 'estadio-cardavid3234']) {
  const banc = criarBancada(dados, id), grade = compilarEstadio(id, dados);
  const topo = grade.alturas.reduce((m, h) => Math.max(m, h), 0);
  let n = 0, saidas = 0, tetos = 0, vazou = 0, durMin = Infinity, durMax = 0, yMax = -Infinity, rMax = 0;
  const fins: Record<string, number> = {};
  for (const [a, b] of PARES) for (const e of ESTILOS) for (let s = 1; s <= 3; s++) {
    let vazamento = false;
    const d = rodarDuelo(banc, a, b, s, { estiloA: e, estiloB: e, tetoSegundos: 60, aoPasso: (m, fatos) => {
      for (const c of m.corpos) {
        yMax = Math.max(yMax, c.p.y); const r = Math.hypot(c.p.x, c.p.z); rMax = Math.max(rMax, r);
        if (r > banc.arena.raioFora + 0.05 && !fatos.length && !m.corpos.some((k) => !k.ativo)) vazamento = true;
      }
    } });
    n++; const dur = d.ticks * d.mundo.dt; durMin = Math.min(durMin, dur); durMax = Math.max(durMax, dur);
    if (d.resultado === null) tetos++; else { saidas++; const k = JSON.stringify(d.resultado).slice(0, 40); fins[k] = (fins[k] ?? 0) + 1; }
    if (vazamento) vazou++;
  }
  console.log(
    `${id}: ${n} duelos; duração ${durMin.toFixed(2)}–${durMax.toFixed(2)} s; com resultado ${saidas}, no teto ${tetos}; vazamentos ${vazou}; y máx do corpo ${
      (yMax * 1000).toFixed(1)
    } mm (topo da parede ${(topo * 1000).toFixed(1)}); r máx ${(rMax * 1000).toFixed(0)} mm (raioFora ${
      (banc.arena.raioFora * 1000).toFixed(0)
    })`
  );
  console.log('  fins:', fins);
}
