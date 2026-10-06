// claude---(beys-novos)
import { clearWheel, fonte, g } from '../../../src/content/autoria.ts';

export default clearWheel({
  id: 'pegasus-ii',
  nome: 'Energy Ring Pegasus II',
  massa: g(
    3.1,
    fonte('fandom', 'Energy Ring - Pegasus II: https://beyblade.fandom.com/wiki/Energy_Ring_-_Pegasus_II', 'Beywiki também dá 3,1 g (Galaxy_Pegasis_W105R²F)')
  ),
  // a malha CW_Pegasus2 é a do Pegasus II (o Energy Ring Pegasus I a usa como substituta); entrada própria em FONTES
  geometria: 'cw-pegasus-ii',
});
