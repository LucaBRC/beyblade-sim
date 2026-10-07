// claude---(testes-camadas) L2 (pesada): a batalha inteira do amortecimento, 8 duelos de 40 000 ticks no máximo (2 limites × 4 fases da roda).
// Era o fim do arcade-amortecimento.test.ts, que ficou só com os casos leves. Não roda no vitest comum (vite.config.ts exclui
// *.pesado.test.ts); roda por `npm run testes:pesados` e pelo portão.
import { describe, it, expect } from 'vitest';
import { eixo, giro } from '../../src/sim/corpo.ts';
import type { Corpo } from '../../src/sim/corpo.ts';
import { dot, len } from '../../src/core/vec3.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarContexto, novaRodada, avancar } from '../../src/tools/visao/batalha.ts';
import { compilarArcade } from '../../src/content/compilar-arcade.ts';
import { lancamento } from '../../src/tools/bancada/lancamentos.ts'; // claude---(cenarios-explicitos)

/** Ângulo entre o eixo e a reta do L, graus (o mesmo de arcade-amortecimento.test.ts). */
const desvio = (c: Corpo): number => Math.acos(Math.min(1, Math.abs(dot(eixo(c), c.L)) / len(c.L))) * 180 / Math.PI;

describe('amortecimento na batalha (BB-10)', () => {
  // claude---(opcoes-j) sem a parte "com folga de 1°" (a folga saiu)
  it('Storm Pegasus 105RF × Meteo L-Drago: o desvio eixo × L em giro alto cai de > 1,5° para < 0,5°', async () => {
    const dados = await carregarDadosNode(), ctx = criarContexto(dados), base = compilarArcade(dados);
    // claude---(cenarios-explicitos) lançamento explícito (estilo normal, sem a perturbação da semente) em 4 fases da roda, e a
    // MEDIANA delas: o duelo é caótico, e uma semente só mudava de lado com qualquer recalibração (com o ar 1 da trilha
    // calibrar-pontas, a semente 2 dava 1,35° sem a regra). Os limites são os de antes. Medido (mediana [fases 0, 90, 180, 270°]):
    // master 3,10 / 0,11 / 0,60°; calibrar-pontas 3,13 / 0,09 / 0,70°.
    const p50fase = (k: number, fase: number): number => {
      const r = novaRodada(
        ctx, 'storm-pegasus-105rf', 'meteo-l-drago-lw105lf', 2, { ...base, regras: { ...base.regras, firmeza: 3, amortecimento: k } }
      );
      r.mundo.fila.forEach(
        (c, i) => {
          if (c.tipo === 'lancar') r.mundo.fila[i] = {
            ...c, params: { ...lancamento(r.specs[c.corpo]!, c.corpo as 0 | 1, 'normal', ctx.omegaLancador), fase }
          };
        }
      );
      const xs: number[] = [];
      for (let t = 0; t < 40000 && !r.resultado; t++) {
        avancar(r, ctx);
        const c = r.mundo.corpos[0]!;
        if (t > 2000 && t % 20 === 0 && c.ativo && Math.abs(giro(c)) > 300) xs.push(desvio(c));
      }
      xs.sort((a, b) => a - b);
      return xs[Math.floor(xs.length / 2)]!;
    };
    const p50 = (k: number): number => {
      const v = [0, 1, 2, 3].map((q) => p50fase(k, (q * Math.PI) / 2)).sort((a, b) => a - b);
      return (v[1]! + v[2]!) / 2;
    };
    expect(p50(0)).toBeGreaterThan(1.5); // medido antes: 3,2° (4 sementes); com 100, 0,09° na semente 2 e 0,08–0,62° nas sementes 1–4
    expect(p50(100)).toBeLessThan(0.5);
  }, 240_000);
});
