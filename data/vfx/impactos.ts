// claude---(vfx)
// Limiares dos níveis de impacto do VFX da batalha (toque < leve < médio < forte < fortíssimo).
// Cada número é o MENOR valor do nível; abaixo de `leve` é só um toque. Escolha de jogo (fonte 'design'), mas
// ancorada em medida: percentis (posto mais próximo) de 40 duelos, 2 pares (Storm Pegasus 105RF × Meteo L-Drago
// LW105LF e Rock Leone 145WB × Flame Libra T125ES) × 20 sementes, BB-10, fato `contato` a cada 10 ticks.
// claude---(fase-e) Medida refeita na Fase E da física v1.0 (física congelada + calibração, commit e1c7a7d):
// `npm run vfx:impactos` (src/tools/diag/impactos-vfx.ts); 1295896 ticks (32,4 s/duelo em média).
//
// impulsoBeyBey: n = 276 choques (6,9/duelo); p50 0,01199 · p85 0,04567 · p97 0,1202 · p99,5 0,1343 · máx 0,1376 N·s.
//   Por quê estes percentis: p50 separa o toque que não merece nada do primeiro nível visível (metade dos choques);
//   p85 = médio (1 por duelo); p97 = forte (1 a cada 4,4 duelos); p99,5 = fortíssimo (os 2 maiores de 276, 1 a cada 20
//   duelos): o hitstop e o clarão têm que ser raros para valerem. Com n = 276 o p99,5 é o 2º maior valor, não uma
//   estatística de cauda: se o dono quiser o fortíssimo mais frequente, baixar para o p98 (≈ 0,12) é uma linha.
//   Por par de materiais (p50 / p97): metal×metal 0,0147 / 0,1288 (n 144); borracha×metal 0,0107 / 0,0654 (n 91);
//   metal×plástico 0,0070 / 0,1167 (n 33); borracha×plástico (n 6) e plástico×plástico (n 2) são raspões (< 0,003).
//   A MESMA escala vale para todos os pares: o par escolhe a receita (faísca, puff, raspão), o limiar escolhe o tamanho.
// forcaEstadio (roda × estádio, N): mantidos da medida anterior (commit 27cba54: p50 0,2180 · p85 0,2889 · p97 1,561 ·
//   p99,5 16,92). Na medida da Fase E (n = 8420: p50 0,1613 · p85 0,2117 · p97 0,2776 · p99,5 2,969 · máx 146,2) o p97
//   caiu dentro da força de apoio em repouso (~0,16 a 0,28 N): a distribuição é bimodal (apoio × batida) e a roda passa
//   mais tempo apoiada. Pelos percentis novos, `forte` dispararia no apoio; o 1,561 antigo fica entre o p97 e o p99,5
//   novos e ainda separa a batida. Sem deslizamento, só a partir de `forte` o contato vira efeito.
//   Referência: contato ponta × estádio, n = 239523: p50 0,3618 · p85 0,3846 · p97 0,7075 · p99,5 2,173 · máx 125,5 N.
// deslizamentoMinimoMs = p85 do deslizamento da ponta (n = 239523; p50 0,0158 · p85 0,1540 · p97 0,8440 · p99,5 1,373 ·
//   máx 4,944 m/s): a ponta só levanta poeira quando desliza mais que em 85% do tempo; a roda (p50 0,535, p85 0,903 m/s)
//   passa disso sempre que raspa.
import { fonte } from '../../src/content/autoria.ts';

export default {
  fonte: fonte(
    'design', 'src/tools/diag/impactos-vfx.ts',
    'percentis p50/p85/p97/p99,5 de 40 duelos (Fase E, commit e1c7a7d; forcaEstadio do 27cba54); ver o comentário do arquivo'
  ),
  impulsoBeyBey: { leve: 0.01199, medio: 0.04567, forte: 0.1202, fortissimo: 0.1343 },
  forcaEstadio: { leve: 0.218, medio: 0.2889, forte: 1.561, fortissimo: 16.92 },
  deslizamentoMinimoMs: 0.154,
};
