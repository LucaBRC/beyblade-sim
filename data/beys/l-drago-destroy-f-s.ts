// claude---(integra-stl) L-Drago Destroy F:S (Takara BB-108; Hasbro: L-Drago Destructor F:S), do STL do dono montado no Blender
// (acervo/modelagem/l-drago-destroy/LEIAME.md), com as massas da Fandom: face 1,0 + frame 37,9 + core 5,8 + F:S 5,7 = 50,4 g
import { bey, faixaMm, fonte, graus, mm } from '../../src/content/autoria.ts';

export default bey({
  id: 'l-drago-destroy-f-s',
  nome: 'L-Drago Destroy F:S',
  sentido: 'esquerda',
  tipo: 'ataque',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/L-Drago_Destructor_F:S',
    'L-Drago Destroy F:S redireciona para esta; Type=Attack, SpinDirection=Left-Spin (infobox, wikitext pela API do MediaWiki, 03-10-2026)'
  ),
  // fundo 4D (o F:S faz o papel do track); o core da roda 4D vai no lugar da clear wheel (o bey não tem Energy Ring)
  pecas: { face: 'l-drago-iii', clearWheel: 'l-drago-destroy', metalWheel: 'l-drago-destroy', tip: 'f-s' },
  // o hR da montagem (como o Sol Blaze): fundo do frame a 16,456 mm e da F:S (ápice da S) a 0,023 no STL montado, e o fundo
  // da borda (r ≥ 16 mm) 0,049 acima do fundo do frame: 16,482 mm; a faixa é ±0,12. Pela folga 0 com a F:S daria 18,61 mm,
  // mas o pescoço da F:S entra 1,29 mm no cubo do core e as malhas se sobrepõem no encaixe
  alturaDaRoda: faixaMm(16.362, 16.602, fonte('estimativa', 'montagem do STL do dono (acervo/modelagem/l-drago-destroy/materiais.json, fundo_no_bey)',
    'frame 16,456 − F:S 0,023 + fundo da borda 0,049 = 16,482 mm, estado S')),
  // o anel de dentro do frame entra até 2,95 mm no canal do core: o assento erraria 2,86 mm, então a posição vem da montagem
  clearWheelSobARoda: mm(1.823, fonte('stl', 'montagem do STL do dono (acervo/modelagem/l-drago-destroy/materiais.json, fundo_no_bey)',
    'fundo do frame a 16,456 mm, do core a 14,633')),
  // Ataque (o de fábrica, a pose do STL): os 3 ressaltos de PC nos vãos do frame. Absorção: o frame girado 180° no eixo
  // (Fandom, Fusion Wheel - L-Drago Destructor: "can also be rotated 180 degrees ... Attack Mode and Absorb Mode"), e as 3
  // aletas de borracha vão para os vãos. As fotos Takara (P4230430, P4230431) decidem qual é qual (LEIAME.md do acervo)
  // claude---(modos-ui) `descricao` de cada modo: o que muda na peça e o efeito declarado (aviso da tecla K e title do chip na seleção)
  modos: [
    { id: 'ataque', nome: 'Ataque', descricao: 'Frame na pose de fábrica: os ressaltos de PC ficam mais para fora do contorno.' },
    {
      id: 'absorcao', nome: 'Absorção',
      descricao: 'Frame girado 180° sobre o core: a borracha fica mais para fora (na peça real, para absorver giro).',
      giroDaRoda: graus(180, fonte('fandom', 'Fusion Wheel - L-Drago Destructor: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_L-Drago_Destructor',
        '"The Metal Frame can also be rotated 180 degrees ... Attack Mode and Absorb Mode" (wikitext pela API, 03-10-2026)')),
    },
  ],
});
