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
import type { Parametro } from '../../content/parametros.ts'; // claude---(testes-camadas)
import { catalogoDe } from './catalogo-unico.ts'; // claude---(desempenho-boot)
import { arcadeDoPreset } from '../../content/presets-arcade.ts'; // claude---(preset-realista)
import { salvarCustom } from './custom-guardado.ts'; // claude---(realista-custom)
import { PerfilDoPreset } from './perfil-canal.ts'; // claude---(configs-livres)
import { limitarNaBatalha } from '../painel/faixa-ui.ts'; // claude---(configs-livres)
import { guardaDoNavegador, gravarPreset, lerPreset } from './preset-guardado.ts';
import type { Guarda } from './preset-guardado.ts';
import { botoesArcade, ehInterruptorDeGolpe, naoSalva } from '../painel-arcade/modelo.ts';
import type { Slider } from '../painel-arcade/modelo.ts';
import { CANAL_ARCADE, ROTULOS_PRESET, ehRealista, estado, lerMensagem, proximoPreset, salvou } from '../painel-arcade/protocolo.ts';
import type { Mensagem, PresetBatalha } from '../painel-arcade/protocolo.ts';
import type { GolpesLigados } from '../controles/controlador.ts'; // claude---(painel-b)
import { abrirJanelaArcade, vaiAoF1 } from './canal-arcade-tipos.ts'; // claude---(a1-colunas) claude---(janela-j) claude---(selecao-teclas)
import type { CanalMinimo, LigacaoBatalha } from './canal-arcade-tipos.ts';
import { GolpesDaJanela } from './golpes-janela.ts'; // claude---(a1-colunas)

export type { GolpesLigados };
export type { CanalMinimo, LigacaoBatalha, PainelDoCanal } from './canal-arcade-tipos.ts';
export class CanalArcade {
  private readonly chaves: readonly string[];
  private readonly sliders: ReadonlyMap<string, Slider>; // claude---(painel-j) a faixa de cada botão (os ajustes do Realista ficam presos nela)
  private readonly perfil: PerfilDoPreset; // claude---(configs-livres) `perfil.sobre`: os sliders mexidos no Realista (SI), por cima do preset; o perfil salvo
  private preset: PresetBatalha; // claude---(preset-realista) o da próxima rodada; fisicaPura = (preset === 'pura')
  private presetNaRodada: PresetBatalha = 'arcade';
  private readonly b: LigacaoBatalha;
  private readonly canal: CanalMinimo;
  private readonly dados: Dados;
  private readonly guarda: Guarda | null;
  private readonly janela: GolpesDaJanela; // claude---(a1-colunas)

  constructor(
    b: LigacaoBatalha, dados: Dados, canal: CanalMinimo = new BroadcastChannel(CANAL_ARCADE) as unknown as CanalMinimo,
    guarda: Guarda | null = guardaDoNavegador(), catalogo: readonly Parametro[] = catalogoDe(dados) // claude---(testes-camadas) testes: catálogo pronto
  ) {
    this.b = b;
    this.janela = new GolpesDaJanela(b); // claude---(a1-colunas)
    this.canal = canal;
    this.dados = dados; // claude---(preset-realista) o Realista não lê o F1: toda chave que o compilarArcade lê vem do preset ou é de grupo desligado
    this.guarda = guarda;
    this.preset = lerPreset(guarda);
    const botoes = botoesArcade(catalogo);
    this.chaves = botoes.map((s) => s.chave);
    this.sliders = new Map(botoes.map((s) => [s.chave, s]));
    this.perfil = new PerfilDoPreset({ // claude---(configs-livres) o perfil do preset em que abriu: o que ele guardou
      guarda, painel: b.painel, sliders: this.sliders, chaves: this.chaves, ativo: () => this.ativo(),
      desligados: () => this.desligados(), mudar: (k, v) => this.mudar(k, v), golpesAoPainel: () => this.golpesAoPainel(),
      limparGolpes: () => this.janela.limpar()
    });
    if (!b.replay()) this.perfil.carregar();
    b.painel.ligarPerfil?.(this); // claude---(configs-livres) os botões do F1
    canal.onmessage = (e) => { const m = lerMensagem(e.data); if (m) void this.tratar(m); };
    if (typeof window === 'undefined') return;
    window.addEventListener('keydown', (e) => {
      if (b.painel.digitando(e)) return;
      if (e.code === 'KeyJ') abrirJanelaArcade(); // claude---(selecao-teclas) claude---(janela-j) o toggle visao.janelaJ.nova escolhe a J (urlDaJanela)
      if (e.code === 'KeyB') this.escolher(proximoPreset(this.preset)); // claude---(preset-realista) claude---(realista-custom)
    });
  }

  /** A camada arcade da rodada que vai nascer (chamar em cada lançamento): ARCADE_NEUTRO na física pura, o do preset no
   * Realista (data/presets-arcade.ts), senão undefined (a de data/, o modo Arcade). claude---(preset-realista) */
  arcade(): ArcadeDaBatalha | undefined {
    const p = this.b.replay() ? 'arcade' : this.preset;
    // claude---(painel-j) os sliders valem por cima do preset
    const a = p === 'pura' ? ARCADE_NEUTRO : ehRealista(p) ? arcadeDoPreset(this.dados, 'realista', this.perfil.sobre) : null;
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
    // claude---(configs-livres) escolher o preset (de novo também) volta aos valores salvos no perfil dele (ou aos de fábrica)
    if (!this.b.replay()) { this.preset = p; this.perfil.carregar(); gravarPreset(this.guarda, p); }
    this.avisar();
  }

  salvarPerfil = (): string => { const t = this.perfil.salvar(); this.avisar(); return t; }; // claude---(configs-livres) F1 e J: salva no perfil ativo
  padraoPerfil = (): string => { const t = this.perfil.padrao(); this.avisar(); return t; }; // o perfil ativo volta ao padrão
  nomePerfil = (): string => ROTULOS_PRESET[this.ativo()];

  private golpesAoPainel(): void { // claude---(salvar-j) os golpes mexidos NA JANELA entram no painel para o Salvar (e o perfil) levá-los
    this.golpes(); // descarta os da janela que o F mexeu depois
    for (const k of this.chaves) {
      const v = k.startsWith('controles.') && ehInterruptorDeGolpe(k) ? this.janela.mexido(k) : undefined;
      if (v !== undefined && v !== this.b.painel.valorDe(k)) this.b.painel.mudar(k, v);
    }
  }

  /** claude---(painel-j) o preset que os sliders mostram e mexem (no replay, o Arcade). */
  private ativo(): PresetBatalha { return this.b.replay() ? 'arcade' : this.preset; }

  /** claude---(painel-j) as chaves que o preset ativo não tem: a Física pura não lê nenhuma `arcade.*`; o Realista, as dos
   * grupos que ele desliga (`sem`, de data/presets-arcade.ts). O rpm do lançador vale em todos. */
  private desligados(): string[] {
    const p = this.ativo(), sem: readonly string[] = ehRealista(p) ? this.dados.presetsArcade.get('realista')?.sem ?? [] : [];
    // claude---(painel-b) golpes só no modo Arcade
    return this.chaves.filter(
      (k) => (k.startsWith('arcade.') && !vaiAoF1(k) && (p === 'pura' || sem.includes(k.split('.')[1] ?? ''))) || (k.startsWith('controles.') && p !== 'arcade')
    );
  }

  /** claude---(painel-j) o slider mexido: Arcade → o F1 (como sempre); Realista → o mapa por cima do preset, preso na faixa
   * (valor fora dela lançaria no compilarArcade); Física pura e grupo desligado → nada. O rpm vai sempre ao F1. */
  private mudar(chave: string, valor: number): void {
    const s = this.sliders.get(chave);
    if (!s) return;
    // claude---(consertos-pequenos) a chave numérica (guia) segue como valor // claude---(painel-b) os golpes não são do arcade
    if (chave.startsWith('controles.') && ehInterruptorDeGolpe(chave)) { this.mudarGolpe(chave, valor); return; }
    if (vaiAoF1(chave) || this.ativo() === 'arcade') { this.b.painel.mudar(chave, valor); return; } // claude---(oficina-tela) vaiAoF1
    if (ehRealista(this.ativo()) && !this.desligados().includes(chave)) this.perfil.sobre[chave] = limitarNaBatalha(s, valor);
  }

  /** claude---(painel-b) os golpes mexidos na janela (a conta está em golpes-janela.ts). */
  private mudarGolpe(chave: string, valor: number): void {
    if (this.desligados().includes(chave)) return; // fora do Arcade os golpes não existem
    this.janela.mudar(chave, valor);
  }
  /** Os interruptores para a próxima rodada (main.ts passa ao novaRodada): os do painel F, com os da janela por cima. */
  golpes(): GolpesLigados { return this.janela.golpes(); }

  /** claude---(painel-j) o valor que a rodada lê: no Realista, o slider, senão o do preset, senão o do tuning (o que o compilarArcade usa). */
  private valorDe(chave: string): number | undefined {
    // claude---(painel-b) claude---(consertos-pequenos) a numérica lê o F1 abaixo
    if (chave.startsWith('controles.') && ehInterruptorDeGolpe(chave)) return this.janela.valor(chave);
    if (vaiAoF1(chave) || !ehRealista(this.ativo())) return this.b.painel.valorDe(chave); // claude---(oficina-tela) vaiAoF1
    return this.perfil.sobre[chave] ?? this.dados.presetsArcade.get('realista')?.tuning[chave] ?? this.b.painel.valorDe(chave);
  }

  /** Manda o estado para a janela (depois de cada lançamento). */
  avisar(): void {
    const valores: Record<string, number> = {};
    for (const k of this.chaves) { const v = this.valorDe(k); if (v !== undefined) valores[k] = v; } // claude---(painel-j)
    const [v, a] = this.b.indices;
    this.canal.postMessage(estado({
      vermelho: this.b.ids[v] ?? '', azul: this.b.ids[a] ?? '', semente: this.b.semente(), valores,
      alterados: this.chaves.filter((k) => (vaiAoF1(k) || this.ativo() === 'arcade' ? this.b.painel.alterada(k) : k in this.perfil.sobre)),
      desligados: this.desligados(), fisicaPura: this.preset === 'pura',
      // claude---(preset-realista)
      fisicaPuraNaRodada: this.presetNaRodada === 'pura', replay: this.b.replay(), preset: this.preset, presetNaRodada: this.presetNaRodada,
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
      case 'restaurar-custom': if (this.preset === 'realista-custom') this.canal.postMessage(salvou(this.padraoPerfil())); return this.avisar();
      case 'salvar-perfil': case 'padrao-perfil': // claude---(realista-custom) claude---(configs-livres) botões da J; o Restaurar do custom é o Padrão
        this.canal.postMessage(salvou(m.tipo === 'salvar-perfil' ? this.salvarPerfil() : this.padraoPerfil())); return;
      case 'par': {
        const v = b.ids.indexOf(m.vermelho), a = b.ids.indexOf(m.azul);
        if (b.replay() || v < 0 || a < 0) return this.avisar();
        b.indices[0] = v; b.indices[1] = a;
        return b.lancar(false);
      }
      case 'salvar': {
        // claude---(realista-custom) só no custom, no localStorage
        if (this.ativo() === 'realista-custom') { this.canal.postMessage(salvou(salvarCustom(this.guarda, this.perfil.sobre))); return this.avisar(); }
        // claude---(painel-j)
        if (this.ativo() !== 'arcade') {
          this.canal.postMessage(salvou('o Salvar grava no modo Arcade (data/tuning/arcade.ts): escolha o preset Arcade para salvar')); return this.avisar();
        }
        this.golpesAoPainel(); // claude---(salvar-j) claude---(configs-livres)
        const texto = await b.painel.salvar((k) => this.chaves.includes(k) && !naoSalva(k));
        this.canal.postMessage(salvou(texto));
        return this.avisar();
      }
      default: return; // 'estado' e 'salvou' são da batalha para a janela
    }
  }
}
