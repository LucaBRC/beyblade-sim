// claude---(uml-drago)
// Os glb pintados das 3 variantes do Ultimate Meteo L-Drago Assault 85XF (acervo/modelagem/ultimate-meteo-l-drago-assault-85xf/<bey>.glb),
// feitos no Blender pelo designer: os 5 nós raiz levam o id da geometria de cada peça (fo-l-drago, cw-l-drago-assault, mw-meteo, tr-85,
// bo-xf). Ligado em `MODELOS_PRONTOS`.
const uml = (id: string): [string, string] => [id, `modelagem/ultimate-meteo-l-drago-assault-85xf/${id}.glb`];

export const MODELOS_UML_DRAGO: Readonly<Record<string, string>> = Object.fromEntries([
  uml('ultimate-meteo-l-drago-assault-85xf'),
  uml('ultimate-meteo-l-drago-assault-85xf-bb123'),
  uml('ultimate-meteo-l-drago-assault-85xf-supreme'),
]);
