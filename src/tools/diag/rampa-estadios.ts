// claude---(estadios-ajuste) Diagnóstico: diâmetro interno e rampa média do piso (do centro até o pé do degrau/crista, média sobre os ângulos) dos estádios de
// grade.
import { carregarDadosNode } from '../node/carregar-dados.ts';
import { compilarEstadio } from '../../content/compilar-estadio.ts';
import { medirParede, alturaNaGrade } from '../../content/medir-parede.ts';
import { compilarArena } from '../../content/compilar-arena.ts';

const dados = await carregarDadosNode();
// pé do degrau (mm do mapa, antes da escala): ficha.json dos estádios do acervo; BB-10: início da Tornado Ridge (122,5 mm)
const DEGRAU: Record<string, number> = { bb10: 122.5, 'estadio-ikpoo-modular': 124.75, 'estadio-cardavid3234': 114.25 };
const media = (g: ReturnType<typeof compilarEstadio>, r: number): number => {
  let s = 0; for (let k = 0; k < 360; k++) s += alturaNaGrade(g, r * Math.cos(k * Math.PI / 180), r * Math.sin(k * Math.PI / 180)); return s / 360;
};
for (const id of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(DEGRAU)) {
  const e = dados.estadios.get(id)!, g = compilarEstadio(id, dados), p = medirParede(g), esc = e.escala.si;
  const r0 = 0.01 * esc, r1 = ((DEGRAU[id] ?? 120) - 3) * esc / 1000;
  const graus = Math.atan((media(g, r1) - media(g, r0)) / (r1 - r0)) * 180 / Math.PI;
  console.log(
    `${id}: escala ${esc} escalaAltura ${e.escalaAltura?.si ?? 1}; Ø interno ${
      (p.interno * 2000).toFixed(1)
    } mm; rampa média ${graus.toFixed(2)}° (r ${(r0 * 1000).toFixed(0)}–${(r1 * 1000).toFixed(0)} mm); parede ${
      ((alturaNaGrade(g, p.anel, 0)) * 1000).toFixed(1)
    } mm; raioFora ${
      (compilarArena(id, dados).raioFora * 1000).toFixed(1)
    } mm`
  );
}
