// claude---(arena-lab)
// Estádio de laboratório padrão: arena paramétrica grande para medir coice, choque forte e órbita sem as
// manias do BB-10 (crista inventada, vincos, saídas medidas na grade de 1 mm). Referência visual do dono:
// piso escuro quase plano, disco central cinza, anel vermelho com um entalhe, parede alta com blocos e aberturas.
// Tudo é escolha de laboratório (design): o meio de cada faixa é o padrão; o tuning e a visão mudam.
import { estadioLab, faixa, faixaGraus, faixaMm, fonte } from '../../src/content/autoria.ts';

const lab = (nota: string) => fonte('design', 'estádio de laboratório paramétrico (trilha arena-lab)', nota);
const ESCOAMENTO_PLASTICO = faixa(0.05, 0.5, fonte('estimativa', 'plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza'));
// o mesmo plástico do BB-10 (data/estadios/bb10.ts), com as mesmas faixas: só a geometria muda
// claude---(arenas-codex) Contato compartilhado pelos laboratórios; valores originais intactos.
export const plastico = {
  metal: {
    atrito: faixa(0.02, 0.45, fonte('design', 'arcade: borda desliza; real aço × ABS 0,2–0,45')),
    restituicao: faixa(0.3, 0.6, fonte('literatura', 'aço × ABS/POM')), escoamento: ESCOAMENTO_PLASTICO
  },
  plastico: {
    atrito: faixa(0.02, 0.5, fonte('design', 'arcade: borda desliza; real ABS × ABS 0,25–0,5')),
    restituicao: faixa(0.3, 0.6, fonte('estimativa', 'plástico duro contra plástico duro')), escoamento: ESCOAMENTO_PLASTICO
  },
  borracha: {
    atrito: faixa(0.05, 1.2, fonte('design', 'arcade: borda desliza; real borracha × plástico 0,6–1,2')),
    restituicao: faixa(0.1, 0.4, fonte('estimativa', 'borracha amortece o impacto'))
  },
};

export default estadioLab({
  id: 'lab-padrao',
  nome: 'Laboratório (padrão)',
  raioPiso: faixaMm(280, 320, lab('maior que o BB-10 (piso de ~172 mm)')),
  perfil: {
    tipo: 'disco',
    raioDisco: faixaMm(60, 100, lab('disco central plano (cinza na visão)')),
    inclinacao: faixaGraus(2, 4, lab('piso quase plano: rampa suave do disco até a parede')),
    concordancia: faixaMm(5, 15, lab('meia largura da curva entre o disco e a rampa')),
  },
  cristas: [{
    raio: faixaMm(180, 200, lab('anel vermelho')),
    altura: faixaMm(1, 3, lab('crista baixa, da ordem da Tornado Ridge')),
    // base de 18 mm: o flanco do cos² inclina no máximo π·altura/largura = π·2/18 ≈ 0,35 (19°). Com 8 mm eram 38°,
    // e a 1,5 m/s a ponta lisa decolava na crista e passava por cima da parede: mania que o lab não deve ter
    largura: faixaMm(16, 20, lab('largura da base (flanco de ~19°)')),
    perfil: { tipo: 'cosseno' },
    entalhes: [
      {
        angulo: faixaGraus(0, 0, lab('um entalhe em +x')), largura: faixaGraus(15, 25, lab('largura do entalhe')),
        borda: faixaGraus(2, 6, lab('a crista volta em alguns graus'))
      }
    ],
  }],
  parede: {
    altura: faixaMm(40, 50, lab('parede alta: o topo do bey fica a ~30 mm')),
    inclinacao: faixaGraus(90, 90, lab('face vertical')),
    espessura: faixaMm(15, 25, lab('topo da parede')),
    aberturas: {
      numero: 3, largura: faixaGraus(14, 18, lab('saídas: um bey de 46 mm passa em ~9°')), fase: faixaGraus(60, 60, lab('saídas em 60°, 180° e 300°'))
    },
    blocos: {
      numero: 6, largura: faixaGraus(6, 10, lab('blocos sobre a parede')), fase: faixaGraus(30, 30, lab('entre as saídas')),
      altura: faixaMm(60, 80, lab('mais altos que a parede'))
    },
    contato: plastico,
  },
  contato: plastico,
});
