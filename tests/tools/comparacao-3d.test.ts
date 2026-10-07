// claude---(comparacao-3d)
// A comparação do Tab com cada bey de lado em 3D (glb real): toggle `arcade.selecao.comparacao3d` DESLIGADO por padrão (data/, catálogo, Em teste da J,
// vale em todo preset do canal); a URL ganha; o enquadramento de lado é uma conta pura (sem GPU); desligado, a comparação não cria cena nem canvas.
// O Vitest não tem DOM nem WebGL: o que mexe no DOM é lido do código, e o resto foi conferido no navegador (Portal).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { comparacao3dLigada, CHAVE_COMPARACAO_3D } from '../../src/content/selecao-ligada.ts';
import { listarParametros } from '../../src/content/parametros.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { EM_TESTE } from '../../src/tools/painel-arcade/em-teste.ts';
import { vaiAoF1 } from '../../src/tools/visao/canal-arcade-tipos.ts';
import { distanciaDaCamera, GIRO_DE_LADO, GIRO_DO_TOPO } from '../../src/tools/visao/selecao/c/giro-3d.ts';
import { comparacao3dDaSelecao } from '../../src/tools/visao/selecao/criar-tela.ts';

const dados = await carregarDadosNode();
const fonte = (rel: string): string => readFileSync(new URL('../../src/tools/visao/selecao/' + rel, import.meta.url), 'utf8');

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
  const bey = { rx: 0.024, rz: 0.024, altura: 0.036 }; // ~ uma roda de 4,8 cm e 3,6 cm de altura
  const aspectoLado = GIRO_DE_LADO.largura / GIRO_DE_LADO.altura;

  it('o painel do topo segue com a esfera de sempre (mesma conta de antes)', () => {
    const r = Math.sqrt(0.024 ** 2 * 2 + 0.018 ** 2);
    expect(distanciaDaCamera(bey, GIRO_DO_TOPO, 1)).toBeCloseTo((r / Math.sin((15 * Math.PI) / 180)) * 1.1, 9);
    expect(GIRO_DO_TOPO).toMatchObject({ elevacaoGraus: 35, segundosPorVolta: 12, largura: 480, altura: 480, enquadrar: 'esfera' });
  });

  it('de lado: o bey cabe na vertical e na horizontal do canvas, e fica mais perto que na esfera', () => {
    const d = distanciaDaCamera(bey, GIRO_DE_LADO, aspectoLado);
    const tanV = Math.tan((15 * Math.PI) / 180), e = (GIRO_DE_LADO.elevacaoGraus * Math.PI) / 180, r = Math.hypot(bey.rx, bey.rz);
    expect(d).toBeGreaterThan(((bey.altura / 2) * Math.cos(e) + r * Math.sin(e)) / tanV); // não corta em cima nem embaixo
    expect(d).toBeGreaterThan(r / (tanV * aspectoLado)); // nem dos lados
    expect(d).toBeLessThan(distanciaDaCamera(bey, GIRO_DO_TOPO, 1));
  });

  it('é de lado (elevação leve) e lento, com o canvas na proporção da célula da foto', () => {
    expect(GIRO_DE_LADO.elevacaoGraus).toBeGreaterThan(0);
    expect(GIRO_DE_LADO.elevacaoGraus).toBeLessThanOrEqual(20);
    expect(GIRO_DE_LADO.segundosPorVolta).toBeGreaterThanOrEqual(12);
    expect(aspectoLado).toBeCloseTo(670 / 140, 1);
  });
});

describe('fiação (lida do código: sem DOM no Vitest)', () => {
  it('a tela só cria a vista 3D quando recebe o toggle; a comparação solta a GPU ao fechar e refaz a chave', () => {
    expect(fonte('tela-c.ts')).toMatch(/l\.comparacao3d \? new Vista3dDaComparacao\(l\.comparacao3d\) : undefined/);
    const comp = fonte('comparacao.ts');
    expect(comp).toMatch(/if \(!on && this\.vista3d\) \{ this\.vista3d\.fechar\(\); this\.chave = ''; \}/);
    expect(comp).toMatch(/this\.vista3d\?\.aoDesenhar\(this\.raiz, \[a\.id, b\.id\]\)/); // depois do innerHTML: os canvases voltam
    expect(comp.indexOf('this.raiz.innerHTML')).toBeLessThan(comp.indexOf('aoDesenhar('));
  });

  it('desligado, a vista não cria Giro3D nem canvas e tira a classe; o glb que falta mantém a imagem (tem3d só com ok)', () => {
    const v = fonte('comparacao-3d.ts');
    expect(v).toMatch(/if \(!this\.ligada\(\)\) \{ this\.fechar\(\); return; \}/); // antes de qualquer new Giro3D
    expect(v.indexOf('if (!this.ligada())')).toBeLessThan(v.indexOf('new Giro3D'));
    expect(v).toMatch(/m !== null && m\.ok && m\.id === this\.ids\[lado\]/);
    expect(v).toContain('this.giro?.liberar()'); // fechar solta o contexto
  });

  it('o CSS do modo 3D só vale sob .c3d e a imagem só some com .tem3d', () => {
    const css = readFileSync(new URL('../../src/tools/visao/selecao/c/rodape-c.css', import.meta.url), 'utf8');
    expect(css).toMatch(/\.sel-c \.comp\.c3d \.fotos div \{[^}]*height:\s*140px/);
    expect(css).toMatch(/\.fotos canvas \{ display:none;/);
    expect(css).toMatch(/\.fotos \.tem3d img \{ display:none; \}/);
  });
});
