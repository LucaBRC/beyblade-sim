// claude---(sistema-4d) claude---(diablo) entrou com o OK do dono (03-10-2026): "pode colocar o diablo".
// claude---(integra-stl) as 5 peças agora vêm do STL do dono (acervo/modelagem/diablo-stl/relatorio.md); as massas são as do dado.
import { bey, faixa, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'diablo-nemesis-x-d',
  nome: 'Diablo Nemesis X:D',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Diablo_Nemesis_X:D', 'Type=Balance (infobox); Beywiki também'),
  // fundo 4D: o X:D faz o papel do track (sem track)
  pecas: { face: 'nemesis', clearWheel: 'nemesis', metalWheel: 'diablo', tip: 'x-d' },
  // claude---(integra-stl) o hR da montagem do STL (como o Sol Blaze): o nó mw-diablo (fundo do core) a 12,714 mm e o fundo da
  // borda (r ≥ 16 mm) 0,001 acima: 12,715 mm; a faixa é ±0,12. Pela folga 0 com o X:D daria 14,605 mm (era 14,78 com a malha
  // do dump), mas o cubo do X:D entra no core e as malhas se sobrepõem 1,89 mm no encaixe
  alturaDaRoda: faixaMm(12.595, 12.835, fonte('estimativa', 'montagem do STL do dono (acervo/modelagem/diablo-stl/diablo-nemesis-x-d.glb)',
    'nó mw-diablo a 12,714 mm, com o fundo da borda 0,001 acima do fundo da peça; folga 0 com o X:D: 14,605 mm')),
  // Attack Mode: frame em cima, ponta escolhida na mão (a Beywiki só cita XF e S no Attack; a S²D entra a pedido do dono).
  // Ultimate Balance: frame invertido embaixo do core, gira solto, e a ponta troca sozinha (variante 'ub' do X:D)
  // claude---(modos-ui) `descricao` de cada modo: o que muda na peça e o efeito declarado (aviso da tecla K e title do chip na seleção)
  modos: [
    { id: 'ataque-xf', nome: 'Ataque · XF', descricao: 'Frame no Ataque, ponta X:D em XF; neste modo a X:D só muda de posição à mão.' },
    { id: 'ataque-s', nome: 'Ataque · S', ponta: 's', descricao: 'Frame no Ataque, ponta X:D em S; neste modo a X:D só muda de posição à mão.' },
    { id: 'ataque-s2d', nome: 'Ataque · S²D', ponta: 's2d', descricao: 'Frame no Ataque, ponta X:D em S²D; neste modo a X:D só muda de posição à mão.' },
    {
      id: 'ub', nome: 'Ultimate Balance', ponta: 'ub',
      descricao: 'Frame de cabeça para baixo e solto, Energy Ring à mostra; a X:D troca sozinha. Gira livre: passa menos tranco nos choques.',
      frameLivre: faixa(0.1, 0.5, fonte('design', 'frame que gira solto (Beywiki: "decreased attack power due to the free-spinning nature of the Metal Frame")',
        'o frame gira com a batida em vez de passar o tranco tangente')), // claude---(modos-malhas) a pose dele agora tem malha própria (abaixo)
      // claude---(modos-malhas) Fandom (https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Diablo): "the Metal Frame is upside down and the Energy Ring is
      // exposed" / "rests in between the Core and the 4D Bottom". O frame virado 180° em x, com o fundo a 9,5 mm do fundo da ponta (3,214 mm abaixo
      // do core: a roda ganha fatias embaixo, o hR segue o do core).
      // aproximação: as malhas imprimíveis não encaixam limpo nessa pose. Sobreposição medida em colunas (r, θ): a saia do core (r 19–23 mm) entra
      // no frame com mediana de 1,2–2,5 mm e máximo de 4 mm, e o X:D até 1,7 mm; a montagem do Ataque, pelo mesmo método, já sobrepõe 2,22 mm
      // (acervo/modelagem/diablo-stl/modos/diablo_ub.py). A malha é a SOMA das duas cascas (core + frame), não a união: a sobreposição conta nas
      // duas peças, como no brinquedo; a união perdia a saia do core e 3% do I3 (tests/content/modos-inercia.test.ts)
      geometriaDaRoda: 'mw-diablo-ub',
    },
  ],
});
