// claude---(pacote-no-portao) L2 (pesada): o pacote (npm run app:pacote) tem os recursos que exige. Achado do hybrid-regra: o Counter Tempo 130RS
// entrou sem glb, o app:pacote quebraria ("Recurso obrigatório ausente") e o portão passou, porque só imprimia N-1/N. Agora, com PORTAO_EXIGE_ASSETS=1
// (o portão), o glb que falta de qualquer bey (ou o manifesto de sons) reprova este teste; sem a variável (worktree, sem public/modelos) ele pula,
// com o motivo no nome.
// A prova de que ele fica vermelho com a falta está em pacote-recursos-contrato.pesado.test.ts (numa cópia temporária, nunca no public/ real).
import { fileURLToPath } from 'node:url';
import { testePacote } from './pacote-recursos.ts';

testePacote(fileURLToPath(new URL('../../', import.meta.url)));
