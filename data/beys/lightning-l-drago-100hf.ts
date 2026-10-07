// claude---(integra-assets) Lightning L-Drago 100HF (Takara BB-43), do STL do dono (acervo/modelagem/lightning-l-drago-100hf).
// Massas da Fandom (wikitext pela API do MediaWiki, 04-10-2026): face 1,0 + Energy Ring L-Drago I 3,9 + Lightning 30,0 + 100 1,0 + HF 0,6 = 36,5 g
import { bey, faixaMm, fonte, graus } from '../../src/content/autoria.ts';

export default bey({
  id: 'lightning-l-drago-100hf',
  nome: 'Lightning L-Drago 100HF',
  sentido: 'esquerda',
  tipo: 'ataque',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Lightning_L-Drago_100HF',
    'Type=Attack, SpinDirection=Left-Spin (infobox, wikitext pela API do MediaWiki, 04-10-2026)'
  ),
  pecas: { face: 'l-drago-i', clearWheel: 'l-drago-i', metalWheel: 'lightning', track: '100', tip: 'hf' },
  alturaDaRoda: faixaMm(10.730, 10.970, fonte('stl', 'montagem do STL do dono (acervo/modelagem/lightning-l-drago-100hf/medidas-montagem.json)',
    'menor fundo da roda a r ≥ 16 mm a 10,85 mm do fundo da ponta; a faixa é ±0,12')),
  // Upper e Rapid-Hit (Fandom, Fusion Wheel - Lightning): a Energy Ring cobre 3 das 6 saliências da roda; solta e girada 60° (180° no STL, a ring tem
  // simetria de 120°), cobre as outras 3. Aqui a ring fica e o contorno da roda gira 180° (o mesmo giro relativo). Qual dos dois nomes é a pose do
  // STL não tem foto (ficha.json): o Upper é o arquivo upper.stl, o primeiro e o padrão
  // claude---(modos-ui) `descricao` de cada modo: o que muda na peça e o efeito declarado (aviso da tecla K e title do chip na seleção)
  modos: [
    { id: 'upper', nome: 'Upper', descricao: 'Energy Ring com as 3 rampas grandes à mostra. Na peça real: batidas Smash.' },
    {
      id: 'rapid-hit', nome: 'Rapid-Hit',
      descricao: 'Energy Ring girado 180°: lâminas pequenas à mostra. Na peça real: ataque rápido.',
      giroDaRoda: graus(180, fonte('fandom', 'Fusion Wheel - Lightning: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Lightning',
        'a Energy Ring solta e girada 60° (180° no STL) cobre as outras 3 saliências; a roda gira contra a ring, o mesmo giro relativo')),
    },
  ],
});
