// claude---(controles-manuais)
// A Investida em fases (plano gameplay v2 §6): PREPARAÇÃO (a mira trava, o bey avisa; nada vai ao sim), ESTOCADA (a janela e o impulso
// de golpes.ts, na mira travada; a força vem do impulso, não de multiplicador) e RECUPERAÇÃO (sem golpe novo, solto e exposto). Acertou
// ou errou, a recuperação vem; errar (nenhum contato até o fim da estocada) deixa-a mais longa e com defesa menor. Sem reflexão.
// Tudo por tick, só em função da foto, dos fatos e dos números: o que vai ao sim são comandos (a fila é o replay). Só + − × ÷ e raiz.
import type { Comando, ComandoGolpe, Fato } from '../sim/comandos.ts';
import { comandosDoGolpe, direcaoInvestida, type V2 } from './golpes.ts';
import { impulsoDaGuia } from './investida-guia.ts'; // claude---(investida-guiada)
import { miraSeguida } from './investida-toque.ts'; // claude---(batalha-ativa)
import { preparacaoDe } from './investida-status.ts'; // claude---(batalha-ativa)
import type { FaseInvestida, Foto, Lado, ParamsControles } from './controles-tipos.ts';

export interface EstadoInvestida {
  readonly fase: FaseInvestida;
  /** tick em que a fase começou e primeiro tick da fase seguinte (na estocada: o teto da janela) */
  readonly inicio: number;
  readonly fim: number;
  /** a direção travada no começo da preparação */
  readonly mira: V2;
  /** houve choque bey × bey durante a estocada */
  readonly contato: boolean;
  /** claude---(batalha-ativa) o toque da estocada já foi usado (investida-toque.ts) */
  readonly toque?: boolean;
  /** claude---(batalha-ativa) o Especial (investida-especial.ts): o mesmo ciclo com os números dele */
  readonly especial?: boolean;
}

export interface Passo {
  readonly estado: EstadoInvestida | null; readonly comandos: Comando[]; /** definido no tick em que a estocada acabou */ readonly acertou: boolean | null
}

const ticks = (s: number, dt: number): number => Math.max(1, Math.round(s / dt));

/** O pedido valido: trava a mira agora e abre a preparação. */
export function prepararInvestida(lado: Lado, foto: Foto, p: ParamsControles['investida']): EstadoInvestida {
  const me = foto.corpos[lado], riv = foto.corpos[lado === 0 ? 1 : 0];
  return { fase: 'preparando', inicio: foto.tick, fim: foto.tick + ticks(preparacaoDe(me, p), foto.dt), mira: direcaoInvestida(me, riv, p), contato: false };
}

function recuperacao(lado: Lado, foto: Foto, duracao: number, defesa: number, atrito: number): ComandoGolpe {
  return {
    tick: foto.tick, tipo: 'golpe', corpo: lado, golpe: 'investida', duracao, ataque: 1, defesa, coice: 1, atrito, giroPonta: 1, devolve: 0, perfeitoTicks: 0,
    perfeitoMult: 1, ateContato: false
  };
}

/** Avança a Investida do `lado` no tick da foto. `fatos`: os choques do passo anterior. */
export function avancarInvestida(
  e: EstadoInvestida, lado: Lado, foto: Foto, fatos: readonly Fato[], p: ParamsControles['investida'], pc: ParamsControles
): Passo {
  const T = foto.tick, ficar = (estado: EstadoInvestida): Passo => ({ estado, comandos: [], acertou: null });
  if (!foto.corpos[lado].ativo) return { estado: null, comandos: [], acertou: null };
  if (e.fase === 'preparando') {
    // claude---(batalha-ativa) duas fases: a preparação segue o rival até travaS
    if (T < e.fim) { const mira = miraSeguida(e, lado, foto, p); return ficar(mira === e.mira ? e : { ...e, mira }); }
    return {
      estado: { fase: 'investindo', inicio: T, fim: T + ticks(p.duracao, foto.dt), mira: e.mira, contato: false, ...(e.especial ? { especial: true } : {}) },
      comandos: comandosDoGolpe('investida', lado, foto, pc, e.mira), acertou: null
    };
  }
  if (e.fase === 'investindo') {
    const contato = e.contato || (T > e.inicio && fatos.some((f) => f.tipo === 'choque' && f.tick >= e.inicio));
    if (T === e.inicio || foto.corpos[lado].golpe !== null) { // a janela abre no tick do comando
      const guia = contato ? null : impulsoDaGuia(e.inicio, lado, foto, p); // claude---(investida-guiada) a estocada segue o rival até o 1º contato
      return { estado: contato === e.contato ? e : { ...e, contato }, comandos: guia ? [guia] : [], acertou: null };
    }
    const acertou = contato || T < e.fim; // a janela fechou antes do teto: só o fim da sequência de choque faz isso
    const duracao = ticks(acertou ? p.recuperacaoS : p.recuperacaoErroS, foto.dt);
    const cmd = recuperacao(lado, foto, duracao, acertou ? p.recuperacaoDefesa : p.recuperacaoErroDefesa, p.recuperacaoAtrito);
    return { estado: { fase: 'recuperando', inicio: T, fim: T + duracao, mira: e.mira, contato }, comandos: [cmd], acertou };
  }
  return T < e.fim ? ficar(e) : { estado: null, comandos: [], acertou: null };
}
