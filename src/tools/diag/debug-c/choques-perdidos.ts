// claude---(debug-c) conta os fatos `choque` que a visão perde (contato recalculado depois do passo devolve null)
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarContexto, novaRodada, avancar } from '../../visao/batalha.ts';

const [a = 'ray-unicorno-d125cs', b = 'vulcan-horuseus-145d', ...sementes] = process.argv.slice(2);
const dados = await carregarDadosNode();
const ctx = criarContexto(dados);
for (const s of (sementes.length ? sementes : ['988099', '1', '2', '3', '4', '5']).map(Number)) {
  const r = novaRodada(ctx, a, b, s);
  let fatos = 0, vistos = 0, perdidosForte = 0;
  for (let t = 0; t < 120_000 && !r.resultado; t++) {
    const k = avancar(r, ctx);
    const f = r.ultimos.filter((x) => x.tipo === 'choque');
    fatos += f.length; vistos += k.length;
    for (const x of f) if (!k.some((c) => c.tick === x.tick) && (x.impulsoLivre ?? x.impulso) >= 0.124) perdidosForte++;
  }
  console.log(`semente ${s}: ${fatos} choques no sim, ${vistos} chegam à visão, ${fatos - vistos} perdidos (${perdidosForte} forte/fortíssimo)`);
}
