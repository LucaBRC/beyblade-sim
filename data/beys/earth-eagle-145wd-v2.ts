// claude---(leva-v2-b) Earth Eagle 145WD v2: o STL do dono (Earth Eagle.stl) com as 5 peças da v1 (cada corpo é cópia exata do dump 3DS:
// acervo/modelagem/earth-eagle-145wd-v2/identificacao.json);
// entra como bey à parte, com o glb pintado pelo brinquedo real e o emblema da face (acervo/modelagem/earth-eagle-145wd-v2). A v1 (earth-eagle-145wd) fica.
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'earth-eagle-145wd-v2',
  nome: 'Earth Eagle 145WD v2',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Earth_Eagle_145WD',
    'Type = Balance (infobox; Earth Aquila 145WD, BB-47); a página nota que ele tem números de Stamina'
  ),
  pecas: { face: 'eagle', clearWheel: 'eagle', metalWheel: 'earth', track: '145', tip: 'wd' },
  // claude---(leva-v2-b) o mesmo hR da v1 (a v2 repete as peças e só muda o glb pintado). A montagem do STL do dono dá 15.745 mm
  // (acervo/modelagem/earth-eagle-145wd-v2/montagem.json: fundo da borda, r ≥ 16 mm, acima do fundo da ponta); a faixa da v1 vem abaixo, e o medido fica como
  // achado sobre ela.
  // sem STL do bey montado: o hR que põe a ponta dentro do track tanto quanto nos 3 beys com STL
  alturaDaRoda: faixaMm(14.89, 15.49, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (WD × 145: −3,59 mm no hR 15,0)')),
});
