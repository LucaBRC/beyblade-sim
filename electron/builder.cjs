// claude---(electron)
module.exports = {
  appId: 'br.luca.beyblade',
  productName: 'Beyblade Simulador',
  directories: { output: 'D:/beyblade/app' },
  files: ['dist/**/*', 'electron/*.cjs', 'package.json', '!electron/builder.cjs'],
  asar: true,
  npmRebuild: false,
  electronDownload: { cache: 'D:/beyblade/cache/electron' },
  electronLanguages: ['pt-BR'],
  win: { target: [{ target: 'portable', arch: ['x64'] }], signExecutable: false },
  artifactName: 'Beyblade-Simulador-${version}-portatil.exe',
};
