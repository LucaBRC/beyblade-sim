// claude---(sfx-gemini)
import fs from 'node:fs';
import path from 'node:path';
import { lerIndiceCsv, SONS_JOGO, SONS_PROCEDURAL, type ManifestoSfx } from './sfx-lista.ts';
import { ACERVO } from './fontes.ts';

const DIR_ACERVO_SFX = path.join(ACERVO, 'sfx');
const DIR_PUBLIC_SFX = path.join(process.cwd(), 'public', 'sfx');

function principal() {
  const caminhoIndice = path.join(DIR_ACERVO_SFX, 'jogo', 'indice.csv');
  if (!fs.existsSync(caminhoIndice)) {
    console.error(`ERRO: índice não encontrado em ${caminhoIndice}`);
    process.exit(1);
  }

  const textoIndice = fs.readFileSync(caminhoIndice, 'utf-8');
  const mapaIndice = lerIndiceCsv(textoIndice);

  fs.mkdirSync(path.join(DIR_PUBLIC_SFX, 'jogo'), { recursive: true });
  fs.mkdirSync(path.join(DIR_PUBLIC_SFX, 'procedural'), { recursive: true });

  const manifesto: ManifestoSfx = {};

  // Processar sons do jogo
  for (const id of SONS_JOGO) {
    const info = mapaIndice.get(id);
    if (!info) {
      console.error(`ERRO: som '${id}' não encontrado no indice.csv`);
      process.exit(1);
    }
    
    const arquivoOrigem = path.join(DIR_ACERVO_SFX, 'jogo', info.arquivo);
    const arquivoDestino = path.join(DIR_PUBLIC_SFX, 'jogo', info.arquivo);
    
    if (!fs.existsSync(arquivoOrigem)) {
      console.error(`ERRO: arquivo de som faltando: ${arquivoOrigem}`);
      process.exit(1);
    }
    
    fs.copyFileSync(arquivoOrigem, arquivoDestino);
    
    manifesto[id] = {
      url: `/sfx/jogo/${info.arquivo}`,
      pitch: info.pitch,
      loop: info.loop
    };
  }

  // Processar sons procedurais
  for (const nome of SONS_PROCEDURAL) {
    const nomeArquivo = `${nome}.wav`;
    const arquivoOrigem = path.join(DIR_ACERVO_SFX, 'procedural', nomeArquivo);
    const arquivoDestino = path.join(DIR_PUBLIC_SFX, 'procedural', nomeArquivo);
    
    if (!fs.existsSync(arquivoOrigem)) {
      console.error(`ERRO: arquivo de som faltando: ${arquivoOrigem}`);
      process.exit(1);
    }
    
    fs.copyFileSync(arquivoOrigem, arquivoDestino);
    
    manifesto[nome] = {
      url: `/sfx/procedural/${nomeArquivo}`,
      pitch: 1,
      loop: nome.endsWith('_loop')
    };
  }

  fs.writeFileSync(
    path.join(DIR_PUBLIC_SFX, 'manifesto.json'),
    JSON.stringify(manifesto, null, 2)
  );
  console.log(`SFX copiados com sucesso. Manifesto salvo em public/sfx/manifesto.json`);
}

principal();
