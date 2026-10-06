// claude---(metal-d) Poison Scorpio M145Q (Hasbro B-110, Burning Fire Strike 2-Pack (Metal Fusion, 2010); a infobox da Fandom (BB-38, Fusion Wheel
// Rock) copia o Rock Scorpio T125JB: o texto da mesma página e a página do pacote dizem Poison; Hybrid Wheel System). Sem STL do bey montado. Combo
// oficial que fecha só com peças que o jogo já tinha (um dos 8 que a trilha metal-b deixou de fora).
// Massas (as das peças em data/parts): face 1,00 + Energy Ring Scorpio 2,50 + Fusion Wheel Poison 29,80 + Spin Track M145 4,20 + Performance Tip Q
// 0,60 = 38,10 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'poison-scorpio-m145q',
  nome: 'Poison Scorpio M145Q',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Poison_Scorpio_M145Q',
    'Type=Balance, Face Bolt Scorpio + Energy Ring Scorpio + Fusion Wheel Poison + Spin Track M145 + Performance Tip Q (infobox da página do bey na Fandom, wikitext pela API do MediaWiki em 06-10-2026)'),
  pecas: { face: 'scorpio', clearWheel: 'scorpio', metalWheel: 'poison', track: 'm145', tip: 'q' },
  // aproximação: sem STL do bey montado e sem bey com STL que divida roda, track ou ponta com este; hR pela conta crua ponta × track (16,08 mm), sem
  // correção (faixa de ±1,0 mm, a incerteza do estimador, em vez de ±0,3)
  alturaDaRoda: faixaMm(15.082, 17.082, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track, sem correção (nenhum bey com STL divide peça com este; ±1,0 mm, a incerteza do estimador)')),
});
