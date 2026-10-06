// claude---(arena-lab)
// Esquema zod do estádio de laboratório (data/estadios/lab-*.ts). As regras de geometria que o sim supõe
// (disco 0 ou ≥ concordância, crista dentro do piso, bloco mais alto que a parede e fora das aberturas, setor < 2π)
// ficam aqui.
import { z } from 'zod';
import { esquemaValor } from './esquemas.ts';
import { esquemaRestituicao } from './esquema-restituicao.ts'; // claude---(restituicao-rapier)
import type { Valor } from './autoria.ts';
import type { ParMaterial } from './tipos.ts';
import type { EstadioLab } from './tipos-lab.ts';

const texto = z.string().min(1);
/** valor de referência para checar a geometria: a si, ou o meio da faixa */
const meio = (v: Valor): number => ('si' in v ? v.si : (v.min + v.max) / 2);
const minimo = (v: Valor): number => ('si' in v ? v.si : v.min);
const maximo = (v: Valor): number => ('si' in v ? v.si : v.max);
const positivo = (nome: string) => esquemaValor.refine((v) => minimo(v) > 0, { message: `${nome} deve ser > 0` });

// claude---(restituicao-rapier)
const par: z.ZodType<ParMaterial> = z.strictObject(
  { atrito: esquemaValor, restituicao: esquemaRestituicao(esquemaValor), escoamento: esquemaValor.optional() }
);
const contato = z.strictObject({ metal: par, plastico: par, borracha: par });

const perfil = z.discriminatedUnion('tipo', [
  z.strictObject({ tipo: z.literal('plano') }),
  z.strictObject({ tipo: z.literal('tigela'), inclinacao: esquemaValor, concordancia: positivo('concordancia') }),
  z.strictObject({ tipo: z.literal('disco'), raioDisco: positivo('raioDisco'), inclinacao: esquemaValor, concordancia: positivo('concordancia') })
    .refine((p) => minimo(p.raioDisco) >= maximo(p.concordancia), { message: 'raioDisco deve ser ≥ concordancia', path: ['raioDisco'] }),
]);

const entalhe = z.strictObject({ angulo: esquemaValor, largura: positivo('largura'), borda: positivo('borda') })
  .refine((e) => maximo(e.largura) / 2 + maximo(e.borda) < Math.PI, { message: 'largura/2 + borda deve ser < 180°' });

const crista = z.strictObject({
  raio: positivo('raio'), altura: positivo('altura'), largura: positivo('largura'),
  perfil: z.discriminatedUnion('tipo', [
    z.strictObject({ tipo: z.literal('cosseno') }),
    z.strictObject({ tipo: z.literal('degrau'), subida: positivo('subida'), descida: positivo('descida') }),
  ]),
  entalhes: z.array(entalhe).optional(),
});

const setores = {
  numero: z.number().int().min(1),
  largura: positivo('largura'),
  fase: esquemaValor,
};
const cabe = (s: { numero: number; largura: Valor }) => maximo(s.largura) * s.numero < 2 * Math.PI;
type Setores = { numero: number; largura: Valor; fase: Valor };
/** nenhum bloco encosta numa abertura: entre os centros, pelo menos a soma das meias larguras (as maiores da faixa) */
const foraDasAberturas = (ab: Setores, bl: Setores): boolean => {
  for (let i = 0; i < ab.numero; i++) for (let j = 0; j < bl.numero; j++) {
    const ca = meio(ab.fase) + (2 * Math.PI * i) / ab.numero, cb = meio(bl.fase) + (2 * Math.PI * j) / bl.numero;
    let d = (((cb - ca) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    if (d > Math.PI) d = 2 * Math.PI - d;
    if (d < (maximo(ab.largura) + maximo(bl.largura)) / 2 - 1e-12) return false;
  }
  return true;
};

const parede = z.strictObject({
  altura: positivo('altura'),
  inclinacao: esquemaValor.refine((v) => minimo(v) > 0 && maximo(v) <= Math.PI / 2 + 1e-12, { message: 'inclinacao deve estar em (0°, 90°]' }),
  espessura: positivo('espessura'),
  aberturas: z.strictObject(setores).refine(cabe, { message: 'as aberturas não cabem na volta' }).optional(),
  blocos: z.strictObject({ ...setores, altura: positivo('altura') }).refine(cabe, { message: 'os blocos não cabem na volta' }).optional(),
  contato,
}).refine((p) => !p.blocos || minimo(p.blocos.altura) > maximo(p.altura), { message: 'bloco deve ser mais alto que a parede', path: ['blocos', 'altura'] })
  .refine((p) => !p.blocos || !p.aberturas || foraDasAberturas(p.aberturas, p.blocos), { message: 'bloco dentro de uma abertura', path: ['blocos', 'fase'] });

export const esquemaEstadioLab: z.ZodType<EstadioLab> = z.strictObject({
  id: texto,
  nome: texto,
  raioPiso: positivo('raioPiso'),
  perfil,
  cristas: z.array(crista).optional(),
  parede: parede.nullable(),
  margemFora: positivo('margemFora').optional(),
  contato,
}).superRefine((e, ctx) => {
  const piso = meio(e.raioPiso);
  (e.cristas ?? []).forEach((c, i) => {
    const meia = meio(c.largura) / 2 + (c.perfil.tipo === 'degrau' ? Math.max(meio(c.perfil.subida), meio(c.perfil.descida)) : 0);
    if (meio(c.raio) - meia <= 0 || meio(c.raio) + meia >= piso) ctx.addIssue(
      { code: 'custom', path: ['cristas', i, 'raio'], message: 'a crista precisa caber entre o centro e o pé da parede' }
    );
  });
  if (e.perfil.tipo === 'disco' && meio(e.perfil.raioDisco) >= piso) ctx.addIssue(
    { code: 'custom', path: ['perfil', 'raioDisco'], message: 'o disco precisa ser menor que o piso' }
  );
  if (e.parede === null && !e.margemFora) ctx.addIssue({ code: 'custom', path: ['margemFora'], message: 'sem parede, margemFora é obrigatória' });
}) as z.ZodType<EstadioLab>;
