// claude---(ajustes)
// O lado da batalha da janela de ajustes (src/tools/ajustes/): escuta o BroadcastChannel 'beyblade-ajustes' e aplica no
// MESMO estado do painel F1 (vale na próxima rodada, como um slider do F1). Também aplica o perfil ativo de
// data/tuning/perfis/ como uma camada do painel: a 1ª rodada já nasce com ele, sem virar "alterado" (o Salvar do F1 e da J
// não o leva para data/tuning/). O replay (?replay=) não usa o painel: lá o perfil nunca entra.
// Tecla F2: abre a janela (sempre a mesma aba, pelo nome). Relançar, par e física pura passam pelo canal da janela J.
import type { Dados } from '../../content/carregar.ts';
import type { Parametro } from '../../content/parametros.ts'; // claude---(testes-camadas)
import { catalogoDe } from './catalogo-unico.ts'; // claude---(desempenho-boot)
import { perfilAtivoDe } from '../../content/perfis.ts';
import { CANAL_AJUSTES, TECLAS, estado, lerMensagem, salvou } from '../ajustes/protocolo.ts';
import type { Mensagem } from '../ajustes/protocolo.ts';
import type { Painel } from './painel.ts';

export const URL_AJUSTES = '/src/tools/ajustes/';

export type PainelDoAjustes = Pick<Painel, 'mudarVarios' | 'valorDe' | 'pendentes' | 'salvar' | 'digitando' | 'definirPerfil' | 'perfilAtivo'>;

export interface CanalMinimo {
  postMessage(m: unknown): void;
  onmessage: ((e: { data: unknown }) => void) | null;
}

/** Aperta a tecla na batalha: um keydown sintético no window (o alvo não é um campo, então os atalhos valem). */
const apertarNoWindow = (code: string): void => { window.dispatchEvent(new KeyboardEvent('keydown', { code })); };

export class CanalAjustes {
  /** as chaves que a janela pode mexer: as calibráveis do catálogo (o que o painel F1 aceita) */
  readonly chaves: ReadonlySet<string>;
  private readonly painel: PainelDoAjustes;
  private readonly replay: () => boolean;
  private readonly canal: CanalMinimo;
  private readonly apertar: (code: string) => void;

  constructor(painel: PainelDoAjustes, dados: Dados, replay: () => boolean,
    canal: CanalMinimo = new BroadcastChannel(CANAL_AJUSTES) as unknown as CanalMinimo, apertar: (code: string) => void = apertarNoWindow,
    catalogo: readonly Parametro[] = catalogoDe(dados)) { // claude---(testes-camadas) os testes passam o catálogo já calculado
    this.painel = painel; this.replay = replay; this.canal = canal; this.apertar = apertar;
    this.chaves = new Set(catalogo.filter((p) => p.calibravel).map((p) => p.chave));
    if (dados.perfilAtivo) painel.definirPerfil(dados.perfilAtivo, perfilAtivoDe(dados));
    canal.onmessage = (e) => { const m = lerMensagem(e.data); if (m) void this.tratar(m); };
    if (typeof window === 'undefined') return;
    window.addEventListener('keydown', (e) => {
      if (e.code !== 'F2' || painel.digitando(e)) return;
      e.preventDefault();
      window.open(URL_AJUSTES, 'ajustes');
    });
  }

  private filtrar(valores: Readonly<Record<string, number>>): Record<string, number> {
    return Object.fromEntries(Object.entries(valores).filter(([k]) => this.chaves.has(k)));
  }

  /** Manda o estado para a janela: o valor em uso de cada chave, as não salvas, o perfil. */
  avisar(): void {
    const valores: Record<string, number> = {};
    for (const k of this.chaves) { const v = this.painel.valorDe(k); if (v !== undefined) valores[k] = v; }
    this.canal.postMessage(estado({ valores, pendentes: this.painel.pendentes(), perfil: this.painel.perfilAtivo(), replay: this.replay() }));
  }

  async tratar(m: Mensagem): Promise<void> {
    switch (m.tipo) {
      case 'pedir-estado': return this.avisar();
      case 'mudar': this.painel.mudarVarios(this.filtrar(m.valores)); return this.avisar();
      case 'perfil': this.painel.definirPerfil(m.nome, this.filtrar(m.valores)); return this.avisar();
      case 'tecla': if (m.code in TECLAS) this.apertar(m.code); return;
      case 'salvar': {
        const pedidas = new Set(m.chaves);
        const texto = await this.painel.salvar((k) => pedidas.has(k) && this.chaves.has(k));
        this.canal.postMessage(salvou(texto));
        return this.avisar();
      }
      default: return; // 'estado' e 'salvou' são da batalha para a janela
    }
  }
}
