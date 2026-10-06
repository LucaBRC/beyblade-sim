// claude---(janela-arcade)
// O protocolo entre a janela arcade e a batalha (BroadcastChannel 'beyblade-arcade', mesma origem): montar e ler.
// Puro. Valores sempre em SI (o que o tuning guarda); a janela converte para rpm, N etc. só na tela.
// O leitor recusa o que não reconhece (devolve null) e aceita chave que ainda não conhece em `valores`.

export const CANAL_ARCADE = 'beyblade-arcade';

// claude---(preset-realista) o preset da batalha: o modo Arcade de hoje, o Realista (data/presets-arcade.ts) ou a física pura
export const PRESETS = ['arcade', 'realista', 'realista-custom', 'pura'] as const; // claude---(realista-custom) o 4º: o Realista com o que o dono salvou
export type PresetBatalha = (typeof PRESETS)[number];
export const ROTULOS_PRESET: Readonly<Record<PresetBatalha, string>> = {
  arcade: 'Arcade', realista: 'Realista', 'realista-custom': 'Realista custom', pura: 'Física pura'
};
/** claude---(realista-custom) os dois presets que usam data/presets-arcade.ts ('realista') com os sliders por cima */
export const ehRealista = (p: PresetBatalha): boolean => p === 'realista' || p === 'realista-custom';
/** claude---(realista-custom) a tecla B: Arcade → Realista → Realista custom → Arcade (da Física pura vai ao Realista) */
export const proximoPreset = (p: PresetBatalha): PresetBatalha => (
  p === 'arcade' ? 'realista' : p === 'realista' ? 'realista-custom' : p === 'realista-custom' ? 'arcade' : 'realista'
);
export const ehPreset = (x: unknown): x is PresetBatalha => typeof x === 'string' && (PRESETS as readonly string[]).includes(x);

export type Mensagem =
  /** janela → batalha: quero o estado atual (ao abrir) */
  | { tipo: 'pedir-estado' }
  /** batalha → janela: depois de cada lançamento, de salvar e quando pedem */
  // claude---(preset-realista) fisicaPura = (preset === 'pura') claude---(painel-j) desligados: as chaves que o preset ativo não tem (o slider fica
  // desabilitado)
  | {
    tipo: 'estado'; vermelho: string; azul: string; semente: number; valores: Record<string, number>; alterados: string[]; fisicaPura: boolean;
    fisicaPuraNaRodada: boolean; replay: boolean; preset?: PresetBatalha; presetNaRodada?: PresetBatalha; desligados?: string[]
  }
  /** janela → batalha: o dono arrastou um slider (só a chave mexida; vale na próxima rodada) */
  | { tipo: 'mudar'; chave: string; valor: number }
  | { tipo: 'relancar' }
  | { tipo: 'repetir' }
  /** janela → batalha: par novo; a batalha relança com ele */
  | { tipo: 'par'; vermelho: string; azul: string }
  | { tipo: 'fisica-pura'; ligada: boolean }
  /** claude---(preset-realista) janela → batalha: o preset da próxima rodada */
  | { tipo: 'preset'; preset: PresetBatalha }
  /** claude---(realista-custom) janela → batalha: apaga o que o Realista custom guardou e volta aos valores do Realista */
  | { tipo: 'restaurar-custom' }
  /** claude---(configs-livres) janela → batalha: guarda os valores atuais no perfil ativo (o preset da tecla B) / volta o perfil ao padrão */
  | { tipo: 'salvar-perfil' }
  | { tipo: 'padrao-perfil' }
  /** janela → batalha: salve os botões arcade alterados (a batalha faz o POST, uma chave por vez) */
  | { tipo: 'salvar' }
  /** batalha → janela: o que salvou ou o erro, uma linha por chave */
  | { tipo: 'salvou'; texto: string };

export const pedirEstado = (): Mensagem => ({ tipo: 'pedir-estado' });
export const mudar = (chave: string, valor: number): Mensagem => ({ tipo: 'mudar', chave, valor });
export const relancar = (): Mensagem => ({ tipo: 'relancar' });
export const repetir = (): Mensagem => ({ tipo: 'repetir' });
export const trocarPar = (vermelho: string, azul: string): Mensagem => ({ tipo: 'par', vermelho, azul });
export const fisicaPura = (ligada: boolean): Mensagem => ({ tipo: 'fisica-pura', ligada });
export const preset = (p: PresetBatalha): Mensagem => ({ tipo: 'preset', preset: p }); // claude---(preset-realista)
export const restaurarCustom = (): Mensagem => ({ tipo: 'restaurar-custom' }); // claude---(realista-custom)
export const salvar = (): Mensagem => ({ tipo: 'salvar' });
export const salvarPerfil = (): Mensagem => ({ tipo: 'salvar-perfil' }); // claude---(configs-livres)
export const padraoPerfil = (): Mensagem => ({ tipo: 'padrao-perfil' }); // claude---(configs-livres)
export const salvou = (texto: string): Mensagem => ({ tipo: 'salvou', texto });
export const estado = (e: Omit<Extract<Mensagem, { tipo: 'estado' }>, 'tipo'>): Mensagem => ({ tipo: 'estado', ...e });

type Obj = Record<string, unknown>;
const ehObj = (x: unknown): x is Obj => typeof x === 'object' && x !== null && !Array.isArray(x);
const ehTexto = (x: unknown): x is string => typeof x === 'string' && x !== '';
const ehNumero = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
const ehBool = (x: unknown): x is boolean => typeof x === 'boolean';

function lerValores(x: unknown): Record<string, number> | null {
  if (!ehObj(x)) return null;
  const v: Record<string, number> = {};
  for (const [k, n] of Object.entries(x)) {
    if (!ehNumero(n)) return null;
    v[k] = n;
  }
  return v;
}

/** A mensagem, ou null se não for uma deste protocolo (outro remetente, versão velha, valor não finito). */
export function lerMensagem(x: unknown): Mensagem | null {
  if (!ehObj(x)) return null;
  switch (x.tipo) {
    case 'pedir-estado': case 'relancar': case 'repetir': case 'salvar': case 'restaurar-custom': // claude---(realista-custom)
    case 'salvar-perfil': case 'padrao-perfil': // claude---(configs-livres)
      return { tipo: x.tipo };
    case 'mudar':
      return ehTexto(x.chave) && ehNumero(x.valor) ? { tipo: 'mudar', chave: x.chave, valor: x.valor } : null;
    case 'par':
      return ehTexto(x.vermelho) && ehTexto(x.azul) ? { tipo: 'par', vermelho: x.vermelho, azul: x.azul } : null;
    case 'fisica-pura':
      return ehBool(x.ligada) ? { tipo: 'fisica-pura', ligada: x.ligada } : null;
    case 'preset': return ehPreset(x.preset) ? { tipo: 'preset', preset: x.preset } : null; // claude---(preset-realista)
    case 'salvou':
      return typeof x.texto === 'string' ? { tipo: 'salvou', texto: x.texto } : null;
    case 'estado': {
      const valores = lerValores(x.valores);
      const alterados = Array.isArray(x.alterados) && x.alterados.every(ehTexto) ? (x.alterados as string[]) : null;
      if (!ehTexto(x.vermelho) || !ehTexto(x.azul) || !ehNumero(x.semente) || !valores || !alterados) return null;
      if (!ehBool(x.fisicaPura) || !ehBool(x.fisicaPuraNaRodada) || !ehBool(x.replay)) return null;
      // claude---(preset-realista)
      if ((x.preset !== undefined && !ehPreset(x.preset)) || (x.presetNaRodada !== undefined && !ehPreset(x.presetNaRodada))) return null;
      const desligados = Array.isArray(x.desligados) && x.desligados.every(ehTexto) ? (x.desligados as string[]) : undefined; // claude---(painel-j) opcional
      return {
        tipo: 'estado', vermelho: x.vermelho, azul: x.azul, semente: x.semente, valores, alterados: [...alterados],
        fisicaPura: x.fisicaPura, fisicaPuraNaRodada: x.fisicaPuraNaRodada, replay: x.replay,
        // claude---(preset-realista)
        ...(ehPreset(x.preset) ? { preset: x.preset } : {}), ...(ehPreset(x.presetNaRodada) ? { presetNaRodada: x.presetNaRodada } : {}),
        ...(desligados ? { desligados: [...desligados] } : {}), // claude---(painel-j)
      };
    }
    default:
      return null;
  }
}
