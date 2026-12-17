/**
 * Campo estelar de fondo: réplica de la lógica del canvas de "Portafolio v3".
 *
 * - 3 capas con cantidad máxima, densidad (px² por estrella), tamaño, velocidad con el
 *   scroll, deriva por segundo y paralaje con el mouse propios.
 * - Titileo con seno por estrella y tintes cálidos/fríos.
 * - Scroll y mouse suavizados según el tiempo: responden igual a 60 que a 144 Hz.
 * - Estrella fugaz cada 7–17 s.
 * - Cuando la cámara baja al terminar la intro, cada capa se mueve según su profundidad.
 * - Salto al hiperespacio: las estrellas se estiran al abrir una misión y vuelven a puntos
 *   en la página nueva (ver src/scripts/salto.ts).
 * - devicePixelRatio con tope en 1.75.
 * - Se pausa con la pestaña oculta y mientras la intro está abierta.
 * - Con prefers-reduced-motion dibuja un solo cuadro estático.
 */

import {
  CAMARA_BAJA,
  INTRO_ABIERTA,
  INTRO_CERRADA,
  SALTO_CANCELADO,
  SALTO_INICIADO,
} from './eventos';

interface ConfigCapa {
  /** Cantidad máxima de estrellas. */
  readonly max: number;
  /** Densidad: px² de pantalla por estrella. */
  readonly densidad: number;
  /** Lado del punto, en px. */
  readonly tamano: number;
  /** Desplazamiento por cada px de scroll. */
  readonly velocidadScroll: number;
  /** Deriva constante, en px por segundo. */
  readonly deriva: number;
  /** Desplazamiento máximo por paralaje con el mouse, en px. */
  readonly paralaje: number;
}

interface Estrella {
  /** Posición normalizada (0–1). */
  readonly x: number;
  readonly y: number;
  /** Fase y velocidad del titileo. */
  readonly fase: number;
  readonly titileo: number;
  /** Opacidad base. */
  readonly alfa: number;
}

interface Capa extends ConfigCapa {
  /** Estrellas agrupadas por tinte (índice de TINTES_UNICOS). */
  readonly porTinte: readonly (readonly Estrella[])[];
  /** Estrellas visibles según el tamaño de la pantalla, agrupadas por tinte. */
  visibles: Estrella[][];
}

interface EstrellaFugaz {
  readonly inicio: number;
  readonly x: number;
  readonly y: number;
  readonly angulo: number;
  readonly largo: number;
  readonly velocidad: number;
}

const CAPAS: readonly ConfigCapa[] = [
  { max: 600, densidad: 3000, tamano: 0.8, velocidadScroll: 0.06, deriva: 1.5, paralaje: 8 },
  { max: 260, densidad: 7000, tamano: 1.2, velocidadScroll: 0.18, deriva: 4, paralaje: 18 },
  { max: 90, densidad: 18000, tamano: 1.8, velocidadScroll: 0.38, deriva: 8, paralaje: 34 },
];

/** Tintes posibles: el blanco cálido aparece 3 de cada 5 veces, como en v3. */
const TINTES_UNICOS = ['255,246,236', '210,225,255', '255,226,200'] as const;
const SORTEO_TINTES = [0, 0, 0, 1, 2] as const;

const DPR_MAXIMO = 1.75;
const PASO_MAXIMO = 0.05;
/** Rigidez del suavizado, en 1/s: a 60 Hz es acercarse un 10 % (scroll) y un 5 % (mouse) por cuadro. */
const RIGIDEZ_SCROLL = 6.32;
const RIGIDEZ_MOUSE = 3.08;
const ALFA_ESTATICO = 0.85;
const DURACION_FUGAZ = 1.1;
const PRIMERA_FUGAZ = 5;
/** Lo que tardan las estrellas en volver a ser puntos al llegar de un salto, en segundos. */
const DURACION_LLEGADA = 0.7;
/** Scroll que recorre el cielo cuando baja la cámara, en altos de pantalla. */
const RECORRIDO_CAMARA = 1.8;

function crearCapa(config: ConfigCapa): Capa {
  const porTinte: Estrella[][] = TINTES_UNICOS.map(() => []);
  for (let i = 0; i < config.max; i++) {
    const tinte = SORTEO_TINTES[Math.floor(Math.random() * SORTEO_TINTES.length)] ?? 0;
    porTinte[tinte]?.push({
      x: Math.random(),
      y: Math.random(),
      fase: Math.random() * 6.28,
      titileo: 0.3 + Math.random() * 1.6,
      alfa: 0.35 + Math.random() * 0.65,
    });
  }
  return { ...config, porTinte, visibles: porTinte.map(() => []) };
}

/** Parte del camino que se recorre en `segundos`, igual en uno o en varios cuadros. */
function suavizado(rigidez: number, segundos: number): number {
  return 1 - Math.exp(-rigidez * segundos);
}

/** Módulo positivo (el % de JS conserva el signo). */
function envolver(valor: number, limite: number): number {
  return ((valor % limite) + limite) % limite;
}

class CampoEstelar {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly capas: Capa[];
  private readonly consultaMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');

  private ancho = 0;
  private alto = 0;
  private reducido = this.consultaMovimiento.matches;
  private pausadoPorIntro = false;
  private idFrame = 0;
  private ultimo = 0;
  /** Tiempo de animación en segundos (solo avanza mientras corre el loop). */
  private tiempo = 0;
  private scrollY = window.scrollY;
  private scrollSuave = window.scrollY;
  private mouseX = 0;
  private mouseY = 0;
  private mouseSuaveX = 0;
  private mouseSuaveY = 0;
  private fugaz: EstrellaFugaz | null = null;
  /** Salto en curso: de puntos a líneas (ida) o al revés (llegada). */
  private salto: { sentido: 'ida' | 'llegada'; inicio: number; duracion: number } | null = null;
  private camara: { inicio: number; duracion: number } | null = null;
  private proximaFugaz = PRIMERA_FUGAZ;
  private redimensionPendiente = true;

  constructor(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.capas = CAPAS.map(crearCapa);
  }

  iniciar(): void {
    window.addEventListener('resize', this.alRedimensionar, { passive: true });
    window.addEventListener('scroll', this.alScrollear, { passive: true });
    window.addEventListener('pointermove', this.alMoverPuntero, { passive: true });
    document.addEventListener('visibilitychange', this.alCambiarVisibilidad);
    document.addEventListener(INTRO_ABIERTA, this.alAbrirIntro);
    document.addEventListener(INTRO_CERRADA, this.alCerrarIntro);
    document.addEventListener(CAMARA_BAJA, this.alBajarCamara);
    document.addEventListener(SALTO_INICIADO, this.alSaltar);
    document.addEventListener(SALTO_CANCELADO, this.alCancelarSalto);
    this.consultaMovimiento.addEventListener('change', this.alCambiarMovimiento);
    this.pausadoPorIntro = document.documentElement.dataset.intro === 'abierta';
    if (document.documentElement.dataset.salto === 'llegada') {
      this.salto = { sentido: 'llegada', inicio: 0, duracion: DURACION_LLEGADA };
    }
    this.arrancar();
  }

  /** Arranca el loop, o dibuja el cuadro estático si hay movimiento reducido. */
  private arrancar(): void {
    this.detener();
    if (this.reducido) {
      this.dibujarEstatico();
      return;
    }
    if (document.hidden || this.pausadoPorIntro) return;
    this.ultimo = performance.now();
    this.idFrame = requestAnimationFrame(this.cuadro);
  }

  private detener(): void {
    cancelAnimationFrame(this.idFrame);
    this.idFrame = 0;
  }

  private readonly cuadro = (ahora: number): void => {
    this.idFrame = requestAnimationFrame(this.cuadro);
    const paso = Math.min(PASO_MAXIMO, (ahora - this.ultimo) / 1000);
    this.ultimo = ahora;
    this.tiempo += paso;
    const mouse = suavizado(RIGIDEZ_MOUSE, paso);
    this.scrollSuave += (this.scrollY - this.scrollSuave) * suavizado(RIGIDEZ_SCROLL, paso);
    this.mouseSuaveX += (this.mouseX - this.mouseSuaveX) * mouse;
    this.mouseSuaveY += (this.mouseY - this.mouseSuaveY) * mouse;
    this.dibujar(false);
  };

  private dibujarEstatico(): void {
    this.dibujar(true);
  }

  /** Ajusta el buffer del canvas al tamaño en pantalla y recalcula las estrellas visibles. */
  private ajustarTamano(): boolean {
    const ancho = this.canvas.clientWidth;
    const alto = this.canvas.clientHeight;
    if (!ancho || !alto) return false;
    const dpr = Math.min(window.devicePixelRatio || 1, DPR_MAXIMO);
    this.canvas.width = Math.round(ancho * dpr);
    this.canvas.height = Math.round(alto * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ancho = ancho;
    this.alto = alto;
    const area = ancho * alto;
    for (const capa of this.capas) {
      // Mantiene la proporción por tinte: toma de cada grupo la fracción que corresponde.
      const fraccion = Math.min(capa.max, Math.round(area / capa.densidad)) / capa.max;
      capa.visibles = capa.porTinte.map((grupo) =>
        grupo.slice(0, Math.round(grupo.length * fraccion)),
      );
    }
    this.redimensionPendiente = false;
    return true;
  }

  /** Lo que le falta recorrer a la cámara, en px de scroll: 0 cuando está quieta. */
  private descenso(): number {
    const camara = this.camara;
    if (!camara) return 0;
    const avance = (this.tiempo - camara.inicio) / camara.duracion;
    if (avance < 1) return (1 - avance) ** 3 * this.alto * RECORRIDO_CAMARA;
    this.camara = null;
    return 0;
  }

  /** Cuánto están estiradas las estrellas: 0 son puntos; 1, el salto a toda velocidad. */
  private estiramiento(): number {
    const salto = this.salto;
    if (!salto) return 0;
    const avance = Math.min(1, (this.tiempo - salto.inicio) / salto.duracion);
    if (salto.sentido === 'ida') return avance ** 3;
    if (avance < 1) return (1 - avance) ** 3;
    this.salto = null;
    delete document.documentElement.dataset.salto;
    return 0;
  }

  /** Suma al trazo una estrella estirada desde el centro, cada una a su velocidad. */
  private trazar(x: number, y: number, estrella: Estrella, estirado: number): void {
    const centroX = this.ancho / 2;
    const centroY = this.alto / 2;
    const cola = 1 - 0.25 * estirado;
    const cabeza = 1 + 1.6 * estirado * (0.4 + estrella.fase / 6.28);
    this.ctx.moveTo(centroX + (x - centroX) * cola, centroY + (y - centroY) * cola);
    this.ctx.lineTo(centroX + (x - centroX) * cabeza + 0.1, centroY + (y - centroY) * cabeza);
  }

  private dibujar(estatico: boolean): void {
    if (this.redimensionPendiente && !this.ajustarTamano()) return;
    const { ctx, ancho, alto, tiempo } = this;
    ctx.clearRect(0, 0, ancho, alto);

    const scroll = estatico ? 0 : this.scrollSuave - this.descenso();
    const mouseX = estatico ? 0 : this.mouseSuaveX;
    const mouseY = estatico ? 0 : this.mouseSuaveY;
    const estirado = estatico ? 0 : this.estiramiento();
    if (estirado > 0) {
      ctx.lineCap = 'round';
      ctx.strokeStyle = `rgb(${215 - 60 * estirado}, ${230 - 20 * estirado}, 255)`;
      ctx.globalAlpha = 0.45 + 0.55 * estirado;
    }

    this.capas.forEach((capa, indiceCapa) => {
      const desplazamiento = scroll * capa.velocidadScroll + tiempo * capa.deriva;
      const paralajeX = -mouseX * capa.paralaje;
      const paralajeY = -mouseY * capa.paralaje;
      const lado = capa.tamano;
      const conHalo = indiceCapa === CAPAS.length - 1;
      // Las líneas de cada capa van en un solo trazo.
      if (estirado > 0) {
        ctx.lineWidth = lado * (1 + estirado);
        ctx.beginPath();
      }

      capa.visibles.forEach((grupo, indiceTinte) => {
        ctx.fillStyle = `rgb(${TINTES_UNICOS[indiceTinte] ?? TINTES_UNICOS[0]})`;
        for (const estrella of grupo) {
          const y = envolver(estrella.y * alto - desplazamiento + paralajeY, alto);
          const x = envolver(estrella.x * ancho + paralajeX, ancho);
          if (estirado > 0) {
            this.trazar(x, y, estrella, estirado);
            continue;
          }
          const alfa = estatico
            ? estrella.alfa * ALFA_ESTATICO
            : estrella.alfa *
              (0.55 + 0.45 * Math.sin(tiempo * estrella.titileo * 2 + estrella.fase));
          ctx.globalAlpha = alfa;
          ctx.fillRect(x - lado / 2, y - lado / 2, lado, lado);
          // Las estrellas grandes y más brillantes llevan un halo suave.
          if (conHalo && estrella.alfa > 0.85) {
            ctx.globalAlpha = alfa * 0.12;
            ctx.fillRect(x - 3, y - 3, 6, 6);
          }
        }
      });
      if (estirado > 0) ctx.stroke();
    });
    ctx.globalAlpha = 1;

    if (!estatico && estirado === 0) this.dibujarFugaz();
  }

  private dibujarFugaz(): void {
    const { ctx, ancho, alto, tiempo } = this;
    if (!this.fugaz && tiempo > this.proximaFugaz) {
      this.fugaz = {
        inicio: tiempo,
        x: ancho * (0.3 + Math.random() * 0.65),
        y: alto * Math.random() * 0.35,
        angulo: Math.PI * (0.76 + Math.random() * 0.1),
        largo: 110 + Math.random() * 120,
        velocidad: ancho * 0.45 + 260,
      };
    }
    const fugaz = this.fugaz;
    if (!fugaz) return;

    const progreso = (tiempo - fugaz.inicio) / DURACION_FUGAZ;
    if (progreso > 1 || progreso < 0) {
      this.fugaz = null;
      this.proximaFugaz = tiempo + 7 + Math.random() * 10;
      return;
    }
    const coseno = Math.cos(fugaz.angulo);
    const seno = Math.sin(fugaz.angulo);
    const recorrido = progreso * fugaz.velocidad;
    const cabezaX = fugaz.x + coseno * recorrido;
    const cabezaY = fugaz.y + seno * recorrido;
    const colaX = cabezaX - coseno * fugaz.largo;
    const colaY = cabezaY - seno * fugaz.largo;

    const degradado = ctx.createLinearGradient(cabezaX, cabezaY, colaX, colaY);
    degradado.addColorStop(0, `rgba(255,248,240,${Math.sin(progreso * Math.PI).toFixed(3)})`);
    degradado.addColorStop(1, 'rgba(255,248,240,0)');
    ctx.strokeStyle = degradado;
    ctx.lineWidth = 1.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cabezaX, cabezaY);
    ctx.lineTo(colaX, colaY);
    ctx.stroke();
  }

  private readonly alRedimensionar = (): void => {
    this.redimensionPendiente = true;
    // Con movimiento reducido no hay loop: se redibuja el cuadro estático.
    if (this.reducido) this.dibujarEstatico();
  };

  private readonly alScrollear = (): void => {
    this.scrollY = window.scrollY;
  };

  private readonly alMoverPuntero = (evento: PointerEvent): void => {
    this.mouseX = evento.clientX / window.innerWidth - 0.5;
    this.mouseY = evento.clientY / window.innerHeight - 0.5;
  };

  private readonly alCambiarVisibilidad = (): void => {
    if (document.hidden) this.detener();
    else this.arrancar();
  };

  private readonly alAbrirIntro = (): void => {
    this.pausadoPorIntro = true;
    this.camara = null;
    this.detener();
  };

  private readonly alCerrarIntro = (): void => {
    this.pausadoPorIntro = false;
    this.arrancar();
  };

  private readonly alBajarCamara = (evento: CustomEvent<number>): void => {
    this.camara = { inicio: this.tiempo, duracion: evento.detail / 1000 };
  };

  private readonly alSaltar = (evento: CustomEvent<number>): void => {
    this.salto = { sentido: 'ida', inicio: this.tiempo, duracion: evento.detail / 1000 };
  };

  private readonly alCancelarSalto = (): void => {
    this.salto = null;
  };

  private readonly alCambiarMovimiento = (evento: MediaQueryListEvent): void => {
    this.reducido = evento.matches;
    this.arrancar();
  };
}

/** Busca el canvas del campo estelar y lo pone en marcha. */
export function iniciarCampoEstelar(): void {
  const canvas = document.querySelector<HTMLCanvasElement>('[data-campo-estelar]');
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;
  new CampoEstelar(canvas, ctx).iniciar();
}
