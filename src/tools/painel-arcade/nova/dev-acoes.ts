// claude---(janela-j)
// As ações da aba Dev, uma só para todo o catálogo: qual canal leva cada chave. Chave da J (arcade, golpes, rpm) vai pelo `EstadoJanela` e pelo
// canal da J, que respeitam o preset (no Realista o slider fica por cima do preset, na Física pura nada); o resto do catálogo vai pelo canal do
// F1 (`DevCanal` → `Painel.mudarVarios`). O padrão de uma chave é o do preset (J) ou o valor do catálogo em disco (o resto). Puro (sem DOM).
import { fmt } from '../../painel/modelo.ts';
import type { EstadoJanela } from '../estado-janela.ts';
import type { Mensagem } from '../protocolo.ts';
import { pedirEstado, salvar } from '../protocolo.ts';
import type { DevCanal } from './dev-canal.ts';
import { padraoSi, siDoCampo } from './dev-modelo.ts';
import type { Controle } from './dev-modelo.ts';
import type { Mudanca } from './seu-ajuste.ts';

const EPS = 1e-9;
const difere = (a: number, b: number): boolean => Math.abs(a - b) > EPS * Math.max(1, Math.abs(b));

export class DevAcoes {
  private readonly daJ: ReadonlySet<string>;
  private readonly e: EstadoJanela;
  private readonly dev: DevCanal;
  private readonly enviarJ: (m: Mensagem[]) => void;
  private readonly controles: readonly Controle[];
  private esperaJ: ReturnType<typeof setTimeout> | undefined;

  constructor(e: EstadoJanela, dev: DevCanal, enviarJ: (m: Mensagem[]) => void, controles: readonly Controle[]) {
    this.e = e; this.dev = dev; this.enviarJ = enviarJ; this.controles = controles;
    this.daJ = new Set(e.sliders.map((s) => s.chave));
  }

  ehDaJ = (chave: string): boolean => this.daJ.has(chave);
  /** a chave não existe no preset ativo (a J a trava) */
  desligada = (chave: string): boolean => this.e.desligados.has(chave);

  valor(c: Controle): number { return (this.ehDaJ(c.chave) ? this.e.valores[c.chave] : this.dev.valores[c.chave]) ?? padraoSi(c); }
  padrao(c: Controle): number { return (this.ehDaJ(c.chave) ? this.e.padroes[c.chave] : undefined) ?? padraoSi(c); }
  alterado(c: Controle): boolean { return this.ehDaJ(c.chave) ? this.e.mudouDoPadrao(c.chave) : this.dev.pendentes.has(c.chave); }

  /** o dono está arrastando um slider: o estado que a batalha devolve não sobrescreve o que ele vê (como na J) */
  arrastar(sim: boolean): void { this.e.arrastando = sim; }

  /** O dono digitou ou arrastou: `humano` na unidade da tela. Só leitura e chave desligada: nada. */
  mudar(c: Controle, humano: number): void {
    const si = siDoCampo(c, humano);
    if (si === undefined || this.desligada(c.chave)) return;
    this.aplicar(c.chave, si);
  }

  /** Volta só esta chave ao padrão (o ↺ da linha e o de "Seu ajuste agora"). */
  voltar(chave: string): void {
    const c = this.controles.find((x) => x.chave === chave);
    if (!c) return;
    if (this.ehDaJ(chave)) this.enviarJ(this.e.voltar([chave])); else this.dev.mudar(chave, padraoSi(c));
  }

  private aplicar(chave: string, si: number): void {
    if (this.ehDaJ(chave)) this.enviarJ([...this.e.mudar(chave, si), pedirEstado()]); else this.dev.mudar(chave, si);
  }

  /** O que mudou fora da J (para o "Seu ajuste agora"): as pendentes do F1 que não são chaves da J. */
  mudancas(): Mudanca[] {
    return this.controles.filter((c) => !this.ehDaJ(c.chave) && this.dev.pendentes.has(c.chave)).map((c) => {
      const u = c.unidade ? ` ${c.unidade}` : '', v = this.valor(c), p = this.padrao(c);
      return { chave: c.chave, nome: c.rotulo, onde: 'Dev' as const, de: `${fmt(p * c.fator)}${u}`, para: `${fmt(v * c.fator)}${u}` };
    });
  }

  /** "Descartar": as chaves do F1 voltam ao catálogo de disco (as da J, ao padrão do preset). */
  descartarTudo(): void {
    const volta: Record<string, number> = {};
    for (const c of this.controles) if (this.dev.pendentes.has(c.chave) && difere(this.valor(c), this.padrao(c))) {
      if (this.ehDaJ(c.chave)) this.enviarJ(this.e.voltar([c.chave])); else volta[c.chave] = padraoSi(c);
    }
    if (Object.keys(volta).length > 0) this.dev.mudarVarios(volta);
  }

  /**
   * claude---(janela-j) O Salvar para tudo o que está alterado. O que é da J (arcade, golpes, rpm) vai pelo Salvar da J, o único que leva os golpes mexidos
   * na janela (`golpesAoPainel`) e respeita a trava do preset; o resto do catálogo vai pelo Salvar do F1. Nenhuma chave vai pelos dois caminhos.
   */
  salvarAlterados(): void {
    // claude---(j-golpes-padrao) como o Salvar do topo: sem a batalha o pedido se perderia (e deixaria a marca do Salvar da J pendurada)
    if (!this.dev.conectada) return this.dev.avisar('não salvou: a batalha não está conectada (abra /src/tools/visao/ no mesmo endereço e aperte J)');
    const daJ = this.e.sliders.some((s) => this.e.mudouDoPadrao(s.chave)), doF1 = [...this.dev.pendentes].filter((k) => !this.ehDaJ(k));
    if (daJ) {
      this.enviarJ([salvar()]);
      // sem resposta em 8 s (a batalha fechou depois de conectar), a marca do pedido sai; o `salvou` de outra origem não vira adoção
      clearTimeout(this.esperaJ);
      this.esperaJ = setTimeout(() => this.e.aoSalvarSemResposta(), 8000);
    }
    if (doF1.length > 0 || !daJ) this.dev.salvar(doF1); // nada alterado: o F1 ainda responde, para a aba dizer algo
  }
}
