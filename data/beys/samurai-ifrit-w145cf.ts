// claude---(leva-dump-combos) Samurai Ifrit W145CF (Takara: Samurai Ifraid BBG-01; Hasbro SS-01; Beyblade: Shogun Steel, Synchrome System), peças do dump do
// 3DS.
// Massas (Fandom e Beywiki, 06-10-2026): Face Bolt Shogun Ifrit 1,2 + Warrior Wheel Ifrit 30,4 + Element Wheel Samurai 5,4 + W145 2,2 + CF 2,5 = 41,7 g (a
// infobox da Fandom: 41,7 g)
//
// Modo: o Synchrome System empilha a Warrior Wheel (metal) e a Element Wheel (cristal, plástico) em duas ordens (Fandom, Synchrome System):
// "Chromium Up Mode" (a de metal em cima, o padrão) e "Crystal Up Mode" (a de plástico em cima). Este bey é o Crystal Up: no jogo o material sai do
// encaixe (metalWheel = metal, clearWheel = plástico), e só nessa ordem a roda de metal (Ifrit) fica no encaixe de metal e o cristal (Samurai) no de plástico.
// O Chromium Up pediria a Ifrit no encaixe de clear wheel (a malha CW_Ifrit_cm do dump) e a Samurai no de metal (MW_Samurai_cm): o contato do metal contra
// o estádio sairia como plástico e o do plástico como metal. Fica de fora até o dono decidir (precisaria de material por peça, que o jogo ainda não tem).
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'samurai-ifrit-w145cf',
  nome: 'Samurai Ifrit W145CF (Crystal Up)',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Samurai_Ifrit_W145CF',
    'Type=Attack, SpinDirection=Right-Spin (infobox, wikitext pela API do MediaWiki, 06-10-2026); a Beywiki também: "beyblade type = Attack"'
  ),
  pecas: { face: 'ifrit', clearWheel: 'samurai', metalWheel: 'ifrit', track: 'w145', tip: 'cf' },
  // sem STL do bey montado: o track assenta pelo encaixe da ponta como nos beys do dump (o topo da ponta fica ~3,76 mm acima do fundo
  // do track na maioria dos beys com track do dump). A folga crua da pilha (−3,55 no hR 14,5) não serve aqui: o anel de 34 mm da CF entra na conta e
  // dá 4,23 mm no hR 14,5 (topo da ponta − fundo do track), contra 3,76; com 3,76 o hR é 14,97 mm
  alturaDaRoda: faixaMm(14.67, 15.27, fonte('estimativa',
    'encaixe ponta × track dos beys do dump (topo da ponta − fundo do track: 3,45 a 4,0 mm, 3,76 no meio)',
    'CF × W145 e a roda Ifrit (Crystal Up): fundo do track a 4,77 mm no hR 14,5; a faixa é ±0,3 mm')),
});
