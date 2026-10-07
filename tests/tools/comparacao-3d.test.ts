// claude---(comparacao-3d)
// A comparação do Tab com cada bey de lado em 3D (glb real): toggle `arcade.selecao.comparacao3d` DESLIGADO por padrão (data/, catálogo, Em teste da J,
// vale em todo preset do canal); a URL ganha; o enquadramento é conta pura; e o CICLO da vista é testado por comportamento, sem WebGL nem DOM de verdade:
// abrir, fechar e reabrir rápido com resposta atrasada (geração), e uma carga por glb dividida entre o topo e a comparação (um `Modelos` só).
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { comparacao3dLigada, CHAVE_COMPARACAO_3D } from '../../src/content/selecao-ligada.ts';
import { listarParametros } from '../../src/content/parametros.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { EM_TESTE } from '../../src/tools/painel-arcade/em-teste.ts';
import { vaiAoF1 } from '../../src/tools/visao/canal-arcade-tipos.ts';
import { Modelos } from '../../src/tools/visao/modelos-batalha.ts';
import { Vista3dDaComparacao } from '../../src/tools/visao/selecao/comparacao-3d.ts';
import { distanciaDaCamera, GIRO_DE_LADO, GIRO_DO_TOPO, raioEmTornoDoEixo, VistaGiro } from '../../src/tools/visao/selecao/c/giro-vista.ts';
import type { FonteDeLado } from '../../src/tools/visao/selecao/c/giro-vista.ts';
import { comparacao3dDaSelecao } from '../../src/tools/visao/selecao/criar-tela.ts';

const dados = await carregarDadosNode();

describe('toggle arcade.selecao.comparacao3d', () => {
  it('desligado no data/; liga com 1; sem o grupo em data/, desligado', () => {
    expect(comparacao3dLigada(dados)).toBe(false);
    expect(comparacao3dLigada({ ...dados, tuning: { ...dados.tuning, [CHAVE_COMPARACAO_3D]: 1 } })).toBe(true);
    expect(comparacao3dLigada({ ...dados, arcade: null })).toBe(false);
  });

  it('está no catálogo (bloco arcade, valor 0, usado), no Em teste (visual, liga com 1) e vai ao F1 em todo preset', () => {
    expect(listarParametros(dados).find((p) => p.chave === CHAVE_COMPARACAO_3D)).toMatchObject({ bloco: 'arcade', valor: 0, usada: true });
    expect(EM_TESTE.find((i) => i.chave === CHAVE_COMPARACAO_3D)).toMatchObject({ grupo: 'visual', ligar: 1 });
    expect(vaiAoF1(CHAVE_COMPARACAO_3D)).toBe(true);
  });

  it('a seleção lê o F1/J (≥ 0,5) e a URL ganha (?comparacao3d=1 liga, =0 desliga); sem nada, desligada', () => {
    const sem = new URLSearchParams('');
    expect(comparacao3dDaSelecao(() => undefined, sem)).toBe(false);
    expect(comparacao3dDaSelecao(() => 1, sem)).toBe(true);
    expect(comparacao3dDaSelecao(() => 0, sem)).toBe(false);
    expect(comparacao3dDaSelecao(() => 0, new URLSearchParams('comparacao3d=1'))).toBe(true);
    expect(comparacao3dDaSelecao(() => 1, new URLSearchParams('comparacao3d=0'))).toBe(false);
  });
});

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
    const semRaio = distanciaDaCamera({ rx: 0.024, rz: 0.024, altura: 0.02 }, GIRO_DE_LADO, GIRO_DE_LADO.largura / GIRO_DE_LADO.altura);
    const comRaio = distanciaDaCamera({ rx: 0.024, rz: 0.024, altura: 0.02, raio: 0.024 }, GIRO_DE_LADO, GIRO_DE_LADO.largura / GIRO_DE_LADO.altura);
    expect(comRaio).toBeLessThan(semRaio);
  });

  it('é de lado (elevação leve) e lento, com o canvas na proporção da célula da foto', () => {
    expect(GIRO_DE_LADO.elevacaoGraus).toBeGreaterThan(0);
    expect(GIRO_DE_LADO.elevacaoGraus).toBeLessThanOrEqual(20);
    expect(GIRO_DE_LADO.segundosPorVolta).toBeGreaterThanOrEqual(12);
    expect(aspectoLado).toBeCloseTo(670 / 140, 1);
  });
});

// ---- o ciclo da vista (sem WebGL e sem DOM: um "documento" mínimo e uma fonte falsa) ----
class Classes {
  readonly s = new Set<string>();
  contains(n: string): boolean { return this.s.has(n); }
  remove(n: string): void { this.s.delete(n); }
  toggle(n: string, on?: boolean): boolean { const v = on ?? !this.s.has(n); if (v) this.s.add(n); else this.s.delete(n); return v; }
}
class No { readonly classList = new Classes(); readonly filhos: unknown[] = []; append(x: unknown): void { this.filhos.push(x); } }
class Raiz {
  readonly classList = new Classes();
  readonly f = [new No(), new No()] as const;
  querySelector(sel: string): No | null { const m = /^\.f([12])$/.exec(sel); return m ? this.f[Number(m[1]) - 1]! : null; }
}
const comoHtml = (r: Raiz): HTMLElement => r as unknown as HTMLElement;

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

describe('uma carga por glb, dividida entre o topo e a comparação', () => {
  const cena = (): THREE.Group => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.04))); return g; };
  const canvasFalso = (): HTMLCanvasElement => ({ width: 0, height: 0, getContext: () => null }) as unknown as HTMLCanvasElement;
  const carregadorFalso = () => {
    const cargas = new Map<string, number>();
    return { cargas, loadAsync: (url: string) => { cargas.set(url, (cargas.get(url) ?? 0) + 1); return Promise.resolve({ scene: cena() }); } };
  };
  const esperar = (): Promise<void> => new Promise((ok) => setTimeout(ok, 0));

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

describe('CSS do modo 3D', () => {
  it('só vale sob .c3d e a imagem só some com .tem3d', () => {
    const css = readFileSync(new URL('../../src/tools/visao/selecao/c/rodape-c.css', import.meta.url), 'utf8');
    expect(css).toMatch(/\.sel-c \.comp\.c3d \.fotos div \{[^}]*height:\s*140px/);
    expect(css).toMatch(/\.fotos canvas \{ display:none;/);
    expect(css).toMatch(/\.fotos \.tem3d img \{ display:none; \}/);
  });
});
