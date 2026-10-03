// claude---(manifold)
// Moagem: dois beys dentados apertados um contra o outro por 1 s. Medida, não portão. A hipótese era que o
// manifold e o warm start baixariam o desvio-padrão da penetração. Não baixam. Medido na rodada 3 (02-10-2026)
// em 32 cenas (dente 0,05 e 0,1 mm, F 0,2 e 0,5 N, 150 e 400 rad/s, 4 fases): um ponto 96,6 µm, manifold 97,3
// (melhor em 14 de 32), manifold + warm start 99,4 (14 de 32). Nas 4 cenas deste teste o manifold sai pior em
// 2 (dente 0,1 mm, 400 rad/s: um ponto 101,7 µm de média, manifold 97,5). Por quê: o contato da moagem é
// intermitente (os dentes batem e soltam), e o desvio vem das separações, não da convergência do laço; nas
// cenas em que o manifold sai pior ele tem 10% menos ticks com impulso que o ponto único (nas melhores, 3% a
// mais). A penetração do 1º ponto (o do CCD) dá o mesmo desvio que a máxima de todos (96,1 contra 97,5 µm),
// então não é a medida que muda. O teste confere que a cena mói (impulso em boa parte dos ticks) e registra.
import { describe, it, expect } from 'vitest';
import { rodarMoagem } from './apoio-manifold.ts';

describe('moagem (medida)', () => {
  it('dois beys apertados por 1 s: registra o desvio-padrão da penetração com e sem warm start', () => {
    // claude---(coice-falso) F de 1 e 2 N (antes 0,2 e 0,5 N; os números do cabeçalho são dessa cena). Com a normal
    // horizontal nas faixas de cima e de baixo (a face vertical do dente; antes 60° pelo raio 0 de fora do contorno),
    // o ponto único em fase 1 leva um coice de dente e os dois se afastam ~12 cm: 116 e 167 ticks com impulso em
    // 2000 a 0,2 e 0,5 N. Com 1 e 2 N eles ficam apertados (948 a 1118 ticks nos três modos): a cena volta a moer.
    const cenas = [[1, 0], [1, 1], [2, 0], [2, 1]] as const;
    const medir = (contato: Parameters<typeof rodarMoagem>[0]) => cenas.map(([F, fase]) => rodarMoagem(contato, F, fase));
    const sem = medir({}), com = medir({ warmStart: true }), um = medir({ manifold: false, warmStart: false });
    for (const r of [...sem, ...com, ...um]) expect(r.ticksComImpulso).toBeGreaterThan(200);
    const fmt = (rs: typeof sem) => rs.map((r) => `${r.dp.toFixed(1)}/${r.dpDelta.toFixed(1)}`).join(' ');
    process.stdout.write(`[moagem] dp/dpΔ µm. Um ponto: ${fmt(um)} | manifold: ${fmt(sem)} | manifold + warm start: ${fmt(com)}\n`);
  });
});
