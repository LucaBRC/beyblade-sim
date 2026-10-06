// claude---(a1-colunas)
// claude---(painel-b) os golpes (controles.<golpe>.ligado, controles.cpu.ligado) mexidos na janela arcade (saíram de canal-arcade.ts pelo limite
// de 200 linhas). O painel F da batalha também os guarda: vale o que foi mexido por último (a janela só ganha enquanto o F não mudou depois dela).
import { INTERRUPTOR_DA_CHAVE, type GolpesLigados } from '../controles/controlador.ts';
import type { LigacaoBatalha } from './canal-arcade-tipos.ts';

export class GolpesDaJanela {
  private golpesJ: Record<string, boolean> = {};
  private vistoF: Record<string, boolean | undefined> = {};
  private readonly b: LigacaoBatalha;
  constructor(b: LigacaoBatalha) { this.b = b; }

  // claude---(investida-guiada) a guia não liga a própria Investida claude---(batalha-ativa) nem os outros em teste
  private golpeDe = (chave: string): string => INTERRUPTOR_DA_CHAVE[chave] ?? chave.split('.')[1] ?? '';

  /** claude---(configs-livres) esquece o que a janela mexeu (o Padrão do perfil) */
  limpar(): void { this.golpesJ = {}; }

  mudar(chave: string, valor: number): void {
    const g = this.golpeDe(chave);
    this.golpesJ[g] = valor >= 0.5;
    this.vistoF[g] = (this.b.golpes?.() as Record<string, boolean | undefined> | undefined)?.[g];
  }

  /** Os interruptores para a próxima rodada: os do painel F, com os da janela por cima. */
  golpes(): GolpesLigados {
    const f = (this.b.golpes?.() ?? {}) as Record<string, boolean | undefined>, saida: Record<string, boolean | undefined> = { ...f };
    for (const [g, v] of Object.entries(this.golpesJ)) { if (f[g] !== this.vistoF[g]) delete this.golpesJ[g]; else saida[g] = v; }
    return saida as GolpesLigados;
  }

  valor(chave: string): number | undefined {
    const v = (this.golpes() as Record<string, boolean | undefined>)[this.golpeDe(chave)];
    return v === undefined ? this.b.painel.valorDe(chave) : v ? 1 : 0;
  }

  /** 1 ou 0 se a janela mexeu neste golpe (e o F não mudou depois); undefined se não. */
  mexido(chave: string): number | undefined {
    const g = this.golpeDe(chave);
    return g in this.golpesJ ? (this.golpesJ[g] ? 1 : 0) : undefined;
  }
}
