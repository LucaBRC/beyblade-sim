// claude---(combos-extras)
// Os 21 beys de fábrica da leva combos-extras (combos oficiais que fecham só com peças que o jogo já tinha, sem malha nova): entram nas listas exatas de beys
// dos testes por aqui, para o merge com as outras levas não brigar. Tirar um bey = apagar o arquivo em data/beys/, tirar o id desta lista e
// conferir as entradas dele em NATIVAS (src/core/peca-nativa.ts) e em PONTAS (src/tools/calibrar/alvos-pontas.ts), que apontam para beys desta leva.
export const IDS_COMBOS_EXTRAS: readonly string[] = [
  'burn-serpent-wa130es', 'burn-unicorno-sw145jb', 'cyber-pegasus-105f', 'dark-leone-c145b', 'dark-sagittario-wd145sd', 'flame-aquila-100es',
  'flame-bull-105wb', 'flame-capricorne-t125hf', 'flame-wolf-h145s', 'grand-cetus-t125rs', 'rock-bull-wd145hf',
  'rock-capricorne-t125d', 'rock-wolf-h145b', 'storm-aquario-m145q', 'storm-aquila-145hf', 'storm-aries-125s', 'storm-leone-100hf',
  'storm-libra-145s', 'storm-pegasis-100rf', 'storm-sagittario-145sd', 'storm-serpent-t125hf',
];
