// claude---(sfx-gemini)
import fs from 'node:fs';
import path from 'node:path';

const DIR_ACERVO_SFX = 'D:\\beyblade\\acervo\\sons\\final-gemini';
const DIR_PUBLIC_SFX = path.join(process.cwd(), 'public', 'sfx');

function principal() {
  if (!fs.existsSync(DIR_ACERVO_SFX)) {
    console.error(`ERRO: pasta de sons finais nÃ£o encontrada em ${DIR_ACERVO_SFX}`);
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

  fs.writeFileSync(
    path.join(DIR_PUBLIC_SFX, 'manifesto.json'),
    JSON.stringify(manifesto, null, 2)
  );
  console.log(`SFX copiados com sucesso de ${DIR_ACERVO_SFX}. Manifesto salvo em public/sfx/manifesto.json`);
}

principal();
