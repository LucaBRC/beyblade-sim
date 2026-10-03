// claude---(ajustes)
// O protocolo entre a janela de ajustes (F2) e a batalha: BroadcastChannel 'beyblade-ajustes', mesma origem. Puro.
// Relançar, repetir, par e física pura NÃO estão aqui: a janela usa o canal da janela arcade (painel-arcade/protocolo.ts),
// que a batalha já atende e que já recusa o que não vale no replay. Valores sempre em SI.

export const CANAL_AJUSTES = 'beyblade-ajustes';

/** As teclas da batalha que a janela pode apertar (o mesmo efeito da tecla; nada de F1, F2, J, R ou números). */
export const TECLAS: Readonly<Record<string, string>> = {
  KeyV: 'look do VFX (V)', KeyQ: 'qualidade do VFX (Q)', KeyI: 'impacto de teste (I)', KeyT: 'fonte do rastro (T)',
  KeyC: 'marcas de choque (C)', KeyG: 'giro visual (G)', KeyM: 'modelo ou contorno (M)', KeyL: 'câmera lenta (L)',
  Space: 'pausa (Espaço)', KeyN: 'mudo (N)', Minus: 'volume − (-)', Equal: 'volume + (=)', KeyE: 'próximo estádio (E)',
};

export type Mensagem =
  | { tipo: 'pedir-estado' }
  /** batalha → janela: o valor em uso de cada chave calibrável, as não salvas e o perfil ativo */
  | { tipo: 'estado'; valores: Record<string, number>; pendentes: string[]; perfil: string | null; replay: boolean }
  /** janela → batalha: uma ou várias chaves (vale na próxima rodada) */
  | { tipo: 'mudar'; valores: Record<string, number> }
  /** janela → batalha: troca a camada do perfil (null = nenhum) */
  | { tipo: 'perfil'; nome: string | null; valores: Record<string, number> }
  | { tipo: 'tecla'; code: string }
  /** janela → batalha: salve no disco estas chaves, se estiverem alteradas (o Salvar do F1) */
  | { tipo: 'salvar'; chaves: string[] }
  | { tipo: 'salvou'; texto: string };

export const pedirEstado = (): Mensagem => ({ tipo: 'pedir-estado' });
export const mudar = (valores: Record<string, number>): Mensagem => ({ tipo: 'mudar', valores });
export const perfil = (nome: string | null, valores: Record<string, number>): Mensagem => ({ tipo: 'perfil', nome, valores });
export const tecla = (code: string): Mensagem => ({ tipo: 'tecla', code });
export const salvar = (chaves: string[]): Mensagem => ({ tipo: 'salvar', chaves });
export const salvou = (texto: string): Mensagem => ({ tipo: 'salvou', texto });
export const estado = (e: Omit<Extract<Mensagem, { tipo: 'estado' }>, 'tipo'>): Mensagem => ({ tipo: 'estado', ...e });

type Obj = Record<string, unknown>;
const ehObj = (x: unknown): x is Obj => typeof x === 'object' && x !== null && !Array.isArray(x);
const ehTextos = (x: unknown): x is string[] => Array.isArray(x) && x.every((s) => typeof s === 'string' && s !== '');

function lerValores(x: unknown): Record<string, number> | null {
  if (!ehObj(x)) return null;
  const v: Record<string, number> = {};
  for (const [k, n] of Object.entries(x)) {
    if (typeof n !== 'number' || !Number.isFinite(n)) return null;
    v[k] = n;
  }
  return v;
}

/** A mensagem, ou null se não for deste protocolo (outro remetente, valor não finito, tecla fora da lista). */
export function lerMensagem(x: unknown): Mensagem | null {
  if (!ehObj(x)) return null;
  switch (x.tipo) {
    case 'pedir-estado': return { tipo: 'pedir-estado' };
    case 'mudar': { const v = lerValores(x.valores); return v ? { tipo: 'mudar', valores: v } : null; }
    case 'perfil': {
      const v = lerValores(x.valores);
      const nome = x.nome === null || (typeof x.nome === 'string' && x.nome !== '') ? x.nome : undefined;
      return v && nome !== undefined ? { tipo: 'perfil', nome, valores: v } : null;
    }
    case 'tecla': return typeof x.code === 'string' && x.code in TECLAS ? { tipo: 'tecla', code: x.code } : null;
    case 'salvar': return ehTextos(x.chaves) ? { tipo: 'salvar', chaves: [...x.chaves] } : null;
    case 'salvou': return typeof x.texto === 'string' ? { tipo: 'salvou', texto: x.texto } : null;
    case 'estado': {
      const v = lerValores(x.valores);
      const perfilOk = x.perfil === null || typeof x.perfil === 'string';
      if (!v || !ehTextos(x.pendentes) || !perfilOk || typeof x.replay !== 'boolean') return null;
      return { tipo: 'estado', valores: v, pendentes: [...x.pendentes], perfil: x.perfil as string | null, replay: x.replay };
    }
    default: return null;
  }
}
