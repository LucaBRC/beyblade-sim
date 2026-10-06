// claude---(janela-arcade)
// O lado da batalha da janela arcade (src/tools/painel-arcade/): escuta o BroadcastChannel 'beyblade-arcade' e aplica.
// Os valores entram no MESMO estado do painel F1 (Painel.mudar): valem a partir da próxima rodada, como um slider do F1,
// e a janela é só uma vista dele. Relançar, repetir e trocar o par relançam; "física pura" faz a rodada seguinte usar
// ARCADE_NEUTRO. Salvar passa pelo Salvar do F1 (POST /__painel/salvar, uma chave por vez), só com as chaves arcade.
// Tecla J: abre a janela (sempre a mesma aba, pelo nome). claude---(preset-realista) presets Arcade, Realista, Física pura e
// (claude---(realista-custom)) Realista custom; tecla B cicla (proximoPreset). Vale na próxima rodada e fica lembrado (preset-guardado.ts).
import type { Dados } from '../../content/carregar.ts';
import { ARCADE_NEUTRO } from '../../content/compilar-arcade.ts';
import type { ArcadeDaBatalha } from '../../content/compilar-arcade.ts';
import { listarParametros } from '../../content/parametros.ts';
import { arcadeDoPreset } from '../../content/presets-arcade.ts'; // claude---(preset-realista)
import { apagarCustom, lerCustom, salvarCustom } from './custom-guardado.ts'; // claude---(realista-custom)
import { guardaDoNavegador, gravarPreset, lerPreset } from './preset-guardado.ts';
import type { Guarda } from './preset-guardado.ts';
import { botoesArcade, ehInterruptorDeGolpe, naoSalva } from '../painel-arcade/modelo.ts';
import type { Slider } from '../painel-arcade/modelo.ts';
import { CANAL_ARCADE, ROTULOS_PRESET, ehRealista, estado, lerMensagem, proximoPreset, salvou } from '../painel-arcade/protocolo.ts';
import type { Mensagem, PresetBatalha } from '../painel-arcade/protocolo.ts';
import { INTERRUPTOR_DA_CHAVE, type GolpesLigados } from '../controles/controlador.ts'; // claude---(painel-b)
import type { Painel } from './painel.ts';

export type { GolpesLigados };
export const URL_JANELA = '/src/tools/painel-arcade/'; /** claude---(oficina-tela) chaves que vão sempre ao F1 (em todo preset): o rpm do lançador e o toggle da Oficina (não é do arcade da rodada) */
const vaiAoF1 = (k: string): boolean => k === 'fisica.lancadorRpm' || k === 'arcade.oficina.ligado' || k.startsWith('arcade.partida.') || k.startsWith('arcade.ds3.') || k === 'arcade.lancador3d.ligado' || k === 'arcade.cenario.escolha'; // claude---(batalha-serie-relogio) a série e o relógio valem em todo preset claude---(leva-efeitos-sons) e os efeitos e sons do 3DS claude---(leva-lancador-cenario) o lançador 3D e o cenário

/** O que o canal usa do painel F1. */
export type PainelDoCanal = Pick<Painel, 'mudar' | 'valorDe' | 'alterada' | 'salvar' | 'digitando'>;

export interface LigacaoBatalha {
  readonly painel: PainelDoCanal;
  /** ids em ordem (os índices da batalha apontam para cá) */
  readonly ids: readonly string[];
  /** [vermelho, azul]: o canal troca no lugar quando a janela escolhe o par */
  readonly indices: [number, number];
  lancar(repetir: boolean): void;
  semente(): number;
  /** ?replay=: troca de par e física pura não valem (mudariam o resultado) */
  replay(): boolean;
  /** claude---(painel-b) os interruptores do painel F da batalha (tecla F); ausente = sem painel */
  golpes?(): GolpesLigados;
}

/** O pedaço do BroadcastChannel que o canal usa (o teste passa um de mentira). */
export interface CanalMinimo {
  postMessage(m: unknown): void;
  onmessage: ((e: { data: unknown }) => void) | null;
}

export class CanalArcade {
  private readonly chaves: readonly string[];
  private readonly sliders: ReadonlyMap<string, Slider>; // claude---(painel-j) a faixa de cada botão (os ajustes do Realista ficam presos nela)
  private sobre: Record<string, number> = {}; // claude---(painel-j) os sliders mexidos no Realista (SI), por cima do preset; só vivem até trocar de preset
  private preset: PresetBatalha; // claude---(preset-realista) o da próxima rodada; fisicaPura = (preset === 'pura')
  private presetNaRodada: PresetBatalha = 'arcade';
  private readonly b: LigacaoBatalha;
  private readonly canal: CanalMinimo;
  private readonly dados: Dados;
  private readonly guarda: Guarda | null;

  constructor(b: LigacaoBatalha, dados: Dados, canal: CanalMinimo = new BroadcastChannel(CANAL_ARCADE) as unknown as CanalMinimo, guarda: Guarda | null = guardaDoNavegador()) {
    this.b = b;
    this.canal = canal;
    this.dados = dados; // claude---(preset-realista) o Realista não lê o F1: toda chave que o compilarArcade lê vem do preset ou é de grupo desligado
    this.guarda = guarda;
    this.preset = lerPreset(guarda);
    const botoes = botoesArcade(listarParametros(dados));
    this.chaves = botoes.map((s) => s.chave);
    this.sliders = new Map(botoes.map((s) => [s.chave, s]));
    this.sobre = this.sobreGuardado(); // claude---(realista-custom) abriu no Realista custom: o que ele guardou
    canal.onmessage = (e) => { const m = lerMensagem(e.data); if (m) void this.tratar(m); };
    if (typeof window === 'undefined') return;
    window.addEventListener('keydown', (e) => {
      if (b.painel.digitando(e)) return;
      if (e.code === 'KeyJ') window.open(URL_JANELA, 'painel-arcade');
      if (e.code === 'KeyB') this.escolher(proximoPreset(this.preset)); // claude---(preset-realista) claude---(realista-custom)
    });
  }

  /** A camada arcade da rodada que vai nascer (chamar em cada lançamento): ARCADE_NEUTRO na física pura, o do preset no
   * Realista (data/presets-arcade.ts), senão undefined (a de data/, o modo Arcade). claude---(preset-realista) */
  arcade(): ArcadeDaBatalha | undefined {
    const p = this.b.replay() ? 'arcade' : this.preset;
    const a = p === 'pura' ? ARCADE_NEUTRO : ehRealista(p) ? arcadeDoPreset(this.dados, 'realista', this.sobre) : null; // claude---(painel-j) os sliders valem por cima do preset
    this.presetNaRodada = ehRealista(p) && !a ? 'arcade' : p; // sem o preset em data/: o Arcade
    return a ?? undefined;
  }

  /** claude---(preset-realista) o preset que vale nesta rodada (o HUD mostra) e o da próxima, se for outro. */
  rotulo(): string {
    const depois = this.preset !== this.presetNaRodada && !this.b.replay() ? ` · ${ROTULOS_PRESET[this.preset]} na próxima rodada` : '';
    return `${ROTULOS_PRESET[this.b.replay() ? 'arcade' : this.presetNaRodada].toUpperCase()}${depois}`;
  }

  /** claude---(preset-realista) escolhe o preset da próxima rodada e guarda; no replay não vale. */
  escolher(p: PresetBatalha): void {
    if (!this.b.replay()) { this.preset = p; this.sobre = this.sobreGuardado(); gravarPreset(this.guarda, p); } // claude---(realista-custom) o custom volta ao que salvou // claude---(painel-j) escolher o preset (de novo também) volta os sliders aos valores dele
    this.avisar();
  }

  private sobreGuardado = (): Record<string, number> => (this.preset === 'realista-custom' ? lerCustom(this.guarda, this.sliders) : {}); // claude---(realista-custom) os sliders guardados do custom (vazio nos outros)

  /** claude---(painel-j) o preset que os sliders mostram e mexem (no replay, o Arcade). */
  private ativo(): PresetBatalha { return this.b.replay() ? 'arcade' : this.preset; }

  /** claude---(painel-j) as chaves que o preset ativo não tem: a Física pura não lê nenhuma `arcade.*`; o Realista, as dos
   * grupos que ele desliga (`sem`, de data/presets-arcade.ts). O rpm do lançador vale em todos. */
  private desligados(): string[] {
    const p = this.ativo(), sem: readonly string[] = ehRealista(p) ? this.dados.presetsArcade.get('realista')?.sem ?? [] : [];
    return this.chaves.filter((k) => (k.startsWith('arcade.') && !vaiAoF1(k) && (p === 'pura' || sem.includes(k.split('.')[1] ?? ''))) || (k.startsWith('controles.') && p !== 'arcade')); // claude---(painel-b) golpes só no modo Arcade
  }

  /** claude---(painel-j) o slider mexido: Arcade → o F1 (como sempre); Realista → o mapa por cima do preset, preso na faixa
   * (valor fora dela lançaria no compilarArcade); Física pura e grupo desligado → nada. O rpm vai sempre ao F1. */
  private mudar(chave: string, valor: number): void {
    const s = this.sliders.get(chave);
    if (!s) return;
    if (chave.startsWith('controles.') && ehInterruptorDeGolpe(chave)) { this.mudarGolpe(chave, valor); return; } // claude---(consertos-pequenos) a chave numérica (guia) segue como valor // claude---(painel-b) os golpes não são do arcade
    if (vaiAoF1(chave) || this.ativo() === 'arcade') { this.b.painel.mudar(chave, valor); return; } // claude---(oficina-tela) vaiAoF1
    if (ehRealista(this.ativo()) && !this.desligados().includes(chave)) this.sobre[chave] = Math.min(s.maxSi, Math.max(s.minSi, valor));
  }

  /** claude---(painel-b) os golpes (controles.<golpe>.ligado, controles.cpu.ligado) mexidos na janela. O painel F da batalha também os guarda:
   * vale o que foi mexido por último (a janela só ganha enquanto o F não mudou depois dela). */
  private golpesJ: Record<string, boolean> = {};
  private vistoF: Record<string, boolean | undefined> = {};
  private golpeDe = (chave: string): string => INTERRUPTOR_DA_CHAVE[chave] ?? chave.split('.')[1] ?? ''; // claude---(investida-guiada) a guia não liga a própria Investida claude---(batalha-ativa) nem os outros em teste
  private mudarGolpe(chave: string, valor: number): void {
    if (this.desligados().includes(chave)) return; // fora do Arcade os golpes não existem
    const g = this.golpeDe(chave);
    this.golpesJ[g] = valor >= 0.5;
    this.vistoF[g] = (this.b.golpes?.() as Record<string, boolean | undefined> | undefined)?.[g];
  }
  /** Os interruptores para a próxima rodada (main.ts passa ao novaRodada): os do painel F, com os da janela por cima. */
  golpes(): GolpesLigados {
    const f = (this.b.golpes?.() ?? {}) as Record<string, boolean | undefined>, saida: Record<string, boolean | undefined> = { ...f };
    for (const [g, v] of Object.entries(this.golpesJ)) { if (f[g] !== this.vistoF[g]) delete this.golpesJ[g]; else saida[g] = v; }
    return saida as GolpesLigados;
  }
  private valorGolpe(chave: string): number | undefined {
    const v = (this.golpes() as Record<string, boolean | undefined>)[this.golpeDe(chave)];
    return v === undefined ? this.b.painel.valorDe(chave) : v ? 1 : 0;
  }

  /** claude---(painel-j) o valor que a rodada lê: no Realista, o slider, senão o do preset, senão o do tuning (o que o compilarArcade usa). */
  private valorDe(chave: string): number | undefined {
    if (chave.startsWith('controles.') && ehInterruptorDeGolpe(chave)) return this.valorGolpe(chave); // claude---(painel-b) claude---(consertos-pequenos) a numérica lê o F1 abaixo
    if (vaiAoF1(chave) || !ehRealista(this.ativo())) return this.b.painel.valorDe(chave); // claude---(oficina-tela) vaiAoF1
    return this.sobre[chave] ?? this.dados.presetsArcade.get('realista')?.tuning[chave] ?? this.b.painel.valorDe(chave);
  }

  /** Manda o estado para a janela (depois de cada lançamento). */
  avisar(): void {
    const valores: Record<string, number> = {};
    for (const k of this.chaves) { const v = this.valorDe(k); if (v !== undefined) valores[k] = v; } // claude---(painel-j)
    const [v, a] = this.b.indices;
    this.canal.postMessage(estado({
      vermelho: this.b.ids[v] ?? '', azul: this.b.ids[a] ?? '', semente: this.b.semente(), valores,
      alterados: this.chaves.filter((k) => (vaiAoF1(k) || this.ativo() === 'arcade' ? this.b.painel.alterada(k) : k in this.sobre)), desligados: this.desligados(), fisicaPura: this.preset === 'pura',
      fisicaPuraNaRodada: this.presetNaRodada === 'pura', replay: this.b.replay(), preset: this.preset, presetNaRodada: this.presetNaRodada, // claude---(preset-realista)
    }));
  }

  /** A linha do HUD técnico: os atalhos e o preset (claude---(preset-realista)). */
  linhaHud(): string {
    const pura = this.presetNaRodada === 'pura' && !this.b.replay() ? ' (sem a camada arcade)' : '';
    return `\nJ janela arcade · B Arcade/Realista · preset ${this.rotulo()}${pura}`;
  }

  async tratar(m: Mensagem): Promise<void> {
    const b = this.b;
    switch (m.tipo) {
      case 'pedir-estado': return this.avisar();
      case 'mudar': this.mudar(m.chave, m.valor); return; // claude---(painel-j)
      case 'relancar': return b.lancar(false);
      case 'repetir': return b.lancar(true);
      case 'fisica-pura': return this.escolher(m.ligada ? 'pura' : 'arcade'); // claude---(preset-realista) o botão antigo
      case 'preset': return this.escolher(m.preset);
      case 'restaurar-custom': { if (this.preset === 'realista-custom') { this.sobre = {}; this.canal.postMessage(salvou(apagarCustom(this.guarda) ? 'Realista custom restaurado: o que estava salvo foi apagado e os valores são os do Realista' : 'os valores voltaram ao Realista, mas não deu para apagar o salvo (localStorage)')); } return this.avisar(); } // claude---(realista-custom)
      case 'par': {
        const v = b.ids.indexOf(m.vermelho), a = b.ids.indexOf(m.azul);
        if (b.replay() || v < 0 || a < 0) return this.avisar();
        b.indices[0] = v; b.indices[1] = a;
        return b.lancar(false);
      }
      case 'salvar': {
        if (this.ativo() === 'realista-custom') { this.canal.postMessage(salvou(salvarCustom(this.guarda, this.sobre))); return this.avisar(); } // claude---(realista-custom) só no custom, no localStorage
        if (this.ativo() !== 'arcade') { this.canal.postMessage(salvou('o Salvar grava no modo Arcade (data/tuning/arcade.ts): escolha o preset Arcade para salvar')); return this.avisar(); } // claude---(painel-j)
        // claude---(salvar-j) os golpes mexidos NA JANELA vivem fora do painel: entram nele antes, para o Salvar gravá-los (o estado do painel F não vai ao disco)
        this.golpes(); // descarta os da janela que o F mexeu depois
        for (const k of this.chaves) { const g = this.golpeDe(k); const v = k.startsWith('controles.') && ehInterruptorDeGolpe(k) && g in this.golpesJ ? (this.golpesJ[g] ? 1 : 0) : undefined; if (v !== undefined && v !== b.painel.valorDe(k)) b.painel.mudar(k, v); }
        const texto = await b.painel.salvar((k) => this.chaves.includes(k) && !naoSalva(k));
        this.canal.postMessage(salvou(texto));
        return this.avisar();
      }
      default: return; // 'estado' e 'salvou' são da batalha para a janela
    }
  }
}
