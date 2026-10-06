// claude---(leva-rex-serpent) Poison Serpent SW145SD (Takara Tomy BB-69, Hasbro BB-69; Hybrid Wheel System): o modelo do Codex
// (acervo/modelagem/poison-serpent-sw145sd),
// reconstrução pelas fotos do dono. Face e anel são do modelo; a roda (MW_Poison), o track (TR_SW145, o mesmo do Rex) e a ponta (SD) são as do dump. A base de
// três asas do Codex só tem 8 mm de malha contra os 14,5 mm do SW145 e deixaria o bey 2,4 mm mais baixo: fica só no visual (glb), por decisão do principal.
// Massas da Fandom (06-10-2026): face 1,0 (regra do dono) + Energy Ring Serpent 2,9 + Fusion Wheel Poison 29,8 + Spin Track Switch 145 4,2 + SD 0,6 = 38,5 g
import { bey, faixaMm, fonte, mm } from '../../src/content/autoria.ts';

const MONTAGEM = 'montagem do modelo do Codex (acervo/modelagem/poison-serpent-sw145sd/medidas-fisica.json), fundo da roda menos fundo da peça';

export default bey({
  id: 'poison-serpent-sw145sd',
  nome: 'Poison Serpent SW145SD',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Poison_Serpent_SW145SD', 'Type=Balance (infobox)'),
  pecas: { face: 'serpent', clearWheel: 'serpent', metalWheel: 'poison', track: 'sw145', tip: 'sd' },
  alturaDaRoda: faixaMm(14.90, 15.44, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'a mesma faixa do Nightmare Rex (mesmo SW145SD): a folga crua ponta × track de −3,10 (Storm) a −3,69 mm (Rock) dá hR 14,90 a 15,44 com as malhas deste bey (folga −3,35 no meio, 15,17; o Rex: −3,42)')),
  // a montagem do Codex: face e anel encaixam na roda (as malhas se sobrepõem), então o assento erraria
  clearWheelSobARoda: mm(-6.616, fonte('medicao', MONTAGEM, 'roda 15,334 − anel 21,950 mm')),
  faceSobARoda: mm(-4.916, fonte('medicao', MONTAGEM, 'roda 15,334 − face 20,250 mm')),
});
