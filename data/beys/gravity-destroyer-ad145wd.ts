// claude---(beys-lote-b)
// tipo oficial: defesa (http://wiki.worldbeyblade.org/index.php?title=Gravity_Perseus_AD145WD)
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'gravity-destroyer-ad145wd',
  nome: 'Gravity Destroyer AD145WD',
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
  pecas: { face: 'destroyer', clearWheel: 'destroyer', metalWheel: 'gravity', track: 'ad145', tip: 'wd' },
  // sem STL do bey montado: o hR que põe a ponta dentro do track tanto quanto nos 3 beys com STL. O hR é o fundo da
  // borda da roda; na pose do dump a borda da Gravity desce mais em relação ao cubo (o topo do track fica 6,5 mm acima
  // do hR, contra 4,5 no Vulcan 145D e no Earth Eagle 145WD), por isso o hR fica abaixo dos beys de 145 (~15,2 mm)
  alturaDaRoda: faixaMm(12.92, 13.51, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (WD × AD145: −1,61 mm no hR 15,0)')),
});
