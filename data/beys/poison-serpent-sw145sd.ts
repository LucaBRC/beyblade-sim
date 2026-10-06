// claude---(leva-rex-serpent) Poison Serpent SW145SD (Takara Tomy BB-69, Hasbro BB-69; Hybrid Wheel System): o modelo do Codex (acervo/modelagem/poison-serpent-sw145sd),
// reconstrução pelas fotos do dono. Face, anel e base de três asas são do modelo; a roda (MW_Poison) e a ponta (SD) são as do dump, de que o modelo partiu.
// Massas da Fandom (06-10-2026): face 1,0 (regra do dono) + Energy Ring Serpent 2,9 + Fusion Wheel Poison 29,8 + Spin Track Switch 145 4,2 + SD 0,6 = 38,5 g
import { bey, faixaMm, fonte, mm } from '../../src/content/autoria.ts';

const MONTAGEM = 'montagem do modelo do Codex (acervo/modelagem/poison-serpent-sw145sd/medidas-fisica.json), fundo da roda menos fundo da peça';

export default bey({
  id: 'poison-serpent-sw145sd',
  nome: 'Poison Serpent SW145SD',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Poison_Serpent_SW145SD', 'Type=Balance (infobox)'),
  pecas: { face: 'serpent', clearWheel: 'serpent', metalWheel: 'poison', track: 'sw145-serpent', tip: 'sd' },
  alturaDaRoda: faixaMm(12.62, 12.87, fonte('medicao', 'modelo do Codex (poison-serpent-sw145sd/medidas-fisica.json, hR_mm)',
    'menor fundo da roda a r ≥ 16 mm (15,334) menos o fundo da ponta (2,598) = 12,736, mais 0,009 da borda da MW_Poison do dump; a faixa é ±0,12. A montagem do Codex é "ajustada visualmente" (LEIA.md): o hR do Nightmare Rex (mesmo SW145SD, dump) é ~2 mm maior')),
  // a montagem do Codex: as peças encaixam na roda (as malhas se sobrepõem), então o assento erraria
  trackSobARoda: mm(4.561, fonte('medicao', MONTAGEM, 'roda 15,334 − base 10,773 mm')),
  clearWheelSobARoda: mm(-6.616, fonte('medicao', MONTAGEM, 'roda 15,334 − anel 21,950 mm')),
  faceSobARoda: mm(-4.916, fonte('medicao', MONTAGEM, 'roda 15,334 − face 20,250 mm')),
});
