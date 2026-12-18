/**
 * La levitación de Entrenamiento: piedras, nombres y tarjetas flotan desordenados y, al llegar a un
 * grupo, la Fuerza los ordena. Mide el lugar de cada cosa, las mueve a todas con la misma
 * perspectiva y decide cuándo ordenar cada grupo; las piedras las dibuja piedras.ts.
 * Entrenamiento.astro descarga este archivo al acercarse a la sección; el 3D se prepara después,
 * más cerca todavía, porque crear el contexto WebGL y compilar no puede pasar durante la carga.
 */
import { ENERGIA_CAMBIADA } from './eventos';
import { crearAzar, crearPintor, FORMAS, type Charco, type Piedra, type Pintor } from './piedras';
import { colorEnergia } from './webgl';

const DPR_MAXIMO = 1.5;
const PASO_MAXIMO = 0.05;
/** Rapidez del resorte, en 1/s: sin rebote, cada cosa llega a su lugar en más o menos un segundo. */
const RAPIDEZ = 8;
/** Con esta parte del camino por recorrer ya se la da por llegada. */
const CERCA = 0.003;
/** Un grupo se ordena cuando su borde de arriba pasa el 75 % de la pantalla. */
const LLEGADA = '0px 0px -25% 0px';
/** Un inicio tan viejo que ya está todo en su lugar. */
const YA = -1e9;
/** Perspectiva: a qué distancia, en px, está el ojo. */
const FOCO = 900;
/** Cuánto lienzo sobra arriba y abajo de la pantalla, en px. */
const SOBRANTE = 200;
/** A esta distancia de la pantalla se prepara el 3D: media pantalla antes. */
const PREPARAR = '50% 0px';
const MOUSE = { radio: 110, empuje: 14 };
/** Cuando solo flotan (nada se ordena ni lo corre el mouse) alcanza con 30 cuadros por segundo. */
const CUADRO_EN_REPOSO = 1 / 30;
/** Lo que dura, como mucho, el ordenar un grupo. */
const ORDENANDO = 2;

interface Caja {
  x: number;
  y: number;
  ancho: number;
  alto: number;
}

/** Dónde anda una cosa antes de que la ordenen, respecto de su lugar. */
interface Desorden {
  /** De -1 a 1: se multiplican por lo que haya lugar para correrse. */
  x: number;
  y: number;
  z: number;
  giro: number;
  /** Para que no se muevan todas juntas. */
  fase: number;
}

interface Flotante {
  casa: Caja;
  desorden: Desorden;
  /** Segundos que espera desde que se ordena su grupo. */
  retraso: number;
}

interface Nombre extends Flotante {
  elemento: HTMLElement;
  quieto: boolean;
}

interface Roca extends Flotante {
  hueco: HTMLElement;
  forma: number;
  semilla: number;
  inclinacion: readonly [number, number, number];
  empuje: { x: number; y: number };
}

interface Grupo {
  elemento: HTMLElement;
  enElAire: boolean;
  /** Cuándo se empezó a ordenar, en segundos; null si todavía flota. */
  inicio: number | null;
  nombres: Nombre[];
  /** De abajo hacia arriba: así cada una tapa a la de abajo. */
  rocas: Roca[];
}

interface Suelta {
  x: number;
  y: number;
  z: number;
  ancho: number;
  forma: number;
  semilla: number;
  fase: number;
}

const SIN_MEDIR: Caja = { x: 0, y: 0, ancho: 0, alto: 0 };
const limitar = (v: number, min: number, max: number): number => Math.max(min, Math.min(max, v));

/** Dónde está un elemento dentro de la sección, sin contar lo que lo corra un transform. */
function lugar(elemento: HTMLElement, seccion: HTMLElement): Caja {
  let [x, y] = [0, 0];
  let e: Element | null = elemento;
  while (e instanceof HTMLElement && e !== seccion) {
    x += e.offsetLeft;
    y += e.offsetTop;
    e = e.offsetParent;
  }
  return { x, y, ancho: elemento.offsetWidth, alto: elemento.offsetHeight };
}

/** Cuánto le falta a una cosa para llegar: 1 es desordenada, 0 es en su lugar. */
function falta(grupo: Grupo, retraso: number, ahora: number): number {
  if (grupo.inicio === null) return 1;
  const t = ahora - grupo.inicio - retraso;
  if (t <= 0) return 1;
  const resto = (1 + RAPIDEZ * t) * Math.exp(-RAPIDEZ * t);
  return resto < CERCA ? 0 : resto;
}

function armarGrupos(seccion: HTMLElement): Grupo[] {
  const azar = crearAzar(2026);
  const entre = (a: number, b: number): number => a + azar() * (b - a);
  const signo = (): number => (azar() < 0.5 ? -1 : 1);
  const desorden = (y = signo() * entre(0.35, 1)): Desorden => ({
    x: signo() * entre(0.35, 1),
    y,
    z: entre(-300, 200),
    giro: signo() * entre(0.3, 1),
    fase: entre(0, Math.PI * 2),
  });
  /** Los nombres de una pila se abren en abanico: flotan desordenados, pero sin pisarse. */
  const abanico = (i: number, total: number): Desorden => ({
    ...desorden((i - (total - 1) / 2) * 0.22 + entre(0.15, 0.3)),
    x: (i % 2 ? 1 : -1) * entre(0.35, 1),
  });
  let semilla = 0;

  return [...seccion.querySelectorAll<HTMLElement>('[data-grupo]')].map((elemento) => {
    const enElAire = elemento.hasAttribute('data-en-el-aire');
    const huecos = [...elemento.querySelectorAll<HTMLElement>('[data-roca]')];
    // Las pilas se arman desde abajo; lo que queda en el aire, sin orden.
    const turno = (i: number): number =>
      enElAire ? entre(0, 0.3) : (huecos.length - 1 - i) * 0.07;
    const rocas = huecos.map((hueco, i): Roca => ({
      hueco,
      casa: SIN_MEDIR,
      desorden: desorden(),
      retraso: turno(i),
      forma: Number(hueco.dataset.roca),
      semilla: ++semilla,
      inclinacion: [entre(-0.12, 0.12), entre(-0.7, 0.7), entre(-0.05, 0.05)],
      empuje: { x: 0, y: 0 },
    }));
    const nombres = [...elemento.querySelectorAll<HTMLElement>('[data-flota]')].map(
      (flota, i): Nombre => ({
        elemento: flota,
        casa: SIN_MEDIR,
        // Lo demás se corre sobre todo hacia abajo: arriba están los títulos.
        desorden: huecos.length && !enElAire ? abanico(i, huecos.length) : desorden(entre(-0.2, 1)),
        // Las tarjetas del toolkit no tienen piedra: llegan una atrás de otra.
        retraso: huecos.length ? turno(i) + 0.05 : i * 0.04,
        quieto: true,
      }),
    );
    return { elemento, enElAire, inicio: null, nombres, rocas: rocas.reverse() };
  });
}

/** Piedras sueltas a distintas distancias, donde no haya texto. */
function sembrar(seccion: HTMLElement): Suelta[] {
  const azar = crearAzar(66);
  const [ancho, alto] = [seccion.clientWidth, seccion.clientHeight];
  const cuantas = ancho < 768 ? 8 : 16;
  const ocupado = [
    ...seccion.querySelectorAll<HTMLElement>('h2, h3, h4, p, [data-flota], [data-roca]'),
  ].map((e) => lugar(e, seccion));
  const sueltas: Suelta[] = [];

  for (let intento = 0; intento < cuantas * 40 && sueltas.length < cuantas; intento++) {
    const s: Suelta = {
      x: azar() * ancho,
      // Lejos de los bordes de la sección, para que ninguna salga cortada.
      y: 80 + azar() * (alto - 200),
      z: -500 + azar() * 420,
      ancho: 18 + azar() * 34,
      forma: Math.floor(azar() * FORMAS),
      semilla: 100 + sueltas.length,
      fase: azar() * Math.PI * 2,
    };
    const libre = !ocupado.some(
      (c) =>
        s.x > c.x - s.ancho &&
        s.x < c.x + c.ancho + s.ancho &&
        s.y > c.y - s.ancho &&
        s.y < c.y + c.alto + s.ancho,
    );
    if (libre && sueltas.every((o) => Math.hypot(o.x - s.x, o.y - s.y) > 130)) sueltas.push(s);
  }
  return sueltas;
}

export function montarLevitacion(seccion: HTMLElement): void {
  const lienzo = seccion.querySelector<HTMLCanvasElement>('[data-lienzo-piedras]');
  if (!lienzo) return;

  let pintor: Pintor | null = null;
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const grupos = armarGrupos(seccion);
  let sueltas: Suelta[] = [];
  let color = colorEnergia();
  let raton: { x: number; y: number } | null = null;
  let [arriba, altoLienzo, anchoLienzo] = [0, 0, 0];
  let cuadro = 0;
  let pintado = 0;
  let mouseMovido = -ORDENANDO;
  let aLaVista = false;
  let perdido = false;

  const medir = (): void => {
    for (const grupo of grupos) {
      for (const roca of grupo.rocas) roca.casa = lugar(roca.hueco, seccion);
      for (const nombre of grupo.nombres) nombre.casa = lugar(nombre.elemento, seccion);
    }
    sueltas = sembrar(seccion);
    altoLienzo = 0;
  };

  /**
   * El lienzo cubre lo que se ve (y un poco más) y va en la página: se mueve con el texto.
   * Devuelve true si hubo que moverlo o cambiarle el tamaño (queda en blanco).
   */
  const colocar = (pintor: Pintor, caja: DOMRect): boolean => {
    const alto = Math.round(Math.min(caja.height, window.innerHeight + 2 * SOBRANTE));
    const desde = -caja.top;
    const corto =
      desde < arriba + SOBRANTE / 2 ||
      desde + window.innerHeight > arriba + altoLienzo - SOBRANTE / 2;
    if (!corto && alto === altoLienzo && caja.width === anchoLienzo) return false;
    const [viejoArriba, viejoAlto, viejoAncho] = [arriba, altoLienzo, anchoLienzo];
    arriba = Math.round(limitar(desde - SOBRANTE, 0, caja.height - alto));
    [altoLienzo, anchoLienzo] = [alto, caja.width];
    lienzo.style.transform = `translateY(${arriba}px)`;
    lienzo.style.height = `${alto}px`;
    pintor.medir(caja.width, alto, Math.min(window.devicePixelRatio || 1, DPR_MAXIMO));
    // En las puntas de la sección el lienzo no se mueve: no hace falta repintar por eso.
    return arriba !== viejoArriba || alto !== viejoAlto || caja.width !== viejoAncho;
  };

  const moverNombres = (ahora: number, ancho: number): void => {
    const corrida = Math.min(120, ancho * 0.18);
    for (const grupo of grupos) {
      for (const nombre of grupo.nombres) {
        const r = falta(grupo, nombre.retraso, ahora);
        const { style } = nombre.elemento;
        if (r === 0) {
          if (!nombre.quieto) style.transform = style.opacity = '';
          nombre.quieto = true;
          continue;
        }
        nombre.quieto = false;
        const d = nombre.desorden;
        const flote = reducido ? 0 : Math.sin(ahora * 1.3 + d.fase) * 6;
        const z = d.z * r;
        style.transform = `translate(${(d.x * corrida * r).toFixed(1)}px, ${((d.y * 70 + flote) * r).toFixed(1)}px) rotate(${(d.giro * 7 * r).toFixed(2)}deg) scale(${(FOCO / (FOCO - z)).toFixed(3)})`;
        // Apagados mientras flotan (no tapan a lo que se está leyendo); se encienden al llegar.
        style.opacity = ((1 - 0.45 * r) * limitar(1 + z / 600, 0.6, 1)).toFixed(2);
      }
    }
  };

  const pintar = (pintor: Pintor, ahora: number, paso: number, caja: DOMRect): void => {
    const corrida = Math.min(120, caja.width * 0.18);
    const enPantalla = (y: number): boolean => y > -120 && y < altoLienzo + 120;
    const charcos: Charco[] = [];
    const fondo: Piedra[] = [];
    const rocas: (Piedra & { z: number })[] = [];

    const centro = window.innerHeight / 2 - caja.top;
    for (const s of sueltas) {
      const escala = FOCO / (FOCO - s.z);
      // Lo lejano se queda atrás al scrollear.
      const paralaje = reducido ? 0 : (centro - s.y) * (-s.z / FOCO) * 0.35;
      const flote = reducido ? 0 : Math.sin(ahora * 0.7 + s.fase) * 6;
      const y = s.y + paralaje + flote - arriba;
      if (!enPantalla(y)) continue;
      fondo.push({
        forma: s.forma,
        semilla: s.semilla,
        x: s.x,
        y,
        ancho: s.ancho * escala,
        alto: s.ancho * escala * 0.72,
        giro: [s.fase, s.fase + (reducido ? 0 : ahora * 0.12), s.fase * 0.5],
        luz: 0.3 + escala * 0.35,
      });
    }

    const empujando = 1 - Math.exp(-9 * paso);
    for (const grupo of grupos) {
      for (const [i, roca] of grupo.rocas.entries()) {
        const { casa, desorden: d, empuje } = roca;
        const r = falta(grupo, roca.retraso, ahora);
        const z = d.z * r;
        const escala = FOCO / (FOCO - z);
        const flote = reducido ? 0 : Math.sin(ahora * 1.6 + d.fase);
        let x = casa.x + casa.ancho / 2 + d.x * corrida * r;
        let y = casa.y + casa.alto / 2 + (d.y * 70 + flote * 6) * r;
        // En el aire: un poco más arriba de donde apoyaría, y nunca del todo quieta.
        if (grupo.enElAire) y += -5 + flote * 4;

        // El mouse corre las piedras que tiene cerca.
        let [hastaX, hastaY] = [0, 0];
        if (raton) {
          const dx = x - (raton.x - caja.left);
          const dy = y - (raton.y - caja.top);
          const lejos = Math.hypot(dx, dy);
          if (lejos > 0 && lejos < MOUSE.radio) {
            const fuerza = ((1 - lejos / MOUSE.radio) * MOUSE.empuje) / lejos;
            [hastaX, hastaY] = [dx * fuerza, dy * fuerza];
          }
        }
        empuje.x += (hastaX - empuje.x) * empujando;
        empuje.y += (hastaY - empuje.y) * empujando;
        x += empuje.x;
        y += empuje.y - arriba;

        const apoyo = casa.y + casa.alto - arriba;
        if (grupo.enElAire) {
          if (r < 1 && enPantalla(apoyo)) {
            const ancho = casa.ancho * 1.3;
            charcos.push({
              x: casa.x + casa.ancho / 2,
              y: apoyo + 15,
              ancho,
              alto: 10,
              fuerza: 0.4 * (1 - r),
            });
          }
        } else if (i === 0 && r < 1 && enPantalla(apoyo)) {
          const ancho = casa.ancho * 2.2;
          charcos.push({
            x: casa.x + casa.ancho / 2,
            y: apoyo + 7,
            ancho,
            alto: 22,
            fuerza: 0.55 * (1 - r),
          });
        }

        if (!enPantalla(y)) continue;
        const giro = d.giro * r;
        const vuelta = grupo.enElAire && !reducido ? Math.sin(ahora * 0.35 + d.fase) * 0.5 : 0;
        rocas.push({
          forma: roca.forma,
          semilla: roca.semilla,
          x,
          y,
          ancho: casa.ancho * escala,
          // Un poco más altas que su renglón, para que se toquen.
          alto: casa.alto * 1.14 * escala,
          giro: [
            roca.inclinacion[0] + giro * 1.6,
            roca.inclinacion[1] + giro * 2.2 + vuelta,
            roca.inclinacion[2] + giro * 0.9,
          ],
          luz: limitar(1 + z / 600, 0.45, 1.08),
          z,
        });
      }
    }
    // De lejos a cerca; las que están apoyadas conservan el orden de la pila.
    rocas.sort((a, b) => a.z - b.z);
    pintor.pintar(charcos, [...fondo, ...rocas], color);
  };

  const hayMovimiento = (ahora: number): boolean =>
    ahora - mouseMovido < ORDENANDO ||
    grupos.some((g) => g.inicio !== null && ahora - g.inicio < ORDENANDO);

  const dibujar = (marca: number): void => {
    cuadro = 0;
    const ahora = marca / 1000;
    const caja = seccion.getBoundingClientRect();
    const movido = pintor ? colocar(pintor, caja) : false;
    // Con un margen de medio cuadro: si no, a 60 Hz se saltearían de a dos.
    const toca = ahora - pintado > CUADRO_EN_REPOSO - 0.008;
    if (reducido || movido || toca || hayMovimiento(ahora)) {
      const paso = limitar(ahora - pintado, 0, PASO_MAXIMO);
      pintado = ahora;
      moverNombres(ahora, caja.width);
      if (pintor) pintar(pintor, ahora, paso, caja);
    }
    if (aLaVista && !reducido && !document.hidden) cuadro = requestAnimationFrame(dibujar);
  };

  const pedir = (): void => {
    if (!cuadro && !perdido) cuadro = requestAnimationFrame(dibujar);
  };

  medir();
  // Lo que ya se está mirando (o quedó arriba) no se desordena delante de la vista.
  for (const grupo of grupos) {
    if (reducido || grupo.elemento.getBoundingClientRect().top < window.innerHeight) {
      grupo.inicio = YA;
    }
  }
  moverNombres(performance.now() / 1000, seccion.clientWidth);

  const llegada = new IntersectionObserver(
    (entradas) => {
      for (const entrada of entradas) {
        if (!entrada.isIntersecting) continue;
        const grupo = grupos.find((g) => g.elemento === entrada.target);
        if (grupo) grupo.inicio ??= performance.now() / 1000;
        llegada.unobserve(entrada.target);
        pedir();
      }
    },
    { rootMargin: LLEGADA },
  );
  for (const grupo of grupos) if (grupo.inicio === null) llegada.observe(grupo.elemento);

  // Fuera de pantalla no se dibuja nada.
  const vista = new IntersectionObserver(
    ([entrada]) => {
      aLaVista = entrada?.isIntersecting ?? false;
      if (aLaVista) pedir();
    },
    { rootMargin: '100px 0px' },
  );
  vista.observe(seccion);

  const medidas = new ResizeObserver(() => {
    medir();
    pedir();
  });
  medidas.observe(seccion);
  void document.fonts.ready.then(() => {
    medir();
    pedir();
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && aLaVista) pedir();
  });
  document.addEventListener(ENERGIA_CAMBIADA, () => {
    color = colorEnergia();
    pedir();
  });
  if (reducido) {
    // Sin animación: se vuelve a dibujar solo cuando el lienzo tiene que moverse.
    window.addEventListener('scroll', () => aLaVista && pedir(), { passive: true });
  } else {
    window.addEventListener(
      'pointermove',
      (evento) => {
        if (evento.pointerType === 'touch') return;
        raton = { x: evento.clientX, y: evento.clientY };
        mouseMovido = evento.timeStamp / 1000;
      },
      { passive: true },
    );
    document.documentElement.addEventListener('pointerleave', () => (raton = null));
  }

  /** Sin WebGL (o si se pierde) quedan los nombres ordenados, sin huecos. */
  function abandonar(): void {
    perdido = true;
    cancelAnimationFrame(cuadro);
    llegada.disconnect();
    vista.disconnect();
    medidas.disconnect();
    for (const grupo of grupos) grupo.inicio = YA;
    moverNombres(performance.now() / 1000, seccion.clientWidth);
    seccion.classList.add('sin-piedras');
  }
  lienzo.addEventListener('webglcontextlost', abandonar);

  const cerca = new IntersectionObserver(
    ([entrada]) => {
      if (!entrada?.isIntersecting) return;
      cerca.disconnect();
      crearPintor(lienzo)
        .then((nuevo) => {
          if (!nuevo) return abandonar();
          pintor = nuevo;
          altoLienzo = 0;
          pintado = 0;
          pedir();
        })
        .catch(abandonar);
    },
    { rootMargin: PREPARAR },
  );
  cerca.observe(seccion);
}
