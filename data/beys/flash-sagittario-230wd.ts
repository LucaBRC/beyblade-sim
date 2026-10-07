// claude---(integra-assets) Flash Sagittario 230WD (Takara BB-126; 4D System), do STL do dono (acervo/modelagem/flash-sagittario-230wd).
// Massas da Fandom (wikitext pela API do MediaWiki, 04-10-2026): face 1,0 + Energy Ring Sagittario II 3,3 + Flash 45,6 + 230 4,1 + WD 0,8 = 54,8 g
import { bey, faixaMm, fonte, mm } from '../../src/content/autoria.ts';

export default bey({
  id: 'flash-sagittario-230wd',
  nome: 'Flash Sagittario 230WD',
  sentido: 'direita',
  tipo: 'stamina',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Flash_Sagittario_230WD',
    'Type=Stamina, SpinDirection=Right-Spin (infobox, wikitext pela API do MediaWiki, 04-10-2026)'
  ),
  pecas: { face: 'sagittario-ii', clearWheel: 'sagittario-ii', metalWheel: 'flash', track: '230', tip: 'wd' },
  // claude---(integra-assets) peças assentadas pela montagem do STL (cubo da roda fechado)
  trackSobARoda: mm(19.11, fonte('stl',
    'montagem do STL do dono (acervo/modelagem/flash-sagittario-230wd), fundo da roda menos fundo da peça na pose de fábrica',
    'o cubo da roda é fechado: o assento por varredura erraria; a posição vem da montagem')),
  clearWheelSobARoda: mm(-2.58, fonte('stl',
    'montagem do STL do dono (acervo/modelagem/flash-sagittario-230wd), fundo da roda menos fundo da peça na pose de fábrica',
    'o cubo da roda é fechado: o assento por varredura erraria; a posição vem da montagem')),
  faceSobARoda: mm(1.407, fonte('stl',
    'montagem do STL do dono (acervo/modelagem/flash-sagittario-230wd), fundo da roda menos fundo da peça na pose de fábrica',
    'o cubo da roda é fechado: o assento por varredura erraria; a posição vem da montagem')),
  alturaDaRoda: faixaMm(24.541, 24.781, fonte('stl', 'montagem do STL do dono (acervo/modelagem/flash-sagittario-230wd/medidas-montagem.json)',
    'fundo do core (r ≥ 16 mm) a 24,661 mm do fundo da ponta; o frame começa em 27,66; a faixa é ±0,12')),
  // claude---(modos-assets) Stamina e Ataque (Fandom, https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Flash): o frame girado 90° sobre o core, alinhado a ele
  // (contorno alongado)
  // claude---(modos-ui) `descricao` de cada modo: o que muda na peça e o efeito declarado (aviso da tecla K e title do chip na seleção)
  modos: [
    { id: 'stamina', nome: 'Stamina', descricao: 'Frame perpendicular ao core, formando as 4 asas.' },
    { id: 'ataque', nome: 'Ataque', geometriaDaRoda: 'mw-flash-ataque',
      descricao: 'Frame girado 90°: os arcos do frame ficam sobre os do core (contorno alongado).' },
  ],
});
