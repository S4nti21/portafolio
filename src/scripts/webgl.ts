/** Lo que comparten los efectos en WebGL directo: armar el programa y leer el color de energía. */

/** Compila y enlaza, sin esperar el resultado: eso lo mira `enlazado`. */
export function enlazar(
  gl: WebGLRenderingContext,
  vertices: string,
  fragmentos: string,
): WebGLProgram | null {
  const programa = gl.createProgram();
  for (const [tipo, codigo] of [
    [gl.VERTEX_SHADER, vertices],
    [gl.FRAGMENT_SHADER, fragmentos],
  ] as const) {
    const sombreador = gl.createShader(tipo);
    if (!sombreador) return null;
    gl.shaderSource(sombreador, codigo);
    gl.compileShader(sombreador);
    gl.attachShader(programa, sombreador);
  }
  gl.linkProgram(programa);
  return programa;
}

/** Si quedó listo para usar. Preguntarlo traba la página hasta que termine de compilar. */
export function enlazado(gl: WebGLRenderingContext, programa: WebGLProgram): boolean {
  return Boolean(gl.getProgramParameter(programa, gl.LINK_STATUS));
}

export function crearPrograma(
  gl: WebGLRenderingContext,
  vertices: string,
  fragmentos: string,
): WebGLProgram | null {
  const programa = enlazar(gl, vertices, fragmentos);
  return programa && enlazado(gl, programa) ? programa : null;
}

/** Color de la energía elegida, de 0 a 1. */
export function colorEnergia(): [number, number, number] {
  const valores = getComputedStyle(document.documentElement).getPropertyValue('--accrgb');
  const [r = 0, g = 0, b = 0] = valores.trim().split(/\s+/).map(Number);
  return [r / 255, g / 255, b / 255];
}
