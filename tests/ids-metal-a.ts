// claude---(metal-a)
// Os beys de fábrica da trilha metal-a (combos oficiais que fecham só com peças que o jogo já tinha, sem malha nova): entram nas listas exatas de beys
// dos testes por aqui, para o merge com as outras trilhas não brigar. Tirar um bey = apagar o arquivo em data/beys/, tirar o id desta lista e
// conferir as entradas dele em NATIVAS (src/core/peca-nativa.ts) e em PONTAS (src/tools/calibrar/alvos-pontas.ts).
export const IDS_METAL_A: readonly string[] = [
  'bakushin-beelzeb-t125xf', 'bakushin-susanow-105f', 'burn-escolpio-100rf',
  'burn-phoenix-105f', 'burn-phoenix-90wf', 'burn-sagittario-105hf', 'burn-wolf-sw145wd', 'counter-leone-145d', 'counter-scorpio-145d',
  'cyber-aquario-105rf', 'cyber-pegasus-100hf', 'cyclone-aquario-90rf', 'dark-capricorne-105rf',
  'earth-cancer-df145es', 'earth-virgo-t125es', 'earth-wolf-105wd',
];
