// claude---(impacto-arena)
// A fachada do look de impacto (o padrão da batalha; V troca para os outros looks): junta a reação aos eventos
// (reacao.ts), a câmera viva (camera-viva.ts), as ondas e poças na tela (tela-impacto.ts), as luzes do Palco e o fim
// da rodada (fim-rodada.ts). O main.ts chama `aoEvento` (dentro do nucleo.aoEvento) e `quadro` no lugar do
// controles.update(). Só lê o sim (as poses do tick de render, vfx/poses.ts); nunca escreve nele.
//   Tecla O: liga e desliga a câmera viva (órbita, seguir, abrir). Desligada, a câmera é a fixa de antes e o soco e o
//   tremor continuam. Mouse: arrastar ou girar a roda pausa a câmera viva; ela retoma 3 s depois de soltar, a partir de
//   onde o dono deixou (o ângulo dele fica).
//   claude---(ux-efeitos) a câmera viva é a "câmera orbital" da J (arcade.visual.cameraOrbital, salva): a tecla O e a J mexem no mesmo interruptor.

import type * as THREE from 'three';
import { DT } from '../../../sim/mundo.ts';
import type { Rodada } from '../batalha.ts';
import type { Evento } from '../vfx/evento.ts';
import { LOOKS } from '../vfx/looks.ts';
import { DIRECOES } from '../vfx/direcoes/index.ts';
import { limiaresDaUrl } from '../vfx/direcoes/ponte.ts';
import { CENTRO, CameraViva } from './camera-viva.ts';
import type { Ponto3 } from './camera-viva.ts';
import { FimRodada } from './fim-rodada.ts';
import { LIMIARES_ARCADE, Reacao } from './reacao.ts';
import { TelaImpacto } from './tela-impacto.ts';
import { EsperaFim, fimEpicoNaUrl } from './fim-epico.ts'; // claude---(fim-epico)
import type { OpcoesImpacto } from './opcoes-impacto.ts'; // claude---(a1-colunas)
export type { OpcoesImpacto } from './opcoes-impacto.ts';

/** índice do look de impacto na tecla V (vfx.ts: os 3 looks antigos e depois as direções) */
export const LOOK_IMPACTO = LOOKS.length + DIRECOES.findIndex((d) => d.sigla === 'D');
/** s parado depois de soltar o mouse até a câmera viva voltar */
export const RETOMA = 3;
/** s do render que quem saiu do estádio ainda conta no enquadramento (o voo até a mesa); depois a câmera volta ao vencedor */
export const SEGUE_SAIDA = 1.2;
/** candela no pico: luz de cada bey (3,5 cm acima dele) e a da poça (2 cm acima do piso) */
const LUZ = { bey: 0.006, alturaBey: 0.035, impacto: 0.004, alturaImpacto: 0.02 } as const;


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
  /** claude---(fim-epico) a faixa do resultado espera o fim passar na tela (?fimEpico=0 desliga a espera); claude---(ux-efeitos) sem o replay do golpe */
  private readonly fimEpico = typeof location !== 'undefined' && fimEpicoNaUrl(location.search);
  private orbitalVisto: boolean | null = null; // claude---(ux-efeitos) o último valor do painel: só uma mudança dele manda na câmera (a tecla O, no resto)
  readonly espera = new EsperaFim(); // claude---(fim-epico)
  /** claude---(fim-epico) a faixa do resultado (main.ts) espera o fim passar na tela */
  // o sim já decidiu e o render não chegou: segura
  get fimLiberado(): boolean { return !this.fimEpico || !this.ligado || (this.fimFeito ? this.espera.liberado : !this.rodada?.resultado); }

  constructor(o: OpcoesImpacto) {
    this.o = o;
    this.reacao = new Reacao(
      limiaresDaUrl(typeof location === 'undefined' ? '' : location.search, { ...o.limiares, impulsoBeyBey: LIMIARES_ARCADE }), o.limiares.impulsoBeyBey
    );
    this.reacao.manga = typeof location !== 'undefined' && new URLSearchParams(location.search).get('manga') === '1';
    this.cam = new CameraViva(o.camera.fov);
    this.fovSoco = o.camera.fov;
    this.tela = new TelaImpacto(o.cena, { corOnda: 0xffffff, corPoca: 0xfff1d6, aditiva: true });
    o.controles.addEventListener('start', () => { this.mexendo = true; });
    o.controles.addEventListener('end', () => { this.mexendo = false; this.solto = 0; this.retomar = true; });
    window.addEventListener('keydown', (e) => {
      if (e.code !== 'KeyO' || e.repeat || o.ocupado(e)) return;
      this.definirViva(!this.viva); // claude---(ux-efeitos) a escolha fica no painel (a J mostra e salva)
      this.orbitalVisto = o.cameraOrbital.gravar(this.viva);
    });
  }

  /** claude---(ux-efeitos) liga ou desliga a câmera orbital (a viva): a tecla O e a J chegam aqui; só mexe na câmera quando o look de impacto está ligado */
  private definirViva(v: boolean): void {
    if (v === this.viva) return;
    this.viva = v;
    if (!this.ligado) return;
    if (v) this.retomar = true; else this.restaurar();
  }

  private sincronizarOrbital(): void { // claude---(ux-efeitos) a J mudou o interruptor: a câmera acompanha na hora
    const q = this.o.cameraOrbital.ligada();
    if (q === this.orbitalVisto) return;
    this.orbitalVisto = q;
    this.definirViva(q);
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
  linhaHud(): string {
    return this.ligado ? `\ncâmera viva (O): ${this.viva ? (this.mexendo || this.solto < RETOMA ? 'pausada pelo mouse' : 'ligada') : 'desligada'}` : '';
  }

  /** Um quadro, depois das poses e antes do render. `parada` = pausa ou seleção na frente (a órbita não anda). */
  quadro(dtReal: number, rodada: Rodada, parada: boolean): void {
    const { vfx, camera, controles } = this.o;
    this.sincronizarOrbital(); // claude---(ux-efeitos)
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
    this.espera.passo(dtReal, vfx.nucleo.tickRender); // claude---(fim-epico)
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
    this.espera.limpar(); // claude---(fim-epico)
    if (this.ligado && this.viva && !this.mexendo) { this.cam.entrar(this.o.raio(), this.o.camera.aspect); this.retomar = false; }
  }

  /** Fim da rodada quando o RENDER chega no tick do resultado (um pouco depois do sim; claude---(ux-efeitos) sem câmera lenta nem replay do golpe). */
  private verificarFim(rodada: Rodada, tR: number): void {
    const res = rodada.resultado;
    if (!res || this.fimFeito || tR + 1e-9 < res.tick * DT) return;
    this.fimFeito = true;
    const perdedor = res.vencedor === null ? null : this.beys()[1 - res.vencedor];
    this.reacao.fim(perdedor ? { x: perdedor.px, y: perdedor.py, z: perdedor.pz } : null);
    if (this.fimEpico) this.espera.armar(res.tick); // claude---(fim-epico)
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
    const { camera, controles } = this.o;
    this.definirFov(this.cam.fovBase);
    this.fovSoco = this.cam.fovBase;
    controles.target.set(CENTRO.x, CENTRO.y, CENTRO.z);
    this.o.enquadrar();
    this.tela.esconder();
    camera.updateProjectionMatrix();
  }
}
