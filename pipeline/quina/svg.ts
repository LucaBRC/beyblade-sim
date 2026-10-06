// claude---(quina-pontas)
// Imagem do perfil de uma ponta em SVG (só texto, sem janela): painel geral e painel ampliado na quina.
import type { Par, Quina } from './ajuste.ts';

export interface DadosImagem {
  readonly titulo: string;
  readonly nuvem: readonly Par[]; // (r, y) de todos os vértices baixos
  readonly perfil: readonly Par[]; // envoltória inferior
  readonly quina: Quina;
  readonly aFace: readonly { tol: number; a: number }[]; // raio de suporte médio por tolerância
  readonly raioSpec: number;
  readonly linhas: readonly string[]; // texto abaixo do título
}

interface Quadro { x0: number; y0: number; w: number; h: number; r: readonly [number, number]; y: readonly [number, number] }

const f = (n: number) => n.toFixed(1);
const px = (q: Quadro, r: number) => q.x0 + ((r - q.r[0]) / (q.r[1] - q.r[0])) * q.w;
const py = (q: Quadro, y: number) => q.y0 + q.h - ((y - q.y[0]) / (q.y[1] - q.y[0])) * q.h; // y cresce para cima

function painel(q: Quadro, d: DadosImagem, comCirculos: boolean): string {
  const o: string[] = [`<rect x="${q.x0}" y="${q.y0}" width="${q.w}" height="${q.h}" fill="#fff" stroke="#888"/>`];
  const clip = `c${q.x0}`;
  o.push(`<clipPath id="${clip}"><rect x="${q.x0}" y="${q.y0}" width="${q.w}" height="${q.h}"/></clipPath><g clip-path="url(#${clip})">`);
  const vert = (r: number, cor: string, tra = '') => (
    r >= q.r[0] && r <= q.r[1] ? `<line x1="${f(px(q, r))}" y1="${q.y0}" x2="${f(px(q, r))}" y2="${q.y0 + q.h}" stroke="${cor}" ${tra}/>` : ''
  );
  for (const a of d.aFace) o.push(vert(a.a, '#2a9d4b', 'stroke-dasharray="4 3"'));
  o.push(vert(d.raioSpec, '#8e44ad', 'stroke-width="2" stroke-dasharray="8 4"'), vert(d.quina.rExt, '#000', 'stroke-width="1.5"'));
  for (const [r, y] of d.nuvem) o.push(`<circle cx="${f(px(q, r))}" cy="${f(py(q, y))}" r="1.6" fill="#bbb"/>`);
  for (const [r, y] of d.perfil) o.push(`<circle cx="${f(px(q, r))}" cy="${f(py(q, y))}" r="2.6" fill="#1f5fbf"/>`);
  if (comCirculos && d.quina.resolvida) { // sem quina resolvida o ajuste é ruído: não desenha
    d.quina.janelas.forEach((j, i) => {
      const c = j.circulo;
      if (!c || !Number.isFinite(c.R)) return;
      const cor = i === 0 ? '#d62728' : '#ff7f0e';
      // arco: amostra o círculo na faixa de r da janela e traça só o trecho abaixo do centro (lado do material)
      const pts: string[] = [];
      for (let k = 0; k <= 80; k++) {
        const r = d.quina.rExt - j.w + (j.w * k) / 80;
        const dy = c.R * c.R - (r - c.cr) ** 2;
        if (dy >= 0) pts.push(`${f(px(q, r))},${f(py(q, c.cy - Math.sqrt(dy)))}`);
      }
      if (pts.length > 1) o.push(`<polyline points="${pts.join(' ')}" fill="none" stroke="${cor}" stroke-width="2"/>`);
    });
  }
  o.push('</g>');
  const [r0, r1] = q.r, [y0, y1] = q.y;
  for (let k = 0; k <= 4; k++) {
    const r = r0 + ((r1 - r0) * k) / 4, y = y0 + ((y1 - y0) * k) / 4;
    o.push(`<text x="${f(px(q, r))}" y="${q.y0 + q.h + 14}" font-size="11" text-anchor="middle">${r.toFixed(2)}</text>`);
    o.push(`<text x="${q.x0 - 4}" y="${f(py(q, y) + 4)}" font-size="11" text-anchor="end">${y.toFixed(2)}</text>`);
  }
  o.push(`<text x="${q.x0 + q.w / 2}" y="${q.y0 + q.h + 28}" font-size="11" text-anchor="middle">r (mm)   ·   y acima do ponto mais baixo (mm)</text>`);
  return o.join('\n');
}

/** SVG com dois painéis: o fundo inteiro (y exagerado) e a quina ampliada com os dois ajustes de círculo. */
export function desenharSvg(d: DadosImagem): string {
  const re = d.quina.rExt, ye = d.quina.pe[1];
  const geral: Quadro = { x0: 60, y0: 120, w: 600, h: 260, r: [0, re + 0.3], y: [-0.05, Math.max(0.5, ye * 1.6)] };
  const amp: Quadro = { x0: 740, y0: 120, w: 340, h: 260, r: [re - 1.2, re + 0.15], y: [ye - 0.85, ye + 0.18] };
  const texto = [d.titulo, ...d.linhas].map(
    (t, i) => `<text x="20" y="${24 + 18 * i}" font-size="${i === 0 ? 16 : 12}" font-weight="${i === 0 ? 700 : 400}">${
      t.replace(/&/g, '&amp;').replace(/</g, '&lt;')
    }</text>`
  );
  const legenda = '<text x="60" y="428" font-size="11">azul: perfil inferior · cinza: vértices · preto: r externo · roxo: ponta.raio do spec · verde tracejado: a_face (tol 0,005/0,01/0,02/0,05) · vermelho/laranja: círculo na janela 0,35 / 0,8 mm</text>';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="440" font-family="sans-serif"><rect width="1100" height="440" fill="#fafafa"/>\n${
    texto.join('\n')
  }\n${
    painel(geral, d, false)
  }\n${painel(amp, d, true)}\n${legenda}</svg>\n`;
}
