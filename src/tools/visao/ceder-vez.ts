// claude---(desempenho-boot)
// Trabalho em fatias: chame `ceder()` entre as unidades de um laço longo e ele devolve a vez ao navegador (para pintar e tratar entrada)
// sempre que as unidades já gastaram `orcamentoMs` desde a última vez. Sem isso o laço de retratos juntava vários beys numa tarefa só
// (os glb já em cache resolvem em microtarefa) e o jogo parava 300 ms de cada vez.
export type Esperar = () => Promise<void>;

const proximaTarefa: Esperar = () => new Promise((resolver) => { setTimeout(resolver, 0); });

export function cederQuandoEstourar(
  orcamentoMs: number, agora: () => number = () => performance.now(), esperar: Esperar = proximaTarefa
): () => Promise<void> {
  let inicio = agora();
  return async () => {
    if (agora() - inicio < orcamentoMs) return;
    await esperar();
    inicio = agora();
  };
}
