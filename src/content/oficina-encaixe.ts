// claude---(oficina-logica)
// Oficina de combos, parte 1: o encaixe das peças (sistema Metal). Função pura sobre `Dados`, sem física.
// Erro = o combo não monta (a regra já é a do jogo: referencias-bey.ts). Aviso = encaixe que a montagem do jogo
// não mede (ou que as regras do dono ainda não decidiram): o combo compila, e `sistemaEstrito` promove o aviso a erro.
import type { Dados } from './carregar.ts';
import { errosDoBey } from './referencias-bey.ts';
import type { Bey } from './tipos.ts';

export type PecasDoCombo = Bey['pecas'];
export interface Encaixe { readonly erros: string[]; readonly avisos: string[] }

const NOME_DO_CAMPO: Record<string, string> = {
  face: 'face', clearWheel: 'clear wheel', metalWheel: 'metal wheel', track: 'track', tip: 'ponta',
};

/**
 * claude---(hybrid-regra) Par exclusivo (decisão do Crivo sobre a Beywiki, delegada pelo dono em 07-10-2026): a roda de metal só monta com esta clear wheel
 * e a clear wheel só com esta roda (a Hasbro fez o par junto). Toda outra roda × clear wheel do sistema pré-4D encaixa, sem aviso.
 */
export const PARES_EXCLUSIVOS: readonly { metalWheel: string; clearWheel: string }[] = [{ metalWheel: 'proto', clearWheel: 'nemesis-x' }];

/** Erro de cada par exclusivo em que o combo tem só um dos lados (o outro lado, ou qualquer outra peça, não serve). */
function errosDosPares(pecas: PecasDoCombo): string[] {
  const erros: string[] = [];
  for (const { metalWheel, clearWheel } of PARES_EXCLUSIVOS) {
    const roda = pecas.metalWheel === metalWheel, clear = pecas.clearWheel === clearWheel;
    if (roda === clear) continue;
    erros.push(roda
      ? `roda '${metalWheel}' e clear wheel '${pecas.clearWheel}': a ${metalWheel} só monta com a ${clearWheel} (par exclusivo da Hasbro)`
      : `clear wheel '${clearWheel}' e roda '${pecas.metalWheel}': a ${clearWheel} só monta com a ${metalWheel} (par exclusivo da Hasbro)`);
  }
  return erros;
}

/** Roda 4D: toda roda de beys de fundo 4D (nenhum bey comum a usa). Derivada dos beys de fábrica, sem lista à mão. */
export function rodasDe4D(dados: Pick<Dados, 'beys' | 'tips'>): Set<string> {
  const com4D = new Set<string>(), comum = new Set<string>();
  for (const b of dados.beys.values()) {
    if (b.id.startsWith('combo-')) continue; // claude---(oficina-brecha) combo salvo não é bey de fábrica (conferente Opus)
    (dados.tips.get(b.pecas.tip)?.fundo4d ? com4D : comum).add(b.pecas.metalWheel);
  }
  for (const r of comum) com4D.delete(r);
  return com4D;
}

/** Os beys de fábrica que usam a roda `id`, em ordem de id (a ordem é a do `Map`: a mesma em todo SO). */
export function beysDaRoda(dados: Pick<Dados, 'beys'>, id: string): Bey[] {
  return [...dados.beys.values()].filter((b) => b.pecas.metalWheel === id).sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

/** claude---(oficina-regras) regra 3 do dono (03-10-2026): estes não se misturam com nenhum outro; entram só como bey pronto. */
export const BEYS_BLOQUEADOS: readonly string[] = [
  'gravity-destroyer-ad145wd', 'l-drago-destroy-f-s', 'lightning-l-drago-100hf', 'meteo-l-drago-lw105lf', 'big-bang-pegasis-f-d', 'diablo-nemesis-x-d',
  // claude---(juntar-6) as v2 (leva 8a, STL do dono) de bey bloqueado valem igual: a regra do dono (03-10-2026) é do bey, não do arquivo
  'gravity-destroyer-ad145wd-v2', 'meteo-l-drago-lw105lf-v2',
  // claude---(uml-drago) os 3 Ultimate Meteo L-Drago Assault 85XF: L-Drago também não mistura (a Meteo e a face L-Drago II são as do Meteo L-Drago)
  'ultimate-meteo-l-drago-assault-85xf', 'ultimate-meteo-l-drago-assault-85xf-bb123', 'ultimate-meteo-l-drago-assault-85xf-supreme',
];

/**
 * claude---(leva-dump-soltas) as peças do dump do L-Drago Destructor (giro esquerdo, 4D): peça solta, sem bey de fábrica que as use, então a regra 3 (por bey)
 * não as alcança. Entram aqui para o L-Drago continuar sem misturar, e o giro esquerdo não ir parar num combo de giro direito.
 */
export const PECAS_DO_L_DRAGO_DUMP: Partial<Record<keyof PecasDoCombo, readonly string[]>> = {
  clearWheel: ['destructor-dump'], metalWheel: ['l-drago-destructor-dump']
};

/** claude---(oficina-regras) os beys de fábrica que usam a peça `id` no encaixe `campo` */
// claude---(juntar-6) por id: a v1 antes da v2; claude---(oficina-brecha) sem combo salvo, que tiraria a trava do bloqueado
const usam = (
  dados: Pick<Dados, 'beys'>, campo: keyof PecasDoCombo, id: string
): Bey[] => [...dados.beys.values()].filter(
  (b) => !b.id.startsWith('combo-') && b.pecas[campo] === id
).sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

/** claude---(oficina-regras) regras 2 e 3 do dono: peça só de bey bloqueado exige o bey inteiro; peça só de giro esquerdo não mistura com
 *  peça só de giro direito. Peça usada também por um bey livre (um track ou uma ponta comuns) é livre. */
function errosDasRegras(dados: Pick<Dados, 'beys' | 'metalWheels'>, pecas: PecasDoCombo): string[] {
  const erros: string[] = [], sentidos = new Set<string>();
  for (const campo of Object.keys(pecas) as (keyof PecasDoCombo)[]) {
    const id = pecas[campo]; if (id === undefined) continue;
    // claude---(leva-dump-soltas)
    if (PECAS_DO_L_DRAGO_DUMP[campo]?.includes(id)) erros.push(
      `${
        NOME_DO_CAMPO[campo] ?? campo
      }: a peça '${id}' é do L-Drago Destructor, que não mistura com outras peças (versão do dump 3DS, giro esquerdo, sem bey pronto)`
    );
    const donos = usam(dados, campo, id);
    if (donos.length === 0) { // claude---(oficina-soltas) roda solta: o `giro` do dado (padrão direita); as outras peças soltas não têm sentido
      if (campo === 'metalWheel') sentidos.add(dados.metalWheels.get(id)?.giro ?? 'direita');
      continue;
    }
    // claude---(juntar-6)
    const igual = (b: Bey): boolean => !(
      Object.keys(pecas) as (keyof PecasDoCombo)[]
    ).some((c) => pecas[c] !== b.pecas[c]) && Object.keys(b.pecas).length === Object.keys(pecas).length;
    // claude---(juntar-6) o combo que é um dos beys bloqueados (a v1 ou a v2, que dividem peças) é o bey pronto: passa; senão o nome vem do primeiro por id (a
    // v1)
    const bloq = donos.every((b) => BEYS_BLOQUEADOS.includes(b.id)) ? donos[0] : undefined;
    if (bloq && !donos.some(igual)) {
      erros.push(`${NOME_DO_CAMPO[campo] ?? campo}: a peça '${id}' é do ${bloq.nome}, que não mistura com outras peças (só o bey pronto)`);
    }
    if (donos.every((b) => b.sentido === donos[0]!.sentido)) sentidos.add(donos[0]!.sentido);
  }
  if (sentidos.size > 1) erros.push('giro esquerdo só com giro esquerdo: o combo mistura peças só de bey esquerdo com peças só de bey direito');
  return erros;
}

/** As peças de montagem fixa (`*SobARoda`): a roda 4D de cubo fechado só tem montagem medida com as peças do bey de fábrica. */
export function montagemFixa(b: Bey): boolean {
  return b.clearWheelSobARoda !== undefined || b.trackSobARoda !== undefined || b.faceSobARoda !== undefined;
}

/**
 * Valida as 5 peças (4 no fundo 4D). `modos` são os do combo (a variante de ponta tem de existir na ponta escolhida).
 * Reúne todos os erros, não só o primeiro.
 */
export function validarEncaixe(dados: Dados, pecas: PecasDoCombo, modos: Bey['modos'] = [], sistemaEstrito = false): Encaixe {
  const erros: string[] = [], avisos: string[] = [];
  const mapas = {
    faces: dados.faces, clearWheels: dados.clearWheels, metalWheels: dados.metalWheels, tracks: dados.tracks, tips: dados.tips,
    geometrias: dados.geometrias, // claude---(modos-motor) a malha que o modo troca
  };
  const sinteticoSemModos = { id: 'combo', nome: 'combo', pecas, modos } as Bey;
  for (const [campo, msg] of errosDoBey(sinteticoSemModos, (mapa, id) => mapas[mapa].has(id), (id) => dados.tips.get(id), (id) => dados.tracks.get(id))) {
    const slot = NOME_DO_CAMPO[campo.split('.').pop() ?? ''] ?? campo;
    erros.push(campo.startsWith('modos.') ? `modo ${campo.split('.')[1]}: ${msg}` : `${slot}: ${msg}`);
  }
  if (erros.length > 0) return { erros, avisos };
  erros.push(...errosDasRegras(dados, pecas)); // claude---(oficina-regras)
  erros.push(...errosDosPares(pecas)); // claude---(hybrid-regra)
  if (erros.length > 0) return { erros, avisos };

  const quatroD = dados.tips.get(pecas.tip)?.fundo4d !== undefined;
  const roda4D = rodasDe4D(dados).has(pecas.metalWheel);
  const aviso = (msg: string): void => { (sistemaEstrito ? erros : avisos).push(msg); };
  if (roda4D && !quatroD) aviso(
    `roda '${
      pecas.metalWheel
    }' é 4D (só existe com fundo 4D) e a ponta '${pecas.tip}' é comum: o cubo do core 4D foi feito para o fundo 4D, e essa montagem não foi medida`
  );
  if (!roda4D && quatroD) aviso(`o fundo 4D '${pecas.tip}' entra no core de uma roda 4D, e '${pecas.metalWheel}' é roda comum: essa montagem não foi medida`);
  return { erros, avisos };
}
