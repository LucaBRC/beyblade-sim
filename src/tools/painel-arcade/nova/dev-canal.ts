// claude---(janela-j)
// O lado da J do canal que a aba Dev usa: o 'beyblade-ajustes' (src/tools/ajustes/protocolo.ts), que a batalha já atende (visao/canal-ajustes.ts) e que
// é a ponte do mesmo estado do F1: cada chave calibrável do catálogo vai ao `Painel.mudarVarios`, o estado traz o valor de cada uma e as
// "pendentes" (as alteradas e não salvas), e o salvar leva uma lista de chaves ao Salvar do F1. Nenhuma conta nova na batalha. As chaves da J
// (arcade, golpes, rpm) a aba Dev manda pelo canal da J (preset-sensível): quem decide é o `dev-acoes.ts`. Sem DOM: o teste passa um canal de mentira.
import * as A from '../../ajustes/protocolo.ts';
import type { CanalMinimo } from '../../visao/canal-arcade-tipos.ts';

export class DevCanal {
  /** o valor em uso de cada chave calibrável (SI), como a batalha o devolveu */
  valores: Record<string, number> = {};
  /** as chaves alteradas e não salvas no F1 */
  pendentes = new Set<string>();
  replay = false;
  conectada = false;
  /** a última frase do Salvar (ou ''), para a aba mostrar */
  mensagem = '';
  private readonly canal: CanalMinimo;
  private readonly aoMudar: () => void;
  private espera: ReturnType<typeof setTimeout> | undefined;

  constructor(canal: CanalMinimo, aoMudar: () => void) {
    this.canal = canal; this.aoMudar = aoMudar;
    canal.onmessage = (e) => {
      const m = A.lerMensagem(e.data);
      if (!m) return;
      if (m.tipo === 'estado') {
        this.conectada = true; this.replay = m.replay; this.pendentes = new Set(m.pendentes);
        Object.assign(this.valores, m.valores);
      } else if (m.tipo === 'salvou') { clearTimeout(this.espera); this.mensagem = m.texto; }
      else return;
      aoMudar();
    };
  }

  pedir(): void { this.canal.postMessage(A.pedirEstado()); }

  /** claude---(j-golpes-padrao) Uma frase na aba, sem mexer na batalha (ex.: o Salvar sem a batalha conectada). */
  avisar(texto: string): void { this.mensagem = texto; this.aoMudar(); }

  /** Põe o valor (SI) já na tela e manda; a batalha devolve o canônico em seguida. */
  mudar(chave: string, si: number): void {
    this.valores[chave] = si;
    this.canal.postMessage(A.mudar({ [chave]: si }));
    this.aoMudar();
  }

  /** Várias de uma vez (um redesenho só). */
  mudarVarios(valores: Readonly<Record<string, number>>): void {
    Object.assign(this.valores, valores);
    this.canal.postMessage(A.mudar({ ...valores }));
    this.aoMudar();
  }

  /** O Salvar do F1 para estas chaves (a batalha responde com o texto de cada uma). */
  salvar(chaves: readonly string[]): void {
    this.mensagem = 'salvando…';
    this.canal.postMessage(A.salvar([...chaves]));
    clearTimeout(this.espera);
    // a batalha fechada não responde: depois de 8 s a aba avisa (a J de hoje faz o mesmo no Salvar do topo)
    this.espera = setTimeout(() => {
      if (this.mensagem !== 'salvando…') return;
      this.mensagem = 'a batalha não respondeu em 8 s: confira se a janela da batalha está aberta';
      this.aoMudar();
    }, 8000);
    this.aoMudar();
  }
}
