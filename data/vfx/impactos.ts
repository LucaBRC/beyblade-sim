// claude---(vfx)
// Limiares dos níveis de impacto do VFX da batalha (toque < leve < médio < forte < fortíssimo).
// Cada número é o MENOR valor do nível; abaixo de `leve` é só um toque. Escolha de jogo (fonte 'design'), mas
// ancorada em medida: percentis (posto mais próximo) de 40 duelos, 2 pares (Storm Pegasus 105RF × Meteo L-Drago
// LW105LF e Rock Leone 145WB × Flame Libra T125ES) × 20 sementes, BB-10, fato `contato` a cada 10 ticks.
// Medida: `npm run medir -- vfx:impactos` (src/tools/diag/impactos-vfx.ts), commit 27cba54; 736770 ticks (avg 9,2 s/duelo).
//
// impulsoBeyBey: n = 203 choques (5,1/duelo); p50 0,01517 · p85 0,04437 · p97 0,1091 · p99,5 0,1354 · máx 0,1404 N·s.
//   Por quê estes percentis: p50 separa o toque que não merece nada do primeiro nível visível (metade dos choques);
//   p85 = médio (0,6/duelo); p97 = forte (1 a cada 5,7 duelos); p99,5 = fortíssimo (os 2 maiores de 203, 1 a cada 20
//   duelos): o hitstop e o clarão têm que ser raros para valerem. Com n = 203 o p99,5 é o 2º maior valor, não uma
//   estatística de cauda: se o dono quiser o fortíssimo mais frequente, baixar para o p98 (≈ 0,1) é uma linha.
//   Por par de materiais (p50 / p97): metal×metal 0,0140 / 0,1296 (n 103); borracha×metal 0,0142 / 0,0727 (n 62);
//   metal×plástico 0,0254 / 0,0865 (n 27); plástico×plástico 0,0149 / 0,0543 (n 11). A MESMA escala vale para todos os
//   pares: o par escolhe a receita (faísca, puff, raspão), o limiar escolhe o tamanho.
// forcaEstadio (roda × estádio, N): n = 5182 fatos; p50 0,2180 · p85 0,2889 · p97 1,561 · p99,5 16,92 · máx 117,9.
//   A força em repouso da roda é ~0,2 a 0,3 N (p50 a p85): a distribuição é bimodal (apoio × batida). Por isso, sem
//   deslizamento, só a partir de `forte` o contato vira efeito; abaixo disso a poeira depende do deslizamento.
//   Referência: contato ponta × estádio, n = 119861: p50 0,3666 · p85 0,3861 · p97 0,885 · p99,5 4,285 · máx 76,06 N.
// deslizamentoMinimoMs = p85 do deslizamento da ponta (n = 119861; p50 0,0241 · p85 0,1351 · p97 0,8914 · p99,5 1,509 ·
//   máx 4,964 m/s): a ponta só levanta poeira quando desliza mais que em 85% do tempo; a roda (p50 0,003, p85 1,33 m/s)
//   passa disso sempre que raspa.
import { fonte } from '../../src/content/autoria.ts';

export default {
  fonte: fonte('design', 'src/tools/diag/impactos-vfx.ts', 'percentis p50/p85/p97/p99,5 de 40 duelos (commit 27cba54); ver o comentário do arquivo'),
  impulsoBeyBey: { leve: 0.01517, medio: 0.04437, forte: 0.1091, fortissimo: 0.1354 },
  forcaEstadio: { leve: 0.218, medio: 0.2889, forte: 1.561, fortissimo: 16.92 },
  deslizamentoMinimoMs: 0.1351,
};
