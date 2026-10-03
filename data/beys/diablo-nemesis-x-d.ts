// claude---(sistema-4d) claude---(diablo) entrou com o OK do dono (03-10-2026): "pode colocar o diablo". A MW_Diablo do dump
// é a versão HWS oca (10,5 g/cm³ com os 51,4 g da Fandom); o sim usa a massa publicada e só a forma da malha (regra 9).
import { bey, faixa, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'diablo-nemesis-x-d',
  nome: 'Diablo Nemesis X:D',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Diablo_Nemesis_X:D', 'Type=Balance (infobox); Beywiki também'),
  // fundo 4D: o X:D faz o papel do track (sem track)
  pecas: { face: 'nemesis', clearWheel: 'nemesis', metalWheel: 'diablo', tip: 'x-d' },
  // o hR em que a roda encosta no X:D (folga 0 com a erosão do assento). aproximação: saiu da malha oca, a única que há
  alturaDaRoda: faixaMm(14.66, 14.90, fonte('estimativa', 'encaixe X:D × Diablo pela pilha (src/core/pilha-do-bey.ts)',
    'folga 0 no hR 14,78 mm com a erosão de 1 célula (14,81 sem erosão); a faixa é o passo do perfil (0,25 mm) em volta')),
  // Attack Mode: frame em cima, ponta escolhida na mão (a Beywiki só cita XF e S no Attack; a S²D entra a pedido do dono).
  // Ultimate Balance: frame invertido embaixo do core, gira solto, e a ponta troca sozinha (variante 'ub' do X:D)
  modos: [
    { id: 'ataque-xf', nome: 'Ataque · XF' },
    { id: 'ataque-s', nome: 'Ataque · S', ponta: 's' },
    { id: 'ataque-s2d', nome: 'Ataque · S²D', ponta: 's2d' },
    {
      id: 'ub', nome: 'Ultimate Balance', ponta: 'ub',
      frameLivre: faixa(0.1, 0.5, fonte('design', 'frame que gira solto (Beywiki: "decreased attack power due to the free-spinning nature of the Metal Frame")',
        'o frame gira com a batida em vez de passar o tranco tangente; a posição dele (embaixo do core) não muda a malha, que é uma só')),
    },
  ],
});
