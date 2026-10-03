// claude---(janela-arcade)
// O lado da batalha da janela arcade (src/tools/painel-arcade/): escuta o BroadcastChannel 'beyblade-arcade' e aplica.
// Os valores entram no MESMO estado do painel F1 (Painel.mudar): valem a partir da próxima rodada, como um slider do F1,
// e a janela é só uma vista dele. Relançar, repetir e trocar o par relançam; "física pura" faz a rodada seguinte usar
// ARCADE_NEUTRO. Salvar passa pelo Salvar do F1 (POST /__painel/salvar, uma chave por vez), só com as chaves arcade.
// Tecla J: abre a janela (sempre a mesma aba, pelo nome).
import type { Dados } from '../../content/carregar.ts';
import { ARCADE_NEUTRO } from '../../content/compilar-arcade.ts';
import type { ArcadeDaBatalha } from '../../content/compilar-arcade.ts';
import { listarParametros } from '../../content/parametros.ts';
import { NAO_SALVA, botoesArcade } from '../painel-arcade/modelo.ts';
import { CANAL_ARCADE, estado, lerMensagem, salvou } from '../painel-arcade/protocolo.ts';
import type { Mensagem } from '../painel-arcade/protocolo.ts';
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
  private fisicaPura = false;
  private fisicaPuraNaRodada = false;
  private readonly b: LigacaoBatalha;
  private readonly canal: CanalMinimo;

  constructor(b: LigacaoBatalha, dados: Dados, canal: CanalMinimo = new BroadcastChannel(CANAL_ARCADE) as unknown as CanalMinimo) {
    this.b = b;
    this.canal = canal;
    this.chaves = botoesArcade(listarParametros(dados)).map((s) => s.chave);
    canal.onmessage = (e) => { const m = lerMensagem(e.data); if (m) void this.tratar(m); };
    if (typeof window === 'undefined') return;
    window.addEventListener('keydown', (e) => {
      if (e.code !== 'KeyJ' || b.painel.digitando(e)) return;
      window.open(URL_JANELA, 'painel-arcade');
    });
  }

  /** A camada arcade da rodada que vai nascer (chamar em cada lançamento): ARCADE_NEUTRO na física pura, senão a de data/. */
  arcade(): ArcadeDaBatalha | undefined {
    this.fisicaPuraNaRodada = this.fisicaPura && !this.b.replay();
    return this.fisicaPuraNaRodada ? ARCADE_NEUTRO : undefined;
  }

  /** Manda o estado para a janela (depois de cada lançamento). */
  avisar(): void {
    const valores: Record<string, number> = {};
    for (const k of this.chaves) { const v = this.b.painel.valorDe(k); if (v !== undefined) valores[k] = v; }
    const [v, a] = this.b.indices;
    this.canal.postMessage(estado({
      vermelho: this.b.ids[v] ?? '', azul: this.b.ids[a] ?? '', semente: this.b.semente(), valores,
      alterados: this.chaves.filter((k) => this.b.painel.alterada(k)), fisicaPura: this.fisicaPura,
      fisicaPuraNaRodada: this.fisicaPuraNaRodada, replay: this.b.replay(),
    }));
  }

  /** A linha do HUD: o atalho e, se for o caso, a física pura. */
  linhaHud(): string {
    const agora = this.fisicaPuraNaRodada ? ' · FÍSICA PURA nesta rodada (sem a camada arcade)' : '';
    const depois = this.fisicaPura !== this.fisicaPuraNaRodada && !this.b.replay() ? ` · física pura ${this.fisicaPura ? 'liga' : 'desliga'} na próxima rodada` : '';
    return `\nJ janela arcade${agora}${depois}`;
  }

  async tratar(m: Mensagem): Promise<void> {
    const b = this.b;
    switch (m.tipo) {
      case 'pedir-estado': return this.avisar();
      case 'mudar': if (this.chaves.includes(m.chave)) b.painel.mudar(m.chave, m.valor); return;
      case 'relancar': return b.lancar(false);
      case 'repetir': return b.lancar(true);
      case 'fisica-pura': if (!b.replay()) this.fisicaPura = m.ligada; return this.avisar();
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
