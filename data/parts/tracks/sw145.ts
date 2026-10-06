// claude---(leva-rex-serpent)
import { fonte, g, mm, track } from '../../../src/content/autoria.ts';

export default track({
  id: 'sw145',
  nome: 'Spin Track Switch 145',
  massa: g(4.2, fonte('fandom', 'Spin Track - Switch 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Switch_145', 'Weight = 4.2 grams')),
  geometria: 'tr-sw145',
  // as 3 asas do SW145 se trocam à mão (Ataque × Defesa) e ficam fixas durante o giro: o sim usa a malha do dump (a pose de fábrica)
  altura: mm(14.5, fonte('dump-3ds', 'TR_SW145', 'malha 14,47 mm; o 145 do nome é a altura em mm (os tracks 145 do jogo: Full Height 14,50)')),
});
