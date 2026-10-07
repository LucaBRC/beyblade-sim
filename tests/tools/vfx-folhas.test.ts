// claude---(vfx-bonitos)
// Os looks com folhas animadas (GM Golpe Mangá, EN Choque de Energia): registro, arquivos em public/vfx, o pool das
// folhas, o pulso de tela e a prova de que os looks antigos não ganham passe novo no pós-processamento.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { FOLHAS, NOMES_FOLHA, SIGLAS_FOLHAS, arquivoFolha, quadroDe } from '../../src/tools/visao/vfx/folhas/catalogo.ts';
import { nomesPasses, pedeOnda } from '../../src/tools/visao/vfx/folhas/onda.ts';
import { PoolFolhas, poolFolhas } from '../../src/tools/visao/vfx/folhas/pool.ts';
import { PulsoTela, VIDA_ONDA, pulsoTela } from '../../src/tools/visao/vfx/folhas/pulso.ts';
import { DIRECOES } from '../../src/tools/visao/vfx/direcoes/index.ts';
import { IMPACTO } from '../../src/tools/visao/vfx/direcoes/impacto.ts';
import { MotorDirecoes } from '../../src/tools/visao/vfx/direcoes/motor.ts';
import { TelaDirecoes } from '../../src/tools/visao/vfx/direcoes/tela-direcoes.ts';
import type { Lance } from '../../src/tools/visao/vfx/direcoes/direcao.ts';
import { Particulas } from '../../src/tools/visao/vfx/direcoes/particulas.ts';
import { Pincel } from '../../src/tools/visao/vfx/direcoes/pincel.ts';
import { LOOKS } from '../../src/tools/visao/vfx/looks.ts';
import type { Nivel } from '../../src/tools/visao/vfx/niveis.ts';

const PUBLICO = join(__dirname, '..', '..', 'public');
const NOVAS = DIRECOES.filter((d) => SIGLAS_FOLHAS.has(d.sigla));
const lance = (o: Partial<Lance> = {}): Lance => ({
  x: 0, y: 0.03, z: 0, nx: 1, ny: 0, nz: 0, lado: 0, cor: [1, 0.2, 0.2], outra: [0.2, 0.4, 1], classe: 'metal', vel: 1, vx: 1, vz: 0, piso: 0, ...o,
});
const pincel = (): Pincel => new Pincel(new Particulas(4000), new Particulas(1500), new Particulas(400));

describe('registro dos looks novos', () => {
  it('GM e EN estão no registro, depois do padrão (D continua o primeiro), com siglas e nomes únicos', () => {
    expect(NOVAS.map((d) => d.sigla)).toEqual(['GM', 'EN']);
    expect(DIRECOES[0]!.sigla).toBe('D');
    const siglas = DIRECOES.map((d) => d.sigla), nomes = DIRECOES.map((d) => d.nome);
    expect(new Set(siglas).size).toBe(siglas.length);
    expect(new Set(nomes).size).toBe(nomes.length);
    for (const d of NOVAS) {
      expect(d.nome.trim().length).toBeGreaterThan(3);
      expect(d.titulo.trim().length).toBeGreaterThan(3);
      expect(d.descricao.trim().length).toBeGreaterThan(20);
      expect(d.descricao.length).toBeLessThanOrEqual(150);
    }
    expect(DIRECOES.slice(-2).map((d) => d.sigla)).toEqual(['GM', 'EN']); // no FIM: o valor salvo na J é posicional
  });
  it('cada folha tem a textura e a licença em public/vfx, e a grade cobre os quadros usados', () => {
    for (const n of NOMES_FOLHA) {
      const f = FOLHAS[n], png = join(PUBLICO, arquivoFolha(f));
      expect(existsSync(png), png).toBe(true);
      const b = readFileSync(png); // PNG: largura e altura no IHDR, até 2048 (GTX 1060)
      expect(b.readUInt32BE(16)).toBeLessThanOrEqual(2048); expect(b.readUInt32BE(20)).toBeLessThanOrEqual(2048);
      expect(readFileSync(join(PUBLICO, 'vfx', f.pacote, 'LICENCA.txt'), 'utf8')).toMatch(/CC0/);
      expect(f.primeiro + f.quadros).toBeLessThanOrEqual(f.grade * f.grade);
      expect(quadroDe(f, 0)).toBe(f.primeiro);
      expect(quadroDe(f, 0.9999)).toBe(f.primeiro + f.quadros - 1);
      expect(quadroDe(f, 1.5)).toBe(f.primeiro + f.quadros - 1);
    }
  });
});

describe('pós-processamento: só os looks novos ganham a onda', () => {
  it('os looks antigos (3 LOOKS e as direções de antes) têm os passes de sempre', () => {
    for (const l of LOOKS) expect(nomesPasses(l.bloom)).toEqual(['render', 'bloom', 'saida']);
    for (const d of DIRECOES.filter((x) => !SIGLAS_FOLHAS.has(x.sigla))) {
      expect(pedeOnda(d.palco.bloom), d.sigla).toBe(false);
      expect(nomesPasses(d.palco.bloom)).toEqual(['render', 'bloom', 'saida']);
    }
    expect(nomesPasses(null)).toEqual(['render', 'bloom', 'saida']);
  });
  it('os novos pedem a onda, e uma cópia do bloom deles não pede (a marca é do objeto)', () => {
    for (const d of NOVAS) {
      expect(nomesPasses(d.palco.bloom)).toEqual(['render', 'bloom', 'onda', 'saida']);
      expect(pedeOnda({ ...d.palco.bloom! })).toBe(false);
    }
  });
});

describe('pool das folhas', () => {
  it('emite, envelhece e mata a vencida; cheio, a mais velha dá lugar', () => {
    const p = new PoolFolhas(2);
    p.emitir('golpe', { x: 1, y: 0, z: 0, tam: 0.05, vida: 0.2 });
    p.atualizar(0.1);
    p.emitir('golpe', { x: 2, y: 0, z: 0, tam: 0.05, vida: 0.2 });
    p.emitir('golpe', { x: 3, y: 0, z: 0, tam: 0.05, vida: 0.2 }); // toma o lugar da x = 1 (a mais velha)
    const xs = (): number[] => Array.from({ length: p.lotes.golpe.n }, (_, i) => p.lotes.golpe.d[i * 15]!);
    expect(xs().sort()).toEqual([2, 3]);
    p.atualizar(0.25);
    expect(p.vivas()).toBe(0);
  });
});

describe('pulso de tela', () => {
  it('a onda abre e some em VIDA_ONDA; uma mais fraca não apaga a viva; o bloom cai', () => {
    const p = new PulsoTela();
    p.onda(0, 0, 0, 0.9); p.acender(1);
    p.passo(0.1);
    p.onda(1, 0, 0, 0.2);
    expect(p.x).toBe(0);
    expect(p.brilho).toBeLessThan(0.5);
    p.passo(VIDA_ONDA);
    expect(p.restante()).toBe(0);
    p.onda(1, 0, 0, 0.2);
    expect(p.x).toBe(1);
  });
});

describe('os looks novos crescem com o nível do choque', () => {
  it('mais folhas, mais faíscas, onda só do forte para cima, tremor no teto de 4 mm', () => {
    for (const d of NOVAS) {
      let antes = { folhas: -1, faiscas: -1 };
      for (const n of [1, 2, 3, 4] as Nivel[]) {
        poolFolhas.limpar(); pulsoTela.limpar();
        const p = pincel();
        const tremor = d.choque(p, lance(), n);
        const agora = { folhas: poolFolhas.vivas(), faiscas: p.luz.n };
        expect(tremor).toBeLessThanOrEqual(0.004);
        expect(agora.folhas, `${d.sigla} ${n}`).toBeGreaterThanOrEqual(antes.folhas);
        expect(agora.faiscas, `${d.sigla} ${n}`).toBeGreaterThan(antes.faiscas);
        expect(pulsoTela.restante() > 0, `${d.sigla} ${n}`).toBe(n >= 3);
        antes = agora;
      }
      poolFolhas.limpar(); pulsoTela.limpar();
      expect(d.ringOut(pincel(), lance())).toBeLessThanOrEqual(0.004);
      expect(poolFolhas.lotes.explosao.n).toBe(1);
    }
    poolFolhas.limpar(); pulsoTela.limpar();
  });
});

describe('as folhas 2048² só baixam quando GM ou EN entram (pedido da Lâmina: o boot e o D não pagam)', () => {
  it('boot, aquecimento e o D não pedem textura; a 1ª entrada do GM pede as 3 uma vez; chegando, sobem uma por quadro', async () => {
    const bitmap = { width: 2048, height: 2048, close: () => undefined } as unknown as ImageBitmap;
    const baixar = vi.spyOn(THREE.ImageBitmapLoader.prototype, 'loadAsync').mockImplementation(async () => bitmap);
    try {
      const lim = { impulsoBeyBey: { leve: 0.01, medio: 0.05, forte: 0.1, fortissimo: 0.2 },
        forcaEstadio: { leve: 0.4, medio: 3, forte: 10, fortissimo: 40 }, deslizamentoMinimo: 0.4 };
      const motor = new MotorDirecoes(lim, [[1, 0, 0], [0, 0, 1]], 0.005), camera = new THREE.PerspectiveCamera();
      const tela = new TelaDirecoes(new THREE.Scene(), motor, [[1, 0, 0], [0, 0, 1]]); // o boot
      tela.preparar(); // o aquecimento
      motor.direcao = IMPACTO;
      for (let i = 0; i < 3; i++) tela.escrever(i * 0.016, camera, 720, 0.016);
      expect(baixar).not.toHaveBeenCalled();
      expect(tela.folhas.pedidas).toBe(0);
      motor.direcao = DIRECOES.find((d) => d.sigla === 'GM')!;
      tela.escrever(0.05, camera, 720, 0.016);
      tela.escrever(0.066, camera, 720, 0.016);
      expect(baixar.mock.calls.map((c) => c[0]).sort()).toEqual(NOMES_FOLHA.map((n) => `/${arquivoFolha(FOLHAS[n])}`).sort());
      await new Promise((r) => setTimeout(r, 0)); // as texturas chegam
      const malhas = tela.folhas.raiz.children as THREE.Mesh[];
      const subiram = (): number => malhas.filter((m) => ((m.material as THREE.ShaderMaterial).uniforms.uMapa!.value as THREE.Texture).image === bitmap).length;
      for (let k = 1; k <= NOMES_FOLHA.length; k++) { // uma por quadro, cada uma num desenho de alfa zero
        tela.escrever(0.066 + k * 0.016, camera, 720, 0.016);
        expect(subiram()).toBe(k);
        expect(malhas.filter((m) => (m.geometry as THREE.InstancedBufferGeometry).instanceCount === 1)).toHaveLength(1);
      }
      for (const m of malhas) expect(((m.material as THREE.ShaderMaterial).uniforms.uMapa!.value as THREE.Texture).flipY).toBe(false);
      motor.direcao = IMPACTO; tela.escrever(0.1, camera, 720, 0.016);
      motor.direcao = DIRECOES.find((d) => d.sigla === 'EN')!; tela.escrever(0.12, camera, 720, 0.016);
      expect(baixar).toHaveBeenCalledTimes(NOMES_FOLHA.length); // voltar ao look não baixa de novo
    } finally { baixar.mockRestore(); poolFolhas.limpar(); }
  });
});
