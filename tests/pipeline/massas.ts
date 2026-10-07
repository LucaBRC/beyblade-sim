// claude---(integra-assets) a lista de massas saiu de geometrias.test.ts (o arquivo chegou a 199 linhas)
/** Massa real de cada peça, g. */
export const MASSA_G: Record<string, number> = {
  'mw-storm': 30.4, 'mw-meteo': 28.3, 'mw-rock': 31.4, 'mw-flame': 32.5,
  'cw-pegasus': 2.9, 'cw-l-drago-ii': 6.0, 'cw-leone': 3.0, 'cw-libra': 3.0,
  'fo-pegasus': 1.0, 'fo-l-drago': 1.0, 'fo-leone': 1.0, 'fo-libra': 1.0,
  'tr-105': 1.1, 'tr-lw105': 1.5, 'tr-145': 1.4, 'tr-t125': 1.7,
  'bo-lf': 0.7, 'bo-wb': 0.6, 'bo-es': 1.0, 'bo-rf': 0.8,
  // claude---(beys-novos) as peças novas (massa da Fandom, a mesma de data/parts)
  'mw-earth': 30.8, 'mw-dark': 31.4, 'mw-galaxy': 29.4, 'mw-ray': 29.4,
  'cw-eagle': 2.9, 'cw-wolf': 3.1, 'cw-sagittario': 2.8, 'cw-bull': 3.3, 'cw-unicorno': 2.7, 'cw-pegasus-ii': 3.1,
  'fo-wolf': 1.0, 'fo-sagittario': 1.0, 'fo-bull': 1.0, 'fo-unicorno': 1.0,
  'fo-eagle': 1.0, // claude---(earth-eagle) sem massa publicada: 1 g, a regra do dono para toda face
  'tr-df145': 1.7, 'tr-c145': 3.2, 'tr-h145': 4.0, 'tr-w105': 1.1, 'tr-d125': 1.7,
  'bo-wd': 0.8, 'bo-fs': 0.6, 'bo-s': 0.6, 'bo-sd': 0.6, 'bo-r2f': 0.8, 'bo-cs': 0.8,
  // claude---(beys-lote-a) peças de Rock Aries, Storm Capricorn, Rock Scorpio, Burn Fireblaze e Rock Zurafa (Fandom)
  'mw-burn': 31.5,
  'cw-aries': 2.7, 'cw-capricorn': 3.0, 'cw-scorpio': 2.5, 'cw-fireblaze': 2.9, 'cw-zurafa': 2.9,
  'fo-aries': 1.0, 'fo-capricorn': 1.0, 'fo-scorpio': 1.0, 'fo-fireblaze': 1.0, 'fo-zurafa': 1.0,
  'tr-ed145': 3.6, 'tr-m145': 4.2, 'tr-135': 1.4, 'tr-r145': 4.7,
  'bo-b': 0.6, 'bo-q': 0.6, 'bo-jb': 0.6, 'bo-ms': 1.3,
  // claude---(beys-lote-b) Gravity Destroyer, Hades Kerbecs, Vulcan Horuseus, Storm Aquario, Thermal Lacerta (Fandom, como data/parts)
  'fo-destroyer': 1.0, 'fo-kerbecs': 1.0, 'fo-horuseus': 1.11, 'fo-aquario': 1.0, 'fo-lacerta': 1.0,
  'cw-destroyer': 2.7, 'cw-kerbecs': 3.5, 'cw-horuseus': 3.0, 'cw-aquario': 3.3, 'cw-lacerta': 2.9,
  'mw-gravity': 33.8, 'mw-hades': 39.6, 'mw-vulcan': 33.1, 'mw-thermal': 30.4,
  'tr-ad145': 2.8, 'tr-bd145': 8.0, 'tr-100': 1.0, 'tr-wa130': 2.3,
  'bo-ds': 0.7, 'bo-d': 0.7, 'bo-hf-s': 0.9, 'bo-hf': 0.6,
  // claude---(sistema-4d) do Diablo Nemesis X:D (massas de data/parts: o X:D da Fandom; a clear wheel, Beywiki; a face, 1 g)
  'cw-nemesis': 3.23, 'fo-nemesis': 1.0, 'bo-x-d': 7.2,
  // claude---(sistema-4d) do Big Bang Pegasis F:D (Fandom, as de data/parts)
  'mw-diablo': 51.4, // claude---(diablo) Fandom (Fusion Wheel - Diablo)
  'mw-diablo-ub': 51.4, // claude---(modos-malhas) a mesma roda no Ultimate Balance
  'mw-cosmic': 41.8, 'cw-pegasus-iii': 3.2, 'fo-pegasus-iii': 1.0, 'bo-f-d': 5.9,
  // claude---(integra-modelos) do Sol Blaze V145AS (Fandom, as de data/parts; malhas feitas no Blender)
  // claude---(assets-l1b) Scythe Kronos, Spiral Lyre e Flame Byxis (Fandom, as de data/parts; peças do dump)
  'mw-scythe': 40.2, 'mw-spiral': 34.2, 'cw-kronos': 2.6, 'cw-lyre': 2.6, 'cw-byxis': 2.6,
  'fo-kronos': 1.0, 'fo-lyre': 1.0, 'fo-byxis': 1.0, 'tr-230': 4.1, 'bo-eds': 1.1, 'bo-mf': 1.1,
  'mw-sol': 33.6, 'cw-blaze': 3.0, 'fo-blaze': 1.0, 'tr-v145': 3.9, 'bo-as': 0.8,
  // claude---(integra-stl) do L-Drago Destroy F:S (Fandom, as de data/parts; o core, PC + borracha, no lugar da clear wheel)
  'mw-l-drago-destroy': 37.9, 'cw-l-drago-destroy': 5.8, 'fo-l-drago-iii': 1.0, 'bo-f-s': 5.7,
  // claude---(assets-l1a) Evil Befall, Grand Cetus e Fang Leone (Fandom, as de data/parts; peças separadas do STL do dono)
  'mw-evil': 31.2, 'cw-befall': 2.9, 'fo-befall': 1.0, 'tr-uw145': 3.5, 'bo-ewd': 1.2,
  'mw-grand': 29.3, 'cw-cetus': 2.5, 'fo-cetus': 1.0, 'tr-wd145': 3.6, 'bo-rs': 0.8,
  'mw-fang': 39.2, 'cw-leone-ii': 3.0, 'fo-leone-ii': 1.0, 'tr-130': 1.3, 'bo-w2d': 0.8,
  'mw-fang-counter': 39.2, // claude---(modos-malhas) a mesma roda na pose Counter
};
