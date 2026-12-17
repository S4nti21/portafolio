/**
 * Salto al hiperespacio al abrir una misión desde el inicio (links con data-saltar): las
 * estrellas se estiran, el contenido se va y recién entonces se cambia de página. La llegada
 * la dibuja el campo estelar de la página nueva; las transiciones están en global.css.
 */
import { prefetch } from 'astro:prefetch';
import { CLAVE_SALTO } from '../data/salto';
import { SALTO_CANCELADO, SALTO_INICIADO } from './eventos';

/** Lo que se ve el viaje antes de pedir la página. */
const DURACION_MS = 620;
/** Si la página no llegó en este tiempo, vuelve el contenido. */
const ESPERA_MAXIMA_MS = 5000;

/** Clic que abre el link en la misma pestaña (con teclado, Enter también cuenta). */
function esClicSimple(evento: MouseEvent): boolean {
  return (
    evento.button === 0 &&
    !evento.defaultPrevented &&
    !evento.metaKey &&
    !evento.ctrlKey &&
    !evento.shiftKey &&
    !evento.altKey
  );
}

function recordar(destino: string | null): void {
  try {
    if (destino) sessionStorage.setItem(CLAVE_SALTO, destino);
    else sessionStorage.removeItem(CLAVE_SALTO);
  } catch {
    // Sin sessionStorage la página nueva entra sin la llegada: no es grave.
  }
}

export function iniciarSalto(): void {
  const raiz = document.documentElement;
  const movimientoReducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  let salida = 0;
  let espera = 0;

  const volver = (): void => {
    window.clearTimeout(salida);
    window.clearTimeout(espera);
    if (raiz.dataset.salto !== 'ida') return;
    delete raiz.dataset.salto;
    recordar(null);
    document.dispatchEvent(new Event(SALTO_CANCELADO));
  };

  document.addEventListener('click', (evento) => {
    const enlace =
      evento.target instanceof Element
        ? evento.target.closest<HTMLAnchorElement>('a[data-saltar]')
        : null;
    if (!enlace || movimientoReducido.matches || !esClicSimple(evento)) return;
    evento.preventDefault();
    if (raiz.dataset.salto === 'ida') return;

    const destino = new URL(enlace.href);
    prefetch(destino.href, { ignoreSlowConnection: true });
    recordar(destino.pathname);
    raiz.dataset.salto = 'ida';
    document.dispatchEvent(new CustomEvent(SALTO_INICIADO, { detail: DURACION_MS }));
    salida = window.setTimeout(() => {
      window.location.assign(destino.href);
      espera = window.setTimeout(volver, ESPERA_MAXIMA_MS);
    }, DURACION_MS);
  });

  // Con "atrás", el navegador puede revivir la página tal como quedó: a medio saltar.
  window.addEventListener('pageshow', (evento) => {
    if (evento.persisted) volver();
  });
}
