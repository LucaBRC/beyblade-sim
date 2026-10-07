// claude---(leva-efeitos-sons)
// Os efeitos do 3DS (opção `arcade.ds3.efeitos`, desligada): os arquivos de public/vfx/3ds/ batem com o catálogo, as texturas
// que a direção usa existem, o pool e o fade funcionam e, com a opção desligada, a direção só repassa à de baixo (nada muda).
import { existsSync, readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { DIAMETRO_BEY, EFEITOS, NOMES_EFEITO, crescimento, envelope, escalaDe } from '../../src/tools/visao/vfx/ds3/catalogo.ts';
import { lerMtl, lerObj } from '../../src/tools/visao/vfx/ds3/obj.ts';
import { PoolDs3, poolDs3 } from '../../src/tools/visao/vfx/ds3/pool.ts';
import { TEXTURAS_3DS } from '../../src/tools/visao/vfx/ds3/texturas.ts';
import { comEfeitos3ds } from '../../src/tools/visao/vfx/direcoes/ds3.ts';
import { IMPACTO } from '../../src/tools/visao/vfx/direcoes/impacto.ts';
import { DIRECOES } from '../../src/tools/visao/vfx/direcoes/index.ts';
import type { Lance } from '../../src/tools/visao/vfx/direcoes/direcao.ts';
import type { Pincel } from '../../src/tools/visao/vfx/direcoes/pincel.ts';
import { lerOpcoes3ds, opcoes3ds } from '../../src/tools/visao/opcoes-3ds.ts';

const PASTA = new URL('../../public/vfx/3ds/', import.meta.url);
const ler = (arq: string): string => readFileSync(new URL(arq, PASTA), 'utf8');
const pincel = null as unknown as Pincel;
const lance = (s: Partial<Lance> = {}): Lance => (
  { x: 0.05, y: 0.03, z: 0, nx: 1, ny: 0, nz: 0, lado: 0, cor: [1, 0, 0], outra: [0, 0, 1], classe: 'metal', vel: 1.2, vx: 0.8, vz: 0.6, piso: 0.01, ...s }
);

afterEach(() => { opcoes3ds.efeitos = false; opcoes3ds.sons = false; poolDs3.limpar(); });

describe('efeitos do 3DS: arquivos', () => {
  it('os 13 efeitos têm OBJ e MTL em public/vfx/3ds/modelos/ e toda textura citada existe, é PNG e está na lista da direção', () => {
    expect(NOMES_EFEITO).toHaveLength(13);
    const citadas = new Set<string>();
    for (const nome of NOMES_EFEITO) {
      const mtl = lerMtl(ler(`modelos/${nome}.mtl`));
      const blocos = lerObj(ler(`modelos/${nome}.obj`), mtl);
      expect(blocos.length, nome).toBeGreaterThan(0);
      for (const b of blocos) { citadas.add(b.textura); expect(b.idx.length % 3, nome).toBe(0); }
    }
    for (const t of citadas) expect(TEXTURAS_3DS as readonly string[], t).toContain(t);
    for (const t of TEXTURAS_3DS) {
      expect(existsSync(new URL(t, PASTA)), t).toBe(true);
      expect(readFileSync(new URL(t, PASTA)).subarray(1, 4).toString('latin1'), t).toBe('PNG');
    }
    expect([...citadas].sort()).toEqual([...TEXTURAS_3DS].sort()); // nenhuma textura sobrando nem faltando
  });

  it('o diâmetro do catálogo é o da caixa do modelo (medidas.csv: o maior de x e z) e vira 45 mm × fator', () => {
    for (const nome of NOMES_EFEITO) {
      const blocos = lerObj(ler(`modelos/${nome}.obj`), lerMtl(ler(`modelos/${nome}.mtl`)));
      const lim = (eixo: number) => { const v = blocos.flatMap((b) => b.pos.filter((_, i) => i % 3 === eixo)); return Math.max(...v) - Math.min(...v); };
      const d = EFEITOS[nome];
      // sem as malhas Dummy (pontos de referência), a caixa pode ser um pouco menor que a do csv: no máximo 3%
      expect(Math.max(lim(0), lim(2)) / d.diam, nome).toBeGreaterThan(0.97);
      expect(Math.max(lim(0), lim(2)) / d.diam, nome).toBeLessThan(1.001);
      expect(escalaDe(d) * d.diam, nome).toBeCloseTo(DIAMETRO_BEY * d.fator, 12);
    }
  });

  it('o leitor de OBJ separa por textura, ignora material sem textura e triangula', () => {
    const mtl = lerMtl('newmtl a\nmap_Kd x.png\nnewmtl vazio\n');
    const obj = 'o m\nusemtl a\nv 0 0 0\nv 1 0 0\nv 1 1 0\nv 0 1 0\nvt 0 0\nvt 1 0\nvt 1 1\nvt 0 1\nf 1/1 2/2 3/3 4/4\nusemtl vazio\nf 1/1 2/2 3/3\n';
    const b = lerObj(obj, mtl);
    expect(b).toHaveLength(1);
    expect(b[0]!.textura).toBe('x.png');
    expect(b[0]!.idx).toEqual([0, 1, 2, 0, 2, 3]);
    expect(b[0]!.pos).toHaveLength(12);
  });
});

describe('efeitos do 3DS: fade, crescimento e pool', () => {
  it('o fade sobe, segura e desce; antes e depois da vida não há nada; o crescimento vai do começo ao fim', () => {
    for (const nome of NOMES_EFEITO) {
      const d = EFEITOS[nome];
      expect(envelope(d, 0), nome).toBe(0);
      expect(envelope(d, d.vida), nome).toBe(0);
      expect(envelope(d, d.entra + 0.5 * (d.vida - d.entra - d.sai)), nome).toBeCloseTo(d.alfa, 6);
      expect(envelope(d, d.vida - d.sai / 2), nome).toBeLessThan(d.alfa);
      expect(crescimento(d, 0), nome).toBeCloseTo(d.cresce[0], 12);
      expect(crescimento(d, d.vida), nome).toBeCloseTo(d.cresce[1], 12);
      expect(d.entra + d.sai, nome).toBeLessThanOrEqual(d.vida);
    }
  });

  it('o pool tem as vagas do catálogo, toma a do mais velho quando enche, morre no fim da vida e limita a frequência', () => {
    const p = new PoolDs3();
    expect(p.n).toBe(NOMES_EFEITO.reduce((s, n) => s + EFEITOS[n].vagas, 0));
    const vagas = EFEITOS.attack01.vagas;
    const slots = new Set<number>();
    for (let i = 0; i < vagas; i++) { slots.add(p.criar('attack01', { x: i, y: 0, z: 0 })); p.atualizar(0.01); }
    expect(slots.size).toBe(vagas);
    expect(p.vivos()).toBe(vagas);
    const tomada = p.criar('attack01', { x: 9, y: 0, z: 0 }); // cheio: toma a do mais velho (a primeira)
    expect(tomada).toBe([...slots][0]);
    expect(p.x[tomada]).toBe(9);
    expect(p.idade[tomada]).toBe(0);
    p.atualizar(EFEITOS.attack01.vida + 0.1);
    expect(p.vivos()).toBe(0);
    expect(p.liberar('wind01', 0, 0.5)).toBe(true);
    expect(p.liberar('wind01', 0, 0.5)).toBe(false); // ainda dentro do intervalo
    expect(p.liberar('wind01', 1, 0.5)).toBe(true); // o outro bey tem o relógio dele
    p.atualizar(0.6);
    expect(p.liberar('wind01', 0, 0.5)).toBe(true);
    const antes = p.relogio;
    p.atualizar(0); // pausado: nada anda
    expect(p.relogio).toBe(antes);
  });
});

describe('direção "impacto + 3DS": desligada nada muda', () => {
  const D = comEfeitos3ds(IMPACTO);

  // claude---(vfx-bonitos) o título e a contagem por invariante (pedido da Lâmina): o 3DS não põe entrada no V, qualquer que seja o tamanho da lista
  it('o 3DS não acrescenta entrada na tecla V (um só D, siglas sem repetir) e a envolvida tem a mesma sigla e o mesmo palco', () => {
    expect(DIRECOES[0]).toBe(IMPACTO);
    expect(DIRECOES.filter((d) => d.sigla === 'D')).toHaveLength(1);
    expect(new Set(DIRECOES.map((d) => d.sigla)).size).toBe(DIRECOES.length);
    expect(D.sigla).toBe(IMPACTO.sigla);
    expect(D.palco).toBe(IMPACTO.palco);
    expect(D.fita).toBe(IMPACTO.fita);
    expect(D.nome).toBe(IMPACTO.nome);
  });

  it('desligada não pede efeito nenhum em nenhum gatilho e devolve o mesmo tremor da de baixo', () => {
    const l = lance();
    for (let n = 0; n <= 4; n++) expect(D.choque(pincel, l, n as 0), `choque ${n}`).toBe(IMPACTO.choque(pincel, l, n as 0));
    D.atrito(pincel, l, 0.005); D.parede(pincel, l, 3, 0); D.parede(pincel, l, 1, 0.005); D.poeira(pincel, l, 0.005);
    D.voo(pincel, l, 1, 0.016); D.pouso(pincel, l); D.ringOut(pincel, l); D.parou(pincel, l);
    expect(poolDs3.vivos()).toBe(0);
  });

  it('ligada, cada gatilho pede o efeito do plano: faíscas, onda de choque, aura, vento, rastro', () => {
    opcoes3ds.efeitos = true;
    const vivos = (): string[] => poolDs3.nome.filter((_, i) => poolDs3.vivo[i] === 1);
    D.choque(pincel, lance(), 0);
    expect(vivos()).toEqual([]); // o toque não enfeita
    D.choque(pincel, lance(), 1); expect(vivos()).toEqual(['attack01']);
    poolDs3.limpar(); D.choque(pincel, lance({ classe: 'borracha' }), 2); expect(vivos()).toEqual([]); // borracha não solta faísca
    poolDs3.limpar(); D.choque(pincel, lance(), 3);
    expect(vivos()).toEqual(expect.arrayContaining(['attack03', 'impact01', 'red', 'blue']));
    poolDs3.limpar(); D.choque(pincel, lance({ lado: 1 }), 4);
    expect(vivos()).toEqual(expect.arrayContaining(['attack03', 'impact02', 'gold', 'red'])); // o dourado no lado que bateu, a aura do outro (vermelho)
    poolDs3.limpar(); D.ringOut(pincel, lance()); expect(vivos()).toEqual(expect.arrayContaining(['impact03', 'attack03', 'gold']));
    poolDs3.limpar(); D.poeira(pincel, lance({ vel: 1.2 }), 0.005); expect(vivos()).toEqual(expect.arrayContaining(['wind01', 'boost01']));
    poolDs3.limpar(); D.voo(pincel, lance(), 1, 0.016); expect(vivos()).toEqual(['boost01']);
    poolDs3.limpar(); D.pouso(pincel, lance()); expect(vivos()).toEqual(expect.arrayContaining(['wind03', 'red']));
    poolDs3.limpar(); D.parede(pincel, lance(), 3, 0); expect(vivos()).toEqual(expect.arrayContaining(['attack01', 'wind02']));
  });

  it('o rastro aponta para trás do bey e a aura acompanha a pose', () => {
    opcoes3ds.efeitos = true;
    D.voo(pincel, lance({ vx: 1, vz: 0 }), 1, 0.016);
    const i = poolDs3.nome.indexOf('boost01');
    expect(Math.sin(poolDs3.yaw[i]!)).toBeCloseTo(-1, 5); // +Z do modelo aponta para -x, contra a velocidade
    D.pouso(pincel, lance({ lado: 1 }));
    const a = poolDs3.nome.indexOf('blue');
    expect(poolDs3.segue[a]).toBe(1);
  });

  it('a opção liga pelo valor do painel (>= 0,5) ou pela URL, e começa desligada', () => {
    expect(opcoes3ds).toEqual({ efeitos: false, sons: false });
    const alvo = { efeitos: true, sons: true };
    lerOpcoes3ds(() => undefined, new URLSearchParams(''), alvo);
    expect(alvo).toEqual({ efeitos: false, sons: false });
    lerOpcoes3ds((k) => (k === 'arcade.ds3.efeitos' ? 1 : 0), new URLSearchParams(''), alvo);
    expect(alvo).toEqual({ efeitos: true, sons: false });
    lerOpcoes3ds(() => 0, new URLSearchParams('?sons3ds=1'), alvo);
    expect(alvo).toEqual({ efeitos: false, sons: true });
  });
});
