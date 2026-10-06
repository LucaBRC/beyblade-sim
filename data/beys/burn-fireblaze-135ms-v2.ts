// claude---(leva-v2-b) Burn Fireblaze 135MS v2: o STL do dono (Burn Fireblaze.stl) com as 5 peças da v1 (cada corpo é cópia exata do dump 3DS:
// acervo/modelagem/burn-fireblaze-135ms-v2/identificacao.json);
// entra como bey à parte, com o glb pintado pelo brinquedo real e o emblema da face (acervo/modelagem/burn-fireblaze-135ms-v2). A v1 (burn-fireblaze-135ms)
// fica.
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'burn-fireblaze-135ms-v2',
  nome: 'Burn Fireblaze 135MS v2',
  sentido: 'direita',
  tipo: 'stamina',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Burn_Fireblaze_135MS', 'Type=Stamina (infobox)'),
  pecas: { face: 'fireblaze', clearWheel: 'fireblaze', metalWheel: 'burn', track: '135', tip: 'ms' },
  // claude---(leva-v2-b) o mesmo hR da v1 (a v2 repete as peças e só muda o glb pintado). A montagem do STL do dono dá 16.654 mm
  // (acervo/modelagem/burn-fireblaze-135ms-v2/montagem.json: fundo da borda, r ≥ 16 mm, acima do fundo da ponta); a faixa da v1 vem abaixo, e o medido fica
  // como achado sobre ela.
  // sem STL do bey montado: o hR que põe a ponta dentro do track tanto quanto nos 3 beys com STL (a MS é alta: 11,03 mm)
  alturaDaRoda: faixaMm(16.43, 17.02, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (MS × 135: −5,12 mm no hR 15,0)')),
});
