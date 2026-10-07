// claude---(dados-slice)
import { bey, faixaMm, fonte, graus } from '../../src/content/autoria.ts';

export default bey({
  id: 'meteo-l-drago-lw105lf',
  nome: 'Meteo L-Drago LW105LF',
  sentido: 'esquerda',
  // claude---(janela-arcade) tipo oficial pela Beywiki (wikitext pela API do MediaWiki, 03-10-2026)
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Meteo_L-Drago_LW105LF', 'Type=Attack (infobox)'),
  pecas: { face: 'l-drago', clearWheel: 'l-drago-ii', metalWheel: 'meteo', track: 'lw105', tip: 'lf' },
  alturaDaRoda: faixaMm(14.5, 15.5, fonte('estimativa', 'sem STL; igual ao Storm')),
  // claude---(modos-malhas) Assault e Rapid-Hit (Fandom, https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Meteo): as 3 cabeças da ring sobre as garras
  // (Assault) ou sobre as mandíbulas (Rapid-Hit). Medido no dump (MW_Meteo, a cada 120°): a mandíbula lisa vai de 16° a 64° e a garra rugosa de 76° a 124°.
  // As cabeças do L-Drago II (CW_L_Drago2, r 22-23,4 mm) vão de 8° a 95°, sobre a mandíbula: a pose do jogo é o Rapid-Hit. No Assault a ring anda 60°;
  // aqui a ring fica e a roda gira 180° (o mesmo giro relativo: 180° = 60° pela simetria de 120°; 60° não cai nas 128 amostras do contorno)
  modos: [
    { id: 'rapid-hit', nome: 'Rapid-Hit' },
    { id: 'assault', nome: 'Assault', giroDaRoda: graus(180, fonte('fandom', 'Fusion Wheel - Meteo: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Meteo',
        'as cabeças passam à saliência vizinha, 60° (6 alternadas); 180° = 60° pela simetria de 120° da Meteo, e cai numa das 128 amostras do contorno')) },
  ],
});
