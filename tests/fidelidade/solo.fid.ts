// claude---(fidelidade-solo)
// Comportamentos com um bey só: 1 (trajetória em flor), 7 (o fim do giro), 10a (órbita; o 10b é o do duelo) e 18 (parede e saída).
// Métricas e limites do plano 1B, fixados antes da calibração. Nunca alargar.
// Cada teste mede todas as sementes primeiro e só depois confere, para o relatório sair completo.
import { describe, it, expect } from 'vitest';
import { rodarSolo } from '../../src/tools/bancada/duelo.ts';
import { lancamento, perturbar } from '../../src/tools/bancada/lancamentos.ts'; // claude---(fidelidade-honesta)
import { criarPrng } from '../../src/core/prng.ts'; // claude---(fidelidade-honesta)
import { contatoRodaChao } from '../../src/sim/contato-roda-chao.ts';
import { eixo } from '../../src/sim/corpo.ts';
import { inclinacao, DT } from '../../src/sim/mundo.ts';
import { banc, PEGASUS, LDRAGO, registrar, picos, contadorDeVoltas, sementes } from './apoio.ts';

const grau = Math.PI / 180;

describe('fidelidade: um bey só', () => {
  it('1. Pegasus, 0–5 s: ≥ 4 pétalas de relevo ≥ 10 mm e raio médio em [100, 150] mm, nas sementes 1–5', () => {
    const medidas = sementes(5).map((s) => {
      const r: number[] = [];
      const solo = rodarSolo(banc, PEGASUS, s, { tetoSegundos: 5, aoPasso: (m) => { if (m.tick % 10 === 0) r.push(Math.hypot(m.corpos[0]!.p.x, m.corpos[0]!.p.z)); } });
      const n = picos(r, 0.01), medio = r.reduce((a, b) => a + b, 0) / r.length;
      registrar(1, `semente ${s}: ${n} pétalas, r médio ${(medio * 1000).toFixed(0)} mm, ${solo.fim ? `${solo.fim.tipo} em ${(solo.ticks * DT).toFixed(2)} s` : 'girando aos 5 s'}`);
      return { n, medio };
    });
    for (const { n, medio } of medidas) {
      expect(n).toBeGreaterThanOrEqual(4);
      expect(medio).toBeGreaterThanOrEqual(0.1);
      expect(medio).toBeLessThanOrEqual(0.15);
    }
  });

  // Com a divergência 5, o bey que perde giro deita na borda e ainda rodopia uns segundos até sem-giro: os
  // últimos 2 s caem todos nesse rodopio, com a inclinação parada. A janela do comportamento passa a ser os
  // 2 s antes de ele deitar (o começo do último trecho com a roda no chão); a leitura antiga vai junto no
  // relatório. A roda tem que raspar antes de deitar, não só ao deitar.
  it('7. Pegasus e L-Drago, 2 s antes de deitar: a inclinação sobe ≥ 5°, a roda raspa o chão e a precessão acelera', () => {
    const janela = Math.round(2 / DT);
    const media = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
    const giroDoEixo = (az: number[], de: number, ate: number) => {
      let total = 0;
      for (let i = de + 1; i < ate; i++) {
        let d = az[i]! - az[i - 1]!;
        d -= 2 * Math.PI * Math.round(d / (2 * Math.PI));
        total += d;
      }
      return Math.abs(total);
    };
    /** inclinação, roda e precessão na janela [ini, fim) */
    const ler = (inc: number[], az: number[], toque: boolean[], ini: number, fim: number) => {
      const meio = Math.floor((ini + fim) / 2);
      return {
        subida: media(inc.slice(fim - 400, fim)) - media(inc.slice(ini, ini + 400)),
        raspou: toque.slice(ini, fim).some(Boolean),
        p1: giroDoEixo(az, ini, meio), p2: giroDoEixo(az, meio, fim),
      };
    };
    const voltas = (p: number) => (p / (2 * Math.PI)).toFixed(1);
    const medidas = [PEGASUS, LDRAGO].flatMap((bey) => sementes(5).map((s) => {
      const inc: number[] = [], az: number[] = [], toque: boolean[] = [];
      const solo = rodarSolo(banc, bey, s, {
        aoPasso: (m) => {
          const c = m.corpos[0]!;
          if (!c.ativo) return;
          const u = eixo(c);
          inc.push(inclinacao(c)); az.push(Math.atan2(u.z, u.x)); toque.push(contatoRodaChao(c, m.chao) !== null);
        },
      });
      const fim = solo.fim && solo.fim.tipo === 'parou' ? solo.fim.motivo : solo.fim?.tipo ?? 'teto';
      let deitou = toque.length;
      while (deitou > 0 && toque[deitou - 1]) deitou--;
      const ok = fim === 'sem-giro' && deitou >= janela;
      const nova = ok ? ler(inc, az, toque, deitou - janela, deitou) : null;
      const antiga = inc.length >= janela ? ler(inc, az, toque, inc.length - janela, inc.length) : null;
      const texto = (l: ReturnType<typeof ler> | null) => l
        ? `inclinação ${l.subida >= 0 ? '+' : ''}${(l.subida / grau).toFixed(1)}°, roda ${l.raspou}, precessão ${voltas(l.p1)} → ${voltas(l.p2)} voltas`
        : '—';
      registrar(7, `${bey} semente ${s}: ${fim} em ${(solo.ticks * DT).toFixed(1)} s, deitou em ${(deitou * DT).toFixed(1)} s; ` +
        `antes de deitar: ${texto(nova)}; últimos 2 s (leitura antiga): ${texto(antiga)}`);
      return { fim, nova };
    }));
    for (const { fim, nova } of medidas) {
      expect(fim).toBe('sem-giro');
      expect(nova).not.toBeNull();
      expect(nova!.subida).toBeGreaterThanOrEqual(5 * grau);
      expect(nova!.raspou).toBe(true);
      expect(nova!.p2).toBeGreaterThan(nova!.p1);
    }
  });

  // claude---(fidelidade-honesta) o lançamento já sai do sentido do giro (lancamentos.ts), então só a direção
  // normal não prova que o giro manda na órbita. Também se lança no sentido OPOSTO (direção + 180°, o mesmo
  // sorteio de erro humano) e o bey tem que seguir o giro, não o lançamento: mesmo limite, nos dois lançamentos.
  it('10a. órbita: em 10 s, Pegasus dá ≥ 2 voltas anti-horárias e a L-Drago ≥ 2 horárias, nas sementes 1–5, lançados a favor e contra o giro', () => {
    const medidas = ([['a favor', 0], ['contra', Math.PI]] as const).flatMap(([lanc, giroDir]) =>
      ([[PEGASUS, 1], [LDRAGO, -1]] as const).flatMap(([bey, sinal]) => sementes(5).map((s) => {
        const sorteado = perturbar(lancamento(banc.spec(bey), 0, 'normal', banc.omegaLancador), criarPrng(s)); // o mesmo sorteio do rodarSolo
        const params = { ...sorteado, direcao: sorteado.direcao + giroDir };
        const voltas = contadorDeVoltas();
        const solo = rodarSolo(banc, bey, s, { params, tetoSegundos: 10, aoPasso: (m) => voltas.somar(m.corpos[0]!.p.x, m.corpos[0]!.p.z) });
        registrar('10a', `lançado ${lanc} do giro, ${bey} semente ${s}: ${voltas.voltas.toFixed(1)} voltas (+ = anti-horário), ` +
          `${solo.fim ? `${solo.fim.tipo} em ${(solo.ticks * DT).toFixed(2)} s` : 'girando aos 10 s'}`);
        return sinal * voltas.voltas;
      })));
    for (const v of medidas) expect(v).toBeGreaterThanOrEqual(2);
  });

  it('18. lançado do centro a 1,5 m/s: a parede devolve, cada saída elimina pela saída certa', () => {
    const saidas = [...banc.arena.saidas].sort((a, b) => a.angulo - b.angulo);
    const paredes = saidas.map((s, i) => {
      const prox = saidas[(i + 1) % saidas.length]!;
      const fim = prox.angulo + (i + 1 === saidas.length ? 2 * Math.PI : 0);
      return (s.angulo + fim) / 2;
    });
    const lancar = (angulo: number) => ({
      x: 0, z: 0, inclinacao: 10 * grau, direcao: angulo, velocidade: 1.5, omega: banc.omegaLancador, alturaQueda: 0.01,
    });
    const naParede = paredes.map((angulo) => {
      let inverteu = false;
      const solo = rodarSolo(banc, PEGASUS, 1, {
        params: lancar(angulo), tetoSegundos: 1,
        aoPasso: (m) => { const c = m.corpos[0]!; if (c.p.x * c.v.x + c.p.z * c.v.z < 0 && m.tick > 50) inverteu = true; },
      });
      const saiu = solo.fatos.some((f) => f.tipo === 'saiu');
      registrar(18, `parede a ${(angulo / grau).toFixed(0)}°: ${solo.fim ? `${JSON.stringify(solo.fim)}` : 'não saiu'}, velocidade radial inverteu ${inverteu}`);
      return { saiu, inverteu };
    });
    const nasSaidas = banc.arena.saidas.map((s, i) => {
      const solo = rodarSolo(banc, PEGASUS, 1, { params: lancar(s.angulo), tetoSegundos: 1 });
      const saiu = solo.fatos.find((f) => f.tipo === 'saiu');
      registrar(18, `saída ${i} a ${(s.angulo / grau).toFixed(0)}°: ${saiu && saiu.tipo === 'saiu' ? `saiu pela ${saiu.saida}` : 'não saiu'}`);
      return { saiu, i };
    });
    for (const { saiu, inverteu } of naParede) {
      expect(saiu).toBe(false);
      expect(inverteu).toBe(true);
    }
    for (const { saiu, i } of nasSaidas) expect(saiu).toMatchObject({ tipo: 'saiu', saida: i });
  });
});
