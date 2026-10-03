// claude---(sistema-4d)
// tipo oficial: Attack (https://beyblade.fandom.com/wiki/Cosmic_Pegasus_F:D; Beywiki também: http://wiki.worldbeyblade.org/index.php?title=Big_Bang_Pegasis_F:D)
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'big-bang-pegasis-f-d',
  nome: 'Big Bang Pegasis F:D',
  sentido: 'direita',
  // claude---(janela-arcade) tipo oficial pela Beywiki (a página do Big Bang redireciona para a da Hasbro)
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Cosmic_Pegasus_F:D', 'Type=Attack (infobox)'),
  // fundo 4D: o F:D faz o papel do track (sem track); a troca SF → borracha está na ponta (data/parts/tips/f-d.ts)
  pecas: { face: 'pegasus-iii', clearWheel: 'pegasus-iii', metalWheel: 'cosmic', tip: 'f-d' },
  // o hR em que a roda encosta no F:D (folga 0 com a erosão do assento)
  // claude---(integra-modelos) refeito com a malha do F:D feita no Blender: a 16,13 (o hR do X:D escalado) a folga era −0,196 mm
  alturaDaRoda: faixaMm(16.206, 16.446, fonte('estimativa', 'encaixe F:D × Cosmic pela pilha (src/core/pilha-do-bey.ts)',
    'folga 0 no hR 16,326 mm com a erosão de 1 célula (folga crua −0,057 mm); a faixa é ±0,12 mm em volta, como antes. F:D: malha do Blender (03-10-2026)')),
});
