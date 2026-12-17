import type { Energia } from '../data/energias';

/**
 * Eventos que se emiten sobre `document` para que otras piezas reaccionen:
 * - La intro avisa cuando se abre y se cierra (por ejemplo, el campo estelar se pausa
 *   mientras está abierta).
 * - El selector de energía avisa cuando cambia el color (el personaje de Contacto cambia
 *   con él).
 * - La intro avisa cuando la cámara baja (con lo que dura), para que el cielo se mueva con ella.
 * - El salto al hiperespacio avisa cuando empieza (con lo que dura) y si se cancela.
 */
export const INTRO_ABIERTA = 'intro:abierta';
export const INTRO_CERRADA = 'intro:cerrada';
export const CAMARA_BAJA = 'camara:baja';
export const ENERGIA_CAMBIADA = 'energia:cambiada';
export const SALTO_INICIADO = 'salto:iniciado';
export const SALTO_CANCELADO = 'salto:cancelado';

declare global {
  interface DocumentEventMap {
    [INTRO_ABIERTA]: Event;
    [INTRO_CERRADA]: Event;
    [CAMARA_BAJA]: CustomEvent<number>;
    [ENERGIA_CAMBIADA]: CustomEvent<Energia>;
    [SALTO_INICIADO]: CustomEvent<number>;
    [SALTO_CANCELADO]: Event;
  }
}
