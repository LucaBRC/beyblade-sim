// claude---(comparacao-3d)
// A comparação do Tab com cada bey de lado em 3D (glb real), testada por COMPORTAMENTO e sem carregar data/ (o toggle no catálogo está em
// selecao-opcoes-catalogo.test.ts): o enquadramento é conta pura; o ciclo da vista (abrir, fechar, reabrir rápido, resposta atrasada), o adaptador do Giro3D
// (um renderer e um Modelos só, limpa ao fechar o Tab) e a Comparacao (fecha a vista, refaz o HTML quando o toggle liga) rodam sem WebGL, com fábricas e um
// DOM falsos. Cada teste aqui foi feito para matar uma mutação (veja o relatório): a guarda de geração, o `limpar`, o `fechar` no alternar, a chave com `ativa`
// e o Modelos dividido.
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Modelos } from '../../src/tools/visao/modelos-batalha.ts';
import { Comparacao } from '../../src/tools/visao/selecao/comparacao.ts';
import { Vista3dDaComparacao } from '../../src/tools/visao/selecao/comparacao-3d.ts';
import { Giro3D } from '../../src/tools/visao/selecao/c/giro-3d.ts';
import { distanciaDaCamera, GIRO_DE_LADO, GIRO_DO_TOPO, raioEmTornoDoEixo, VistaGiro } from '../../src/tools/visao/selecao/c/giro-vista.ts';
import type { FonteDeLado } from '../../src/tools/visao/selecao/c/giro-vista.ts';
import type { Ficha } from '../../src/tools/visao/selecao/ficha.ts';
import type { Retratos } from '../../src/tools/visao/selecao/retratos.ts';
import { instalarDomFalso, NoFalso } from './dom-falso.ts';

const esperar = (): Promise<void> => new Promise((ok) => setTimeout(ok, 0));
const cena = (): THREE.Group => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.04))); return g; };
const canvasFalso = (): HTMLCanvasElement => new NoFalso('canvas') as unknown as HTMLCanvasElement;
const carregadorFalso = () => {
  const cargas = new Map<string, number>();
  return { cargas, loadAsync: (url: string) => { cargas.set(url, (cargas.get(url) ?? 0) + 1); return Promise.resolve({ scene: cena() }); } };
};

describe('enquadramento da vista de lado (conta pura)', () => {
  const bey = { rx: 0.024, rz: 0.024, altura: 0.036 };
  const aspectoLado = GIRO_DE_LADO.largura / GIRO_DE_LADO.altura;

  it('o painel do topo segue com a esfera de sempre (mesma conta de antes)', () => {
    const r = Math.sqrt(0.024 ** 2 * 2 + 0.018 ** 2);
    expect(distanciaDaCamera(bey, GIRO_DO_TOPO, 1)).toBeCloseTo((r / Math.sin((15 * Math.PI) / 180)) * 1.1, 9);
    expect(GIRO_DO_TOPO).toMatchObject({ elevacaoGraus: 35, segundosPorVolta: 12, largura: 480, altura: 480, enquadrar: 'esfera' });
  });

  it('de lado: o bey cabe na vertical e na horizontal do canvas, e fica mais perto que na esfera', () => {
    const d = distanciaDaCamera(bey, GIRO_DE_LADO, aspectoLado);
    const tanV = Math.tan((15 * Math.PI) / 180), e = (GIRO_DE_LADO.elevacaoGraus * Math.PI) / 180, r = Math.hypot(bey.rx, bey.rz);
    expect(d).toBeGreaterThan(((bey.altura / 2) * Math.cos(e) + r * Math.sin(e)) / tanV);
    expect(d).toBeGreaterThan(r / (tanV * aspectoLado));
    expect(d).toBeLessThan(distanciaDaCamera(bey, GIRO_DO_TOPO, 1));
  });

  it('o raio da roda vem dos vértices (não da diagonal da caixa), e com ele o bey fica mais perto da câmera', () => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.02, 32)));
    expect(raioEmTornoDoEixo(g)).toBeCloseTo(0.024, 4);
    const semRaio = distanciaDaCamera({ rx: 0.024, rz: 0.024, altura: 0.02 }, GIRO_DE_LADO, aspectoLado);
    const comRaio = distanciaDaCamera({ rx: 0.024, rz: 0.024, altura: 0.02, raio: 0.024 }, GIRO_DE_LADO, aspectoLado);
    expect(comRaio).toBeLessThan(semRaio);
  });

  it('é de lado (elevação leve) e lento, com o canvas na proporção da célula da foto', () => {
    expect(GIRO_DE_LADO.elevacaoGraus).toBeGreaterThan(0);
    expect(GIRO_DE_LADO.elevacaoGraus).toBeLessThanOrEqual(20);
    expect(GIRO_DE_LADO.segundosPorVolta).toBeGreaterThanOrEqual(12);
    expect(aspectoLado).toBeCloseTo(670 / 140, 1);
  });
});

// ---- o ciclo da vista (uma fonte falsa e uma raiz mínima) ----
class Raiz extends NoFalso {
  readonly f = [new NoFalso('div'), new NoFalso('div')] as const;
  constructor() { super('div'); }
  override querySelector(sel: string): NoFalso { const m = /^\.f([12])$/.exec(sel); return m ? this.f[Number(m[1]) - 1]! : super.querySelector(sel); }
}
const comoHtml = (r: NoFalso): HTMLElement => r as unknown as HTMLElement;

function fonteFalsa() {
  let escuta: (lado: 0 | 1, id: string, ok: boolean, token: number) => void = () => {};
  const canvases = [{ nome: 'canvas-1P' }, { nome: 'canvas-2P' }] as unknown as FonteDeLado['canvases'];
  const mostrar: Array<[number, string, number]> = [], ativar: boolean[] = [];
  const fonte: FonteDeLado = {
    canvases, escutar: (f) => { escuta = f; }, mostrar: (l, id, t) => { mostrar.push([l, id, t]); }, ativar: (on) => { ativar.push(on); },
  };
  return { fonte, canvases, mostrar, ativar, responder: (l: 0 | 1, id: string, ok: boolean, t: number) => { escuta(l, id, ok, t); } };
}
const tem3d = (r: Raiz): boolean[] => r.f.map((f) => f.classList.contains('tem3d'));

describe('Vista3dDaComparacao: abrir, fechar e reabrir', () => {
  it('desligada: não pede bey, não liga a vista e não marca nada (fechar diz que não estava aberta)', () => {
    const x = fonteFalsa(), v = new Vista3dDaComparacao(() => false, x.fonte), r = new Raiz();
    v.aoDesenhar(comoHtml(r), ['a', 'b']);
    expect([x.mostrar, x.ativar]).toEqual([[], []]);
    expect(r.classList.contains('c3d')).toBe(false);
    expect(r.f.map((f) => f.filhos.length)).toEqual([0, 0]);
    expect(v.fechar()).toBe(false);
  });

  it('ligada: liga a vista uma vez, devolve o canvas de cada lado ao retrato e pede os dois beys; o retrato só some quando o modelo chega', () => {
    const x = fonteFalsa(), v = new Vista3dDaComparacao(() => true, x.fonte), r = new Raiz();
    v.aoDesenhar(comoHtml(r), ['a', 'b']);
    v.aoDesenhar(comoHtml(r), ['a', 'b']); // o HTML foi reescrito (mesma abertura do Tab)
    expect(x.ativar).toEqual([true]);
    expect(r.classList.contains('c3d')).toBe(true);
    expect(r.f[0].filhos.at(-1)).toBe(x.canvases[0]);
    expect(r.f[1].filhos.at(-1)).toBe(x.canvases[1]);
    expect(x.mostrar.slice(0, 2)).toEqual([[0, 'a', 1], [1, 'b', 1]]);
    expect(tem3d(r)).toEqual([false, false]);
    x.responder(0, 'a', true, 1);
    expect(tem3d(r)).toEqual([true, false]);
    x.responder(1, 'b', false, 1); // sem glb: fica a imagem de hoje
    expect(tem3d(r)).toEqual([true, false]);
  });

  it('um glb que chega depois do Tab fechar não põe .tem3d; na reabertura rápida o lado fica com a imagem até o modelo novo chegar', () => {
    const x = fonteFalsa(), v = new Vista3dDaComparacao(() => true, x.fonte), r = new Raiz();
    v.aoDesenhar(comoHtml(r), ['a', 'b']);
    expect(v.fechar()).toBe(true);
    expect(x.ativar).toEqual([true, false]);
    x.responder(0, 'a', true, 1); // atrasado: da abertura que já acabou
    expect(tem3d(r)).toEqual([false, false]);
    v.aoDesenhar(comoHtml(r), ['a', 'b']); // reabre rápido (Tab, Tab)
    expect(x.ativar).toEqual([true, false, true]);
    expect(x.mostrar.slice(-2)).toEqual([[0, 'a', 3], [1, 'b', 3]]); // geração nova: o que a vista esvaziou é pedido de novo
    expect(tem3d(r)).toEqual([false, false]); // o canvas novo ainda está vazio: o retrato fica
    x.responder(1, 'b', true, 1); // a resposta velha chega já na abertura nova
    expect(tem3d(r)).toEqual([false, false]);
    x.responder(0, 'a', true, 3);
    expect(tem3d(r)).toEqual([true, false]);
  });

  it('a resposta de outro bey (o dono já trocou) não conta, e trocar de bey tira o .tem3d até o novo chegar', () => {
    const x = fonteFalsa(), v = new Vista3dDaComparacao(() => true, x.fonte), r = new Raiz();
    v.aoDesenhar(comoHtml(r), ['a', 'b']);
    x.responder(0, 'a', true, 1);
    expect(tem3d(r)).toEqual([true, false]);
    v.aoDesenhar(comoHtml(r), ['c', 'b']);
    expect(x.mostrar.at(-2)).toEqual([0, 'c', 1]);
    expect(tem3d(r)).toEqual([false, false]);
    x.responder(0, 'a', true, 1); // o bey antigo, atrasado
    expect(tem3d(r)).toEqual([false, false]);
    x.responder(0, 'c', true, 1);
    expect(tem3d(r)).toEqual([true, false]);
  });

  it('desligar o toggle com o Tab aberto para a vista e devolve a imagem', () => {
    let ligada = true;
    const x = fonteFalsa(), v = new Vista3dDaComparacao(() => ligada, x.fonte), r = new Raiz();
    v.aoDesenhar(comoHtml(r), ['a', 'b']);
    x.responder(0, 'a', true, 1);
    ligada = false;
    v.aoDesenhar(comoHtml(r), ['a', 'b']);
    expect(x.ativar).toEqual([true, false]);
    expect(r.classList.contains('c3d')).toBe(false);
    expect(tem3d(r)).toEqual([false, false]);
  });
});

describe('VistaGiro com o Modelos: uma carga por glb', () => {
  it('topo e comparação pedem os mesmos beys, o Tab fecha e reabre: cada glb é carregado uma vez só', async () => {
    const c = carregadorFalso(), modelos = new Modelos(null, c as never);
    const topo = new VistaGiro(GIRO_DO_TOPO, true, canvasFalso), lado = new VistaGiro(GIRO_DE_LADO, false, canvasFalso);
    const prontos: string[] = [];
    lado.aoPronto = (l, id, ok, t) => { prontos.push(`${l}:${id}:${ok}:${t}`); };
    topo.mostrar(0, 'a', modelos); topo.mostrar(1, 'b', modelos);
    lado.mostrar(0, 'a', modelos, 1); lado.mostrar(1, 'b', modelos, 1);
    await esperar();
    lado.limpar(); // fechou o Tab
    lado.mostrar(0, 'a', modelos, 2); lado.mostrar(1, 'b', modelos, 2); // reabriu
    await esperar();
    expect([...c.cargas]).toEqual([['/modelos/a.glb', 1], ['/modelos/b.glb', 1]]);
    expect(prontos).toEqual(['0:a:true:1', '1:b:true:1', '0:a:true:2', '1:b:true:2']);
  });

  it('o glb que chega depois de o Tab fechar é ignorado (não avisa ninguém); a reabertura é avisada com o token novo', async () => {
    let soltar: (v: { scene: THREE.Group }) => void = () => {};
    const lento = new Promise<{ scene: THREE.Group }>((ok) => { soltar = ok; });
    const modelos = new Modelos(null, { loadAsync: () => lento } as never);
    const lado = new VistaGiro(GIRO_DE_LADO, true, canvasFalso);
    const prontos: string[] = [];
    lado.aoPronto = (l, id, ok, t) => { prontos.push(`${l}:${id}:${ok}:${t}`); };
    lado.mostrar(0, 'x', modelos, 1);
    lado.limpar(); // o Tab fechou com a carga a caminho
    soltar({ scene: cena() });
    await esperar();
    expect(prontos).toEqual([]);
    lado.mostrar(0, 'x', modelos, 2); // reabriu: o cache do Modelos já tem o glb
    await esperar();
    expect(prontos).toEqual(['0:x:true:2']);
  });

  it('a vista gira o bey pelo tempo, na volta da vista, e aponta a câmera de lado; antes de o modelo chegar devolve null', async () => {
    const modelos = new Modelos(null, carregadorFalso() as never), lado = new VistaGiro(GIRO_DE_LADO, true, canvasFalso);
    const camera = new THREE.PerspectiveCamera();
    expect(lado.posicionar(0, 0, camera)).toBeNull();
    lado.mostrar(0, 'a', modelos, 1);
    await esperar();
    const obj = lado.posicionar(0, GIRO_DE_LADO.segundosPorVolta / 2, camera)!;
    expect(obj.rotation.y).toBeCloseTo(Math.PI, 9);
    expect(camera.aspect).toBeCloseTo(GIRO_DE_LADO.largura / GIRO_DE_LADO.altura, 9);
    expect(camera.position.z).toBeGreaterThan(camera.position.y); // de lado, com a elevação leve
  });
});

describe('Giro3D: o adaptador entre o topo e a comparação (renderer e Modelos de mentira)', () => {
  function giroMontado() {
    const c = carregadorFalso();
    const contagem = { renderers: 0, modelos: 0, dispose: 0, perdeu: 0 };
    const renderer = new Proxy({ domElement: { height: 480 } } as Record<string, unknown>, {
      get: (t, k: string) => (k in t ? t[k]
        : k === 'dispose' ? () => { contagem.dispose++; } : k === 'forceContextLoss' ? () => { contagem.perdeu++; } : () => {}),
      set: (t, k: string, v) => { t[k] = v; return true; },
    });
    const giro = new Giro3D({
      canvas: canvasFalso,
      renderer: () => { contagem.renderers++; return renderer as never; },
      modelos: () => { contagem.modelos++; return new Modelos(null, c as never); },
    });
    const prontos: string[] = [];
    giro.vistaDeLado.escutar((l, id, ok, t) => { prontos.push(`${l}:${id}:${ok}:${t}`); });
    return { c, contagem, giro, prontos };
  }

  it('o topo e a vista de lado usam o MESMO renderer e o MESMO Modelos: um contexto e uma carga por glb', async () => {
    const { c, contagem, giro } = giroMontado();
    giro.mostrar(0, 'a'); giro.mostrar(1, 'b'); // os painéis do topo
    giro.vistaDeLado.ativar(true);
    giro.vistaDeLado.mostrar(0, 'a', 1); giro.vistaDeLado.mostrar(1, 'b', 1); // a comparação do Tab
    await esperar();
    expect([contagem.renderers, contagem.modelos]).toEqual([1, 1]);
    expect([...c.cargas]).toEqual([['/modelos/a.glb', 1], ['/modelos/b.glb', 1]]);
  });

  it('fechar e reabrir o Tab com o mesmo par pede o bey de novo e recebe o token novo (o ativar(false) esvazia a vista)', async () => {
    const { contagem, giro, prontos } = giroMontado();
    giro.vistaDeLado.ativar(true);
    giro.vistaDeLado.mostrar(0, 'a', 1);
    await esperar();
    giro.vistaDeLado.ativar(false); // o Tab fechou
    giro.vistaDeLado.ativar(true); // e reabriu com o mesmo par
    giro.vistaDeLado.mostrar(0, 'a', 2);
    await esperar();
    expect(prontos).toEqual(['0:a:true:1', '0:a:true:2']);
    expect([contagem.renderers, contagem.modelos]).toEqual([1, 1]); // abrir e fechar o Tab não cria nem solta contexto
    expect(contagem.dispose + contagem.perdeu).toBe(0);
  });

  it('descartar a tela solta o contexto uma vez; o que vier depois recria renderer e Modelos e carrega de novo', async () => {
    const { c, contagem, giro, prontos } = giroMontado();
    giro.mostrar(0, 'a');
    giro.vistaDeLado.ativar(true);
    giro.vistaDeLado.mostrar(0, 'a', 1);
    await esperar();
    giro.liberar();
    expect([contagem.dispose, contagem.perdeu]).toEqual([1, 1]);
    giro.vistaDeLado.ativar(true);
    giro.vistaDeLado.mostrar(0, 'a', 2);
    await esperar();
    expect(prontos).toEqual(['0:a:true:1', '0:a:true:2']);
    expect([contagem.renderers, contagem.modelos]).toEqual([2, 2]);
    expect(c.cargas.get('/modelos/a.glb')).toBe(2); // o Modelos novo tem o cache vazio
  });
});

// ---- a Comparacao com a vista 3D (uma Ficha à mão e o DOM falso) ----
const peca = (rotulo: Ficha['pecas'][number]['rotulo']): Ficha['pecas'][number] => ({ rotulo, nome: `${rotulo} x`, massaG: 2 });
const ficha = (id: string): Ficha => ({
  id, nome: id, combo: 'C1', tipo: 'ataque', sentido: 'direita', massaG: 10, alturaDaRodaMm: 12, quatroD: false, modos: [], trocaRpm: [],
  pecas: [peca('face'), peca('clear wheel'), peca('metal wheel'), peca('track'), peca('ponta')],
});
const retratos = { temFoto: () => false, url: () => 'retrato.png' } as unknown as Retratos;

describe('Comparacao com a vista 3D', () => {
  let desfazer = (): void => {};
  beforeAll(() => { desfazer = instalarDomFalso(); });
  afterAll(() => { desfazer(); });

  function comparacaoMontada(ligada: () => boolean) {
    const x = fonteFalsa();
    const comp = new Comparacao([ficha('a'), ficha('b')], new Vista3dDaComparacao(ligada, x.fonte));
    const raiz = (): NoFalso => comp.raiz as unknown as NoFalso;
    const mostrar = (): void => comp.mostrar(ficha('a'), ficha('b'), retratos, ['', '']);
    return { x, comp, raiz, mostrar };
  }

  it('fechar o Tab fecha a vista (para de desenhar e esvazia): o alternar chama o fechar', () => {
    const { x, comp, mostrar } = comparacaoMontada(() => true);
    comp.alternar(true); mostrar();
    expect(x.ativar).toEqual([true]);
    comp.alternar(false);
    expect(x.ativar).toEqual([true, false]);
    expect(comp.aberta).toBe(false);
  });

  it('ligar o toggle entre dois Tabs refaz o HTML e o 3D aparece sem trocar de bey (a chave inclui se a vista está ativa)', () => {
    let ligada = false;
    const { x, comp, raiz, mostrar } = comparacaoMontada(() => ligada);
    comp.alternar(true); mostrar();
    expect(x.ativar).toEqual([]);
    comp.alternar(false);
    ligada = true; // o dono ligou na J
    comp.alternar(true); mostrar(); // o mesmo par
    expect(x.ativar).toEqual([true]);
    expect(raiz().classList.contains('c3d')).toBe(true);
    expect(x.mostrar.map((m) => m[1])).toEqual(['a', 'b']);
  });

  it('com a vista desligada, fechar e reabrir o Tab não refaz o HTML; com ela aberta, refaz (os canvases voltam)', () => {
    let ligada = false;
    const { comp, raiz, mostrar } = comparacaoMontada(() => ligada);
    comp.alternar(true); mostrar(); mostrar();
    expect(raiz().escritas).toBe(1); // a mesma chave: o segundo mostrar sai cedo
    comp.alternar(false); comp.alternar(true); mostrar();
    expect(raiz().escritas).toBe(1); // a vista não estava aberta: a chave fica
    ligada = true;
    comp.alternar(false); comp.alternar(true); mostrar();
    expect(raiz().escritas).toBe(2);
    comp.alternar(false); comp.alternar(true); mostrar();
    expect(raiz().escritas).toBe(3); // a vista estava aberta: o HTML novo recebe os canvases de novo
  });
});

describe('CSS do modo 3D', () => {
  it('só vale sob .c3d e a imagem só some com .tem3d', () => {
    const css = readFileSync(new URL('../../src/tools/visao/selecao/c/rodape-c.css', import.meta.url), 'utf8');
    expect(css).toMatch(/\.sel-c \.comp\.c3d \.fotos div \{[^}]*height:\s*140px/);
    expect(css).toMatch(/\.fotos canvas \{ display:none;/);
    expect(css).toMatch(/\.fotos \.tem3d img \{ display:none; \}/);
  });
});
