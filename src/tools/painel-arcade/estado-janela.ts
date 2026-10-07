// claude---(painel-b)
// O estado da janela como dado (sem DOM): os valores que a janela mostra, o preset, as chaves desligadas e os padrões do preset.
// Toda ação (sensação, controle nomeado, voltar ao padrão, slider técnico) vira uma lista de mensagens do canal que o main envia:
// uma `mudar` por chave (a batalha trata cada uma pelo preset: no Arcade vai ao F1, no Realista por cima do preset, chave de grupo
// desligado não faz nada) e, no fim, um `pedir-estado`, porque `mudar` não responde. O valor local é otimista e preso na faixa.
import { limitarSi } from '../painel/faixa-ui.ts'; // claude---(configs-livres)
import { maxX, posicaoDe, travado, valoresEm } from './controles-nomeados.ts';
import type { Controle } from './controles-nomeados.ts';
import { EM_TESTE, SENSACAO_SO_SE_LIGADAS, ligadoEm, valorLigado } from './em-teste.ts';
import type { ItemTeste } from './em-teste.ts';
import type { Slider } from './modelo.ts';
import * as P from './protocolo.ts';
import type { Mensagem, PresetBatalha } from './protocolo.ts';
import { aplicaveis, rotuloSensacao, sensacaoAtual } from './sensacoes.ts';
import type { Sensacao } from './sensacoes.ts';

// claude---(realista-custom) o custom parte dos do Realista
export type Padroes = Readonly<
  Record<Exclude<PresetBatalha, 'realista-custom'>, Readonly<Record<string, number>>>
> & { readonly 'realista-custom'?: Readonly<Record<string, number>> };
const EPS = 1e-9;

export class EstadoJanela {
  valores: Record<string, number> = {};
  desligados = new Set<string>();
  preset: PresetBatalha = 'arcade';
  /** a última sensação clicada (para o "<sensação> + ajustes"); some ao trocar de preset */
  ultima: string | null = null;
  /** o dono está arrastando: o estado da batalha não sobrescreve o que ele vê */
  arrastando = false;
  // claude---(j-golpes-padrao) o Salvar (disco) foi pedido / respondeu: o estado que vem depois diz se os golpes foram salvos
  private pediuSalvar = false;
  private salvouAgora = false;
  /** os controles.* no instante do pedido: o que mudou durante o envio não foi salvo e não pode virar padrão */
  private fotoGolpes: Record<string, number> = {};
  private readonly porChave: ReadonlyMap<string, Slider>;
  private readonly padroesPreset: Record<PresetBatalha, Record<string, number>>;

  readonly sliders: readonly Slider[];

  constructor(sliders: readonly Slider[], padroes: Padroes) {
    this.sliders = sliders;
    this.porChave = new Map(sliders.map((s) => [s.chave, s]));
    this.padroesPreset = {
      arcade: { ...padroes.arcade }, realista: { ...padroes.realista }, 'realista-custom': { ...(padroes['realista-custom'] ?? padroes.realista) },
      pura: { ...padroes.pura }
    };
    for (const s of sliders) this.valores[s.chave] = s.valorSi;
  }

  /** Os valores de partida do preset ativo (o Realista, os dele; o resto, o tuning). */
  get padroes(): Readonly<Record<string, number>> { return this.padroesPreset[this.preset]; }

  /** chave desligada no preset não conta: o valor dela é só o que o F1 guarda, a rodada não o lê */
  mudouDoPadrao = (chave: string): boolean => {
    const p = this.padroes[chave], v = this.valores[chave]; return !this.desligados.has(chave) && p !== undefined && v !== undefined && Math.abs(v - p) > EPS;
  };
  controleMudou = (c: Controle): boolean => c.chaves.some(this.mudouDoPadrao);
  travadoDe = (c: Controle): 'total' | 'parcial' | null => travado(c, this.desligados);
  /**
   * claude---(painel-b) as chaves que a sensação não toca: as do modo desligadas e os interruptores do Em teste que estão desligados (desligado = como era
   * antes)
   */
  // claude---(j-ajustes)
  private semSensacao(): Set<string> {
    return new Set(
      [
        // claude---(opcoes-j) o conjunto de uma linha desligada também fica fora da sensação
        ...this.desligados, ...EM_TESTE.filter((i) => !ligadoEm(i, this.valores[i.chave])).flatMap((i) => [i.chave, ...Object.keys(i.conjunto ?? {})]),
        ...SENSACAO_SO_SE_LIGADAS.filter((k) => !((this.valores[k] ?? 0) > 0))
      ]
    );
  }
  sensacao = (): { id: string | null; ajustes: boolean } => sensacaoAtual(this.valores, this.semSensacao(), this.ultima);
  rotulo = (): string => rotuloSensacao(this.sensacao());

  /** Põe o valor (preso na faixa) e devolve a mensagem; chave desligada ou desconhecida: nada. */
  private fixar(chave: string, si: number): Mensagem[] {
    const s = this.porChave.get(chave);
    if (!s || this.desligados.has(chave)) return [];
    const v = limitarSi(s, si); // claude---(configs-livres) o slider vai além da faixa medida; só o piso em 0 e os seletores prendem
    this.valores[chave] = v;
    return [P.mudar(chave, v)];
  }

  /**
   * Interruptor da seção Em teste: liga (o valor de `valorLigado`) ou desliga (0) a chave e pede o estado de volta.
   * claude---(opcoes-j) com `conjunto`, as outras chaves vão juntas: ao ligar, o valor do conjunto; ao desligar, o padrão do preset (sem padrão, 0)
   */
  alternarEmTeste(i: ItemTeste): Mensagem[] {
    const ligado = ligadoEm(i, this.valores[i.chave]);
    const alvo = ligado ? (i.desligadoEm ?? 0) : valorLigado(i, this.padroesPreset.arcade[i.chave]); // claude---(janela-j) o coice base desliga em 1, não em 0
    const junto = Object.entries(i.conjunto ?? {}).flatMap(([k, v]) => this.fixar(k, ligado ? (this.padroesPreset.arcade[k] ?? 0) : v));
    return [...this.fixar(i.chave, alvo), ...junto, P.pedirEstado()]; // claude---(painel-b)
  }

  /** Slider técnico do Avançado. */
  mudar(chave: string, si: number): Mensagem[] { return this.fixar(chave, si); }

  /** Clique numa sensação: aplica o que o modo tem dela e pede o estado de volta. */
  aplicarSensacao(s: Sensacao): Mensagem[] {
    this.ultima = s.id;
    return [...aplicaveis(s, this.semSensacao()).flatMap(([k, v]) => this.fixar(k, v)), P.pedirEstado()];
  }

  /** Slider de um controle nomeado na posição `x`; `fim` (soltou) pede o estado de volta. */
  aplicarControle(c: Controle, x: number, fim = false): Mensagem[] {
    const v = valoresEm(c, x);
    return [...c.chaves.flatMap((k, i) => this.fixar(k, v[i]!)), ...(fim ? [P.pedirEstado()] : [])];
  }

  /** A posição do slider do controle (pela chave principal). */
  posicao = (c: Controle): number => posicaoDe(c, this.valores[c.chaves[0]!] ?? c.posicoes[0]!.valores[0]!);
  posicaoPadrao = (c: Controle): number | null => { const p = this.padroes[c.chaves[0]!]; return p === undefined ? null : Math.min(maxX(c), posicaoDe(c, p)); };

  /** Volta só as chaves de um controle (ou de uma chave) aos valores do preset. */
  voltar(chaves: readonly string[]): Mensagem[] {
    return [...chaves.flatMap((k) => (this.padroes[k] === undefined ? [] : this.fixar(k, this.padroes[k]!))), P.pedirEstado()];
  }

  /** claude---(j-golpes-padrao) A janela mandou o Salvar (o de disco; o do perfil não conta). */
  aoPedirSalvar(): void {
    this.pediuSalvar = true;
    this.fotoGolpes = Object.fromEntries(Object.entries(this.valores).filter(([k]) => k.startsWith('controles.')));
  }
  /** claude---(j-golpes-padrao) O Salvar não teve resposta (a batalha fechada): a marca do pedido sai, para o `salvou` de outra origem não virar adoção. */
  aoSalvarSemResposta(): void { this.pediuSalvar = false; }
  /** claude---(j-golpes-padrao) A batalha respondeu o Salvar: o próximo estado diz quais golpes ficaram salvos. */
  aoSalvou(): void { this.salvouAgora = this.pediuSalvar; this.pediuSalvar = false; }

  /**
   * claude---(j-golpes-padrao) Depois de um Salvar, o golpe que a batalha já não lista como alterado foi gravado: o padrão dele passa a ser o salvo (sem
   * recarregar a página o Seu ajuste e o Salvar alterados seguiriam vendo o golpe como mudança). Se o Salvar falhou ele segue alterado e nada muda.
   */
  private adotarGolpesSalvos(m: Extract<Mensagem, { tipo: 'estado' }>): void {
    for (const k of Object.keys(this.padroesPreset.arcade)) {
      // só o que ainda vale o que era no pedido: o golpe mexido durante o envio não foi salvo (fica em golpesJ, fora do painel, e não aparece em `alterados`)
      if (k.startsWith('controles.') && !m.alterados.includes(k) && m.valores[k] !== undefined && m.valores[k] === this.fotoGolpes[k]) {
        this.padroesPreset.arcade[k] = m.valores[k]!;
      }
    }
  }

  /** O estado que a batalha devolveu (valores canônicos, presos na faixa, e as chaves que o preset não tem). */
  receber(m: Extract<Mensagem, { tipo: 'estado' }>): void {
    const preset = m.preset ?? (m.fisicaPura ? 'pura' : 'arcade');
    if (this.salvouAgora) { this.salvouAgora = false; if (preset === 'arcade') this.adotarGolpesSalvos(m); }
    if (preset !== this.preset) this.ultima = null;
    this.preset = preset;
    this.desligados = new Set(m.desligados ?? []);
    if (preset === 'arcade' && m.alterados.length === 0) { // nada por salvar: o tuning é isto
      // claude---(janela-j) menos os golpes (controles.*): eles moram fora do painel F1 e nunca são "alterados" até o Salvar; sem isto o golpe que o dono
      // ligou viraria o próprio padrão e sumiria do "Seu ajuste agora" e do Salvar alterados
      const golpes = Object.entries(this.padroesPreset.arcade).filter(([k]) => k.startsWith('controles.'));
      this.padroesPreset.arcade = { ...m.valores, ...Object.fromEntries(golpes) };
    }
    if (!this.arrastando) Object.assign(this.valores, m.valores);
  }
}
