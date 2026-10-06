// claude---(diag-ldrago) A semente de um caso do dono, na rodada ao vivo (batalha.ts), em várias configurações do arcade:
// raio ao centro, velocidade horizontal, inclinação e giro de cada bey a cada 0,25 s, e o fim.
//   node src/tools/diag/cambaleio/semente-dono.ts <bey vermelho> <bey azul> <semente> [estadio]
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { compilarArcade, ARCADE_NEUTRO } from '../../../content/compilar-arcade.ts';
import { avancar, criarContexto, novaRodada } from '../../visao/batalha.ts';
import { eixo, giro } from '../../../sim/corpo.ts';

const [A = 'l-drago-destroy-f-s', B = 'fusion-hades-ad145swd', S = '973229', E = 'bb10'] = process.argv.slice(2);
const dados = await carregarDadosNode();
const ctx = { ...criarContexto(dados, E), mesa: null };
const base = compilarArcade(dados);
const CONFIGS: [string, typeof base][] = [
  ['arcade (padrão hoje)', base],
  ['arcade sem amortecedor do eixo', { ...base, regras: { ...base.regras, amortecimento: 0 } }],
  ['arcade sem atração', { ...base, regras: { ...base.regras, atracao: null } as typeof base.regras }],
  ['física pura', ARCADE_NEUTRO],
];
const GRAU = 180 / Math.PI;
for (const [nome, arcade] of CONFIGS) {
  const r = novaRodada(ctx, A, B, Number(S), arcade);
  const linhas: string[] = [];
  const dt = r.mundo.dt, cada = Math.round(0.25 / dt);
  while (!r.resultado && r.mundo.tick * dt < 30) {
    avancar(r, ctx);
    if (r.mundo.tick % cada) continue;
    linhas.push(r.mundo.corpos.map((c) => {
      const e = eixo(c);
      return `r ${(Math.hypot(c.p.x, c.p.z) * 1000).toFixed(0).padStart(3)} mm v ${Math.hypot(c.v.x, c.v.z).toFixed(2)} incl ${
        (Math.acos(Math.min(1, Math.abs(e.y))) * GRAU).toFixed(1).padStart(4)
      }° ω ${Math.abs(giro(c)).toFixed(0).padStart(3)}`;
    }).join('  |  ') + `   t ${(r.mundo.tick * dt).toFixed(2)}`);
  }
  console.log(`\n=== ${nome}: fim ${JSON.stringify(r.resultado)} em ${(r.mundo.tick * dt).toFixed(2)} s`);
  for (const l of linhas.slice(0, 24)) console.log('  ' + l);
}
