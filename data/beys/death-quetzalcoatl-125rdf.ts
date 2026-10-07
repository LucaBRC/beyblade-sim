// claude---(integra-assets) Death Quetzalcoatl 125RDF (Takara BB-119; 4D System), do STL do dono (acervo/modelagem/death-quetzalcoatl-125rdf).
// Massas da ficha (Fandom e WBO, 04-10-2026): face 1,0 + Energy Ring 2,6 + Death 43,6 + 125 1,0 + RDF 1,1 = 49,3 g
import { bey, faixaMm, fonte, mm } from '../../src/content/autoria.ts';

export default bey({
  id: 'death-quetzalcoatl-125rdf',
  nome: 'Death Quetzalcoatl 125RDF',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Death_Quetzalcoatl_125RDF', 'Type=Balance (ficha: tipo_oficial Balance; 4D System, Metal Fury)'),
  pecas: { face: 'quetzalcoatl', clearWheel: 'quetzalcoatl', metalWheel: 'death', track: '125', tip: 'rdf' },
  // claude---(integra-assets) peças assentadas pela montagem do STL (cubo da roda fechado)
  faceSobARoda: mm(-1.089, fonte('stl',
    'montagem do STL do dono (acervo/modelagem/death-quetzalcoatl-125rdf), fundo da roda menos fundo da peça na pose de fábrica',
    'o cubo da roda é fechado: o assento por varredura erraria; a posição vem da montagem')),
  alturaDaRoda: faixaMm(12.991, 13.231, fonte('stl', 'montagem do STL do dono (acervo/modelagem/death-quetzalcoatl-125rdf/ficha.json, hR_mm)',
    'menor fundo da roda a r ≥ 16 mm a 13,111 mm do fundo da ponta (altura total 27,2 mm); a faixa é ±0,12')),
  // claude---(modos-assets) Ataque e Defesa (Fandom, https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Death): o frame virado 180° sobre o core, escamas para
  // cima.
  // aproximação: a altura do frame no Defesa é estimativa da ficha (a Beywiki não dá); o hR é o do Ataque
  // claude---(modos-ui) `descricao` de cada modo: o que muda na peça e o efeito declarado (aviso da tecla K e title do chip na seleção)
  modos: [
    { id: 'ataque', nome: 'Ataque', descricao: 'Frame com as cabeças de serpente para cima. Na peça real: mais recuo nas batidas.' },
    { id: 'defesa', nome: 'Defesa', geometriaDaRoda: 'mw-death-defesa',
      descricao: 'Frame virado 180°, de rampas suaves por cima. Na peça real: muito menos recuo.' },
  ],
});
