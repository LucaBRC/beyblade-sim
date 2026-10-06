// claude---(selecao-c)
// A linhagem de um bey ("a besta"): Storm Pegasus, Galaxy Pegasus e Big Bang Pegasis são todos Pegasus. A grade do layout C agrupa por ela, num cartão
// só. A chave sai do id da FACE (`pecas.face`), automática para qualquer bey novo; só as exceções moram nas tabelas daqui, num arquivo só.
// Puro: só texto, sem Dados nem DOM.

/** Os últimos pedaços do id da face que são geração ou versão, não a besta: pegasus-iii, leone-ii, l-drago-i, unicorno-v2, nemesis-x, x-4d. */
const GERACAO = /^(i{1,3}|iv|v\d*|\d+|4d|x)$/;

/** Takara ↔ Hasbro e grafias: o nome da esquerda é o mesmo bicho do da direita (que é a chave do grupo). */
const APELIDOS: Readonly<Record<string, string>> = {
  pegasis: 'pegasus', striker: 'unicorno', cancer: 'gasher', escolpio: 'scorpio', phoenix: 'fireblaze', horogium: 'tempo', capricorne: 'capricorn',
  aquila: 'eagle', 'ice-titan': 'uranus', lyra: 'lyre',
};

/** Famílias cujas faces têm nome composto (l-drago-meteo-v2, pegasus-galaxy-v2): tudo que começa assim é a mesma besta. */
const FAMILIAS: readonly string[] = ['l-drago', 'pegasus', 'pegasis'];

/** O nome na tela de quem não é só "o id com inicial maiúscula". */
const NOMES: Readonly<Record<string, string>> = {
  unicorno: 'Striker/Unicorno', 'l-drago': 'L-Drago', eagle: 'Eagle/Aquila', gasher: 'Gasher/Cancer', fireblaze: 'Fireblaze/Phoenix',
};

/**
 * O bey que dá a cara do cartão quando o grupo tem mais de um (o "original", o mais icônico). Se o id não está no jogo (ou fora do grupo), vale a
 * regra geral de `representanteDe` (selecao/c/grupos-c.ts): de fábrica sem -vN, face igual à chave, depois ordem alfabética do id.
 */
export const REPRESENTANTES: Readonly<Record<string, string>> = {
  pegasus: 'storm-pegasus-105rf', unicorno: 'ray-unicorno-d125cs', 'l-drago': 'meteo-l-drago-lw105lf', leone: 'rock-leone-145wb',
  sagittario: 'flame-sagittario-c145s', capricorn: 'storm-capricorn-m145q', eagle: 'earth-eagle-145wd', aquario: 'storm-aquario-m145q',
};

const slug = (t: string): string => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/** A chave do grupo: a face sem geração/versão, com a família e os apelidos aplicados. Sem face (4D sem face separada), o nome do bey. */
export function linhagemDoBey(face: string | undefined, nome: string): string {
  const partes = slug(face || nome).split('-');
  while (partes.length > 1 && GERACAO.test(partes.at(-1)!)) partes.pop();
  let chave = partes.join('-');
  const familia = FAMILIAS.find((f) => chave === f || chave.startsWith(`${f}-`));
  if (familia) chave = familia;
  return APELIDOS[chave] ?? chave;
}

/** O nome do grupo na tela: "Pegasus", "L-Drago", "Striker/Unicorno". */
export const nomeDaLinhagem = (chave: string): string => NOMES[chave] ?? chave.split('-').map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join(' ');
