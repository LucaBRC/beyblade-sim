// claude---(electron)
// Código executado pelo teste no renderer isolado; nenhuma API Node é exposta à página.
const batalha = `(() => {
  const hud = document.getElementById('hud')?.textContent ?? '';
  const recursos = performance.getEntriesByType('resource').map(r => r.name);
  return { hud, tick: Number(hud.match(/· tick (\\d+)/)?.[1] ?? 0),
    canvas: !!document.querySelector('canvas'), require: typeof require, process: typeof process,
    modelos: recursos.filter(r => r.endsWith('.glb')), sons: recursos.filter(r => r.endsWith('.wav')) };
})()`;

const hashes = `(() => ({ pronto: document.getElementById('veredito')?.dataset.pronto,
  veredito: document.getElementById('veredito')?.textContent,
  replays: Object.fromEntries([...document.querySelectorAll('[data-replay]')]
    .map(l => [l.dataset.replay, JSON.parse(l.dataset.hashes)])) }))()`;

const canal = `new Promise((resolver, rejeitar) => {
  const canal = new BroadcastChannel('beyblade-arcade');
  const limite = setTimeout(() => { canal.close(); rejeitar(Error('BroadcastChannel sem resposta')); }, 8000);
  canal.onmessage = e => {
    if (e.data.tipo !== 'estado' || !e.data.fisicaPuraNaRodada) return;
    clearTimeout(limite); canal.close(); resolver(e.data);
  };
  canal.postMessage({ tipo: 'fisica-pura', ligada: true });
  canal.postMessage({ tipo: 'repetir' });
})`;

const sons = `(async () => {
  const manifesto = await (await fetch('/sfx/manifesto.json')).json();
  const contexto = new AudioContext();
  let total = 0;
  try {
    for (const som of Object.values(manifesto)) {
      const resposta = await fetch(som.url);
      if (!resposta.ok) throw Error('Som ausente: ' + som.url);
      const buffer = await contexto.decodeAudioData(await resposta.arrayBuffer());
      if (!buffer.length) throw Error('Som vazio: ' + som.url);
      total++;
    }
    return total;
  } finally { await contexto.close(); }
})()`;

const seguranca = `(async () => {
  let redeBloqueada = false;
  try { await fetch('https://example.org/'); } catch { redeBloqueada = true; }
  const janelaRemota = window.open('https://example.org/', 'remoto');
  const salvar = await fetch('/__painel/salvar', { method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chave: 'teste', valor: 'x' }) }); // claude---(salvar-exe) valor inválido: a rota existe mas NÃO grava no arquivo real do dono
  const salvos = await fetch('/__painel/salvos');
  return { redeBloqueada, janelaRemotaBloqueada: janelaRemota === null,
    salvarStatus: salvar.status, salvar: await salvar.json(), salvosStatus: salvos.status };
})()`;

module.exports = { batalha, hashes, canal, sons, seguranca };
