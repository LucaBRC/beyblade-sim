// claude---(arena-lab)
// Painel de sliders do estádio de laboratório:
// - altura da parede, inclinação da face, número e largura das aberturas, raio do piso, crista (liga/desliga) e semente;
// - o valor inicial vem da URL (?altura=45&inclinacao=90&aberturas=3&largura=16&raio=300&crista=1&semente=1), que é o
//   que deixa capturar uma configuração sem clicar;
// - `variante` aplica os valores sobre o lab-padrao e devolve um EstadioLab válido (o bloco fica mais alto que
//   a parede e no meio de um trecho de parede, e a crista e o disco cabem no piso).

import type { EstadioLab, ParedeDado } from '../../../content/tipos-lab.ts';
import type { Valor } from '../../../content/autoria.ts';

export interface ValoresLab {
  /** mm */ altura: number;
  /** graus da horizontal */ inclinacao: number;
  aberturas: number;
  /** graus */ largura: number;
  /** mm */ raio: number;
  /** claude---(batalha-lab) 1 põe a crista do lab-padrao, 0 tira */ crista: number;
  semente: number;
}

interface Controle { chave: keyof ValoresLab; rotulo: string; min: number; max: number; passo: number; padrao: number; liga?: true }

const CONTROLES: readonly Controle[] = [
  { chave: 'altura', rotulo: 'altura da parede (mm)', min: 5, max: 120, passo: 1, padrao: 45 },
  { chave: 'inclinacao', rotulo: 'inclinação da face (°)', min: 45, max: 90, passo: 1, padrao: 90 },
  { chave: 'aberturas', rotulo: 'aberturas', min: 0, max: 6, passo: 1, padrao: 3 },
  { chave: 'largura', rotulo: 'largura das aberturas (°)', min: 6, max: 50, passo: 1, padrao: 16 },
  { chave: 'raio', rotulo: 'raio do piso (mm)', min: 150, max: 400, passo: 5, padrao: 300 },
  { chave: 'crista', rotulo: 'crista', min: 0, max: 1, passo: 1, padrao: 1, liga: true }, // claude---(batalha-lab) caixa de marcar
  { chave: 'semente', rotulo: 'semente', min: 1, max: 99, passo: 1, padrao: 1 },
];

const grau = Math.PI / 180;
const fonte = { tipo: 'design' as const, ref: 'sliders da visão do laboratório' };
const so = (si: number): Valor => ({ min: si, max: si, fonte });

/** Valores da URL, com os padrões e os limites dos sliders. */
export function valoresDaUrl(busca: string): ValoresLab {
  const q = new URLSearchParams(busca);
  const v = {} as ValoresLab;
  for (const c of CONTROLES) {
    const n = Number(q.get(c.chave));
    v[c.chave] = q.has(c.chave) && Number.isFinite(n) ? Math.min(c.max, Math.max(c.min, n)) : c.padrao;
  }
  return v;
}

/** Os blocos ficam um no meio de cada trecho de parede (com aberturas) e nunca dentro de uma abertura. */
function blocosNaParede(base: NonNullable<ParedeDado['blocos']>, v: ValoresLab, altura: number): NonNullable<ParedeDado['blocos']> {
  const alto = so(Math.max(altura + 0.02, 0.07));
  if (v.aberturas === 0) return { ...base, altura: alto };
  const trecho = 360 / v.aberturas - v.largura; // graus de parede entre duas aberturas
  return { numero: v.aberturas, largura: so(Math.min(8, 0.8 * trecho) * grau), fase: so((60 + 180 / v.aberturas) * grau), altura: alto };
}

/** O lab-padrao com os valores dos sliders. */
export function variante(base: EstadioLab, v: ValoresLab): EstadioLab {
  const raio = v.raio / 1000, altura = v.altura / 1000;
  const escala = raio / 0.3; // a crista e o disco acompanham o piso
  const { aberturas: _sem, ...resto } = base.parede!;
  const parede: ParedeDado = {
    ...resto, altura: so(altura), inclinacao: so(v.inclinacao * grau),
    ...(v.aberturas > 0 ? { aberturas: { numero: v.aberturas, largura: so(v.largura * grau), fase: so(60 * grau) } } : {}),
    ...(resto.blocos ? { blocos: blocosNaParede(resto.blocos, v, altura) } : {}),
  };
  const perfil = base.perfil.tipo === 'disco' ? { ...base.perfil, raioDisco: so(0.08 * Math.min(1, escala)) } : base.perfil;
  const cristas = v.crista ? (base.cristas ?? []).map((c) => ({ ...c, raio: so(0.19 * escala) })) : []; // claude---(batalha-lab)
  return { ...base, raioPiso: so(raio), perfil, cristas, parede };
}

/** Monta os sliders em `onde`; `aoMudar` recebe os valores a cada mudança (e no botão de recomeçar). */
export function montarPainel(onde: HTMLElement, inicial: ValoresLab, aoMudar: (v: ValoresLab) => void): void {
  const v = { ...inicial };
  for (const c of CONTROLES) {
    const linha = document.createElement('label');
    const texto = document.createElement('span');
    const entrada = document.createElement('input');
    if (c.liga) { // claude---(batalha-lab) liga/desliga: caixa de marcar ao lado do rótulo
      entrada.type = 'checkbox';
      entrada.checked = v[c.chave] === 1;
      texto.textContent = c.rotulo;
      linha.style.flexDirection = 'row';
      linha.style.gap = '6px';
      entrada.addEventListener('change', () => { v[c.chave] = entrada.checked ? 1 : 0; aoMudar({ ...v }); });
      linha.append(entrada, texto);
      onde.append(linha);
      continue;
    }
    entrada.type = 'range';
    entrada.min = String(c.min); entrada.max = String(c.max); entrada.step = String(c.passo);
    entrada.value = String(v[c.chave]);
    texto.textContent = `${c.rotulo}: ${v[c.chave]}`;
    entrada.addEventListener('input', () => { texto.textContent = `${c.rotulo}: ${entrada.value}`; });
    entrada.addEventListener('change', () => { v[c.chave] = Number(entrada.value); aoMudar({ ...v }); });
    linha.append(texto, entrada);
    onde.append(linha);
  }
  const botao = document.createElement('button');
  botao.textContent = 'recomeçar (R)';
  botao.addEventListener('click', () => aoMudar({ ...v }));
  onde.append(botao);
}
