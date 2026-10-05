// claude---(impacto-arena)
// A fachada do look de impacto (o padrão da batalha; V troca para os outros looks): junta a reação aos eventos
// (reacao.ts), a câmera viva (camera-viva.ts), as ondas e poças na tela (tela-impacto.ts), as luzes do Palco e o fim
// da rodada (fim-rodada.ts). O main.ts chama `aoEvento` (dentro do nucleo.aoEvento) e `quadro` no lugar do
// controles.update(). Só lê o sim (as poses do tick de render, vfx/poses.ts); nunca escreve nele.
//   Tecla O: liga e desliga a câmera viva (órbita, seguir, abrir). Desligada, a câmera é a fixa de antes e o soco e o
//   tremor continuam. Mouse: arrastar ou girar a roda pausa a câmera viva; ela retoma 3 s depois de soltar, a partir de
//   onde o dono deixou (o ângulo dele fica).

import type * as THREE from 'three';
import type { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { DT } from '../../../sim/mundo.ts';
import type { Rodada } from '../batalha.ts';
import type { Evento } from '../vfx/evento.ts';
import type { LimiaresVfx } from '../vfx/niveis.ts';
import type { Vfx } from '../vfx/vfx.ts';
import { LOOKS } from '../vfx/looks.ts';
import { DIRECOES } from '../vfx/direcoes/index.ts';
import { limiaresDaUrl } from '../vfx/direcoes/ponte.ts';
import { CENTRO, CameraViva } from './camera-viva.ts';
import type { Ponto3 } from './camera-viva.ts';
import { FimRodada } from './fim-rodada.ts';
import { LIMIARES_ARCADE, Reacao } from './reacao.ts';
import { TelaImpacto } from './tela-impacto.ts';
import { GOLPE_MINIMO, golpeDecisivo, inicioDoReplay } from './golpe-final.ts'; // claude---(golpe-final)
import { AnuncioFim, REALCE, fimEpicoNaUrl, textoDoFim } from './fim-epico.ts'; // claude---(fim-epico)

/** índice do look de impacto na tecla V (vfx.ts: os 3 looks antigos e depois as direções) */
export const LOOK_IMPACTO = LOOKS.length + DIRECOES.findIndex((d) => d.sigla === 'D');
/** s parado depois de soltar o mouse até a câmera viva voltar */
export const RETOMA = 3;
/** s do render que quem saiu do estádio ainda conta no enquadramento (o voo até a mesa); depois a câmera volta ao vencedor */
export const SEGUE_SAIDA = 1.2;
/** candela no pico: luz de cada bey (3,5 cm acima dele) e a da poça (2 cm acima do piso) */
const LUZ = { bey: 0.006, alturaBey: 0.035, impacto: 0.004, alturaImpacto: 0.02 } as const;

export interface OpcoesImpacto {
  readonly vfx: Vfx; readonly camera: THREE.PerspectiveCamera; readonly controles: OrbitControls; readonly cena: THREE.Scene;
  readonly limiares: LimiaresVfx;
  /** raio de saída do estádio atual, m */
  readonly raio: () => number;
  /** a câmera fixa de antes (main.ts) */
  readonly enquadrar: () => void;
  /** true = tecla não é para cá (painel digitando, seleção aberta) */
  readonly ocupado: (e: KeyboardEvent) => boolean;
}

export class Impacto {
  viva = true;
  readonly reacao: Reacao;
  readonly cam: CameraViva;
  readonly fim = new FimRodada();
  readonly tela: TelaImpacto;
  private readonly o: OpcoesImpacto;
  private ligado = false;
  private rodada: Rodada | null = null;
  private fimFeito = false;
  private tAnterior = 0;
  private mexendo = false;
  /** s desde que o dono soltou o mouse; Infinity = nunca mexeu */
  private solto = Infinity;
  private retomar = false;
  private fovSoco: number;
  /** tempo do render em que cada bey saiu do estádio (−1 = dentro) */
  private readonly saiu = [-1, -1];
  /** claude---(golpe-final) ?golpeFinal=1: no fim, o render volta ao golpe que decidiu e o repassa na câmera lenta do fim (desligado) */
  private readonly fimEpico = typeof location !== 'undefined' && fimEpicoNaUrl(location.search); // claude---(fim-epico) ?fimEpico=1 (inclui o golpeFinal)
  private readonly golpeFinal = this.fimEpico || (typeof location !== 'undefined' && new URLSearchParams(location.search).get('golpeFinal') === '1');
  readonly anuncio = new AnuncioFim(); // claude---(fim-epico)
  /** claude---(fim-epico) a faixa do resultado (main.ts) espera o anúncio */
  get fimLiberado(): boolean { return !this.fimEpico || !this.ligado || (this.fimFeito ? this.anuncio.liberado : !this.rodada?.resultado); } // o sim já decidiu e o render não chegou: segura

  constructor(o: OpcoesImpacto) {
    this.o = o;
    this.reacao = new Reacao(limiaresDaUrl(typeof location === 'undefined' ? '' : location.search, { ...o.limiares, impulsoBeyBey: LIMIARES_ARCADE }), o.limiares.impulsoBeyBey);
    this.reacao.manga = typeof location !== 'undefined' && new URLSearchParams(location.search).get('manga') === '1';
    this.cam = new CameraViva(o.camera.fov);
    this.fovSoco = o.camera.fov;
    this.tela = new TelaImpacto(o.cena, { corOnda: 0xffffff, corPoca: 0xfff1d6, aditiva: true });
    o.controles.addEventListener('start', () => { this.mexendo = true; });
    o.controles.addEventListener('end', () => { this.mexendo = false; this.solto = 0; this.retomar = true; });
    window.addEventListener('keydown', (e) => {
      if (e.code !== 'KeyO' || e.repeat || o.ocupado(e)) return;
      this.viva = !this.viva;
      if (this.viva) this.retomar = true; else this.restaurar();
    });
  }

  /** Para o aquecimento (vfx/aquecer.ts): as malhas das ondas desenhadas uma vez. */
  preparar(): THREE.Mesh[] { return this.tela.preparar(); }

  /** Cada evento do VFX, no tempo do render (o nucleo.aoEvento do main.ts). */
  aoEvento(ev: Evento): void {
    if (!this.ligado || this.o.vfx.look !== LOOK_IMPACTO) return; // claude---(vfx-astra) sem empilhar reação ao trocar V
    const n = this.o.vfx.nucleo, altura = n.altura ?? ((): number => 0);
    this.reacao.evento(ev, altura);
    const c = this.reacao.tirarClarao(), l = this.reacao.luzes, s = n.sinais;
    if (c.clarao > 0 || c.anime > 0) { s.clarao = Math.max(s.clarao, c.clarao); s.anime = Math.max(s.anime, c.anime); s.lx = l.x; s.ly = l.y; s.lz = l.z; }
  }

  /** Linha do HUD técnico (H). */
  linhaHud(): string { return this.ligado ? `\ncâmera viva (O): ${this.viva ? (this.mexendo || this.solto < RETOMA ? 'pausada pelo mouse' : 'ligada') : 'desligada'}` : ''; }

  /** Um quadro, depois das poses e antes do render. `parada` = pausa ou seleção na frente (a órbita não anda). */
  quadro(dtReal: number, rodada: Rodada, parada: boolean): void {
    const { vfx, camera, controles } = this.o;
    const ligar = vfx.look === LOOK_IMPACTO;
    if (ligar !== this.ligado) { this.ligado = ligar; if (ligar) this.retomar = true; else this.restaurar(); }
    if (rodada !== this.rodada) this.novaRodada(rodada);
    if (!this.ligado) { vfx.antesDeControles(); controles.update(); vfx.depoisDeControles(); return; }
    const tR = vfx.tRender, dtR = Math.max(0, tR - this.tAnterior);
    this.tAnterior = tR;
    this.solto += dtReal;
    this.reacao.passo(dtReal, dtR);
    this.fim.passo(dtReal);
    this.verificarFim(rodada, tR);
    this.anuncio.passo(dtReal, vfx.nucleo.tickRender); // claude---(fim-epico)
    vfx.nucleo.relogio.ritmo = this.fim.ritmo();
    const beys = this.beys(), r = this.reacao, a = r.abalo, palco = vfx.palco;
    palco.escurecer(this.fim.fatorHemi(), this.fim.fatorSol());
    beys.forEach((b, lado) => palco.luzDeBey(lado, b.x, b.y + LUZ.alturaBey, b.z, LUZ.bey * (r.luzes.bey[lado] ?? 0)));
    palco.luzDoImpacto(LUZ.impacto * r.luzes.impacto, r.luzes.x, r.luzes.y + LUZ.alturaImpacto, r.luzes.z);
    this.tela.escrever(r.ondas);
    const aspecto = camera.aspect;
    if (this.viva && !this.mexendo && this.solto >= RETOMA) {
      if (this.retomar) { this.cam.retomar(camera.position, controles.target, camera.fov); this.retomar = false; }
      this.cam.passo(parada ? 0 : dtReal, this.o.raio(), beys.filter((b) => b.visivel), a.soco, aspecto, beys.some((b) => b.visivel && b.fora));
      camera.position.set(this.cam.pos.x, this.cam.pos.y, this.cam.pos.z);
      controles.target.set(this.cam.foco.x, this.cam.foco.y, this.cam.foco.z);
      this.definirFov(this.cam.fov);
    } else {
      this.fovSoco += (this.cam.fovBase - 3.6 * a.soco - this.fovSoco) * (1 - Math.exp(-9 * dtReal));
      this.definirFov(this.fovSoco);
    }
    controles.update(); // o lookAt do update desfaz o roll do quadro anterior
    camera.rotateZ(a.roll());
    camera.rotateX(a.pitch());
  }

  private novaRodada(rodada: Rodada): void {
    this.rodada = rodada;
    this.fimFeito = false;
    this.tAnterior = 0;
    this.saiu.fill(-1);
    this.reacao.novaRodada();
    this.reacao.R = this.o.raio();
    this.fim.limpar();
    this.anuncio.limpar(); // claude---(fim-epico)
    this.o.vfx.nucleo.relogio.ritmo = null;
    if (this.ligado && this.viva && !this.mexendo) { this.cam.entrar(this.o.raio(), this.o.camera.aspect); this.retomar = false; }
  }

  /** Fim da rodada quando o RENDER chega no tick do resultado (na câmera lenta o sim já está ~1 s na frente). */
  private verificarFim(rodada: Rodada, tR: number): void {
    const res = rodada.resultado;
    if (!res || this.fimFeito || tR + 1e-9 < res.tick * DT) return;
    this.fimFeito = true;
    const perdedor = res.vencedor === null ? null : this.beys()[1 - res.vencedor];
    this.reacao.fim(perdedor ? { x: perdedor.px, y: perdedor.py, z: perdedor.pz } : null);
    const golpe = this.golpeFinal ? golpeDecisivo(rodada.fatos, res.tick, GOLPE_MINIMO) : null; // claude---(golpe-final)
    const realce = golpe !== null && this.fimEpico ? { tick: golpe, minimo: REALCE } : undefined; // claude---(fim-epico) o golpe que decidiu volta como fortíssimo
    if (golpe !== null && this.o.vfx.nucleo.rebobinar(inicioDoReplay(golpe), realce)) this.tAnterior = this.o.vfx.nucleo.relogio.tRender;
    if (this.fimEpico) this.anuncio.armar(res.tick, textoDoFim(rodada));
    this.fim.disparar();
  }

  /** As poses que o render mostra agora (o tick de render), com o fundo da ponta e se o bey entra no enquadramento. */
  private beys(): (Ponto3 & { px: number; py: number; pz: number; visivel: boolean; fora: boolean })[] {
    const n = this.o.vfx.nucleo, d = n.poses.d, R = this.o.raio(), t = n.relogio.tRender, lista = [];
    for (let lado = 0; lado < n.poses.corpos; lado++) {
      const k = n.poses.indice(n.tickRender, lado), x = d[k]!, y = d[k + 1]!, z = d[k + 2]!, fora = Math.hypot(x, z) > 1.05 * R;
      if (!fora) this.saiu[lado] = -1; else if (this.saiu[lado]! < 0) this.saiu[lado] = t;
      // quem saiu conta só durante o voo (como o arena: enquanto a saída é desenhada); parado na mesa, não abre a câmera
      const visivel = n.poses.ultimo >= 0 && y > -0.2 && (!fora || t - this.saiu[lado]! < SEGUE_SAIDA);
      lista.push({ x, y, z, px: d[k + 7]!, py: d[k + 8]!, pz: d[k + 9]!, visivel, fora });
    }
    return lista;
  }

  private definirFov(fov: number): void {
    const c = this.o.camera;
    if (Math.abs(c.fov - fov) > 1e-4) { c.fov = fov; c.updateProjectionMatrix(); }
  }

  /** De volta à câmera fixa de antes (O desligou ou o look mudou). */
  private restaurar(): void {
    const { camera, controles, vfx } = this.o;
    this.definirFov(this.cam.fovBase);
    this.fovSoco = this.cam.fovBase;
    controles.target.set(CENTRO.x, CENTRO.y, CENTRO.z);
    this.o.enquadrar();
    vfx.nucleo.relogio.ritmo = null;
    this.tela.esconder();
    camera.updateProjectionMatrix();
  }
}
