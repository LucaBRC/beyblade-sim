// claude---(leva-v2-a) gravity-destroyer-ad145wd-v2: o mesmo bey da v1 pelo STL do dono (Gravity Destroyer.stl (Osatoikpoo),
// acervo/modelagem/gravity-destroyer-ad145wd-v2): entra como bey à parte, a v1 fica.
// Os corpos do STL são cópias das malhas do dump (acervo/modelagem/gravity-destroyer-ad145wd-v2/identificacao.json): a física reaproveita as peças da v1; só o
// visual muda.
// claude---(beys-lote-b)
// tipo oficial: defesa (http://wiki.worldbeyblade.org/index.php?title=Gravity_Perseus_AD145WD)
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'gravity-destroyer-ad145wd-v2',
  nome: 'Gravity Destroyer AD145WD v2',
  // dual-spin: Fandom (Gravity_Destroyer_AD145WD), SpinDirection Dual-Spin. No sim o sentido só dá o sinal do giro no
  // lançamento; o contato roda × roda usa o contorno r(θ) e |giro|, sem lado de ataque: nada na geometria impede o giro
  // para a esquerda. claude---(sistema-4d) o lado se escolhe antes do lançamento (tecla K na batalha)
  sentido: 'direita',
  // claude---(modos-ui) `descricao` de cada modo: o que muda na peça e o efeito declarado (aviso da tecla K e title do chip na seleção)
  modos: [
    { id: 'direita', nome: 'giro para a direita', sentido: 'direita',
      descricao: 'Roda dual-spin: o bey é lançado girando para a direita.' },
    { id: 'esquerda', nome: 'giro para a esquerda', sentido: 'esquerda',
      descricao: 'Roda dual-spin: o bey é lançado girando para a esquerda.' },
  ],
  // claude---(janela-arcade) tipo oficial pela Beywiki (wikitext pela API do MediaWiki, 03-10-2026)
  tipo: 'defesa',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Gravity_Destroyer_AD145WD', 'Type=Defense (infobox)'),
  pecas: { face: 'destroyer-v2', clearWheel: 'destroyer', metalWheel: 'gravity', track: 'ad145', tip: 'wd' },
  alturaDaRoda: faixaMm(13.693, 13.933, fonte('stl', 'montagem do STL do dono (acervo/modelagem/gravity-destroyer-ad145wd-v2/medidas-montagem.json)',
    'menor fundo da roda a r ≥ 16 mm a 13,813 mm do fundo da ponta; a faixa é ±0,12 (a v1 usava uma estimativa)')),
});
