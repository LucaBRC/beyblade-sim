// claude---(leva-v2-a) meteo-l-drago-lw105lf-v2: o mesmo bey da v1 pelo STL do dono (Meteor L Drago.stl (ikpoo), acervo/modelagem/meteo-l-drago-lw105lf-v2):
// entra como bey à parte, a v1 fica.
// Os corpos do STL são cópias das malhas do dump (acervo/modelagem/meteo-l-drago-lw105lf-v2/identificacao.json): a física reaproveita as peças da v1; só o
// visual muda.
// claude---(dados-slice)
import { bey, faixaMm, fonte, graus } from '../../src/content/autoria.ts';

export default bey({
  id: 'meteo-l-drago-lw105lf-v2',
  nome: 'Meteo L-Drago LW105LF v2',
  sentido: 'esquerda',
  // claude---(janela-arcade) tipo oficial pela Beywiki (wikitext pela API do MediaWiki, 03-10-2026)
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Meteo_L-Drago_LW105LF', 'Type=Attack (infobox)'),
  pecas: { face: 'l-drago-meteo-v2', clearWheel: 'l-drago-ii', metalWheel: 'meteo', track: 'lw105', tip: 'lf' },
  alturaDaRoda: faixaMm(11.828, 12.068, fonte('stl', 'montagem do STL do dono (acervo/modelagem/meteo-l-drago-lw105lf-v2/medidas-montagem.json)',
    'menor fundo da roda a r ≥ 16 mm a 11,948 mm do fundo da ponta; a faixa é ±0,12 (a v1 usava uma estimativa)')),
  // claude---(modos-malhas) Assault e Rapid-Hit (Fandom, https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Meteo): as 3 cabeças da ring sobre as garras
  // (Assault) ou sobre as mandíbulas (Rapid-Hit). Medido no dump (MW_Meteo, a cada 120°): a mandíbula lisa vai de 16° a 64° e a garra rugosa de 76° a 124°.
  // As cabeças do L-Drago II (CW_L_Drago2, r 22-23,4 mm) vão de 8° a 95°, sobre a mandíbula: a pose do jogo é o Rapid-Hit. No Assault a ring anda 60°;
  // aqui a ring fica e a roda gira 180° (o mesmo giro relativo: 180° = 60° pela simetria de 120°; 60° não cai nas 128 amostras do contorno)
  // claude---(modos-ui) `descricao` de cada modo: o que muda na peça e o efeito declarado (aviso da tecla K e title do chip na seleção)
  modos: [
    { id: 'rapid-hit', nome: 'Rapid-Hit',
      descricao: 'As cabeças de dragão do Energy Ring cobrem as mandíbulas da Meteo. Na peça real, a diferença entre os dois modos é pequena.' },
    { id: 'assault', nome: 'Assault',
      descricao: 'As cabeças de dragão do Energy Ring cobrem as garras da Meteo. Na peça real, a diferença entre os dois modos é pequena.',
      giroDaRoda: graus(180, fonte('fandom', 'Fusion Wheel - Meteo: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Meteo',
        'as cabeças passam à saliência vizinha, 60° (6 alternadas); 180° = 60° pela simetria de 120° da Meteo, e cai numa das 128 amostras do contorno')) },
  ],
});
