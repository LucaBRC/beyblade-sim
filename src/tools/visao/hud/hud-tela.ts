// claude---(selecao-hud)
// O HUD novo da batalha (mockup extra-hud): barras de giro, placar em losangos (só com modo de partida; hoje só a
// rodada), tempo, feed de eventos, chamada de impacto com limite de frequência e atalhos. Lê a rodada; não escreve nela.
import type { TipoBey } from '../../../content/tipos.ts';
import type { Placar } from '../../../game/placar.ts';
import type { EstadoControles } from '../../../game/controles-tipos.ts'; // claude---(vfx-astra)
import { DT } from '../../../sim/mundo.ts';
import type { Rodada } from '../batalha.ts';
import { acaoDoR, fimDaSerie } from '../serie-visao.ts'; // claude---(batalha-serie-relogio)
import type { DaSerie } from '../serie-visao.ts'; // claude---(batalha-serie-relogio)
import { el, texto } from '../selecao/dom.ts';
import type { LimiaresVfx } from '../vfx/niveis.ts';
import { BarraLado } from './barra-lado.ts';
import { EnergiaLado } from './energia.ts'; // claude---(controles-manuais)
import { LimiteChamada } from './chamada.ts';
import { LeitorDeFatos } from './eventos.ts';
import type { EventoHud } from './eventos.ts';

export interface QuadroHud {
  readonly rodada: Rodada;
  readonly metal?: { ativo: boolean; tick: number; vencedor: boolean; estado?: EstadoControles | null }; // claude---(vfx-astra)
  readonly segura?: boolean; // claude---(fim-epico) o fim épico ainda no replay: o resultado e os eventos esperam o render (como no metal)
  /** nome do modo (K) de cada lado; '' sem modos */
  readonly modos: readonly [string, string];
  readonly estadio: string;
  /** número da rodada com este par */
  readonly numero: number;
  /** placar da partida; null = sem modo de partida (o centro mostra só a rodada) */
  readonly placar: Placar | null;
  readonly pontosParaVencer: number;
  readonly pausado: boolean;
  readonly lento: boolean;
  /** claude---(preset-realista) o preset que vale nesta rodada (ARCADE, REALISTA, FÍSICA PURA); ausente = não mostra */
  readonly preset?: string;
  readonly look?: string; // claude---(vfx-gemini-a) claude---(vfx-gemini-b)
  /** claude---(batalha-serie-relogio) a série ao vivo (arcade.partida.serie); ausente = uma rodada, R relança */
  readonly serie?: DaSerie | null;
}

const LADO = ['VERMELHO', 'AZUL'] as const;
const FEED_MAX = 4;
const FIM: Readonly<Record<string, string>> = { 'ring-out': 'ring out', 'sleep-out': 'sleep out', empate: 'empate', tempo: 'relógio' }; // claude---(batalha-serie-relogio)

export class HudNovo {
  readonly raiz: HTMLDivElement;
  private readonly barras: [BarraLado, BarraLado] = [new BarraLado(0), new BarraLado(1)];
  private readonly energia: [EnergiaLado, EnergiaLado] = [new EnergiaLado(0), new EnergiaLado(1)]; // claude---(controles-manuais) a barra dos golpes manuais
  private readonly pips: HTMLDivElement;
  private readonly tempo: HTMLDivElement;
  private readonly relogio: HTMLSpanElement;
  private readonly sub: HTMLElement;
  private readonly fim: HTMLDivElement;
  private readonly feed: HTMLDivElement;
  private readonly call: HTMLDivElement;
  private readonly rodl: HTMLDivElement;
  private readonly leitor: LeitorDeFatos;
  private readonly chamada = new LimiteChamada();
  private eventos: { e: EventoHud; classe: string }[] = [];
  private fimVisto = false;
  private chavePips = '';
  private lookAtual = ''; // claude---(vfx-gemini-a) claude---(vfx-gemini-b)
  private ultimaPalavra = ''; // claude---(vfx-gemini-b)

  constructor(limiares: LimiaresVfx) {
    this.leitor = new LeitorDeFatos(limiares);
    this.raiz = el('div');
    this.raiz.id = 'hud-novo';
    const topo = el('div', 'topo');
    const mid = el('div', 'mid');
    this.pips = el('div', 'pips');
    this.tempo = el('div', 'tempo');
    this.sub = el('small');
    this.relogio = el('span');
    this.tempo.append(this.relogio, this.sub);
    this.fim = el('div', 'fim');
    mid.append(this.pips, this.tempo, this.fim);
    this.barras.forEach((b, lado) => b.raiz.append(this.energia[lado]!.raiz)); // claude---(controles-manuais)
    topo.append(this.barras[0].raiz, mid, this.barras[1].raiz);
    this.feed = el('div', 'feed');
    this.call = el('div', 'call');
    this.rodl = el('div', 'rodl');
    const rodr = el('div', 'rodr');
    rodr.innerHTML = '<kbd>Espaço</kbd> pausa <kbd>R</kbd> relança <kbd>L</kbd> lento <kbd>J</kbd> ajustes <kbd>B</kbd> Arcade/Realista/Custom <kbd>S</kbd> seleção <kbd>C</kbd> depuração <kbd>H</kbd> mais atalhos <kbd>F9</kbd> salva a rodada <span class="golpes">· golpes <kbd>Z</kbd> <kbd>X</kbd> <kbd>D</kbd> / <kbd>Num 1</kbd> <kbd>2</kbd> <kbd>3</kbd> · <kbd>Y</kbd> CPU</span>'; // claude---(preset-realista) B claude---(controles-manuais) os golpes
    this.raiz.append(topo, this.feed, this.call, this.rodl, rodr);
  }

  /** Rodada nova: nomes, marcas, feed e chamada recomeçam (o resultado da anterior fica apagado no feed). */
  novaRodada(r: Rodada, tipos: readonly [TipoBey | null, TipoBey | null]): void {
    r.specs.forEach((s, lado) => this.barras[lado as 0 | 1].novaRodada(s, tipos[lado] ?? null));
    this.energia.forEach((e) => e.novaRodada(r.controle?.controles.custos ?? null)); // claude---(controles-manuais) sem golpes, some
    this.leitor.reiniciar();
    this.chamada.novaRodada();
    this.eventos = this.eventos.filter((x) => x.classe === 'fimr').slice(0, 1);
    this.fimVisto = false;
    this.call.classList.remove('on', 'fp'); // claude---(vfx-gemini-b)
    this.desenharFeed();
  }

  quadro(q: QuadroHud): void {
    const { rodada: r } = q;
    this.lookAtual = q.look ?? ''; // claude---(vfx-gemini-b)
    r.mundo.corpos.forEach((c, lado) => this.barras[lado as 0 | 1].quadro(c, q.modos[lado as 0 | 1], r.mundo.tick));
    this.desenharPips(q);
    const ctl = r.controle?.controles; // claude---(controles-manuais)
    this.raiz.classList.toggle('com-golpes', ctl !== undefined);
    // claude---(vfx-astra) fases do selo sincronizadas com os arcos; a barra continua lendo o controle.
    const atual = ctl?.ver(), mostrado = q.metal?.ativo ? q.metal.estado : atual;
    const estado = atual ? { ...atual, fase: mostrado?.fase ?? [null, null] as const, golpe: mostrado?.golpe ?? [null, null] as const } : null;
    this.energia.forEach((e) => e.quadro(estado, ctl?.custos ?? null, q.metal?.ativo ? q.metal.tick : r.mundo.tick, r.mundo.dt));
    const t = r.mundo.tick * DT;
    texto(this.relogio, `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`);
    texto(this.sub, [r.velocidade && r.velocidade !== 1 ? `×${r.velocidade.toFixed(2).replace('.', ',')}` : '', q.estadio,
      q.pausado ? 'PAUSA' : '', q.lento ? '×0,1' : '', q.preset ?? ''].filter(Boolean).join(' · ')); // claude---(preset-realista) o preset, discreto
    // claude---(vfx-astra) chamada vem do MESMO evento/nível que desenhou o efeito.
    this.raiz.classList.toggle('metal-ativo', q.metal?.ativo ?? false);
    this.lookAtual = q.look ?? ''; // claude---(vfx-gemini-a)
    const cmf = this.lookAtual === 'Corte Metal Fight';
    const novos = this.leitor.novos(r.fatos, q.metal?.ativo || q.segura ? q.metal?.tick ?? Infinity : Infinity); // claude---(fim-epico) segura
    for (const e of novos) {
      this.eventos.unshift({ e, classe: e.nivel === null ? 'sai' : `n${e.nivel}` });
      if (!q.metal?.ativo && e.nivel !== null && this.chamada.pedir(e.t, e.nivel, cmf ? 4 : undefined, cmf ? 3 : undefined)) this.chamar(e, cmf);
    }
    const res = (q.metal?.ativo && !q.metal.vencedor) || q.segura ? null : r.resultado; // claude---(vfx-astra) claude---(fim-epico) segura
    if (res && !this.fimVisto) {
      this.fimVisto = true;
      const quem = q.serie?.fim ? fimDaSerie(q.serie).titulo : res.vencedor === null ? 'EMPATE' : `${LADO[res.vencedor]} VENCE`; // claude---(batalha-serie-relogio)
      const acao = acaoDoR(q.serie ?? null); // claude---(batalha-serie-relogio)
      this.eventos.unshift({ e: { t: res.tick * DT, texto: `Rodada ${q.numero}: ${quem} · ${FIM[res.finalizacao]}`, detalhe: '', nivel: null }, classe: 'fimr' });
      if (cmf && res.finalizacao === 'ring-out') { // claude---(vfx-gemini-a) encenação ring out
        this.fim.innerHTML = `<span class="cmf-fora">PRA FORA!</span><small>${quem} · ${(res.tick * DT).toFixed(1).replace('.', ',')} s · ${acao}</small>`;
      } else if (cmf && res.finalizacao === 'sleep-out') { // claude---(vfx-gemini-a) encenação sleep out
        this.fim.innerHTML = `<span class="cmf-sleep">ACABOU O GIRO</span><small>${quem} · ${(res.tick * DT).toFixed(1).replace('.', ',')} s · ${acao}</small>`;
      } else {
        this.fim.innerHTML = `${quem}<small>${FIM[res.finalizacao]} · ${(res.tick * DT).toFixed(1).replace('.', ',')} s · ${acao} · Shift+R repete</small>`;
      }
    } else if (!res) texto(this.fim, '');
    if (novos.length > 0 || (res && this.eventos[0]?.classe === 'fimr')) this.desenharFeed();
    texto(this.rodl, `semente ${r.semente} · tick ${r.mundo.tick} · Shift+R repete esta rodada`);
  }

  private desenharPips(q: QuadroHud): void {
    const chave = `${q.numero}|${q.placar?.pontos.join(',') ?? '-'}`;
    if (chave === this.chavePips) return;
    this.chavePips = chave;
    const pp = (lado: 0 | 1): string => q.placar === null ? '' : `<div class="pp ${lado === 0 ? 'a' : 'b'}">${Array.from({ length: q.pontosParaVencer },
      (_, i) => `<i class="${i < q.placar!.pontos[lado] ? 'on' : ''}"></i>`).join('')}</div>`;
    this.pips.innerHTML = `${pp(0)}<b>RODADA<br>${q.numero}</b>${pp(1)}`;
  }

  private chamar(e: EventoHud, cmf = false): void { // claude---(vfx-gemini-a)
    if (this.lookAtual === 'Faísca e Poeira' || this.lookAtual === 'Partículas (quarks)') { // claude---(vfx-quarks)
      this.chamarFaiscaPoeira(e);
      return;
    }
    if (cmf) {
      const borracha = e.detalhe.includes('borracha');
      const palavra = borracha ? (e.nivel === 4 ? 'BUM!' : 'TUM!') : (e.nivel === 4 ? 'KRAAAM!' : 'KLANG!');
      const ladoCls = e.lado === 1 ? 'lado-b' : 'lado-a';
      this.call.className = `call cmf ${ladoCls} ${e.nivel === 4 ? 'fortissimo' : 'forte'}`;
      this.call.innerHTML = palavra;
    } else {
      this.call.className = 'call';
      this.call.innerHTML = `${e.nivel === 4 ? 'FORTÍSSIMO!' : 'FORTE!'}<small>CHOQUE ${e.detalhe.toUpperCase()}</small>`;
    }
    this.call.classList.remove('on');
    void this.call.offsetWidth; // reinicia a animação
    this.call.classList.add('on');
  }

  // claude---(vfx-gemini-b) chamada com mais emoção, sem repetir palavra consecutiva
  private chamarFaiscaPoeira(e: EventoHud): void {
    const lista = e.nivel === 4
      ? ['PANCADA!', 'ESTRONDO!', 'DEMOLIÇÃO!', 'COLISÃO BRUTAL!']
      : ['IMPACTO!', 'CRANQUE!', 'BATIDA!', 'GOLPE!'];
    const disponiveis = lista.filter((p) => p !== this.ultimaPalavra);
    const escolhida = disponiveis[Math.floor(Math.abs(Math.sin(e.t * 13.7)) * disponiveis.length)] ?? lista[0]!;
    this.ultimaPalavra = escolhida;

    let sub = e.detalhe.toUpperCase();
    if (e.detalhe.includes('metal')) sub = e.nivel === 4 ? 'INCANDESCÊNCIA TOTAL' : 'METAL EM BRASA';
    else if (e.detalhe.includes('borracha')) sub = e.nivel === 4 ? 'TRAÇÃO MÁXIMA' : 'ATRITO DE BORRACHA';
    else if (e.detalhe) sub = e.nivel === 4 ? 'RUPTURA DE IMPACTO' : 'CONTATO PESADO';

    this.call.innerHTML = `${escolhida}<small>${sub}</small>`;
    this.call.classList.add('fp');
    this.call.classList.remove('on');
    void this.call.offsetWidth;
    this.call.classList.add('on');
  }

  private chaveFeed = '';
  private desenharFeed(): void {
    this.eventos.length = Math.min(this.eventos.length, FEED_MAX);
    const html = this.eventos.map(({ e, classe }) => `<div class="ev ${classe}">${e.texto}${e.detalhe ? ` <em>${e.detalhe}</em>` : ''}
      <small>${e.t.toFixed(1).replace('.', ',')} s</small></div>`).join('');
    if (html !== this.chaveFeed) { this.chaveFeed = html; this.feed.innerHTML = html; }
  }
}
