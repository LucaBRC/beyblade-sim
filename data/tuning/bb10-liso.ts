// claude---(tigela-lisa) O BB-10 de tigela lisa usa os MESMOS valores do BB-10 (crista e atrito calibrado do contato): copiados
// das chaves `estadios.bb10.*`, para a única diferença entre os dois estádios ser o chão da tigela.
import calibracao from './calibracao.ts';
import crista from './crista-bb10.ts';

const doBb10 = Object.entries({ ...calibracao, ...crista }).filter(([k]) => k.startsWith('estadios.bb10.'));
export default Object.fromEntries(doBb10.map(([k, v]) => [k.replace('estadios.bb10.', 'estadios.bb10-liso.'), v]));
