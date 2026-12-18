/**
 * Para lo pesado (los efectos en WebGL): se carga recién al acercarse a su lugar y después de
 * la carga de la página, en un momento libre. No compite con lo que se está viendo.
 */
export function alAcercarse(elemento: Element, margen: string, cargar: () => void): void {
  const enUnMomentoLibre = (): void => {
    if ('requestIdleCallback' in window) window.requestIdleCallback(cargar, { timeout: 1000 });
    else setTimeout(cargar, 200);
  };
  const observador = new IntersectionObserver(
    (entradas) => {
      if (!entradas.some((entrada) => entrada.isIntersecting)) return;
      observador.disconnect();
      if (document.readyState === 'complete') enUnMomentoLibre();
      else window.addEventListener('load', enUnMomentoLibre, { once: true });
    },
    { rootMargin: margen },
  );
  observador.observe(elemento);
}
