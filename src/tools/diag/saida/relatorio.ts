// claude---(diag-saida)
// Leitura de um Rastro: resumo do giro inteiro (alturas, energia posta pelo laço, Baumgarte, normal) e
// janelas de 10 ms com o estado no fim e a soma dos impulsos e da energia por tipo de contato.

import type { Rastro, ResumoContato, Tick } from './rastro.ts';

const mm = (x: number) => (x * 1000).toFixed(1);
const f2 = (x: number) => x.toFixed(2);
const grau = (x: number) => ((x * 180) / Math.PI).toFixed(1);
const mJ = (x: number) => (x * 1000).toFixed(2);

export function descreverFim(r: Rastro): string {
  const f = r.fim;
  if (!f) return 'teto';
  if (f.tipo === 'saiu') return `saiu (corpo ${f.corpo}, ${
    f.saida === null ? 'POR CIMA DA PAREDE' : `pela saída ${f.saida}`
  }) aos ${(f.tick / 2000).toFixed(2)} s`;
  if (f.tipo === 'parou') return `parou (corpo ${f.corpo}, ${f.motivo}) aos ${(f.tick / 2000).toFixed(2)} s`;
  return f.tipo;
}

/** Resumo do corpo i no rastro inteiro. */
export function resumo(r: Rastro, i: number): string[] {
  let yMax = -1, tY = 0, vyMax = -1, tVy = 0, dEpos = 0, dEmax = 0, tE = 0, nBaum = 0, baumMax = 0, tB = 0, errMax = 0, tErr = 0;
  let eTotAnt = NaN, altaMax = 0, tAlta = 0, altas = 0, baumSep = 0, nBaumSep = 0;
  let eOrbMin = Infinity, eOrbMax = -Infinity, jnTot = 0, jnErr10 = 0, jnGrade10 = 0, jnBaum = 0;
  const porPar: Record<string, { dEt: number; dTt: number; dEn: number; dTn: number; dEs: number }> = {};
  for (const t of r.ticks) {
    const c = t.corpos[i];
    if (!c || !c.ativo) continue;
    if (c.p.y > yMax) { yMax = c.p.y; tY = t.tick; }
    if (c.vy > vyMax) { vyMax = c.vy; tVy = t.tick; }
    if (t.dE > 0) dEpos += t.dE;
    if (t.dE > dEmax) { dEmax = t.dE; tE = t.tick; }
    const eOrb = c.Et + c.Ep, eTot = eOrb + c.Er;
    if (t.tick > 1 && eTot - eTotAnt > 0) { altas += eTot - eTotAnt; if (eTot - eTotAnt > altaMax) { altaMax = eTot - eTotAnt; tAlta = t.tick; } }
    eTotAnt = eTot;
    if (t.tick > 10) { eOrbMin = Math.min(eOrbMin, eOrb); eOrbMax = Math.max(eOrbMax, eOrb); }
    for (const k of t.contatos) {
      if (k.a !== i || k.jn <= 0) continue;
      if (k.baumgarte > k.quique && k.alvo > 0) { nBaum++; if (k.baumgarte > baumMax) { baumMax = k.baumgarte; tB = t.tick; } }
      if (k.erroNormal > errMax) { errMax = k.erroNormal; tErr = t.tick; }
      jnTot += k.jn;
      if (k.erroNormal > 10) jnErr10 += k.jn;
      if (k.erroGrade > 10) jnGrade10 += k.jn;
      if (k.baumgarte > k.quique && k.alvo > 0) jnBaum += k.jn;
      if (k.baumgarte > k.quique && k.vn0 > 0 && k.dTn > 0) { baumSep += k.dTn; nBaumSep++; }
      const chave = k.par + (k.material ? `/${k.material}` : '');
      const s = (porPar[chave] ??= { dEt: 0, dTt: 0, dEn: 0, dTn: 0, dEs: 0 });
      s.dEt += k.dEt; s.dTt += k.dTt; s.dEn += k.dEn; s.dTn += k.dTn; s.dEs += k.dEs;
    }
  }
  const linhas = [
    `  y máx ${mm(yMax)} mm aos ${(tY / 2000).toFixed(3)} s · vy máx ${f2(vyMax)} m/s aos ${(tVy / 2000).toFixed(3)} s`,
    `  laço de impulsos: ΔE > 0 somado ${mJ(dEpos)} mJ, maior ${mJ(dEmax)} mJ (tick ${tE}) · Baumgarte manda em ${nBaum} contatos, máx ${
      f2(baumMax)
    } m/s (tick ${tB})`,
    `  normal usada × gradiente da altura: até ${errMax.toFixed(1)}° (tick ${tErr}); ${
      ((100 * jnErr10) / (jnTot || 1)).toFixed(1)
    }% do jn com erro > 10° (só a grade: ${
      ((100 * jnGrade10) / (jnTot || 1)).toFixed(1)
    }%) · ` +
      `${((100 * jnBaum) / (jnTot || 1)).toFixed(1)}% do jn com Baumgarte no comando · E_trans+E_pot de ${mJ(eOrbMin)} a ${mJ(eOrbMax)} mJ`,
  ];
  linhas.push(`  energia total (Et+Er+Ep) tick a tick: maior alta ${mJ(altaMax)} mJ (tick ${tAlta}), soma das altas ${mJ(altas)} mJ · ` +
    `Baumgarte empurrando contato que já separa (vn0 > 0): ${nBaumSep} vezes, +${mJ(baumSep)} mJ de translação`);
  for (const [par, s] of Object.entries(porPar)) {
    linhas.push(`  ${par.padEnd(14)} ΔE: normal ${mJ(s.dEn)} (transl ${mJ(s.dTn)}) · atrito ${mJ(s.dEt)} (transl ${mJ(s.dTt)}) · giro ${mJ(s.dEs)} mJ`);
  }
  return linhas;
}

const somaPar = (ks: ResumoContato[]) => {
  const jn = ks.reduce((s, k) => s + k.jn, 0);
  const jt = ks.reduce((s, k) => s + Math.hypot(k.j1, k.j2), 0);
  const dTt = ks.reduce((s, k) => s + k.dTt, 0), dTn = ks.reduce((s, k) => s + k.dTn, 0);
  const ult = ks.at(-1)!;
  const ny = ult.normal.y, nr = Math.hypot(ult.normal.x, ult.normal.z);
  const eMax = Math.max(...ks.map((k) => (k.vn0 < -0.05 ? k.e : 0)));
  const vnMin = Math.min(...ks.map((k) => k.vn0));
  const baum = Math.max(...ks.map((k) => k.baumgarte));
  return `${ks.length}× jn ${(jn * 1000).toFixed(2)} jt ${(jt * 1000).toFixed(2)} mN·s · n ${
    grau(Math.atan2(nr, ny))
  }° · vn0 ${f2(vnMin)} e ${f2(eMax)} baum ${f2(baum)} · ΔTn ${mJ(dTn)} ΔTt ${mJ(dTt)}`;
};

/** Janelas de `largura` ticks do corpo i, de `desde` (tick) ao fim. */
export function janelas(r: Rastro, i: number, desde: number, largura = 20): string[] {
  const linhas = ['     t     r     y    vr    vt    vy   ω3  incl inclN  Et   Er    Ep  (mJ) | contatos na janela'];
  const ts = r.ticks.filter((t) => t.tick >= desde);
  for (let k = 0; k < ts.length; k += largura) {
    const bloco = ts.slice(k, k + largura);
    const fimB = bloco.at(-1) as Tick;
    const c = fimB.corpos[i]!;
    const ks = bloco.flatMap((t) => t.contatos.filter((x) => (x.a === i || x.b === i) && x.jn > 0));
    const grupos = new Map<string, ResumoContato[]>();
    for (const x of ks) {
      const g = x.par + (x.material ? `/${x.material}` : '');
      grupos.set(g, [...(grupos.get(g) ?? []), x]);
    }
    const dE = bloco.reduce((s, t) => s + t.dE, 0);
    const txt = [...grupos].map(([g, l]) => `${g}: ${somaPar(l)}`).join(' ‖ ') || 'no ar';
    linhas.push(`${(fimB.tick / 2000).toFixed(3)} ${
      mm(Math.hypot(c.p.x, c.p.z)).padStart(5)
    } ${mm(c.p.y).padStart(5)} ${f2(c.vr).padStart(5)} ${f2(c.vt).padStart(5)} ` +
      `${f2(c.vy).padStart(5)} ${c.giro.toFixed(0).padStart(4)} ${grau(c.incl).padStart(5)} ${grau(c.inclNormal).padStart(5)} ` +
      `${mJ(c.Et).padStart(5)} ${(c.Er * 1000).toFixed(0).padStart(4)} ${mJ(c.Ep).padStart(5)} ΔE_laço ${mJ(dE)} | ${txt}`);
  }
  return linhas;
}
