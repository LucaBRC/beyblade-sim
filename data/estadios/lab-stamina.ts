// claude---(arenas-codex)
// Inspiração: Beystadium Stamina Type (Metal Fusion), BB-18.
// https://beyblade.fandom.com/wiki/Beystadium_Stamina_Type
// Tigela funda e fechada de laboratório; dimensões e ausência de saídas são adaptações de design.
import { estadioLab, faixaGraus, faixaMm, fonte } from '../../src/content/autoria.ts';
import { plastico } from './lab-padrao.ts';

const design = (nota: string) => fonte('design', 'laboratório stamina inspirado no Beystadium Stamina Type', nota);

export default estadioLab({
  id: 'lab-stamina', nome: 'Stamina fechado',
  raioPiso: faixaMm(155, 175, design('tigela média concentra o duelo')),
  perfil: {
    tipo: 'tigela', inclinacao: faixaGraus(12, 16, design('fundo mais profundo conduz os beys ao centro')),
    concordancia: faixaMm(18, 22, design('centro arredondado evita vértice pontudo')),
  },
  cristas: [],
  parede: {
    altura: faixaMm(55, 65, design('contenção alta favorece término por perda de giro')),
    inclinacao: faixaGraus(90, 90, design('contenção vertical')),
    espessura: faixaMm(10, 14, design('parede fechada com topo contínuo')),
    contato: plastico,
  },
  contato: plastico,
});
