// claude---(oficina-visual)
// O bey "nativo" de uma peça: o do combo oficial de onde ela vem. Serve a quem precisa de UM bey de referência para a peça
// (a malha doadora da Oficina, a paleta de cor do pipeline), sem depender da ordem dos ids: o "primeiro por id" muda quando
// entra um bey novo de id menor. Peça de um bey só: esse bey. Peça compartilhada: a escolha está na tabela abaixo (dado), e o
// teste tests/pipeline/pecas-glb.test.ts barra peça compartilhada que não esteja nela.
// Escolha de arte, não física: o bey original da peça, pelo menor número BB do `fonteTipo` de data/beys quando há (Counter Leone 22, Earth Eagle 47,
// Flame Libra 48, Lightning L-Drago 43, Wing Pegasis 121 < Bakushin Susanow 122); onde nenhum tem número, o mais conhecido.
// Mudar uma linha só muda de qual bey a peça herda cor e malha.

export type EncaixeDaPeca = 'face' | 'clearWheel' | 'metalWheel' | 'track' | 'tip';

/** `encaixe:id da peça` → id do bey de fábrica nativo (só as peças usadas por mais de um bey). */
export const NATIVAS: Readonly<Record<string, string>> = {
  'face:leone': 'rock-leone-145wb', 'clearWheel:leone': 'rock-leone-145wb',
  'face:pegasus-iii': 'big-bang-pegasis-f-d', 'clearWheel:pegasus-iii': 'big-bang-pegasis-f-d',
  'face:pegasus': 'storm-pegasus-105rf',
  'metalWheel:dark': 'dark-wolf-df145fs', 'metalWheel:flame': 'flame-sagittario-c145s',
  'metalWheel:rock': 'rock-leone-145wb', 'metalWheel:storm': 'storm-pegasus-105rf',
  'track:100': 'lightning-l-drago-100hf', 'track:105': 'storm-pegasus-105rf', 'track:145': 'rock-leone-145wb',
  'track:230': 'flame-byxis-230wd', 'track:85': 'mercury-anubis-85xf', 'track:90': 'wing-pegasis-90wf',
  'track:ad145': 'gravity-destroyer-ad145wd', 'track:d125': 'counter-leone-d125b', 'track:ed145': 'rock-aries-ed145b',
  'track:sw145': 'nightmare-rex-sw145sd', 'track:t125': 'flame-libra-t125es',
  'tip:b': 'counter-leone-d125b', 'tip:d': 'vulcan-horuseus-145d', 'tip:hf': 'lightning-l-drago-100hf',
  'tip:sd': 'dark-bull-h145sd', 'tip:wb': 'rock-leone-145wb', 'tip:wd': 'earth-eagle-145wd',
  'tip:wf': 'wing-pegasis-90wf', 'tip:xf': 'mercury-anubis-85xf',
  // claude---(juntar-6) peças que as levas 1, 3 e 6 tornaram compartilhadas. Menor número BB do `fonteTipo`: Ray Unicorno 71 < Ray Gil 91 (a RSF é exceção,
  // abaixo),
  // Fang Leone 106 < Divine/Forbidden 116, Death Quetzalcoatl 119 < Hell Beelzeb 123; sem número distinto (os BB-116, ou o Kerbecs sem número): o mais
  // conhecido
  'face:ionis': 'forbidden-ionis-ed145fb', 'clearWheel:ionis': 'forbidden-ionis-ed145fb', 'metalWheel:forbidden': 'forbidden-ionis-ed145fb',
  'metalWheel:divine': 'divine-crown-tr145d', 'metalWheel:hades': 'hades-kerbecs-bd145ds', 'metalWheel:ray': 'ray-unicorno-d125cs',
  // tip:rsf = Blitz Striker (117), não o Ray Gil (91): a RSF do Ray Gil é a mesma malha do STL do dono, sem textura do dump, e sairia sem cor; o glb pronto do
  // Blitz a traz pintada
  'track:125': 'death-quetzalcoatl-125rdf', 'track:130': 'fang-leone-130w2d', 'tip:rsf': 'blitz-striker-100rsf', 'tip:w2d': 'fang-leone-130w2d',
  // claude---(juntar-6) as 7 versões v2 da leva 8b repetem as peças da v1 (só o glb pintado muda): o nativo é a v1
  'face:byxis': 'flame-byxis-230wd', 'face:eagle': 'earth-eagle-145wd', 'face:fireblaze': 'burn-fireblaze-135ms', 'face:kronos': 'scythe-kronos-t125eds',
  'face:lyre': 'spiral-lyre-ed145mf', 'face:sagittario': 'flame-sagittario-c145s', 'clearWheel:byxis': 'flame-byxis-230wd',
  'clearWheel:eagle': 'earth-eagle-145wd',
  'clearWheel:fireblaze': 'burn-fireblaze-135ms', 'clearWheel:kronos': 'scythe-kronos-t125eds', 'clearWheel:lyre': 'spiral-lyre-ed145mf',
  'clearWheel:sagittario': 'flame-sagittario-c145s', 'metalWheel:burn': 'burn-fireblaze-135ms', 'metalWheel:earth': 'earth-eagle-145wd',
  'metalWheel:scythe': 'scythe-kronos-t125eds', 'metalWheel:spiral': 'spiral-lyre-ed145mf', 'track:135': 'burn-fireblaze-135ms',
  'track:c145': 'flame-sagittario-c145s',
  'tip:eds': 'scythe-kronos-t125eds', 'tip:mf': 'spiral-lyre-ed145mf', 'tip:ms': 'burn-fireblaze-135ms', 'tip:s': 'flame-sagittario-c145s',
  // claude---(juntar-6) as 8 versões v2 da leva 8a dividem as outras peças com a v1 (as faces v2 e as 5 do Storm Aquario v2 são próprias): o nativo é a v1
  'clearWheel:capricorn': 'storm-capricorn-m145q', 'clearWheel:destroyer': 'gravity-destroyer-ad145wd', 'clearWheel:horuseus': 'vulcan-horuseus-145d',
  'clearWheel:kerbecs': 'hades-kerbecs-bd145ds', 'clearWheel:l-drago-ii': 'meteo-l-drago-lw105lf', 'clearWheel:pegasus-ii': 'galaxy-pegasus-w105r2f',
  'clearWheel:unicorno': 'ray-unicorno-d125cs', 'metalWheel:galaxy': 'galaxy-pegasus-w105r2f', 'metalWheel:gravity': 'gravity-destroyer-ad145wd',
  'metalWheel:meteo': 'meteo-l-drago-lw105lf', 'metalWheel:vulcan': 'vulcan-horuseus-145d', 'track:bd145': 'hades-kerbecs-bd145ds',
  'track:lw105': 'meteo-l-drago-lw105lf', 'track:m145': 'storm-capricorn-m145q', 'track:w105': 'galaxy-pegasus-w105r2f', 'tip:cs': 'ray-unicorno-d125cs',
  'tip:ds': 'hades-kerbecs-bd145ds', 'tip:lf': 'meteo-l-drago-lw105lf', 'tip:q': 'storm-capricorn-m145q', 'tip:r2f': 'galaxy-pegasus-w105r2f',
  // claude---(combos-extras) peças que os 21 beys da leva combos-extras tornaram compartilhadas: o nativo é o bey que já as usava sozinho (a malha, a cor e o
  // track guardado da ponta não mudam para quem já via a peça na Oficina)
  'clearWheel:pegasus': 'storm-pegasus-105rf', 'face:libra': 'flame-libra-t125es', 'clearWheel:libra': 'flame-libra-t125es',
  'face:serpent': 'poison-serpent-sw145sd', 'clearWheel:serpent': 'poison-serpent-sw145sd',
  'face:aquario': 'storm-aquario-100hf-s', 'clearWheel:aquario': 'storm-aquario-100hf-s', 'face:aries': 'rock-aries-ed145b',
  'clearWheel:aries': 'rock-aries-ed145b',
  'face:wolf': 'dark-wolf-df145fs', 'clearWheel:wolf': 'dark-wolf-df145fs', 'face:bull': 'dark-bull-h145sd', 'clearWheel:bull': 'dark-bull-h145sd',
  'face:capricorn': 'storm-capricorn-m145q', 'face:unicorno': 'ray-unicorno-d125cs', 'face:cetus': 'grand-cetus-wd145rs',
  'clearWheel:cetus': 'grand-cetus-wd145rs',
  'metalWheel:grand': 'grand-cetus-wd145rs', 'track:h145': 'dark-bull-h145sd', 'track:wa130': 'thermal-lacerta-wa130hf', 'track:wd145': 'grand-cetus-wd145rs',
  'tip:rf': 'storm-pegasus-105rf', 'tip:f': 'cyclone-herculeo-105f', 'tip:es': 'flame-libra-t125es', 'tip:jb': 'rock-scorpio-t125jb',
  'tip:rs': 'grand-cetus-wd145rs',
  // claude---(metal-b) peças que os 13 beys da trilha metal-b tornaram compartilhadas: o nativo é o bey que já as usava (ou, onde só os novos as usam, o de
  // menor número BB: Flame Cancer BB-100 para a Cancer, que o Galaxy Cancer não tem)
  'face:crown': 'divine-crown-tr145d', 'clearWheel:crown': 'divine-crown-tr145d', 'face:gasher': 'flame-cancer-d125rf',
  'clearWheel:gasher': 'flame-cancer-d125rf', 'face:gil': 'ray-gil-100rsf', 'clearWheel:gil': 'ray-gil-100rsf',
  'face:herculeo': 'cyclone-herculeo-105f', 'clearWheel:herculeo': 'cyclone-herculeo-105f', 'face:horuseus': 'vulcan-horuseus-145d',
  'face:kerbecs': 'hades-kerbecs-bd145ds', 'face:leone-ii': 'fang-leone-130w2d', 'clearWheel:leone-ii': 'fang-leone-130w2d',
  'face:rex': 'nightmare-rex-sw145sd', 'clearWheel:rex': 'nightmare-rex-sw145sd', 'metalWheel:fang': 'fang-leone-130w2d',
  'metalWheel:nightmare': 'nightmare-rex-sw145sd', 'track:uw145': 'evil-befall-uw145ewd',
  'tip:ewd': 'evil-befall-uw145ewd', 'tip:fb': 'forbidden-ionis-ed145fb', 'tip:fs': 'dark-wolf-df145fs',
  // claude---(metal-a) peças que os beys da trilha metal-a tornaram compartilhadas: o nativo é o bey que já as usava antes
  'face:beelzeb': 'hell-beelzeb-125xf', 'clearWheel:beelzeb': 'hell-beelzeb-125xf', 'face:scorpio': 'rock-scorpio-t125jb',
  'clearWheel:scorpio': 'rock-scorpio-t125jb', 'face:susanow': 'bakushin-susanow-90wf', 'clearWheel:susanow': 'bakushin-susanow-90wf',
  'metalWheel:bakushin': 'bakushin-susanow-90wf',
  'clearWheel:pegasus-i': 'storm-pegasus-105rf-v2', 'metalWheel:counter': 'counter-leone-d125b', 'metalWheel:cyber': 'cyber-pegasus-105f',
  'metalWheel:cyclone': 'cyclone-herculeo-105f', 'track:df145': 'dark-wolf-df145fs',
  // claude---(metal-c) peças que os 22 beys da trilha metal-c tornaram compartilhadas: o nativo é o bey que já as usava sozinho (os dois beys novos de s130
  // não tinham dono: o Spiral Herculeo). As chaves que a metal-a e a metal-b já trouxeram (herculeo, horuseus, pegasus-i, cyclone, df145) ficam nos
  // blocos delas
  'face:befall': 'evil-befall-uw145ewd', 'clearWheel:befall': 'evil-befall-uw145ewd', 'face:fox': 'divine-fox-90w2d', 'clearWheel:fox': 'divine-fox-90w2d',
  'face:l-drago-i': 'lightning-l-drago-100hf', 'face:orso': 'rock-orso-d125b', 'clearWheel:orso': 'rock-orso-d125b', 'face:tempo': 'twisted-tempo-145wd',
  'clearWheel:tempo': 'twisted-tempo-145wd', 'metalWheel:sol': 'sol-blaze-v145as', 'metalWheel:twisted': 'twisted-tempo-145wd',
  'track:r145': 'rock-zurafa-r145wb',
  'track:s130': 'spiral-herculeo-s130wd', 'track:tr145': 'divine-crown-tr145d', 'track:v145': 'sol-blaze-v145as',
  // claude---(uml-drago) a face L-Drago II é a do Meteo L-Drago LW105LF (o dono dela até aqui); a Assault, do bey A (os três a usam)
  'face:l-drago': 'meteo-l-drago-lw105lf', 'clearWheel:l-drago-assault': 'ultimate-meteo-l-drago-assault-85xf',
  // claude---(metal-d) peças que os 8 beys da trilha metal-d tornaram compartilhadas: o nativo é o bey que já as usava sozinho (a roda Poison e a Evil
  // já tinham dono; a Virgo, o Earth Virgo T125ES)
  'face:virgo': 'earth-virgo-t125es', 'clearWheel:virgo': 'earth-virgo-t125es', 'metalWheel:evil': 'evil-befall-uw145ewd',
  'metalWheel:poison': 'poison-serpent-sw145sd',
};

/**
 * O bey nativo da peça entre os `usuarios` (ids dos beys de fábrica que a usam; combo salvo não conta), ou undefined se
 * ninguém a usa. Sem entrada na tabela (peça compartilhada nova), cai no menor id: determinístico, mas é o que o teste barra.
 */
export function beyNativo(encaixe: EncaixeDaPeca, id: string, usuarios: readonly string[]): string | undefined {
  const fabrica = usuarios.filter((b) => !b.startsWith('combo-'));
  if (fabrica.length <= 1) return fabrica[0];
  const escolhido = NATIVAS[`${encaixe}:${id}`];
  if (escolhido !== undefined && fabrica.includes(escolhido)) return escolhido;
  return [...fabrica].sort()[0];
}
