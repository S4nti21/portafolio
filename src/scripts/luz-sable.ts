/**
 * La luz del sable sobre la foto de Mi historia: se apaga la luz y un sable ilumina la cara con la
 * energía elegida. WebGL directo, sin librerías. Historia.astro descarga este archivo recién al
 * acercarse a la foto, y nunca con movimiento reducido; WebGL se prepara cuando ya se la mira.
 *
 * El relieve (src/assets/foto-relieve.webp) es de esa foto: rojo y verde son la orientación de la
 * superficie; azul, la profundidad. Si cambia la foto hay que volver a generarlo o borrarlo (sin
 * el archivo no hay efecto y la foto queda como siempre).
 */
import { ENERGIA_CAMBIADA, INTRO_CERRADA } from './eventos';

const relieves = import.meta.glob<string>('../assets/foto-relieve.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});

/** La primera vez que se llega, lo que tarda en volver la foto. */
const DURACION_PRIMERA_MS = 3200;
/** Al cambiar de energía. */
const DURACION_ENERGIA_MS = 2600;
/** Al sacar el mouse o levantar el dedo. */
const DURACION_SALIDA_MS = 900;
/** Desde esta parte visible del marco se considera que se está mirando la foto. */
const PARTE_A_LA_VISTA = 0.49;
/** Cuánto hay que mover el dedo de costado para que cuente como arrastre, en px. */
const ARRASTRE_MINIMO = 8;
const DPR_MAXIMO = 1.5;
const PASO_MAXIMO = 0.05;
/** Rapidez con la que cada valor va hacia su meta, en 1/s. */
const RIGIDEZ = { x: 5, energia: 9, noche: 6 };
const CLAVES = ['x', 'energia', 'noche'] as const;
const QUIETO = 0.001;

const VERTICES =
  'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}';

/*
 * f: la foto; r: el relieve; c: color de la energía; a y b: punta y base del sable;
 * e: cuánto se encendió la hoja; m: cuánto se apagó la luz. A lo que está lejos (el azul del
 * relieve es bajo) le llega menos luz: si no, una pared clara se quema al lado del sable.
 */
const FRAGMENTOS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 u;uniform sampler2D f,r;uniform vec3 c,a,b;uniform float e,m;
vec3 cerca(vec3 q){vec3 d=b-a;return a+d*clamp(dot(q-a,d)/dot(d,d),0.,1.);}
void main(){vec2 t=vec2(u.x,1.-u.y);vec3 foto=texture2D(f,t).rgb,k=texture2D(r,t).rgb;foto*=foto;
vec3 n=vec3(k.xy*2.-1.,0.);n.z=sqrt(max(.05,1.-dot(n.xy,n.xy)));
vec3 q=vec3((u.x-.5)*1.6,(u.y-.5)*2.,k.z*.55);vec3 l=cerca(q)-q;float d=length(l);l/=d;
float s=1.;for(int i=1;i<14;i++){vec3 w=q+l*d*float(i)/15.;float z=texture2D(r,vec2(w.x/1.6+.5,.5-w.y*.5)).z*.55;s=min(s,1.-clamp((z-w.z-.02)/.14,0.,1.)*.75);}
float dif=max(dot(n,l)*.72+.28,0.),luma=dot(foto,vec3(.3,.59,.11));
float esp=pow(max(dot(n,normalize(l+vec3(0.,0.,1.))),0.),28.)*.22;float borde=pow(1.-n.z,1.6)*max(dot(n,l),0.)*1.4;
vec3 alb=mix(foto,vec3(luma),.42);
float alcance=mix(.3,1.,smoothstep(.25,.55,k.z));
vec3 noche=alb*vec3(.030,.036,.055)+(alb*c*c*(dif*1.0+borde)*s*e*2.6/(.22+d*d*3.2)+c*esp*s*e*luma*3.5/(.3+d*d*3.))*alcance;
vec3 o=mix(foto,noche,m);
vec2 g=q.xy,A=a.xy,B=mix(a.xy,b.xy,e),D=B-A;float h=length(g-A-D*clamp(dot(g-A,D)/max(dot(D,D),1e-4),0.,1.));
float nucleo=smoothstep(.021,.014,h),halo=.010/(h*h*9.+.010)*.85+.05/(h*3.+.14)*.12;
o=mix(o,vec3(1.),nucleo*m*step(.01,e));o+=c*c*halo*m*e*(1.-nucleo);
gl_FragColor=vec4(sqrt(clamp(o,0.,1.)),1.);}`;

function crearPrograma(gl: WebGLRenderingContext): WebGLProgram | null {
  const programa = gl.createProgram();
  for (const [tipo, codigo] of [
    [gl.VERTEX_SHADER, VERTICES],
    [gl.FRAGMENT_SHADER, FRAGMENTOS],
  ] as const) {
    const sombreador = gl.createShader(tipo);
    if (!sombreador) return null;
    gl.shaderSource(sombreador, codigo);
    gl.compileShader(sombreador);
    gl.attachShader(programa, sombreador);
  }
  gl.linkProgram(programa);
  return gl.getProgramParameter(programa, gl.LINK_STATUS) ? programa : null;
}

function subirTextura(gl: WebGLRenderingContext, unidad: number, imagen: TexImageSource): void {
  gl.activeTexture(gl.TEXTURE0 + unidad);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, imagen);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
}

/** La misma parte de la foto que se ve en el marco (object-fit: cover en 4:5). */
function recortar(foto: HTMLImageElement): HTMLCanvasElement {
  const alto = Math.min(foto.naturalHeight, foto.naturalWidth * 1.25);
  const ancho = alto * 0.8;
  const recorte = document.createElement('canvas');
  recorte.width = 880;
  recorte.height = 1100;
  recorte
    .getContext('2d')
    ?.drawImage(
      foto,
      (foto.naturalWidth - ancho) / 2,
      (foto.naturalHeight - alto) / 2,
      ancho,
      alto,
      0,
      0,
      recorte.width,
      recorte.height,
    );
  return recorte;
}

/** Color de la energía elegida, de 0 a 1. */
function colorEnergia(): [number, number, number] {
  const valores = getComputedStyle(document.documentElement).getPropertyValue('--accrgb');
  const [r = 0, g = 0, b = 0] = valores.trim().split(/\s+/).map(Number);
  return [r / 255, g / 255, b / 255];
}

/** Se resuelve cuando se ve al menos media foto, con la intro cerrada y la cámara quieta. */
function alMirarLaFoto(marco: HTMLElement): Promise<void> {
  return new Promise((listo) => {
    let aLaVista = false;
    let espera = 0;
    const probar = (): void => {
      window.clearTimeout(espera);
      const raiz = document.documentElement.dataset;
      if (!aLaVista || raiz.intro === 'abierta') return;
      if (raiz.camara !== undefined) {
        espera = window.setTimeout(probar, 200);
        return;
      }
      observador.disconnect();
      document.removeEventListener(INTRO_CERRADA, alCerrarIntro);
      listo();
    };
    // El evento llega antes de que la cámara arranque: se espera un turno.
    const alCerrarIntro = (): void => void window.setTimeout(probar, 0);
    const observador = new IntersectionObserver(
      ([entrada]) => {
        aLaVista = (entrada?.intersectionRatio ?? 0) >= PARTE_A_LA_VISTA;
        probar();
      },
      { threshold: [0, 0.5] },
    );
    document.addEventListener(INTRO_CERRADA, alCerrarIntro);
    observador.observe(marco);
  });
}

export async function montarLuzSable(marco: HTMLElement, lienzo: HTMLCanvasElement): Promise<void> {
  const foto = marco.querySelector('img');
  const [urlRelieve] = Object.values(relieves);
  if (!foto || !urlRelieve) return;

  foto.loading = 'eager';
  await foto.decode();
  // Para recortar hace falta una copia sin srcset (sale de la caché): en pantallas densas el
  // navegador corrige las medidas de la original y el recorte saldría de otra parte.
  const copia = new Image();
  copia.src = foto.currentSrc || foto.src;
  const relieve = new Image();
  relieve.src = urlRelieve;
  await Promise.all([copia.decode(), relieve.decode()]);

  // Bajar y decodificar no traba nada; compilar y subir las texturas, sí.
  await alMirarLaFoto(marco);
  const gl = lienzo.getContext('webgl', { antialias: false, alpha: false });
  if (!gl) return;
  const programa = crearPrograma(gl);
  if (!programa) return;
  gl.useProgram(programa);
  // Un solo triángulo que cubre todo el lienzo.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const posicion = gl.getAttribLocation(programa, 'p');
  gl.enableVertexAttribArray(posicion);
  gl.vertexAttribPointer(posicion, 2, gl.FLOAT, false, 0, 0);

  subirTextura(gl, 0, recortar(copia));
  // El relieve son datos, no colores: sin correcciones del navegador.
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  subirTextura(gl, 1, relieve);
  const u = (nombre: string) => gl.getUniformLocation(programa, nombre);
  gl.uniform1i(u('f'), 0);
  gl.uniform1i(u('r'), 1);
  const uniformes = { color: u('c'), punta: u('a'), base: u('b'), energia: u('e'), noche: u('m') };

  const actual = { x: -0.62, energia: 0, noche: 0 };
  const meta = { x: 0.5, energia: 0, noche: 0 };
  let color = colorEnergia();
  let cuadro = 0;
  let antes = 0;
  let apagado = 0;
  let espera = 0;
  let visible = false;
  let aLaVista = false;
  let encima = false;
  let pendiente = true;
  let perdido = false;

  const pintar = (): void => {
    const escala = Math.min(window.devicePixelRatio || 1, DPR_MAXIMO);
    const ancho = Math.round(marco.clientWidth * escala);
    const alto = Math.round(marco.clientHeight * escala);
    if (lienzo.width !== ancho || lienzo.height !== alto) {
      lienzo.width = ancho;
      lienzo.height = alto;
    }
    gl.viewport(0, 0, ancho, alto);
    gl.uniform3fv(uniformes.color, color);
    gl.uniform3f(uniformes.punta, actual.x * 0.72, -1.15, 0.62);
    gl.uniform3f(uniformes.base, actual.x * 1.28, 0.78, 0.5);
    gl.uniform1f(uniformes.energia, actual.energia);
    gl.uniform1f(uniformes.noche, actual.noche);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    // Sin luz apagada se ve la foto original, que es más nítida que la del lienzo.
    lienzo.toggleAttribute('data-activa', actual.noche > QUIETO);
  };

  const avanzar = (ahora: number): void => {
    const paso = Math.max(0, Math.min(PASO_MAXIMO, (ahora - antes) / 1000));
    antes = ahora;
    let falta = 0;
    for (const clave of CLAVES) {
      actual[clave] =
        meta[clave] + (actual[clave] - meta[clave]) * Math.exp(-RIGIDEZ[clave] * paso);
      falta += Math.abs(meta[clave] - actual[clave]);
    }
    const quieto = falta < QUIETO;
    if (quieto) Object.assign(actual, meta);
    pintar();
    cuadro = quieto ? 0 : requestAnimationFrame(avanzar);
  };

  const animar = (): void => {
    if (cuadro || !visible || perdido) return;
    antes = performance.now();
    cuadro = requestAnimationFrame(avanzar);
  };

  const encender = (si: boolean): void => {
    meta.energia = meta.noche = si ? 1 : 0;
    animar();
  };

  const mostrar = (ms: number): void => {
    window.clearTimeout(apagado);
    encender(true);
    apagado = window.setTimeout(() => {
      if (!encima) encender(false);
    }, ms);
  };

  /** Deja la foto normal y el sable en reposo, sin animar. */
  const reiniciar = (): void => {
    window.clearTimeout(apagado);
    cancelAnimationFrame(cuadro);
    cuadro = 0;
    encima = false;
    meta.energia = meta.noche = actual.energia = actual.noche = 0;
    lienzo.removeAttribute('data-activa');
  };

  /** La primera vez que se mira la foto, con la intro cerrada y la cámara quieta. */
  const intentar = (): void => {
    window.clearTimeout(espera);
    if (!pendiente || !aLaVista || document.documentElement.dataset.intro === 'abierta') return;
    if (document.documentElement.dataset.camara !== undefined) {
      espera = window.setTimeout(intentar, 200);
      return;
    }
    pendiente = false;
    mostrar(DURACION_PRIMERA_MS);
  };

  const apuntar = (evento: PointerEvent): void => {
    const caja = marco.getBoundingClientRect();
    meta.x = ((evento.clientX - caja.left) / caja.width - 0.5) * 1.5;
    animar();
  };

  // Mouse y lápiz: el sable sigue al puntero mientras está encima. Dedo: deslizar de costado lo
  // mueve (lo vertical sigue desplazando la página) y un toque lo prende un momento.
  let desde: { x: number; y: number } | null = null;
  let arrastrando = false;

  // Cuenta también el primer movimiento: el puntero puede haber estado encima antes de que esto
  // existiera, y entonces no llega el evento de entrada.
  const seguir = (evento: PointerEvent): void => {
    if (!encima) {
      encima = true;
      pendiente = false;
      window.clearTimeout(apagado);
      encender(true);
    }
    apuntar(evento);
  };

  marco.addEventListener('pointerenter', (evento) => {
    if (evento.pointerType !== 'touch') seguir(evento);
  });
  marco.addEventListener('pointerleave', (evento) => {
    if (evento.pointerType === 'touch') return;
    encima = false;
    mostrar(DURACION_SALIDA_MS);
  });
  marco.addEventListener('pointerdown', (evento) => {
    if (evento.pointerType !== 'touch') return;
    desde = { x: evento.clientX, y: evento.clientY };
    arrastrando = false;
  });
  marco.addEventListener('pointermove', (evento) => {
    if (evento.pointerType !== 'touch') {
      seguir(evento);
      return;
    }
    if (!desde) return;
    const dx = Math.abs(evento.clientX - desde.x);
    if (!arrastrando && dx > ARRASTRE_MINIMO && dx > Math.abs(evento.clientY - desde.y)) {
      arrastrando = true;
      pendiente = false;
      window.clearTimeout(apagado);
      encender(true);
    }
    if (arrastrando) apuntar(evento);
  });
  marco.addEventListener('pointerup', (evento) => {
    if (evento.pointerType !== 'touch' || !desde) return;
    const toque = Math.hypot(evento.clientX - desde.x, evento.clientY - desde.y) < ARRASTRE_MINIMO;
    desde = null;
    if (arrastrando) {
      mostrar(DURACION_SALIDA_MS);
    } else if (toque) {
      pendiente = false;
      apuntar(evento);
      mostrar(DURACION_PRIMERA_MS);
    }
  });
  // El navegador se quedó con el gesto para desplazar la página.
  marco.addEventListener('pointercancel', (evento) => {
    if (evento.pointerType !== 'touch') return;
    desde = null;
    if (arrastrando) mostrar(DURACION_SALIDA_MS);
  });

  // El evento llega antes de que la cámara arranque: se espera un turno.
  document.addEventListener(INTRO_CERRADA, () => window.setTimeout(intentar, 0));
  document.addEventListener(ENERGIA_CAMBIADA, () => {
    color = colorEnergia();
    if (perdido || !aLaVista) return;
    pintar();
    mostrar(DURACION_ENERGIA_MS);
  });

  const observador = new IntersectionObserver(
    ([entrada]) => {
      if (!entrada) return;
      visible = entrada.isIntersecting;
      aLaVista = entrada.intersectionRatio >= PARTE_A_LA_VISTA;
      if (!visible) reiniciar();
      else intentar();
    },
    { threshold: [0, 0.5] },
  );
  observador.observe(marco);

  // Si el navegador se queda sin WebGL, queda la foto normal.
  lienzo.addEventListener('webglcontextlost', () => {
    reiniciar();
    perdido = true;
    observador.disconnect();
  });
}
