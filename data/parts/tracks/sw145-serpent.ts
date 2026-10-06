// claude---(leva-rex-serpent)
import { fonte, g, mm, track } from '../../../src/content/autoria.ts';

export default track({
  id: 'sw145-serpent',
  nome: 'Spin Track Switch 145 (base do Poison Serpent do dono)',
  massa: g(4.2, fonte('fandom', 'Spin Track - Switch 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Switch_145', 'Weight = 4.2 grams; a malha NÃO é a TR_SW145 do dump: é a base de três asas que o dono reconstruiu pela foto (modelo do Codex, E6 do censo)')),
  geometria: 'tr-sw145-serpent',
  // a base do Codex não modela o corpo de baixo (que fica dentro da ponta): 8,04 mm de malha contra os 14,5 mm do track. Altura declarada = a do SW145
  altura: mm(14.5, fonte('dump-3ds', 'TR_SW145', 'o 145 do nome é a altura em mm; a malha do Codex tem só 8,04 mm (aproximação: o trecho de baixo, escondido no encaixe da ponta, não foi modelado)')),
});
