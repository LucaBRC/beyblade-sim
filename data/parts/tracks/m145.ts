// claude---(beys-lote-a)
import { fonte, g, mm, track } from '../../../src/content/autoria.ts';

export default track({
  id: 'm145',
  nome: 'Spin Track Move 145',
  massa: g(
    4.2, fonte('fandom', 'Spin Track - Move 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Move_145', 'Beywiki também dá 4,2 g (Storm_Capricorne_M145Q)')
  ),
  // aproximação (regra 9 do docs/agentes/LEIA-ME.md; decisão do dono, "pode deixar o storm simétrico"): na peça real os
  // conectores da ponta mudam de posição (Large Jump e Small Jump, fora do centro; Beywiki) e na malha o centroide fica em
  // z = 0,895 mm; no jogo isso arredonda para 0: o compilar-bey.ts trata o bey como corpo de revolução e a ponta fica no eixo.
  // Sem os saltos do M145. Exceção do centroide em tests/pipeline/geometrias.test.ts.
  geometria: 'tr-m145',
  altura: mm(
    14.5,
    fonte(
      'beywiki', 'Storm_Capricorne_M145Q: http://wiki.worldbeyblade.org/index.php?title=Storm_Capricorne_M145Q', 'Full Height 14,50 mm; malha TR_M145 14,80 mm'
    )
  ),
});
