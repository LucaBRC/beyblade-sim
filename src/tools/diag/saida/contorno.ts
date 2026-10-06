// claude---(diag-saida)
// Faixas do contorno de cada bey e os círculos do casco (o que pode tocar o chão).
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarBancada } from '../../bancada/duelo.ts';
import { cascoDoPerfil } from '../../../sim/contorno.ts';
const dados = await carregarDadosNode();
const banc = criarBancada(dados);
for (const id of ['meteo-l-drago-lw105lf', 'storm-pegasus-105rf']) {
  const sp = banc.spec(id);
  const casco = cascoDoPerfil(sp);
  console.log(id, 'l', (sp.l * 1000).toFixed(2), 'mm');
  for (const f of sp.contorno) {
    const mats: Record<string, number> = {};
    for (const m of f.materiais) mats[m] = (mats[m] ?? 0) + 1;
    const rmax = Math.max(...f.raios), rmin = Math.min(...f.raios);
    const noCasco = casco.filter((c) => c.faixa === f).map((c) => (c.y * 1000).toFixed(1)).join('/');
    console.log(
      `  y ${(f.y0 * 1000).toFixed(1)}–${(f.y1 * 1000).toFixed(1)} r ${(rmin * 1000).toFixed(1)}–${(rmax * 1000).toFixed(1)} ${JSON.stringify(mats)} ${
        noCasco ? 'CASCO em y ' + noCasco : ''
      }`
    );
  }
}
