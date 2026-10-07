// claude---(integra-assets) Kreis Cygnus 145WD (Takara BB-124; 4D System), do STL do dono (acervo/modelagem/kreis-cygnus-145wd).
// Massas da Fandom (wikitext pela API do MediaWiki, 04-10-2026): face 1,0 + Energy Ring Cygnus 3,3 + Kreis 42,9 (frame 21,7 + core 21,2) + 145 1,4 + WD 0,8 =
// 49,4 g
import { bey, faixaMm, fonte, mm } from '../../src/content/autoria.ts';

export default bey({
  id: 'kreis-cygnus-145wd',
  nome: 'Kreis Cygnus 145WD',
  sentido: 'direita',
  tipo: 'defesa',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Kreis_Cygnus_145WD',
    'Type=Defense, SpinDirection=Right-Spin (infobox, wikitext pela API do MediaWiki, 04-10-2026)'
  ),
  pecas: { face: 'cygnus', clearWheel: 'cygnus', metalWheel: 'kreis', track: '145', tip: 'wd' },
  // claude---(integra-assets) peças assentadas pela montagem do STL (cubo da roda fechado)
  clearWheelSobARoda: mm(-3.115, fonte('stl',
    'montagem do STL do dono (acervo/modelagem/kreis-cygnus-145wd), fundo da roda menos fundo da peça na pose de fábrica',
    'o cubo da roda é fechado: o assento por varredura erraria; a posição vem da montagem')),
  faceSobARoda: mm(0.834, fonte('stl', 'montagem do STL do dono (acervo/modelagem/kreis-cygnus-145wd), fundo da roda menos fundo da peça na pose de fábrica',
    'o cubo da roda é fechado: o assento por varredura erraria; a posição vem da montagem')),
  alturaDaRoda: faixaMm(16.571, 16.811, fonte('stl', 'montagem do STL do dono (acervo/modelagem/kreis-cygnus-145wd/medidas-montagem.json)',
    'fundo das paredes do frame (r ≥ 16 mm) a 16,691 mm do fundo da ponta; o core começa em 18,10; a faixa é ±0,12')),
  // claude---(modos-assets) Defesa e Ataque (Fandom, https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Kreis): o frame virado de cabeça para baixo sobre o core,
  // fixo. O deslize de ±60° do
  // Defesa não entra (o sim não tem frame solto aqui)
  // claude---(modos-ui) `descricao` de cada modo: o que muda na peça e o efeito declarado (aviso da tecla K e title do chip na seleção)
  modos: [
    { id: 'defesa', nome: 'Defesa', descricao: 'Frame circular sobre o core, recuo moderado. Na peça real ele desliza 60° para cada lado; aqui fica fixo.' },
    { id: 'ataque', nome: 'Ataque', geometriaDaRoda: 'mw-kreis-ataque',
      descricao: 'Frame virado de cabeça para baixo, parede fixa. Na peça real: mais ataque.' },
  ],
});
