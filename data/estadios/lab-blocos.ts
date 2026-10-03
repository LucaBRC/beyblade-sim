// claude---(arenas-codex)
// Inspiração: Beystadium Balance Type (Metal Fight), BB-14.
// https://beyblade.fandom.com/wiki/Beystadium_Balance_Type
// Seu relevo de equilíbrio inspira o anel em degrau. Seis blocos/saídas são design;
// o esquema mantém parede circular em setores, sem fingir um hexágono exato.
import { estadioLab, faixaGraus, faixaMm, fonte } from '../../src/content/autoria.ts';
import { plastico } from './lab-padrao.ts';

const design = (nota: string) => fonte('design', 'laboratório em blocos inspirado no Beystadium Balance Type', nota);

export default estadioLab({
  id: 'lab-blocos', nome: 'Seis blocos',
  raioPiso: faixaMm(170, 190, design('piso médio entre seis setores')),
  perfil: {
    tipo: 'disco', raioDisco: faixaMm(40, 50, design('centro estável separado do relevo')),
    inclinacao: faixaGraus(4, 6, design('rampa baixa permite cruzar o anel')),
    concordancia: faixaMm(6, 10, design('transição suave')),
  },
  cristas: [{
    raio: faixaMm(115, 125, design('anel intermediário de equilíbrio')),
    altura: faixaMm(1, 2, design('ressalto baixo')),
    largura: faixaMm(6, 10, design('patamar curto')),
    perfil: { tipo: 'degrau', subida: faixaMm(10, 14, design('rampa interna sem face vertical')), descida: faixaMm(12, 16, design('retorno externo mais longo')) },
    entalhes: [{ angulo: faixaGraus(30, 30, design('passagem entre dois blocos')), largura: faixaGraus(14, 18, design('interrompe o patamar')), borda: faixaGraus(3, 5, design('transição angular suave')) }],
  }],
  parede: {
    altura: faixaMm(22, 26, design('base baixa entre os blocos')),
    inclinacao: faixaGraus(70, 80, design('parede inclinada; raio externo inclui os blocos')),
    espessura: faixaMm(10, 14, design('topo da contenção')),
    // Seis saídas alternadas com seis blocos: escolha estrutural de design.
    aberturas: { numero: 6, largura: faixaGraus(16, 20, design('passagens estreitas')), fase: faixaGraus(0, 0, design('simetria em seis setores')) },
    blocos: { numero: 6, largura: faixaGraus(18, 22, design('blocos separados das saídas')), fase: faixaGraus(30, 30, design('blocos no meio de cada parede')), altura: faixaMm(42, 48, design('blocos acima de toda a faixa da base')) },
    contato: plastico,
  },
  contato: plastico,
});
