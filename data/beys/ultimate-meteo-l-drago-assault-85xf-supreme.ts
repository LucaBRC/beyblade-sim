// claude---(uml-drago) Ultimate Meteo L-Drago Assault 85XF (Supreme Dragon) (variante C: variante Supreme Dragon).
// Clear wheel preta com a pintura vermelha. Hybrid Wheel System, giro à esquerda.
// Face Bolt L-Drago II (a l-drago do jogo) + Energy Ring L-Drago Assault (peça nova, 4,8 g) + Fusion Wheel Meteo + Spin Track 85 + Performance Tip XF.
// Mesmas 5 peças e mesma física do bey A (ultimate-meteo-l-drago-assault-85xf): só o glb pintado muda; a Oficina devolve o A, que vem antes por ordem de id.
// Massas (as das peças em data/parts): face 1,00 + Energy Ring Assault 4,80 + Fusion Wheel Meteo 28,30 + Spin Track 85 0,90 + Performance Tip XF 0,68 = 35,68 g
import { bey, faixaMm, fonte, graus } from '../../src/content/autoria.ts';

export default bey({
  id: 'ultimate-meteo-l-drago-assault-85xf-supreme',
  nome: 'Ultimate Meteo L-Drago Assault 85XF (Supreme Dragon)',
  sentido: 'esquerda',
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Ultimate_Meteo_L-Drago_Assault_85XF',
    'Type=Attack, Left-Spin, Face Bolt L-Drago II + Energy Ring L-Drago Assault + Fusion Wheel Meteo + Spin Track 85 + Performance Tip XF (infobox da página do bey na Fandom, wikitext pela API do MediaWiki em 06-10-2026)'),
  pecas: { face: 'l-drago', clearWheel: 'l-drago-assault', metalWheel: 'meteo', track: '85', tip: 'xf' },
  // aproximação: sem STL do bey montado de fábrica. hR = menor fundo da Meteo a r ≥ 16 mm medido na montagem do designer (acervo/modelagem/
  // ultimate-meteo-l-drago-assault-85xf/medidas-montagem.json: 8,494 mm do fundo da ponta XF), com a Meteo baixada até tocar o ressalto do track 85 (busca
  // por contato; critério conferido na montagem real do STL do dono, Meteo sobre LW105: folga 0 no ressalto). O assento no ressalto é dedução geométrica
  // (não há foto lateral medida); a montagem do Codex deixava a Meteo 3,454 mm alta. Faixa de ±0,15 mm, a ordem do Omega Dragonis 85XF (hR 8,64)
  alturaDaRoda: faixaMm(8.344, 8.644, fonte('medicao', 'acervo/modelagem/ultimate-meteo-l-drago-assault-85xf/medidas-montagem.json',
    'menor fundo da Meteo a r ≥ 16 mm na montagem do designer, assentada no ressalto do 85 (dedução geométrica); ±0,15 mm')),
  // claude---(modos-malhas) Assault e Rapid-Hit (Fandom, https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Meteo): as 3 cabeças da ring sobre as garras
  // (Assault) ou sobre as mandíbulas (Rapid-Hit). Medido no dump (MW_Meteo, a cada 120°): a mandíbula lisa vai de 16° a 64° e a garra rugosa de 76° a 124°.
  // As cabeças da L-Drago Assault (o STL dela, r 21-22 mm) vão de ~66° a 140°, sobre a garra: a pose é o Assault (como diz o ESTADO.md do acervo).
  // No Rapid-Hit a ring anda 60°; aqui a ring fica e a roda gira 180° (o mesmo giro relativo: 180° = 60° pela simetria de 120°;
  // 60° não cai nas 128 amostras do contorno)
  // claude---(modos-ui) `descricao` de cada modo: o que muda na peça e o efeito declarado (aviso da tecla K e title do chip na seleção)
  modos: [
    { id: 'assault', nome: 'Assault',
      descricao: 'As cabeças de dragão do Energy Ring cobrem as garras da Meteo. Na peça real, a diferença entre os dois modos é pequena.' },
    { id: 'rapid-hit', nome: 'Rapid-Hit',
      descricao: 'As cabeças de dragão do Energy Ring cobrem as mandíbulas da Meteo. Na peça real, a diferença entre os dois modos é pequena.',
      giroDaRoda: graus(180, fonte('fandom', 'Fusion Wheel - Meteo: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Meteo',
        'as cabeças passam à saliência vizinha, 60° (6 alternadas); 180° = 60° pela simetria de 120° da Meteo, e cai numa das 128 amostras do contorno')) },
  ],
});
