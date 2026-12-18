/**
 * La parte 3D de Entrenamiento: arma unas pocas formas de piedra por código y las dibuja con WebGL
 * directo, con una luz blanca de arriba y otra de costado del color de la energía. No sabe nada de
 * la página: recibe dónde va cada piedra, en píxeles CSS del lienzo.
 */
import { enlazado, enlazar } from './webgl';

export interface Piedra {
  forma: number;
  /** Fija el veteado: cada piedra tiene el suyo. */
  semilla: number;
  /** Centro y tamaño, en px del lienzo. */
  x: number;
  y: number;
  ancho: number;
  alto: number;
  /** Giro en radianes sobre cada eje. */
  giro: readonly [number, number, number];
  /** 1 es la luz normal; menos, para lo que está lejos. */
  luz: number;
}

/** El charco de luz donde se apoya una pila (negro sobre negro no se vería como sombra). */
export interface Charco {
  x: number;
  y: number;
  ancho: number;
  alto: number;
  fuerza: number;
}

export type Color = readonly [number, number, number];

export interface Pintor {
  medir(ancho: number, alto: number, escala: number): void;
  /** Las piedras van en orden: cada una tapa a las anteriores. */
  pintar(charcos: readonly Charco[], piedras: readonly Piedra[], color: Color): void;
}

export const FORMAS = 6;

const VERTICES_ROCA = `attribute vec3 p,n;uniform vec2 L;uniform vec3 C,M;uniform mat3 G;uniform float F;varying vec3 vn,vo;
void main(){vec3 q=G*(p*M);vec2 s=C.xy+vec2(q.x,-q.y);
gl_Position=vec4(s.x/L.x*2.-1.,1.-s.y/L.y*2.,C.z-F*q.z/length(M),1.);vn=G*(n/M);vo=p*M;}`;

/*
 * vn: normal; vo: punto de la piedra en px, para que el grano tenga el mismo tamaño en todas.
 * E: color de la energía; K: cuánta luz le llega; S: corrimiento del veteado.
 */
const FRAGMENTOS_ROCA = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec3 E,S;uniform float K;varying vec3 vn,vo;
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float r(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){mat3 R=mat3(0.,.8,.6,-.8,.36,-.48,-.6,-.48,.64);
vec3 q=vo*.085+S,q2=R*q*2.6,q3=R*q2*1.7;float a=r(q),b=r(q2),c=r(q3);
vec3 g=vec3(r(q2+vec3(.5,0,0))-b,r(q2+vec3(0,.5,0))-b,r(q2+vec3(0,0,.5))-b);
vec3 n=normalize(normalize(vn)-g*.75);
float tono=.21+.2*a+.12*(b-.5)+.06*smoothstep(.6,.9,c)-.05*smoothstep(.4,.1,c);
vec3 veta=mix(vec3(.95,.98,1.04),vec3(1.09,1.,.9),smoothstep(.35,.65,r(q*.55+7.)));
vec3 arriba=normalize(vec3(-.45,.8,.4)),costado=normalize(vec3(.92,.05,.38));
float da=max(dot(n,arriba),0.),db=max(dot(n,costado),0.);
float oclusion=.5+.5*smoothstep(-.85,.4,n.y);
vec3 col=tono*veta*(vec3(.2)+vec3(1.,.96,.9)*da*1.05+E*db*2.)*oclusion;
col+=E*pow(max(dot(n,normalize(costado+vec3(0,0,1))),0.),30.)*.6;
col+=E*pow(1.-max(n.z,0.),2.4)*max(dot(n.xy,vec2(.96,.28)),0.)*.95;
col+=pow(max(dot(n,normalize(arriba+vec3(0,0,1))),0.),40.)*.1;
gl_FragColor=vec4(pow(col*K,vec3(.9)),1.);}`;

const VERTICES_CHARCO = `attribute vec2 p;uniform vec2 L,C,M;varying vec2 v;
void main(){vec2 s=C+p*M;gl_Position=vec4(s.x/L.x*2.-1.,1.-s.y/L.y*2.,0.,1.);v=p;}`;
const FRAGMENTOS_CHARCO = `precision mediump float;uniform vec3 E;uniform float K;varying vec2 v;
void main(){float a=max(1.-length(v),0.);a=a*a*(3.-2.*a)*K;gl_FragColor=vec4(E*a,a);}`;

type Vector = [number, number, number];

/** Azar repetible: la misma semilla da siempre la misma piedra. */
export function crearAzar(semilla: number): () => number {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Esfera de triángulos parejos: un icosaedro partido tres veces. */
function esfera(): { puntos: Vector[]; caras: Vector[] } {
  const t = (1 + Math.sqrt(5)) / 2;
  const puntos: Vector[] = [];
  const sumar = ([x, y, z]: Vector): number => {
    const largo = Math.hypot(x, y, z);
    return puntos.push([x / largo, y / largo, z / largo]) - 1;
  };
  for (const [a, b] of [
    [-1, t],
    [1, t],
    [-1, -t],
    [1, -t],
  ] as const) {
    sumar([a, b, 0]);
  }
  for (const [a, b] of [
    [-1, t],
    [1, t],
    [-1, -t],
    [1, -t],
  ] as const) {
    sumar([0, a, b]);
  }
  for (const [a, b] of [
    [t, -1],
    [t, 1],
    [-t, -1],
    [-t, 1],
  ] as const) {
    sumar([a, 0, b]);
  }
  let caras: Vector[] = [
    [0, 11, 5],
    [0, 5, 1],
    [0, 1, 7],
    [0, 7, 10],
    [0, 10, 11],
    [1, 5, 9],
    [5, 11, 4],
    [11, 10, 2],
    [10, 7, 6],
    [7, 1, 8],
    [3, 9, 4],
    [3, 4, 2],
    [3, 2, 6],
    [3, 6, 8],
    [3, 8, 9],
    [4, 9, 5],
    [2, 4, 11],
    [6, 2, 10],
    [8, 6, 7],
    [9, 8, 1],
  ];
  const medios = new Map<string, number>();
  const medio = (a: number, b: number): number => {
    const clave = a < b ? `${a},${b}` : `${b},${a}`;
    let indice = medios.get(clave);
    if (indice === undefined) {
      const [p, q] = [puntos[a] as Vector, puntos[b] as Vector];
      indice = sumar([p[0] + q[0], p[1] + q[1], p[2] + q[2]]);
      medios.set(clave, indice);
    }
    return indice;
  };
  for (let vuelta = 0; vuelta < 3; vuelta++) {
    caras = caras.flatMap(([a, b, c]): Vector[] => {
      const [ab, bc, ca] = [medio(a, b), medio(b, c), medio(c, a)];
      return [
        [a, ab, ca],
        [b, bc, ab],
        [c, ca, bc],
        [ab, bc, ca],
      ];
    });
  }
  return { puntos, caras };
}

/**
 * Una piedra: la esfera cortada por planos (las caras de una roca partida), rugosa, y estirada para
 * ocupar justo la caja de -1 a 1. Devuelve posición y normal de cada punto, intercaladas.
 */
function tallar(base: ReturnType<typeof esfera>, semilla: number): Float32Array {
  const azar = crearAzar(semilla);
  const cortes = Array.from({ length: 9 }, () => {
    const z = azar() * 2 - 1;
    const angulo = azar() * Math.PI * 2;
    const radio = Math.sqrt(1 - z * z);
    const normal: Vector = [radio * Math.cos(angulo), radio * Math.sin(angulo), z];
    return { normal, hasta: 0.6 + azar() * 0.28 };
  });
  const fases = Array.from({ length: 6 }, () => azar() * Math.PI * 2);
  const [fa = 0, fb = 0, fc = 0, fd = 0, fe = 0, ff = 0] = fases;
  const puntos = base.puntos.map(([x, y, z]): Vector => {
    let p: Vector = [x, y, z];
    for (const { normal, hasta } of cortes) {
      const sobra = p[0] * normal[0] + p[1] * normal[1] + p[2] * normal[2] - hasta;
      if (sobra > 0) {
        p = [p[0] - normal[0] * sobra, p[1] - normal[1] * sobra, p[2] - normal[2] * sobra];
      }
    }
    const rugoso =
      1 +
      0.09 * Math.sin(p[0] * 2.3 + fa) * Math.sin(p[1] * 2.9 + fb) * Math.sin(p[2] * 2.6 + fc) +
      0.05 * Math.sin(p[0] * 6.1 + fd) * Math.sin(p[1] * 5.3 + fe) * Math.sin(p[2] * 6.7 + ff);
    return [p[0] * rugoso, p[1] * rugoso, p[2] * rugoso];
  });

  for (let eje = 0; eje < 3; eje++) {
    const valores = puntos.map((p) => p[eje] as number);
    const [menor, mayor] = [Math.min(...valores), Math.max(...valores)];
    for (const p of puntos) p[eje] = (((p[eje] as number) - menor) / (mayor - menor)) * 2 - 1;
  }

  // Normales suaves: en cada punto, la suma de las caras que lo tocan (pesan según su área).
  const normales = puntos.map((): Vector => [0, 0, 0]);
  for (const cara of base.caras) {
    const [a, b, c] = cara.map((i) => puntos[i] as Vector) as [Vector, Vector, Vector];
    const u: Vector = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const v: Vector = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n: Vector = [
      u[1] * v[2] - u[2] * v[1],
      u[2] * v[0] - u[0] * v[2],
      u[0] * v[1] - u[1] * v[0],
    ];
    for (const i of cara) {
      const suma = normales[i] as Vector;
      suma[0] += n[0];
      suma[1] += n[1];
      suma[2] += n[2];
    }
  }
  return new Float32Array(puntos.flatMap((p, i) => [...p, ...(normales[i] as Vector)]));
}

/** Matriz de giro (primero x, después y, al final z), como la quiere WebGL: por columnas. */
function matriz([x, y, z]: readonly [number, number, number], m: Float32Array): Float32Array {
  const [cx, sx, cy, sy, cz, sz] = [
    Math.cos(x),
    Math.sin(x),
    Math.cos(y),
    Math.sin(y),
    Math.cos(z),
    Math.sin(z),
  ];
  m.set([
    cz * cy,
    sz * cy,
    -sy,
    cz * sy * sx - sz * cx,
    sz * sy * sx + cz * cx,
    cy * sx,
    cz * sy * cx + sz * sx,
    sz * sy * cx - cz * sx,
    cy * cx,
  ]);
  return m;
}

/** Devuelve null si el navegador no puede con WebGL. */
export async function crearPintor(lienzo: HTMLCanvasElement): Promise<Pintor | null> {
  const gl = lienzo.getContext('webgl', { antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  // Compilar tarda: con esta extensión el navegador lo hace aparte, sin trabar la página.
  const aparte = gl.getExtension('KHR_parallel_shader_compile');
  const roca = enlazar(gl, VERTICES_ROCA, FRAGMENTOS_ROCA);
  const charco = enlazar(gl, VERTICES_CHARCO, FRAGMENTOS_CHARCO);
  if (!roca || !charco) return null;
  for (const programa of aparte ? [roca, charco] : []) {
    while (
      !gl.isContextLost() &&
      !gl.getProgramParameter(programa, aparte?.COMPLETION_STATUS_KHR ?? 0)
    ) {
      await new Promise((seguir) => setTimeout(seguir, 30));
    }
  }
  if (!enlazado(gl, roca) || !enlazado(gl, charco)) return null;

  const base = esfera();
  const indices = new Uint16Array(base.caras.flat());
  const formas = Array.from({ length: FORMAS }, (_, i) => {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, tallar(base, 7 + i * 131), gl.STATIC_DRAW);
    return buffer;
  });
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  const cuadrado = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, cuadrado);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

  const enRoca = (nombre: string) => gl.getUniformLocation(roca, nombre);
  const enCharco = (nombre: string) => gl.getUniformLocation(charco, nombre);
  const u = {
    lienzo: enRoca('L'),
    centro: enRoca('C'),
    medio: enRoca('M'),
    giro: enRoca('G'),
    grosor: enRoca('F'),
    energia: enRoca('E'),
    semilla: enRoca('S'),
    luz: enRoca('K'),
  };
  const uc = {
    lienzo: enCharco('L'),
    centro: enCharco('C'),
    medio: enCharco('M'),
    energia: enCharco('E'),
    fuerza: enCharco('K'),
  };
  const atributos = {
    punto: gl.getAttribLocation(roca, 'p'),
    normal: gl.getAttribLocation(roca, 'n'),
    esquina: gl.getAttribLocation(charco, 'p'),
  };
  const giro = new Float32Array(9);
  let [ancho, alto] = [1, 1];

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  return {
    medir(nuevoAncho, nuevoAlto, escala) {
      [ancho, alto] = [nuevoAncho, nuevoAlto];
      const [w, h] = [Math.round(ancho * escala), Math.round(alto * escala)];
      if (lienzo.width !== w || lienzo.height !== h) {
        lienzo.width = w;
        lienzo.height = h;
      }
      gl.viewport(0, 0, w, h);
    },

    pintar(charcos, piedras, color) {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      // Los atributos que quedaron del otro programa estorban: se apagan antes de cambiar.
      gl.disable(gl.DEPTH_TEST);
      // Al pasar a píxeles de pantalla el cuadrado queda de espaldas: acá no se descarta nada.
      gl.disable(gl.CULL_FACE);
      gl.disableVertexAttribArray(atributos.punto);
      gl.disableVertexAttribArray(atributos.normal);
      gl.useProgram(charco);
      gl.bindBuffer(gl.ARRAY_BUFFER, cuadrado);
      gl.enableVertexAttribArray(atributos.esquina);
      gl.vertexAttribPointer(atributos.esquina, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(uc.lienzo, ancho, alto);
      gl.uniform3f(uc.energia, ...color);
      for (const c of charcos) {
        gl.uniform2f(uc.centro, c.x, c.y);
        gl.uniform2f(uc.medio, c.ancho / 2, c.alto / 2);
        gl.uniform1f(uc.fuerza, c.fuerza);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.CULL_FACE);
      gl.disableVertexAttribArray(atributos.esquina);
      gl.useProgram(roca);
      gl.enableVertexAttribArray(atributos.punto);
      gl.enableVertexAttribArray(atributos.normal);
      gl.uniform2f(u.lienzo, ancho, alto);
      gl.uniform3f(u.energia, ...color);
      // Cada piedra usa su propia tajada de profundidad: así las de adelante tapan a las otras.
      const tajada = 1.8 / Math.max(1, piedras.length);
      gl.uniform1f(u.grosor, tajada / 2);
      let cargada = -1;
      piedras.forEach((p, i) => {
        const forma = p.forma % FORMAS;
        if (forma !== cargada) {
          cargada = forma;
          gl.bindBuffer(gl.ARRAY_BUFFER, formas[forma] ?? null);
          gl.vertexAttribPointer(atributos.punto, 3, gl.FLOAT, false, 24, 0);
          gl.vertexAttribPointer(atributos.normal, 3, gl.FLOAT, false, 24, 12);
        }
        gl.uniform3f(u.centro, p.x, p.y, 0.9 - tajada * (i + 0.5));
        gl.uniform3f(u.medio, p.ancho / 2, p.alto / 2, (p.ancho + p.alto) * 0.2);
        gl.uniformMatrix3fv(u.giro, false, matriz(p.giro, giro));
        gl.uniform3f(u.semilla, p.semilla * 1.73, p.semilla * 0.91, p.semilla * 2.37);
        gl.uniform1f(u.luz, p.luz);
        gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
      });
    },
  };
}
