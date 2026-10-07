// claude---(sfx-gemini)
import fs from 'node:fs';
import path from 'node:path';
import { DIR_JOGO_3DS, gerarConjunto3ds } from './sfx-3ds.ts'; // claude---(leva-efeitos-sons)
import { DIR_BANCO_CC0, gerarBancoCc0 } from './sfx-banco.ts'; // claude---(sfx-bonitos)

const DIR_ACERVO_SFX = 'D:\\beyblade\\acervo\\sons\\final-gemini';
const DIR_PUBLIC_SFX = path.join(process.cwd(), 'public', 'sfx');

function principal() {
  if (!fs.existsSync(DIR_ACERVO_SFX)) {
    console.error(`ERRO: pasta de sons finais não encontrada em ${DIR_ACERVO_SFX}`);
    process.exit(1);
  }

  // Clear or recreate the destination directory
  if (fs.existsSync(DIR_PUBLIC_SFX)) {
    fs.rmSync(DIR_PUBLIC_SFX, { recursive: true, force: true });
  }
  fs.mkdirSync(DIR_PUBLIC_SFX, { recursive: true });

  const arquivos = fs.readdirSync(DIR_ACERVO_SFX).filter(a => a.endsWith('.wav') && !a.startsWith('demo'));
  const manifesto: Record<string, { url: string, pitch: number, loop: boolean }> = {};

  for (const arquivo of arquivos) {
    const id = arquivo.replace('.wav', '');
    const arquivoOrigem = path.join(DIR_ACERVO_SFX, arquivo);
    const arquivoDestino = path.join(DIR_PUBLIC_SFX, arquivo);
    
    fs.copyFileSync(arquivoOrigem, arquivoDestino);
    
    manifesto[id] = {
      url: `/sfx/${arquivo}`,
      pitch: 1,
      loop: id === 'raspao_loop' || id.startsWith('giro_')
    };
  }

  // claude---(leva-efeitos-sons) o conjunto "sons do 3DS" (chaves ds3_*, opção desligada)
  Object.assign(manifesto, gerarConjunto3ds(DIR_JOGO_3DS, DIR_PUBLIC_SFX));
  Object.assign(manifesto, gerarBancoCc0(DIR_BANCO_CC0, DIR_PUBLIC_SFX)); // claude---(sfx-bonitos) o banco CC0 (chaves cc0_*, opção desligada)
  fs.writeFileSync(
    path.join(DIR_PUBLIC_SFX, 'manifesto.json'),
    JSON.stringify(manifesto, null, 2)
  );
  console.log(`SFX copiados com sucesso de ${DIR_ACERVO_SFX}. Manifesto salvo em public/sfx/manifesto.json`);
}

principal();
