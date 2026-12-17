/**
 * Hologramas de las portadas. Con mouse o teclado el cambio a color lo resuelve el CSS. Acá
 * queda lo que necesita JavaScript:
 * - Pedir el logo a color cuando la portada se acerca: como está tapado, el navegador no lo
 *   baja solo y al pasar el mouse se vería el fondo vacío.
 * - En pantallas sin mouse, pasar a color la portada que cruza el centro de la pantalla.
 */

/** Llama a `alCambiar` cada vez que una portada entra o sale de la zona que marca `margen`. */
function observar(
  piezas: Element[],
  margen: string,
  alCambiar: (pieza: Element, visible: boolean, observador: IntersectionObserver) => void,
): void {
  const observador = new IntersectionObserver(
    (entradas) => {
      for (const { target, isIntersecting } of entradas) {
        alCambiar(target, isIntersecting, observador);
      }
    },
    { rootMargin: margen },
  );
  piezas.forEach((pieza) => observador.observe(pieza));
}

export function iniciarHologramas(): void {
  const piezas = Array.from(document.querySelectorAll('[data-holograma]'));
  if (!('IntersectionObserver' in window)) return;

  observar(piezas, '600px 0px', (pieza, cerca, observador) => {
    if (!cerca) return;
    observador.unobserve(pieza);
    const logo = pieza.querySelector('img');
    if (logo) logo.loading = 'eager';
  });

  if (window.matchMedia('(hover: hover)').matches) return;
  // Solo cuenta una franja del 10 % en el medio de la pantalla.
  observar(piezas, '-45% 0px', (pieza, enElCentro) => {
    pieza.toggleAttribute('data-color', enElCentro);
  });
}
