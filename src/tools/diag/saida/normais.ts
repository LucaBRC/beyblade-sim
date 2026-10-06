// claude---(diag-saida)
// Erro da normal por tipo de contato (ponta, roda), nas sementes que saem do L-Drago.
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarBancada } from '../../bancada/duelo.ts';
import { rastrear } from './rastro.ts';
import { comandosSolo } from './saida.ts';
const dados = await carregarDadosNode();
const banc = criarBancada(dados);
const id = 'meteo-l-drago-lw105lf';
for (const s of [4, 5, 7]) {
  const r = rastrear(
    { chao: banc.chao, arena: banc.arena, materiais: banc.materiais, specs: [banc.spec(id)], comandos: comandosSolo(banc, id, s), semente: s, tetoSegundos: 30 }
  );
  const t: Record<string, { jn: number; e10: number; g10: number; dTt10: number; dTt: number; ex: string[] }> = {};
  for (const tk of r.ticks) for (const k of tk.contatos) {
    if (k.jn <= 0) continue;
    const q = (t[k.par] ??= { jn: 0, e10: 0, g10: 0, dTt10: 0, dTt: 0, ex: [] });
    q.jn += k.jn; q.dTt += k.dTt + k.dTn;
    if (k.erroNormal > 10) {
      q.e10 += k.jn; q.dTt10 += k.dTt + k.dTn;
      if (q.ex.length < 4 && k.jn > 0.005) q.ex.push(
        `t${tk.tick} r${
          (Math.hypot(k.ponto.x, k.ponto.z) * 1000).toFixed(1)
        } y${(k.ponto.y * 1000).toFixed(1)} nUsada${
          (Math.acos(k.normal.y) * 57.3).toFixed(0)
        }° err${k.erroNormal.toFixed(0)} grade${k.erroGrade.toFixed(0)} jn${(k.jn * 1000).toFixed(1)}`
      );
    }
    if (k.erroGrade > 10) q.g10 += k.jn;
  }
  for (const [par, q] of Object.entries(t)) console.log(
    s, par,
    `jn ${(q.jn).toFixed(3)} N·s; erro>10: ${
      (100 * q.e10 / q.jn).toFixed(1)
    }% (grade ${(100 * q.g10 / q.jn).toFixed(1)}%) ΔT(transl) com erro>10 ${(q.dTt10 * 1000).toFixed(1)} de ${(q.dTt * 1000).toFixed(1)} mJ`,
    q.ex.join(' | ')
  );
}
