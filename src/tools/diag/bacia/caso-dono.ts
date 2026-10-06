// claude---(bacia-bb10)
// Caso do dono: semente 652856, Flame Sagittario C145S × Flame Libra T125ES no BB-10, com a camada arcade da batalha
// (src/tools/visao/batalha.ts). Conta os choques bey × bey e a menor distância entre os centros.
// uso: node src/tools/diag/bacia/caso-dono.ts [semente] [vermelho] [azul] [teto s]
import { DT } from '../../../sim/mundo.ts';
import { criarContexto, novaRodada, avancar } from '../../visao/batalha.ts';
import { carregarDadosNode } from '../../node/carregar-dados.ts';

const [sem = '652856', a = 'flame-sagittario-c145s', b = 'flame-libra-t125es', teto = '120'] = process.argv.slice(2);
const dados = await carregarDadosNode();
const ctx = criarContexto(dados);
const r = novaRodada(ctx, a, b, Number(sem));
let choques = 0, minD = Infinity, fim = -1;
const [c0, c1] = r.mundo.corpos;
while (r.mundo.tick < Number(teto) / DT) {
  avancar(r, ctx);
  for (const f of r.ultimos) if (f.tipo === 'choque') choques++;
  if (c0!.ativo && c1!.ativo) minD = Math.min(minD, Math.hypot(c0!.p.x - c1!.p.x, c0!.p.z - c1!.p.z));
  if (r.resultado && fim < 0) fim = r.mundo.tick;
  if (r.resultado && r.mundo.tick > fim + 1 / DT) break;
  if (r.mundo.tick % Math.round(2 / DT) === 0) console.log(
    `t ${(r.mundo.tick * DT).toFixed(0)} s  r0 ${
      (Math.hypot(c0!.p.x, c0!.p.z) * 1000).toFixed(1)
    }  r1 ${(Math.hypot(c1!.p.x, c1!.p.z) * 1000).toFixed(1)} mm  choques ${choques}`
  );
}
console.log(
  `semente ${sem}: choques bey×bey ${choques}, menor distância entre centros ${(minD * 1000).toFixed(1)} mm, fim ${
    fim >= 0 ? `${(fim * DT).toFixed(1)} s ${r.resultado!.finalizacao}` : 'sem fim no teto'
  }`
);
