// claude---(arcade-choque)
// Regras arcade que o sim aplica (decisão dele em 03-10-2026: "vamos testar o arcade primeiro"). Sem elas, a física
// pura: a bancada, a calibração, a fidelidade e os replays rodam sem regras; quem liga é a batalha (src/tools/visao/).
// Este arquivo é o contrato (o content conhece); onde cada regra entra no passo: arcade-contatos.ts. São três:
// - forcaChoque (N): o impulso normal somado dos pontos do par bey × bey num passo fica ≤ F·dt. O atrito (μ·jn), o Δv e
//   o ΔL saem do mesmo jn, então a batida fica mais macia por inteiro (cortar só a velocidade depois do passo deixava a
//   perda de giro da batida cheia e os beys grudavam). O que o teto não aplica vira sobreposição, que a correção de
//   posição desfaz (sem virar energia): a sequência de contato dura poucos ticks e as rodas entram ~0,2 mm a 75 N
//   (~5 mm a 25 N, por isso a faixa não desce tanto).
// - giroPonta: do giro que o contato da ponta tira num passo (todo o atrito dela, não só o μ·N·raioGiro), só esta
//   fração fica; o resto volta. Como a ponta anda não muda.
// - giroPancada: o mesmo para o contato bey × bey (a batida). O empurrão e o roubo de giro ficam físicos.
// Por quê: vault claude/beyblade/fisica/primeiro-choque.
// claude---(arcade-feel) e uma de estabilidade (onde entra: arcade-estabilidade.ts):
// - firmeza (1/s): depois de cada passo, o L de cada bey gira para a vertical a essa taxa (× |giro|/ω_ref, até 1).
// - amortecimento (1/s): claude---(firmeza-eixo) depois do passo, o eixo do corpo gira para a direção do L (o L fica).
// - senFolga: claude---(cambaleio-folga) o amortecimento só age no excesso acima dessa folga de cambaleio (sen do ângulo); null/0 = sempre.
// - tracaoPonta: multiplica o limite do atrito de translação da ponta (μ·jn·F̂ de Contensou); o atrito de giro fica.

export interface RegrasArcade {
  /** N: força normal máxima do par bey × bey; null = sem teto (a física pura) */
  readonly forcaChoque: number | null;
  /** claude---(teto-primeiro-choque) o teto de forcaChoque vale só no 1º choque de cada par (a abertura); depois o empurrão segue a velocidade real. Opcional: os replays gravados antes não têm o campo */
  readonly soPrimeiroChoque?: boolean;
  /** fração do giro tirado pelo contato da ponta que fica (1 = todo, a física); null = 1 */
  readonly giroPonta: number | null;
  /** fração da perda de giro por batida bey × bey que fica (1 = toda, a física); null = 1 */
  readonly giroPancada: number | null;
  /** claude---(arcade-feel) 1/s: taxa com que o L vai para a vertical no giro alto; null = sem (a física) */
  readonly firmeza: number | null;
  /** claude---(firmeza-eixo) 1/s: taxa com que o eixo vai para a direção do L (amortece a nutação; o L fica); null = sem */
  readonly amortecimento: number | null;
  /** claude---(cambaleio-folga) sen da folga (ângulo eixo × L) abaixo da qual o amortecimento não age; null ou 0 = sem folga (age sempre, como antes) */
  readonly senFolga?: number | null; // opcional: os replays gravados antes não têm o campo
  /** claude---(ganho-giro) true: a devolução do giro bey × bey só vale até a energia do par voltar à de antes do solver (arcade-conservar.ts); ausente ou false = como antes */
  readonly conservarEnergia?: boolean; // opcional: os replays gravados antes não têm o campo
  /** claude---(teto-devolucao) true: nenhuma devolução (ponta, parede, batida) deixa o |L| de um bey passar do que era no começo do passo (arcade-conservar.ts, limitarGiro); ausente ou false = como antes */
  readonly tetoDevolucao?: boolean;
  /** claude---(perda-de-giro) true: o contato roda × tigela (o talude do BB-10, que não é a ponta nem bey × bey) também devolve (1 − giroPonta) do giro que tirou (arcade-contatos.ts); ausente ou false = como antes */
  readonly giroParede?: boolean; // opcional: os replays gravados antes não têm o campo
  /** claude---(arcade-feel) multiplica o limite do atrito de translação da ponta no chão (1 = a física); null = 1 */
  readonly tracaoPonta: number | null;
  // claude---(arcade-regras) o modo Arcade (spec docs/superpowers/specs/2026-10-03-modo-arcade-design.md); onde: arcade-jogo.ts
  /** divide a perda passiva (ar + ponta) de todos: "mais HP" (1 = a física); null = 1 */
  readonly hp: number | null;
  /** rad/s por N·s: perda de giro extra no choque bey × bey, ∝ impulso × ATK do outro ÷ DEF próprio; null = sem */
  readonly danoEscala: number | null;
  /** teto do dano extra por sequência de choque, fração do giro de lançamento do corpo; null = sem teto */
  readonly danoTeto: number | null;
  /** s: o dano extra sobe de 0 a 100% (smoothstep) nesse tempo, contado do 1º choque; null = cheio desde o 1º */
  readonly danoRampa: number | null;
  /** N: força horizontal que puxa cada bey para o outro (cai a zero perto de encostar); null = sem */
  readonly atracao: number | null;
  /** atributos por corpo (no índice do corpo), já com o ajuste do dono; null = todos 1 */
  readonly corpos: readonly AtributosCorpo[] | null; // claude---(arcade-status) AtributosCorpo
  /** claude---(ima-centro) força horizontal que puxa cada bey para o centro do estádio, só perto da parede (arcade-ima.ts); null = sem */
  readonly imaCentro: ImaCentro | null;
  /** claude---(arcade-status) modelo dos status (arcade-status.ts): 0 ou ausente = hoje; 1 = razão única; 2 = parcela do impulso. Opcional: os replays gravados antes não têm o campo */
  readonly statusModelo?: number;
  /** claude---(coice-v3) k do empurrão por ATK/DEF com o v3 (arcade-status.ts coiceStatus): ausente ou 0 = o empurrão físico de hoje */
  readonly coiceAtributos?: number;
  readonly atributosV3?: boolean; // claude---(atributos-v3) ausente/false preserva regras e replays anteriores
  /** claude---(busca-familia) peso da atração de cada corpo (no índice): o corpo i vai ao outro com atracao·peso_i; ausente = 1 para todos (a de hoje, simétrica) */
  readonly buscaPorCorpo?: readonly number[];
  /** claude---(balanceamento-diag) β do handicap de massa (arcade-handicap.ts): 0 ou ausente = hoje. Opcional: os replays gravados antes não têm o campo */
  readonly handicapMassa?: number;
  /** claude---(balanceamento-v3) recuo e inclinação do equilíbrio (arcade-equilibrio.ts) e o elástico (κ em 1/s, em [0, 50]; teto da vantagem em [0, 1]); ausente = hoje. Opcional: os replays gravados antes não têm o campo */
  readonly equilibrio?: { readonly recuo: number; readonly inclinacao: number; readonly elastico: number; readonly tetoElastico: number };
  /** claude---(triangulo-tipos) o dano de giro cresce com a velocidade de aproximação do atacante (arcade-triangulo.ts); ausente = como antes. Opcional: os replays gravados antes não têm o campo */
  readonly triangulo?: { readonly ganho: number; readonly vRef: number; readonly pressao?: number; readonly janela?: number; readonly desgaste?: number }; // claude---(triangulo-tipos-2) pressão por choques repetidos e desgaste do contato lento (arcade-pressao.ts); ausentes = 0
}

/** claude---(ima-centro) os 3 números do ímã do centro: a = aceleracao · s² · (1 + v_t/vReferencia), s = (r/R − inicio)/(1 − inicio) em [0, 1] */
export interface ImaCentro {
  /** m/s²: a aceleração para o centro na parede (s = 1) com v_t = 0 */
  readonly aceleracao: number;
  /** fração do raio do estádio (arena.raioFora) abaixo da qual a força é zero, em [0, 1) */
  readonly inicio: number;
  /** m/s: a velocidade tangencial que dobra a força */
  readonly vReferencia: number;
}

/** claude---(arcade-regras) ATK, DEF, STA de um bey (adimensionais, ~0,6–1,6; 1 = neutro). Saem do content (atributos-arcade.ts). */
export interface AtributosArcade { readonly atk: number; readonly def: number; readonly sta: number }
/** claude---(arcade-status) os atributos de um corpo no mundo: + SPD (0,6–1,6, pela ponta) e o fator da perda passiva já calculado pelo content; só com `statusModelo` > 0 */
export interface AtributosCorpo extends AtributosArcade { readonly spd?: number; readonly pas?: number }

export const SEM_ARCADE: RegrasArcade = {
  forcaChoque: null, giroPonta: null, giroPancada: null, firmeza: null, amortecimento: null, tracaoPonta: null, // claude---(firmeza-eixo) amortecimento
  hp: null, danoEscala: null, danoTeto: null, danoRampa: null, atracao: null, corpos: null, // claude---(arcade-regras)
  imaCentro: null, // claude---(ima-centro)
};

export function regrasArcade(sobre: Partial<RegrasArcade> = {}): RegrasArcade {
  const r = { ...SEM_ARCADE, ...sobre };
  if (r.forcaChoque !== null && !(r.forcaChoque > 0 && Number.isFinite(r.forcaChoque))) {
    throw new Error(`forcaChoque ${r.forcaChoque}: tem de ser > 0 e finita (ou null, sem teto)`);
  }
  if (r.giroPonta !== null && !(r.giroPonta >= 0 && r.giroPonta <= 1)) {
    throw new Error(`giroPonta ${r.giroPonta}: tem de estar em [0, 1] (ou null, a física pura)`);
  }
  if (r.giroPancada !== null && !(r.giroPancada >= 0 && r.giroPancada <= 1)) {
    throw new Error(`giroPancada ${r.giroPancada}: tem de estar em [0, 1] (ou null, a física pura)`);
  }
  if (r.firmeza !== null && !(r.firmeza >= 0 && Number.isFinite(r.firmeza))) { // claude---(arcade-feel)
    throw new Error(`firmeza ${r.firmeza}: tem de ser ≥ 0 e finita (ou null, a física pura)`);
  }
  if (r.amortecimento !== null && !(r.amortecimento >= 0 && Number.isFinite(r.amortecimento))) { // claude---(firmeza-eixo)
    throw new Error(`amortecimento ${r.amortecimento}: tem de ser ≥ 0 e finito (ou null, a física pura)`);
  }
  if (r.senFolga != null && !(r.senFolga >= 0 && r.senFolga < 1)) { // claude---(cambaleio-folga)
    throw new Error(`senFolga ${r.senFolga}: tem de estar em [0, 1) (ou null, sem folga)`);
  }
  if (r.tracaoPonta !== null && !(r.tracaoPonta > 0 && Number.isFinite(r.tracaoPonta))) { // claude---(arcade-feel)
    throw new Error(`tracaoPonta ${r.tracaoPonta}: tem de ser > 0 e finita (ou null, a física pura)`);
  }
  validarJogo(r); // claude---(arcade-regras)
  return r;
}

// claude---(arcade-regras)
const positivo = (x: number): boolean => x > 0 && Number.isFinite(x);
function validarJogo(r: RegrasArcade): void {
  for (const k of ['hp', 'danoEscala', 'atracao'] as const) {
    const x = r[k];
    if (x !== null && !(k === 'hp' ? positivo(x) : x >= 0 && Number.isFinite(x))) throw new Error(`${k} ${x}: tem de ser ${k === 'hp' ? '> 0' : '≥ 0'} e finito (ou null, a física pura)`);
  }
  if (r.danoTeto !== null && !(r.danoTeto > 0 && r.danoTeto <= 1)) throw new Error(`danoTeto ${r.danoTeto}: tem de estar em (0, 1] (ou null, sem teto)`);
  if (r.danoRampa !== null && !(r.danoRampa >= 0 && Number.isFinite(r.danoRampa))) throw new Error(`danoRampa ${r.danoRampa}: tem de ser ≥ 0 e finita (ou null)`);
  const ima = r.imaCentro; // claude---(ima-centro)
  if (ima !== null && !(ima.aceleracao >= 0 && Number.isFinite(ima.aceleracao) && ima.inicio >= 0 && ima.inicio < 1 && positivo(ima.vReferencia))) {
    throw new Error(`imaCentro ${JSON.stringify(ima)}: aceleracao ≥ 0 e finita, inicio em [0, 1), vReferencia > 0 e finita (ou null, sem ímã)`);
  }
  for (const a of r.corpos ?? []) {
    if (![a.atk, a.def, a.sta, a.spd ?? 1, a.pas ?? 1].every(positivo)) throw new Error(`atributos ${JSON.stringify(a)}: ATK, DEF, STA, SPD e pas têm de ser > 0 e finitos`); // claude---(arcade-status) spd, pas
  }
  if (r.buscaPorCorpo && !r.buscaPorCorpo.every((w) => w >= 0 && w <= 2)) throw new Error(`buscaPorCorpo ${JSON.stringify(r.buscaPorCorpo)}: cada peso em [0, 2]`); // claude---(busca-familia)
  const m = r.statusModelo; // claude---(arcade-status) só 0, 1 e 2 têm protótipo; 3 e 4 existem só no documento
  if (r.handicapMassa !== undefined && !(r.handicapMassa >= 0 && r.handicapMassa <= 4)) throw new Error(`handicapMassa ${r.handicapMassa}: tem de estar em [0, 4]`); // claude---(balanceamento-diag)
  const q = r.equilibrio; // claude---(balanceamento-v3)
  if (q !== undefined && !(q.recuo >= 0 && q.recuo <= 4 && q.inclinacao >= 0 && q.inclinacao <= 4 && q.elastico >= 0 && q.elastico <= 50 && q.tetoElastico >= 0 && q.tetoElastico <= 1)) throw new Error(`equilibrio ${JSON.stringify(q)}: recuo e inclinacao em [0, 4]; elastico em [0, 50]; tetoElastico em [0, 1]`); // claude---(balanceamento-v3)
  const tri = r.triangulo; // claude---(triangulo-tipos)
  if (tri !== undefined && !(tri.ganho >= 0 && Number.isFinite(tri.ganho) && positivo(tri.vRef))) throw new Error(`triangulo ${JSON.stringify(tri)}: ganho ≥ 0 e finito, vRef > 0 e finita`);
  if (tri !== undefined && !((tri.pressao ?? 0) >= 0 && (tri.desgaste ?? 0) >= 0 && Number.isFinite(tri.pressao ?? 0) && Number.isFinite(tri.desgaste ?? 0) && (!tri.pressao || positivo(tri.janela ?? 0)))) throw new Error(`triangulo ${JSON.stringify(tri)}: pressao e desgaste ≥ 0 e finitos; com pressao > 0, janela > 0 e finita`); // claude---(triangulo-tipos-2)
  if (m !== undefined && ![0, 1, 2].includes(m)) throw new Error(`statusModelo ${m}: só 0 (hoje), 1 e 2 (protótipos) existem`);
}

/** claude---(arcade-regras) Fator da perda passiva (ar + ponta) do corpo i: 1/(hp·STA). 1 sem as regras. O content usa no ar
 * (compilar-arcade.ts, comArcade) e o sim na ponta (arcade-contatos.ts, ganchosDeGiro): os dois do mesmo número. */
export const perdaPassiva = (r: RegrasArcade, i: number): number => {
  const c = r.corpos?.[i];
  const comPas = (r.atributosV3 || r.statusModelo === 1 || r.statusModelo === 2) && c?.pas !== undefined; // claude---(atributos-v3) pas normalizado no content
  return comPas ? (c.pas as number) / (r.hp ?? 1) : 1 / ((r.hp ?? 1) * (c?.sta ?? 1)); // claude---(arcade-status) pas: o fator do modelo, no lugar de 1/STA; sem ele a conta é a de antes, bit a bit
};

/** Os números das regras que entram no hash; vazio sem regras (os hashes da física pura não mudam). */
export const numerosArcade = (r: RegrasArcade): number[] => { // claude---(arcade-feel) firmeza, tracaoPonta
  const n = [r.forcaChoque, r.giroPonta, r.giroPancada, r.firmeza, r.tracaoPonta, r.hp, r.danoEscala, r.danoTeto, r.danoRampa, r.atracao]; // claude---(arcade-regras)
  if (n.every((x) => x === null) && r.corpos === null && r.amortecimento === null && r.imaCentro === null && !r.soPrimeiroChoque && !r.conservarEnergia && !r.tetoDevolucao && !r.statusModelo && !r.giroParede && !r.handicapMassa && !r.atributosV3 && !r.equilibrio && !r.triangulo && !r.coiceAtributos && !r.buscaPorCorpo) return []; // claude---(coice-v3) claude---(atributos-v3) claude---(balanceamento-v3) claude---(triangulo-tipos)
  const base = [...n.map((x) => x ?? -1), ...(r.corpos ?? []).flatMap((a) => [a.atk, a.def, a.sta])]; // claude---(arcade-regras) atributos por corpo
  // claude---(firmeza-eixo) o amortecimento só entra quando ligado (marcado com −2 antes do valor): os hashes de antes não mudam
  const comAmort = r.amortecimento === null ? base : [...base, -2, r.amortecimento];
  // claude---(cambaleio-folga) a folga só entra quando ligada (marcada com −3): com 0 ou null o hash é o de antes
  const comFolga = !r.senFolga ? comAmort : [...comAmort, -3, r.senFolga];
  const ima = r.imaCentro; // claude---(ima-centro) idem, marcado com −4 e os 3 números
  const comIma = ima === null ? comFolga : [...comFolga, -4, ima.aceleracao, ima.inicio, ima.vReferencia];
  const comPrimeiro = r.soPrimeiroChoque ? [...comIma, -6, 1] : comIma; // claude---(teto-primeiro-choque) marcado com −6; o estado (pares que já tiveram o 1º choque) entra com −7 em numerosEstadoArcade
  const comConservar = r.conservarEnergia ? [...comPrimeiro, -8, 1] : comPrimeiro; // claude---(ganho-giro) marcado com −8 (o −5 já marca o teto da Investida no estado dos golpes); desligado, o hash é o de antes
  const comParede = r.giroParede ? [...comConservar, -10, 1] : comConservar; // claude---(perda-de-giro) marcado com −10; desligado, o hash é o de antes
  // claude---(arcade-status) marcado com −9: o modelo e, por corpo, o SPD e o fator passivo EFETIVO (perdaPassiva: pas ausente e pas = 1
  // dão perdas diferentes, então hashes diferentes); modelo 0 ou ausente, o hash é o de antes
  const comStatus = r.statusModelo ? [...comParede, -9, r.statusModelo, ...(r.corpos ?? []).flatMap((a, i) => [a.spd ?? 1, perdaPassiva(r, i)])] : comParede;
  const comMassa = r.handicapMassa ? [...comStatus, -11, r.handicapMassa] : comStatus; // claude---(atributos-v3)
  const comV3 = r.atributosV3 ? [...comMassa, -12, 1, ...(r.corpos ?? []).map((_, i) => perdaPassiva(r, i))] : comMassa; // claude---(atributos-v3)
  const comEq = r.equilibrio ? [...comV3, -13, r.equilibrio.recuo, r.equilibrio.inclinacao, r.equilibrio.elastico, r.equilibrio.tetoElastico] : comV3; // claude---(balanceamento-v3) marcado com −13; desligado, o hash é o de antes
  const comTri = r.triangulo?.ganho ? [...comEq, -14, r.triangulo.ganho, r.triangulo.vRef] : comEq; // claude---(triangulo-tipos) marcado com −14; desligado, o hash é o de antes
  const t = r.triangulo; // claude---(triangulo-tipos-2) marcado com −15, só com pressão ou desgaste; o estado da pressão vai em numerosEstadoArcade
  const comPressao = t?.pressao || t?.desgaste ? [...comTri, -15, t.vRef, t.pressao ?? 0, t.janela ?? 0, t.desgaste ?? 0] : comTri;
  const comCoice = r.coiceAtributos ? [...comPressao, -16, r.coiceAtributos] : comPressao; // claude---(coice-v3) marcado com −16, só com k > 0; desligado, o hash é o de antes
  const comBusca = r.buscaPorCorpo ? [...comCoice, -17, ...r.buscaPorCorpo] : comCoice; // claude---(busca-familia) marcado com −17; ausente, o hash é o de antes
  return r.tetoDevolucao ? [...comBusca, -18, 1] : comBusca; // claude---(teto-devolucao) marcado com −18; desligado, o hash é o de antes
};
