// claude---(pacote-no-portao) Fixture do contrato do pacote (não roda sozinha: não casa *.test.ts). Registra o mesmo teste do pesado de verdade, sobre a raiz
// temporária que o pacote-recursos-contrato.pesado.test.ts monta e passa em PACOTE_RAIZ.
import { testePacote } from '../pacote-recursos.ts';

const raiz = process.env.PACOTE_RAIZ;
if (!raiz) throw new Error('PACOTE_RAIZ não definida: esta fixture só roda pelo pacote-recursos-contrato.pesado.test.ts');
testePacote(raiz);
