// claude---(a1-colunas)
// O HTML do rodapé da Oficina: massa, altura, barras de atributo e o selo do combo (saiu de tela-oficina.ts pelo limite de 200 linhas).
import type { ResumoOficina } from './resumo-oficina.ts';
import { textoAltura, textoMassa } from './resumo-oficina.ts';

export function htmlDoRodape(r: ResumoOficina): string {
  const barras = r.barras.map(
    (b) => `<div class="b ${b.chave}"><span>${b.rotulo}</span><div class="tr"><i style="width:${
      (100 * b.fracao).toFixed(1)
    }%"></i></div><em>${b.texto}</em></div>`
  ).join('');
  const icone = r.selo.tipo === 'erro' ? '&#10006;' : r.selo.tipo === 'aviso' ? '!' : '&#10004;';
  return `<div class="n"><small>Massa</small><b>${textoMassa(r)}</b></div><div class="n"><small>Altura</small><b>${textoAltura(r)}</b></div>
      <div class="barras">${barras || '<div class="vaz">sem atributos: o combo não monta</div>'}</div>
      <div class="selo ${r.selo.tipo}" title="${r.selo.detalhe.replace(/"/g, '&quot;')}"><i>${icone}</i>${
  r.selo.tipo === 'erro' ? r.selo.detalhe.split('\n')[0] : r.selo.texto
}</div>
      <div class="bt${
  r.combo.ok ? '' : ' off'
}" data-acao="salvar">Salvar combo</div><div class="bt bat${r.combo.ok ? '' : ' off'}" data-acao="batalhar">Batalhar</div>`;
}
