// claude---(calibrar-pontas)
// Crista que segura (fisica.cristaSegura) e parado que segue (fisica.paradoSegue): as duas desligadas por padrão.
import { describe, it, expect } from 'vitest';
import { segurarNaCrista } from '../../src/regras/crista-segura.ts';
import type { CristaSegura } from '../../src/regras/crista-segura.ts';
import { criarCorpo } from '../../src/sim/corpo.ts';
import type { Corpo } from '../../src/sim/corpo.ts';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import type { Arena } from '../../src/sim/arena.ts';
import type { Mesa } from '../../src/sim/mesa.ts';
import { tabelaUniforme } from '../../src/sim/materiais.ts';
import { enfileirar, passo, DT } from '../../src/sim/mundo.ts';
import { criarMundoDeJogo } from '../../src/regras/mundo.ts'; // claude---(a2-ganchos)
import type { Fato } from '../../src/sim/comandos.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarArena } from '../../src/content/compilar-arena.ts';
import { compilarMesa } from '../../src/content/compilar-mesa.ts';
import { specTeste, lancamentoParado } from './apoio.ts';

const CRISTA: CristaSegura = { raio: 0.125, largura: 0.0025, vPassa: 0.5 };

function corpo(x: number, vx: number, vz = 0): Corpo {
  const c = criarCorpo(specTeste({}));
  c.ativo = true; c.p = { x, y: 0, z: 0 }; c.v = { x: vx, y: 0, z: vz };
  return c;
}

/** Anda em linha reta pela faixa (só a crista age), até sair dela ou parar. */
function atravessar(vx: number): Corpo {
  const c = corpo(0.1225, vx);
  for (let i = 0; i < 20000 && c.p.x < 0.15 && c.v.x > 0; i++) {
    segurarNaCrista([c], CRISTA, new Map(), DT);
    c.p = { x: c.p.x + c.v.x * DT, y: 0, z: 0 };
  }
  return c;
}

describe('crista que segura (fisica.cristaSegura)', () => {
  it('devagar e reto para fora (v < vPassa): a radial é zerada, o bey para antes do pico', () => { // claude---(crista-radial)
    const c = atravessar(0.45);
    expect(c.v.x).toBe(0);
    expect(c.p.x).toBeLessThan(0.125);
  });

  it('devagar e de lado: a crista tira só a radial, a tangencial fica igual e o bey não passa do pico', () => { // claude---(crista-radial)
    const c = corpo(0.1225, 0.4, 0.8);
    for (let i = 0; i < 400; i++) {
      segurarNaCrista([c], CRISTA, new Map(), DT);
      expect(c.v.x).toBeLessThanOrEqual(0);
      c.p = { x: c.p.x + c.v.x * DT, y: 0, z: c.p.z + c.v.z * DT };
      expect(Math.hypot(c.p.x, c.p.z)).toBeLessThan(0.125);
    }
  });

  it('rápido (v ≥ vPassa, o golpe): passa sem perder nada', () => {
    expect(atravessar(0.5).v.x).toBe(0.5);
    expect(atravessar(1.2).v.x).toBe(1.2);
  });

  it('indo para dentro, ou fora da faixa: nada muda', () => {
    const dentro = corpo(0.124, -0.3), antes = corpo(0.12, 0.3), depois = corpo(0.13, 0.3);
    segurarNaCrista([dentro, antes, depois], CRISTA, new Map(), DT);
    expect([dentro.v.x, antes.v.x, depois.v.x]).toEqual([-0.3, 0.3, 0.3]);
  });

  it('tira só a radial: a tangencial e o giro (L) intocados, a radial para fora vai a ≤ 0', () => { // claude---(crista-radial)
    const c = corpo(0.124, 0.3, 1.1);
    c.L = { x: 0, y: 7, z: 0 };
    segurarNaCrista([c], CRISTA, new Map(), DT);
    expect(c.v.x).toBeLessThanOrEqual(0);
    expect(c.v.z).toBeCloseTo(1.1, 12); // nesta posição (sobre o eixo x) a tangente é z
    expect(c.L).toEqual({ x: 0, y: 7, z: 0 });
  });

  it('o momento angular orbital (r × v) não sobe e a energia de translação não sobe (revisão total F5)', () => { // claude---(crista-radial)
    const casos: Array<[number, number, number, number]> = [[0.124, 0.3, 1.1, 0], [0.1235, 0.2, 0.15, 0.01], [0.1225, 0.45, -0.7, 0]];
    for (const [x, vx, vz, z] of casos) {
      const c = corpo(x, vx, vz);
      c.p = { x, y: 0, z };
      const Lz = () => c.p.z * c.v.x - c.p.x * c.v.z, E = () => c.v.x * c.v.x + c.v.z * c.v.z;
      const L0 = Lz(), E0 = E();
      segurarNaCrista([c], CRISTA, new Map(), DT);
      expect(Math.abs(Lz())).toBeLessThanOrEqual(Math.abs(L0) * (1 + 1e-12));
      expect(E()).toBeLessThanOrEqual(E0);
      const d = Math.hypot(c.p.x, c.p.z);
      expect(c.v.x * (c.p.x / d) + c.v.z * (c.p.z / d)).toBeLessThanOrEqual(0);
    }
  });

  it('quem corre colado na crista a 1,3 m/s não deriva para fora (a parede dá a curva)', () => {
    const c = corpo(0.124, 0, 1.3);
    for (let i = 0; i < 4000; i++) { // 2 s
      segurarNaCrista([c], CRISTA, new Map(), DT);
      const vt = Math.hypot(c.v.x, c.v.z), d = Math.hypot(c.p.x, c.p.z);
      c.p = { x: c.p.x + c.v.x * DT, y: 0, z: c.p.z + c.v.z * DT };
      // a velocidade só gira (o chão não freia aqui): mantém o módulo
      c.v = { x: (c.v.x * vt) / Math.hypot(c.v.x, c.v.z), y: 0, z: (c.v.z * vt) / Math.hypot(c.v.x, c.v.z) };
      expect(Math.hypot(c.p.x, c.p.z)).toBeLessThan(Math.max(d, 0.124) + 1e-9);
    }
  });

  it('quem já encerrou (pós-rodada) não é segurado', () => {
    const c = corpo(0.124, 0.3);
    segurarNaCrista([c], CRISTA, new Map([[0, 10]]), DT);
    expect(c.v.x).toBe(0.3);
  });

  it('desligada por padrão: a arena compilada não tem o campo; ligada, a faixa é a subida de dentro da crista', async () => {
    const dados = await carregarDadosNode();
    expect(compilarArena('bb10', dados).cristaSegura).toBeUndefined();
    const ligada = { ...dados, tuning: { ...dados.tuning, 'fisica.cristaSegura': 1, 'fisica.cristaSeguraVelocidade': 0.6 } };
    expect(compilarArena('bb10', ligada).cristaSegura).toBeUndefined(); // claude---(hash-mesa-fila) com o tuning ligado, sem pedir (bancada, calibração), nada
    const c = compilarArena('bb10', ligada, { cristaSegura: true }).cristaSegura!;
    expect(c.raio).toBeCloseTo(0.125, 12);
    expect(c.largura).toBeCloseTo(dados.tuning['estadios.bb10.crista.flancoDentro']!, 12);
    expect(c.vPassa).toBe(0.6);
  });
});

describe('parado que segue (fisica.paradoSegue, só com a pós-rodada)', () => {
  const PAR = { atrito: 0.3, restituicao: 0.5 };
  const ARENA: Arena = { raioFora: 0.5, saidas: [], contato: { metal: PAR, plastico: PAR, borracha: PAR } };
  const mesa = (segue: boolean): Mesa => (
    {
      altura: -1, meiaLargura: 2, meiaProfundidade: 2, alturaChao: -2, raioEstadio: 1, contato: { metal: PAR, plastico: PAR, borracha: PAR },
      ...(segue ? { paradoSegue: true as const } : {})
    }
  );

  function rodar(segue: boolean) {
    const m = criarMundoDeJogo(
      { chao: criarChaoPlano(), beys: [specTeste({})], semente: 1, materiais: tabelaUniforme(PAR), arena: ARENA, posRodada: { mesa: mesa(segue) } }
    );
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...lancamentoParado(5.5), velocidade: 0.4 } });
    const fatos: Fato[] = [];
    let xParada = NaN;
    for (let i = 0; i < 10 / DT && (i === 0 || m.corpos[0]!.ativo); i++) {
      const novos = passo(m); fatos.push(...novos);
      if (novos.some((f) => f.tipo === 'parou')) xParada = m.corpos[0]!.p.x;
    }
    return { m, fatos, xParada };
  }

  it('sem a opção, congela ao parar; com ela, o mesmo fato no mesmo tick, e segue andando até assentar', () => {
    const sem = rodar(false), com = rodar(true);
    const parouSem = sem.fatos.filter((f) => f.tipo === 'parou'), parouCom = com.fatos.filter((f) => f.tipo === 'parou');
    expect(parouSem.length).toBe(1);
    expect(parouCom).toEqual(parouSem);
    expect(sem.m.corpos[0]!.p.x).toBe(sem.xParada);
    expect(com.m.corpos[0]!.p.x).toBeGreaterThan(com.xParada);
    expect(com.m.corpos[0]!.ativo).toBe(false); // assentou e dormiu
  });

  it('desligada por padrão na mesa compilada', async () => {
    const dados = await carregarDadosNode();
    expect(compilarMesa('bb10', dados)?.paradoSegue).toBeUndefined();
    expect(compilarMesa('bb10', { ...dados, tuning: { ...dados.tuning, 'fisica.paradoSegue': 1 } })?.paradoSegue).toBe(true);
  });
});
