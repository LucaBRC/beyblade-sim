// claude---(ima-centro) Uma rodada da batalha com o ímã desligado e ligado: raio, velocidade e giro de cada bey a cada 0,25 s.
//   node src/tools/diag/ima-centro/trajetoria.ts <bey vermelho> <bey azul> <semente> [aceleracao] [segundos]
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { compilarArcade } from '../../../content/compilar-arcade.ts';
import { avancar, criarContexto, novaRodada } from '../../visao/batalha.ts';
import { giro } from '../../../sim/corpo.ts';

const [A = 'l-drago-destroy-f-s', B = 'fusion-hades-ad145swd', S = '973229', K = '10', T = '8'] = process.argv.slice(2);
const dados = await carregarDadosNode();
const ctx = criarContexto(dados);
for (const ligado of [0, 1]) {
  const arcade = compilarArcade({ ...dados, tuning: { ...dados.tuning, 'arcade.imaCentro.ligado': ligado, 'arcade.imaCentro.aceleracao': Number(K) } });
  const r = novaRodada(ctx, A, B, Number(S), arcade);
  const dt = r.mundo.dt, cada = Math.round(0.25 / dt);
  console.log(`\n=== ímã ${ligado ? `ligado (${K} m/s²)` : 'desligado'}`);
  while (!r.resultado && r.mundo.tick * dt < Number(T)) {
    avancar(r, ctx);
    if (r.mundo.tick % cada) continue;
    console.log(
      r.mundo.corpos.map(
        (c) => `r ${
          (Math.sqrt(c.p.x * c.p.x + c.p.z * c.p.z) * 1000).toFixed(0).padStart(3)
        } v ${Math.sqrt(c.v.x * c.v.x + c.v.z * c.v.z).toFixed(2)} ω ${Math.abs(giro(c)).toFixed(0).padStart(3)}`
      ).join('  |  ') + `  t ${(r.mundo.tick * dt).toFixed(2)}`
    );
  }
  console.log(`fim ${JSON.stringify(r.resultado)}`);
}
