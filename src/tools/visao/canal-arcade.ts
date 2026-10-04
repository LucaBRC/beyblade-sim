// claude---(janela-arcade)
// O lado da batalha da janela arcade (src/tools/painel-arcade/): escuta o BroadcastChannel 'beyblade-arcade' e aplica.
// Os valores entram no MESMO estado do painel F1 (Painel.mudar): valem a partir da próxima rodada, como um slider do F1,
// e a janela é só uma vista dele. Relançar, repetir e trocar o par relançam; "física pura" faz a rodada seguinte usar
// ARCADE_NEUTRO. Salvar passa pelo Salvar do F1 (POST /__painel/salvar, uma chave por vez), só com as chaves arcade.
// Tecla J: abre a janela (sempre a mesma aba, pelo nome).
// claude---(preset-realista) a "física pura" virou um dos 3 presets (Arcade, Realista, Física pura); tecla B alterna Arcade ↔
// Realista (da física pura vai para o Realista). Vale na próxima rodada e fica lembrado (preset-guardado.ts).
import type { Dados } from '../../content/carregar.ts';
import { ARCADE_NEUTRO } from '../../content/compilar-arcade.ts';
import type { ArcadeDaBatalha } from '../../content/compilar-arcade.ts';
import { listarParametros } from '../../content/parametros.ts';
import { arcadeDoPreset } from '../../content/presets-arcade.ts'; // claude---(preset-realista)
import { guardaDoNavegador, gravarPreset, lerPreset } from './preset-guardado.ts';
import type { Guarda } from './preset-guardado.ts';
import { NAO_SALVA, botoesArcade } from '../painel-arcade/modelo.ts';
import { CANAL_ARCADE, ROTULOS_PRESET, estado, lerMensagem, salvou } from '../painel-arcade/protocolo.ts';
import type { Mensagem, PresetBatalha } from '../painel-arcade/protocolo.ts';
import type { Painel } from './painel.ts';

export const URL_JANELA = '/src/tools/painel-arcade/';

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
}

/** O pedaço do BroadcastChannel que o canal usa (o teste passa um de mentira). */
export interface CanalMinimo {
  postMessage(m: unknown): void;
  onmessage: ((e: { data: unknown }) => void) | null;
}

export class CanalArcade {
  private readonly chaves: readonly string[];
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
    this.chaves = botoesArcade(listarParametros(dados)).map((s) => s.chave);
    canal.onmessage = (e) => { const m = lerMensagem(e.data); if (m) void this.tratar(m); };
    if (typeof window === 'undefined') return;
    window.addEventListener('keydown', (e) => {
      if (b.painel.digitando(e)) return;
      if (e.code === 'KeyJ') window.open(URL_JANELA, 'painel-arcade');
      if (e.code === 'KeyB') this.escolher(this.preset === 'realista' ? 'arcade' : 'realista'); // claude---(preset-realista)
    });
  }

  /** A camada arcade da rodada que vai nascer (chamar em cada lançamento): ARCADE_NEUTRO na física pura, o do preset no
   * Realista (data/presets-arcade.ts), senão undefined (a de data/, o modo Arcade). claude---(preset-realista) */
  arcade(): ArcadeDaBatalha | undefined {
    const p = this.b.replay() ? 'arcade' : this.preset;
    const a = p === 'pura' ? ARCADE_NEUTRO : p === 'realista' ? arcadeDoPreset(this.dados, 'realista') : null;
    this.presetNaRodada = p === 'realista' && !a ? 'arcade' : p; // sem o preset em data/: o Arcade
    return a ?? undefined;
  }

  /** claude---(preset-realista) o preset que vale nesta rodada (o HUD mostra) e o da próxima, se for outro. */
  rotulo(): string {
    const depois = this.preset !== this.presetNaRodada && !this.b.replay() ? ` · ${ROTULOS_PRESET[this.preset]} na próxima rodada` : '';
    return `${ROTULOS_PRESET[this.b.replay() ? 'arcade' : this.presetNaRodada].toUpperCase()}${depois}`;
  }

  /** claude---(preset-realista) escolhe o preset da próxima rodada e guarda; no replay não vale. */
  escolher(p: PresetBatalha): void {
    if (!this.b.replay()) { this.preset = p; gravarPreset(this.guarda, p); }
    this.avisar();
  }

  /** Manda o estado para a janela (depois de cada lançamento). */
  avisar(): void {
    const valores: Record<string, number> = {};
    for (const k of this.chaves) { const v = this.b.painel.valorDe(k); if (v !== undefined) valores[k] = v; }
    const [v, a] = this.b.indices;
    this.canal.postMessage(estado({
      vermelho: this.b.ids[v] ?? '', azul: this.b.ids[a] ?? '', semente: this.b.semente(), valores,
      alterados: this.chaves.filter((k) => this.b.painel.alterada(k)), fisicaPura: this.preset === 'pura',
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
      case 'mudar': if (this.chaves.includes(m.chave)) b.painel.mudar(m.chave, m.valor); return;
      case 'relancar': return b.lancar(false);
      case 'repetir': return b.lancar(true);
      case 'fisica-pura': return this.escolher(m.ligada ? 'pura' : 'arcade'); // claude---(preset-realista) o botão antigo
      case 'preset': return this.escolher(m.preset);
      case 'par': {
        const v = b.ids.indexOf(m.vermelho), a = b.ids.indexOf(m.azul);
        if (b.replay() || v < 0 || a < 0) return this.avisar();
        b.indices[0] = v; b.indices[1] = a;
        return b.lancar(false);
      }
      case 'salvar': {
        const texto = await b.painel.salvar((k) => this.chaves.includes(k) && !NAO_SALVA.has(k));
        this.canal.postMessage(salvou(texto));
        return this.avisar();
      }
      default: return; // 'estado' e 'salvou' são da batalha para a janela
    }
  }
}
