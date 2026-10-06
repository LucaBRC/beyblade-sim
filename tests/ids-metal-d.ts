// claude---(metal-d)
// Os 8 beys de fábrica da trilha metal-d (os combos oficiais que a metal-b deixou de fora: Hasbro e Takara Tomy, todos Hybrid Wheel System, só com peças que o
// jogo já tinha, sem malha nova): entram nas listas exatas de beys dos testes por aqui, para o merge com as outras levas não brigar. Tirar um bey = apagar o
// arquivo em data/beys/, tirar o id desta lista e conferir as entradas dele em NATIVAS (src/core/peca-nativa.ts) e em PONTAS
// (src/tools/calibrar/alvos-pontas.ts), que podem apontar para beys desta trilha.
export const IDS_METAL_D: readonly string[] = [
  'evil-kerbecs-230xf', 'grand-capricorn-145d', 'killer-escolpio-100d', 'poison-pegasus-ed145jb', 'poison-phoenix-wa130sd', 'poison-scorpio-m145q',
  'poison-unicorno-130hf', 'poison-virgo-ed145es',
];

// Os 5 Poison: a roda Poison tem o cubo fechado (a montagem do STL do Poison Serpent trava a clear wheel, ver `montarBey` em
// src/content/oficina-combo.ts), então a Oficina recusa qualquer combo dela com outra peça ("Poison não mistura") e esses 5 beys ficam fora das
// provas de ida e volta pela Oficina (tests/content/oficina-combo.test.ts).
export const POISON_D: readonly string[] = IDS_METAL_D.filter((id) => id.startsWith('poison-'));
