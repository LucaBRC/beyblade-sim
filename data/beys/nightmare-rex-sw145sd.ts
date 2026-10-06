// claude---(leva-rex-serpent) Nightmare Rex SW145SD (Hasbro B-132, Takara Tomy: no jogo Metal Masters; Hybrid Wheel System), todas as peças do dump do 3DS.
// Massas da Fandom (06-10-2026): face 1,0 + Energy Ring Rex 2,73 + Fusion Wheel Nightmare 32,81 + Spin Track Switch 145 4,2 + SD 0,6 = 41,34 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'nightmare-rex-sw145sd',
  nome: 'Nightmare Rex SW145SD',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Nightmare_Rex_SW145SD',
    'Type=Balance (infobox; a página nota que o BeybladeBattles.com o classifica como Defesa, mas a embalagem diz Balance)'
  ),
  pecas: { face: 'rex', clearWheel: 'rex', metalWheel: 'nightmare', track: 'sw145', tip: 'sd' },
  // sem STL do bey montado: o hR que põe a ponta SD dentro do track SW145 tanto quanto nos beys com STL (a conta do tests/content/pilha-bey.test.ts)
  alturaDaRoda: faixaMm(14.90, 15.44, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'a folga crua ponta × track de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL) dá, com as malhas deste bey, hR de 15,44 a 14,90 (meio 15,17: folga −3,42); o Dark Bull H145SD, mesma ponta, fecha em 14,45–15,05')),
});
