// claude---(beys-novos)
import { fonte, g, mm, track } from '../../../src/content/autoria.ts';

export default track({
  id: 'c145',
  nome: 'Spin Track Claw 145',
  massa: g(
    3.2, fonte('fandom', 'Spin Track - Claw 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Claw_145', 'Beywiki também dá 3,2 g (Flame_Sagittario_C145S)')
  ),
  geometria: 'tr-c145',
  altura: mm(14.5, fonte('beywiki', 'Flame_Sagittario_C145S: http://wiki.worldbeyblade.org/index.php?title=Flame_Sagittario_C145S',
    'Full Height 14,50 mm; malha TR_C145 14,51 mm. As 3 garras giram soltas na peça real (abrem com o giro); aqui ficam RÍGIDAS na pose da malha (raio 20,05 mm; Beywiki: Maximum Width 34,0 mm): o sim não tem grau de liberdade interno')),
});
