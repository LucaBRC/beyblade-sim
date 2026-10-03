// claude---(manifold) claude---(coice-falso)
// Moagem: dois beys dentados (dente de 0,1 mm, 400 rad/s) apertados um contra o outro por uma força F por 1 s.
// Medida, não portão. A hipótese era que o manifold e o warm start baixariam o desvio-padrão da penetração. Não
// baixam (rodada 3 do manifold, 02-10-2026, com F 0,2 e 0,5 N: um ponto 96,6 µm, manifold 97,3, manifold + warm start
// 99,4 em 32 cenas): o contato da moagem é intermitente (os dentes batem e soltam) e o desvio vem das separações, não
// da convergência do laço. O teste confere que a cena mói (impulso em boa parte dos ticks) e registra.
// Cena trocada no coice-falso: F de 1 e 2 N nos três modos, e 0,2 e 0,5 N só nos modos com manifold. Com a normal
// horizontal nas faixas de cima e de baixo (a face vertical do dente; antes 60° pelo raio 0 de fora do contorno), o
// ponto único em fase 1 a 0,2 e 0,5 N leva um coice de dente e os dois se afastam de 44 para ~124 mm (116 e 167 ticks
// com impulso em 2000; no manifold, 385 a 921). Achado registrado, fora do escopo: com a normal de 60° ele não aparecia.
// claude---(ponta-johnson) Cena trocada de novo (03-10, OK do dono): com a lei de Johnson (θt = N/(4a²E*)) os dentes a
// 0,2 N descolam no cone e a cena deixa de moer (682/622 → 47/41 ticks com impulso); a 0,5 N dá 309/252. O piso de 200
// não mudou: o teste confere que a cena mói, não a força.
import { describe, it, expect } from 'vitest';
import { rodarMoagem } from './apoio-manifold.ts';

describe('moagem (medida)', () => {
  it('dois beys apertados por 1 s: registra o desvio-padrão da penetração com e sem warm start', () => {
    const cenas = [[1, 0], [1, 1], [2, 0], [2, 1]] as const, fracas = [[0.5, 0], [0.5, 1]] as const; // claude---(ponta-johnson)
    const medir = (contato: Parameters<typeof rodarMoagem>[0], cs: readonly (readonly [number, number])[] = cenas) =>
      cs.map(([F, fase]) => rodarMoagem(contato, F, fase));
    const sem = medir({}), com = medir({ warmStart: true }), um = medir({ manifold: false, warmStart: false });
    const semFraca = medir({}, fracas), comFraca = medir({ warmStart: true }, fracas);
    for (const r of [...sem, ...com, ...um, ...semFraca, ...comFraca]) expect(r.ticksComImpulso).toBeGreaterThan(200);
    const fmt = (rs: typeof sem) => rs.map((r) => `${r.dp.toFixed(1)}/${r.dpDelta.toFixed(1)}`).join(' ');
    process.stdout.write(`[moagem] dp/dpΔ µm. Um ponto: ${fmt(um)} | manifold: ${fmt(sem)} | manifold + warm start: ${fmt(com)}` +
      ` | F 0,5 N, manifold: ${fmt(semFraca)} | manifold + warm start: ${fmt(comFraca)}\n`);
  });
});
