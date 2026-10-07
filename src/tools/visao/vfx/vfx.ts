// claude---(vfx)
// A camada de VFX da batalha, do lado do three: junta o núcleo (fatos → partículas, relógio do render), as
// camadas instanciadas, o palco do look, o bloom, o tremor e a sobreposição de tela. O render só LÊ os fatos
// e as poses; não escreve no sim. Teclas (ligadas no main): V troca o look, Q a qualidade, I dispara um impacto de teste,
// T (claude---(rastro-visao)) troca a fonte do rastro (centro de massa · ponto da ponta).

import * as THREE from 'three';
import { DT } from '../../../sim/mundo.ts';
import type { Contexto, Rodada } from '../batalha.ts';
import { Rastro } from '../cena.ts';
import type { CamadaInstanciada } from './camada.ts';
import { criarCamadas } from './camadas-vfx.ts'; // claude---(a1-colunas)
import { limparSinais } from './emissor.ts';
import { LOOKS, QUALIDADES } from './looks.ts';
import { NucleoVfx } from './nucleo.ts';
import type { Nivel, LimiaresVfx } from './niveis.ts';
import { NIVEIS } from './niveis.ts';
import { Palco } from './palco.ts';
import { CADA_PONTO, ROTULO, outraFonte, pontoDoRastro } from './rastro-fonte.ts'; // claude---(rastro-visao)
import type { FonteRastro } from './rastro-fonte.ts';
import { PosProcesso } from './posprocesso.ts';
import { Sobreposicao } from './sobreposicao.ts';
import { Tremor } from './tremor.ts';
import { Aura } from './aura.ts'; // claude---(vfx-gemini) claude---(vfx-arquitetura) o comentário veio para a linha (teto de 200)
import { aquecerVfx } from './aquecer.ts'; // claude---(vfx-desempenho)
import { INDICE_PADRAO } from './efeitos-lista.ts'; // claude---(ux-efeitos)
import { DIRECOES } from './direcoes/index.ts'; // claude---(vfx-opus) as direções de arte entram depois dos 3 looks na tecla V
import { PonteDirecoes, lookDe } from './direcoes/ponte.ts';
import { pulsoTela } from './folhas/pulso.ts'; // claude---(vfx-bonitos)
import type { Look } from './looks.ts';

export interface OpcoesVfx {
  readonly cena: THREE.Scene; readonly camera: THREE.PerspectiveCamera; readonly renderer: THREE.WebGLRenderer;
  readonly hemi: THREE.HemisphereLight; readonly sol: THREE.DirectionalLight;
  readonly limiares: LimiaresVfx; readonly cores: readonly number[]; readonly dtContato: number;
}

export class Vfx {
  readonly nucleo: NucleoVfx;
  readonly rastros: Rastro[];
  look = INDICE_PADRAO; aoLook: ((indice: number) => void) | null = null; // claude---(impacto-arena) (ux-efeitos) padrão: impacto (arena); aoLook: o V trocou
  qualidade = 0;
  nivelTeste: Nivel = 0;
  fonte: FonteRastro = 'cm'; // claude---(rastro-visao)
  private readonly o: OpcoesVfx;
  private readonly camadas: CamadaInstanciada[];
  readonly palco: Palco; // claude---(impacto-arena) o impacto mexe nas luzes
  private readonly pos: PosProcesso;
  private readonly tela = new Sobreposicao();
  private readonly tremor = new Tremor();
  private readonly auras: Aura[]; // claude---(vfx-gemini)
  readonly ponte: PonteDirecoes; // claude---(vfx-astra) apresentação compartilha o coordenador do look
  private readonly ponto = new THREE.Vector3();
  private readonly aplicado = new THREE.Vector3();
  private ultimoTickRastro = 0;
  private contexto: Contexto | null = null;

  constructor(o: OpcoesVfx) {
    this.o = o;
    this.nucleo = new NucleoVfx(o.limiares, o.cores, o.dtContato);
    const c = this.nucleo.camadas;
    this.camadas = criarCamadas(c); // claude---(a1-colunas) o material e a geometria de cada camada: camadas-vfx.ts
    this.rastros = o.cores.map((cor) => new Rastro(4000, cor));
    this.palco = new Palco(o.cena, o.hemi, o.sol, o.cores);
    this.pos = new PosProcesso(o.renderer, o.cena, o.camera);
    // claude---(vfx-gemini)
    this.auras = o.cores.map((cor) => new Aura(cor));
    this.ponte = new PonteDirecoes(o.cena, this.nucleo, o.limiares, this.nucleo.emissor.alvo.cores, o.dtContato); // claude---(vfx-opus)
    o.cena.add(...this.camadas.map((x) => x.malha), ...this.rastros.map((r) => r.linha), ...this.auras.map((a) => a.raiz));
    this.aplicarLook();
    this.nucleo.aplicarQualidade(QUALIDADES[0]!);
  }

  novaRodada(rodada: Rodada, ctx: Contexto): void {
    this.contexto = ctx;
    this.nucleo.novaRodada(rodada, ctx);
    this.rastros.forEach((r) => r.limpar());
    this.ultimoTickRastro = 0;
    this.tremor.limpar();
    this.tela.limpar();
    this.ponte.novaRodada(); // claude---(vfx-opus)
    // claude---(vfx-gemini)
    this.auras.forEach((a, lado) => {
      a.sentido = rodada.mundo.corpos[lado]?.spec.sentido ?? 1;
    });
  }

  lookAtual(): Look { const d = DIRECOES[this.look - LOOKS.length]; return d ? lookDe(d) : LOOKS[this.look]!; } // claude---(vfx-gemini-a)

  private aplicarLook(): void {
    const l = this.lookAtual(), q = QUALIDADES[this.qualidade]!, d = this.ponte.ativar(this.look); // claude---(vfx-opus)
    this.nucleo.definirLook(d ? 0 : this.look);
    // claude---(vfx-astra)
    if (d?.sigla === 'M') {
      for (const c of Object.values(this.nucleo.camadas)) c.limpar(); this.tremor.limpar(); this.tela.limpar(); limparSinais(this.nucleo.sinais);
    }
    this.rastros.forEach((r) => { r.linha.visible = !d; }); // claude---(impacto-arena) o impacto também esconde o rastro de linha (depuração: T troca a fonte)
    this.palco.aplicar(l);
    this.pos.configurar(q.bloom ? l.bloom : null);
  }

  proximoLook(): void { this.escolherLook((this.look + 1) % (LOOKS.length + DIRECOES.length)); this.aoLook?.(this.look); } // claude---(vfx-opus) (ux-efeitos)
  escolherLook(i: number): void { if (i !== this.look) { this.look = i; this.aplicarLook(); } } // claude---(ux-efeitos) a J escolhe pelo índice do V

  proximaQualidade(): void {
    this.qualidade = (this.qualidade + 1) % QUALIDADES.length;
    this.nucleo.aplicarQualidade(QUALIDADES[this.qualidade]!);
    this.aplicarLook();
  }

  /** Troca a fonte do rastro (T). Limpa as linhas: a trajetória do CM e a da ponta não se emendam. */
  alternarFonte(): void { // claude---(rastro-visao)
    this.fonte = outraFonte(this.fonte);
    this.rastros.forEach((r) => r.limpar());
  }

  /** Impacto de demonstração no centro do estádio; cada toque sobe um nível (toque → fortíssimo → toque…). */
  testeImpacto(): void {
    const ch = this.contexto?.chao;
    this.nucleo.testeImpacto(this.nivelTeste, 0, (ch ? ch.altura(0, 0) : 0) + 0.003, 0);
    this.nivelTeste = ((this.nivelTeste + 1) % NIVEIS.length) as Nivel;
  }

  /** Depois de `ciclo.quadro`: escreve as camadas, os rastros de linha, o tremor, as luzes e a tela. */
  aposCiclo(dtReal: number, pausado = false): void { // claude---(vfx-astra)
    const n = this.nucleo, s = n.sinais, ch = this.contexto?.chao;
    const altura = (x: number, z: number): number => (ch ? ch.altura(x, z) : 0); // claude---(rastro-visao)
    for (let t = this.ultimoTickRastro + 1; t <= n.tickRender; t++) {
      if (t % CADA_PONTO !== 0) continue; // claude---(rastro-visao) cada ponto é a média da janela (rastro-fonte.ts)
      this.rastros.forEach((r, lado) => {
        const p = pontoDoRastro(n.poses, t, lado, this.fonte, altura);
        if (p) r.adicionar(p.x, p.y, p.z);
      });
    }
    this.ultimoTickRastro = Math.max(this.ultimoTickRastro, n.tickRender);
    for (const c of this.camadas) c.escrever();
    const tremorDirecao = this.ponte.quadro(this.o.camera, window.innerHeight, pausado ? 0 : dtReal); // claude---(vfx-astra)
    this.pos.quadro(pulsoTela, pausado ? 0 : dtReal, this.o.camera); // claude---(vfx-bonitos) onda e bloom do choque (só nos looks marcados)
    if (s.tremor > 0 || tremorDirecao > 0) this.tremor.adicionar(Math.max(s.tremor, tremorDirecao));
    if (s.luz > 0) this.palco.acender(s.luz, s.lx, s.ly, s.lz);
    if (s.clarao > 0 || s.anime > 0) {
      this.ponto.set(s.lx, s.ly, s.lz).project(this.o.camera);
      const w = window.innerWidth, h = window.innerHeight;
      this.tela.disparar(s.clarao, s.anime, (this.ponto.x * 0.5 + 0.5) * w, (0.5 - this.ponto.y * 0.5) * h);
    }
    limparSinais(s);
    this.tremor.passo(dtReal);
    this.palco.passo(dtReal);
    this.tela.passo(dtReal);
    // claude---(vfx-gemini)
    const lookAura = this.lookAtual().aura; // claude---(vfx-opus)
    this.auras.forEach((a, lado) => a.atualizar(dtReal, n.giroNormal[lado] ?? 0, lookAura));
  }

  /** As poses que o render mostra, pelo tempo da sim (o do tick de render, não o do último tick). */
  aplicarPoses(beys: readonly THREE.Group[]): void {
    const n = this.nucleo, d = n.poses.d;
    beys.forEach((b, lado) => {
      const k = n.poses.indice(n.tickRender, lado);
      b.position.set(d[k] as number, d[k + 1] as number, d[k + 2] as number);
      b.quaternion.set(d[k + 3] as number, d[k + 4] as number, d[k + 5] as number, d[k + 6] as number);

      // claude---(vfx-gemini)
      const aura = this.auras[lado];
      if (aura) {
        aura.seguir(b.position, b.quaternion);
      }
    });
  }

  /** Tira o tremor da câmera antes do OrbitControls e põe o deste quadro depois, para ele não derivar. */
  antesDeControles(): void { this.o.camera.position.sub(this.aplicado); this.aplicado.set(0, 0, 0); }
  depoisDeControles(): void {
    this.aplicado.set(this.tremor.dx, this.tremor.dy, this.tremor.dz);
    this.o.camera.position.add(this.aplicado);
  }

  /** claude---(vfx-desempenho) shaders compilados e desenhados uma vez antes do 1º uso (aquecer.ts); com objeto, um glb que chegou */
  aquecer(objeto?: THREE.Object3D): Promise<void> {
    // claude---(vfx-opus)
    return aquecerVfx(this.o, this.pos, [...this.camadas.map((c) => c.malha), ...this.auras.map((a) => a.malha), ...this.ponte.tela.preparar()], objeto);
  }

  render(): void { this.pos.render(); }
  redimensionar(w: number, h: number): void { this.pos.redimensionar(w, h); }

  /** Linha do HUD: look, qualidade, partículas vivas e hitstop. */
  rotulo(): string {
    const c = this.nucleo.camadas, vivas = c.faiscas.n + c.brilhos.n + c.aneis.n + c.fumacas.n;
    const atraso = Math.max(0, this.nucleo.poses.ultimo * DT - this.nucleo.relogio.tRender);
    return `look ${this.lookAtual().nome} (V) · rastro ${ROTULO[this.fonte]} (T) · qualidade ${QUALIDADES[this.qualidade]!.nome} (Q) · ${vivas} partículas · ` +
      `próximo impacto de teste (I): ${NIVEIS[this.nivelTeste]}${
        this.nucleo.relogio.congelado > 0 ? ' · HITSTOP' : atraso > 0.001 ? ` · render ${(atraso * 1000).toFixed(0)} ms atrás` : ''
      }`;
  }

  /** Marca dos choques de depuração no tempo do render (depuracao.ts). */
  get tRender(): number { return this.nucleo.relogio.tRender; } get lookNome(): string { return this.lookAtual().nome; } // claude---(vfx-gemini-b)
}
