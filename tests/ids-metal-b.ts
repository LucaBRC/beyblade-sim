// claude---(metal-b)
// Os 13 beys de fábrica da trilha metal-b (combos oficiais Takara Tomy e Hasbro que fecham só com peças que o jogo já tinha, sem malha nova; 11 de produção
// e 2 edições limitadas, Fang Leone Burning Claw e Hell Kerbecs Blue Inferno): entram nas listas exatas de beys dos testes por aqui, para o merge com as
// outras levas não brigar. Tirar um bey = apagar o arquivo em data/beys/, tirar o id desta lista e conferir as entradas dele em NATIVAS
// (src/core/peca-nativa.ts) e em PONTAS (src/tools/calibrar/alvos-pontas.ts), que podem apontar para beys desta trilha.
export const IDS_METAL_B: readonly string[] = [
  'fang-leone-w105r2f', 'flame-aries-h145fs', 'flame-bull-100f', 'flame-cancer-d125rf', 'flame-serpent-sw145f', 'galaxy-cancer-d125hf',
  'galaxy-sagittario-145cs', 'hades-gil-100r2f', 'hell-crown-130fb', 'hell-herculeo-100xf', 'hell-horuseus-85rs', 'hell-kerbecs-bd145ewd',
  'nightmare-rex-uw145ewd',
];
