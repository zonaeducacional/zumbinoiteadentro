// Is the page drawing without the graphics card? A software renderer (SwiftShader, Microsoft's
// Basic Render Driver / WARP, Mesa's llvmpipe) names itself in the WebGL renderer string. The game
// still loads there, slowly; the loading screen and the boot details say so, and the effects
// atlases are drawn at half size (fx/atlas.js).
export const SOFTWARE_RE = /swiftshader|basic render driver|microsoft basic render|llvmpipe|softpipe|software/i;
export const isSoftwareRenderer = (name) => !!name && SOFTWARE_RE.test(String(name));

export const SOFTWARE_TEXT = 'Seu navegador está renderizando sem a placa de vídeo (a aceleração de hardware está desativada ou indisponível). O jogo vai carregar devagar e ter baixo desempenho. Ative a aceleração de hardware nas configurações do navegador e recarregue a página.';
export const SOFTWARE_HOWTO = [
  'Chrome ou Edge: Configurações > Sistema > ative "Usar aceleração gráfica quando disponível" (Chrome: "Usar aceleração de hardware quando disponível") e reinicie o navegador.',
  'Firefox: Configurações > Geral > Desempenho > desmarque "Usar as configurações de desempenho recomendadas", marque "Usar aceleração de hardware quando disponível" e reinicie.',
];

// The renderer string of a WebGL context ('' when it cannot be read).
export function rendererName(gl) {
  try {
    if (!gl || (gl.isContextLost && gl.isContextLost())) return '';
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    return String((dbg && gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) || gl.getParameter(gl.RENDERER) || '');
  } catch { return ''; }
}
