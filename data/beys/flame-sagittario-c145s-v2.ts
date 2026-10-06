// claude---(leva-v2-b) Flame Sagittario C145S v2: o STL do dono (Flame Sagittario.stl) com as 5 peças da v1 (cada corpo é cópia exata do dump 3DS:
// acervo/modelagem/flame-sagittario-c145s-v2/identificacao.json);
// entra como bey à parte, com o glb pintado pelo brinquedo real e o emblema da face (acervo/modelagem/flame-sagittario-c145s-v2). A v1 (flame-sagittario-c145s)
// fica.
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'flame-sagittario-c145s-v2',
  nome: 'Flame Sagittario C145S v2',
  sentido: 'direita',
  tipo: 'stamina',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Flame_Sagittario_C145S', 'Type=Stamina (infobox)'),
  // aproximação (regra 9): o STL do dono tem a ponta S com a malha do ápice refeita (corpo de 458 triângulos contra 474 no BO_S do dump). Mesma altura (5,571
  // mm) e
  // mesmo raio máximo; os 48 vértices que só o dump tem estão todos a r ≤ 0,5 mm do eixo. A v2 usa a peça `s` da v1: o sim lê o `raio` e o `raioGiro`
  // (calibrado) dela,
  // e a malha só dá centro e inércia de 0,6 g, que essa diferença não mexe. Peça nova perderia o `tips.s.raioGiro` calibrado.
  pecas: { face: 'sagittario', clearWheel: 'sagittario', metalWheel: 'flame', track: 'c145', tip: 's' },
  // claude---(leva-v2-b) o mesmo hR da v1 (a v2 repete as peças e só muda o glb pintado). A montagem do STL do dono dá 17.075 mm
  // (acervo/modelagem/flame-sagittario-c145s-v2/montagem.json: fundo da borda, r ≥ 16 mm, acima do fundo da ponta); a faixa da v1 vem abaixo, e o medido fica
  // como achado sobre ela.
  // sem STL do bey montado: o hR que põe a ponta dentro do track tanto quanto nos 3 beys com STL
  alturaDaRoda: faixaMm(17.83, 18.43, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey')),
});
