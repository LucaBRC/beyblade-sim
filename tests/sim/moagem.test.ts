// claude---(manifold)
// Moagem: dois beys dentados apertados um contra o outro por 1 s. Medida, não portão. A hipótese era que o
// warm start baixaria o desvio-padrão da penetração; medido em 32 cenas (dente 0,05 e 0,1 mm, F 0,2 e 0,5 N,
// 150 e 400 rad/s, 4 fases; antes do merge do Contensou): um ponto 109,0 µm, manifold 102,9, manifold + warm start 107,5 (melhor em 14
// de 32). O contato da moagem é intermitente (os dentes batem e soltam), então o impulso guardado de um tick
// pouco diz do seguinte. O teste confere que a cena mói (impulso em boa parte dos ticks) e registra os números.
import { describe, it, expect } from 'vitest';
import { rodarMoagem } from './apoio-manifold.ts';

describe('moagem (medida)', () => {
  it('dois beys apertados por 1 s: registra o desvio-padrão da penetração com e sem warm start', () => {
    const cenas = [[0.2, 0], [0.2, 1], [0.5, 0], [0.5, 1]] as const;
    const medir = (contato: Parameters<typeof rodarMoagem>[0]) => cenas.map(([F, fase]) => rodarMoagem(contato, F, fase));
    const sem = medir({}), com = medir({ warmStart: true }), um = medir({ manifold: false, warmStart: false });
    for (const r of [...sem, ...com, ...um]) expect(r.ticksComImpulso).toBeGreaterThan(200);
    const fmt = (rs: typeof sem) => rs.map((r) => `${r.dp.toFixed(1)}/${r.dpDelta.toFixed(1)}`).join(' ');
    process.stdout.write(`[moagem] dp/dpΔ µm. Um ponto: ${fmt(um)} | manifold: ${fmt(sem)} | manifold + warm start: ${fmt(com)}\n`);
  });
});
