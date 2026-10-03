// claude---(arenas-codex)
// Inspiração: Beystadium Attack Type (Metal Series), BB-10 / conjunto BB-09.
// https://beyblade.fandom.com/wiki/Beystadium_Attack_Type_(Metal_Series)
// Adaptação ampla e rasa com três saídas; dimensões abaixo são design, não réplica medida.
import { estadioLab, faixaGraus, faixaMm, fonte } from '../../src/content/autoria.ts';
import { plastico } from './lab-padrao.ts';

const design = (nota: string) => fonte('design', 'laboratório de ataque inspirado no BB-10', nota);

export default estadioLab({
  id: 'lab-ataque', nome: 'Ataque aberto',
  raioPiso: faixaMm(210, 230, design('piso largo para ganhar velocidade antes do choque')),
  perfil: {
    tipo: 'disco', raioDisco: faixaMm(45, 55, design('centro livre de relevo')),
    inclinacao: faixaGraus(3, 5, design('rampa rasa para órbitas rápidas')),
    concordancia: faixaMm(6, 10, design('transição suave do disco')),
  },
  cristas: [{
    raio: faixaMm(160, 170, design('anel externo inspirado na Tornado Ridge')),
    altura: faixaMm(0.5, 1.5, design('ressalto baixo para não dominar o ataque')),
    largura: faixaMm(16, 20, design('flancos suaves')), perfil: { tipo: 'cosseno' },
  }],
  parede: {
    altura: faixaMm(18, 22, design('parede baixa favorece ring-outs')),
    inclinacao: faixaGraus(90, 90, design('face vertical para choque horizontal')),
    espessura: faixaMm(8, 12, design('topo estreito')),
    // Contagem estrutural de três saídas inspirada no BB-10; largura e fase são design.
    aberturas: { numero: 3, largura: faixaGraus(36, 44, design('saídas grandes')), fase: faixaGraus(0, 0, design('primeira saída em +x')) },
    contato: plastico,
  },
  contato: plastico,
});
