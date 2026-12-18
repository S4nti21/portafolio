# Portafolio · Santiago Weidmann

Portafolio personal de **Santiago Weidmann**, desarrollador de software Jr. (Java · React · JavaScript) en Santa Fe, Argentina. La temática es Star Wars: un campo estelar animado, una intro con texto en perspectiva, cuatro "colores de energía" para elegir y algunos efectos de las películas (ver [Efectos](#efectos)).

- **Sitio estático** con [Astro](https://astro.build) 7 y TypeScript en modo estricto.
- **CSS propio** con custom properties, sin frameworks de UI ni librerías de animación.
- **JavaScript solo donde hace falta**: el campo estelar, la intro, el selector de energía, el encendido de los sables, el personaje de Contacto, los videos de las misiones y los [efectos](#efectos).
- **Accesible**:
  - Se usa entero con teclado y tiene contraste AA.
  - Respeta "reducir movimiento".
  - Todo el contenido se ve sin JavaScript.
- **Rendimiento y SEO**:
  - Fuentes autoalojadas e imágenes optimizadas.
  - Open Graph, datos estructurados y sitemap.
  - Lighthouse, en mobile y desktop (diciembre de 2026, en la PC): 98–100 en rendimiento y 100 en accesibilidad, buenas prácticas y SEO.

## Requisitos

- **Node.js 24 LTS** (24.16 o superior). Astro funciona desde Node 22.12, pero las herramientas de lint piden 24.16. Con una versión anterior, `npm install` muestra avisos `EBADENGINE`. `.nvmrc` fija la versión exacta, y es la que usa Cloudflare para el build.
- **Conexión a internet** la primera vez que corras `dev` o `build`: Astro descarga las fuentes de Fontsource y después las guarda en caché.

## Cómo correrlo

```bash
npm install
npm run dev
```

Abrí <http://localhost:4321>. Los cambios se ven al instante.

| Comando           | Qué hace                                                                     |
| ----------------- | ---------------------------------------------------------------------------- |
| `npm run dev`     | Levanta el servidor de desarrollo. Muestra también las misiones en borrador. |
| `npm run build`   | Revisa tipos y plantillas (`astro check`) y genera el sitio en `dist/`.      |
| `npm run preview` | Sirve `dist/` para probar el build antes de publicarlo.                      |
| `npm run check`   | Hace solo la revisión de tipos y plantillas.                                 |
| `npm run lint`    | Corre ESLint con reglas de TypeScript, Astro y accesibilidad.                |
| `npm run format`  | Formatea todo con Prettier. `npm run format:check` solo lo verifica.         |

## Estructura

```text
src/
├─ data/perfil.ts       ← tus datos y todos los textos del sitio
├─ data/iconos.ts       ← los íconos del IA toolkit
├─ content/misiones/    ← una misión (proyecto) por archivo .md
├─ assets/              ← foto, fondos opcionales, imágenes de misiones, personajes y la fuente Star Jedi
├─ components/          ← secciones y piezas de la interfaz
├─ scripts/             ← campo estelar, intro, energía, sables, personaje y efectos (TypeScript)
├─ styles/              ← tokens.css (colores, fuentes y medidas) y global.css
├─ layouts/Base.astro   ← <head>, fuentes, SEO y fondo de estrellas
└─ pages/               ← inicio, /intro, /misiones/[slug], 404 y robots.txt
public/                 ← archivos que se publican tal cual (CV, videos, íconos y og.png), _headers y _routes.json
functions/              ← función de Cloudflare que entrega los videos por partes
```

Las carpetas `diseno/` y `cv/` son referencias locales: el diseño original y el CV fuente. Están en `.gitignore` y no forman parte del sitio.

## Editar tus datos

Todo el contenido está en **`src/data/perfil.ts`**, salvo las misiones. El archivo está tipado: si falta un campo o un nombre está mal escrito, te avisan el editor y `npm run check`.

| Bloque          | Qué cambia                                                                                                                                                                                                                                                                                               |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `nombre`, `rol` | El nombre del inicio y el rol que leen los buscadores. El tamaño del nombre está medido para "Santiago Weidmann": si lo cambiás, ajustá `.hero__nombre` en `Hero.astro`.                                                                                                                                 |
| `ubicacion`     | Ciudad, región y país para los datos de buscadores.                                                                                                                                                                                                                                                      |
| `secciones`     | Título de cada sección y texto del menú.                                                                                                                                                                                                                                                                 |
| `hero`          | Botones del inicio. Solo se ven en pantallas de menos de 1024 px: desde ahí está el menú.                                                                                                                                                                                                                |
| `educacion`     | Estudios (título, institución y años; `terminado: true` pinta lleno su punto en la ruta), datos y texto alternativo de la foto.                                                                                                                                                                          |
| `entrenamiento` | Niveles, grupos de habilidades (cada habilidad es una piedra y cada grupo, una pila) y el IA toolkit. Con `enElAire: true` las piedras no se apilan: es para lo que todavía se está estudiando, y eso no se les pasa a los buscadores. Cada `icono` del `toolkit` tiene que existir en `data/iconos.ts`. |
| `contacto`      | Email, LinkedIn, GitHub, CV y teléfono.                                                                                                                                                                                                                                                                  |
| `intro`         | Textos de la intro.                                                                                                                                                                                                                                                                                      |
| `seo`           | Título y descripción para buscadores y redes.                                                                                                                                                                                                                                                            |

Otros cambios frecuentes:

- **Teléfono**: está oculto. Aparece cuando ponés `mostrarTelefono: true` en `contacto`.
- **Foto**:
  - Reemplazá `src/assets/foto-perfil.webp` por otra con el mismo nombre.
  - Conviene que sea vertical y de al menos 1000 px de ancho, para que se vea nítida en celulares y pantallas de alta densidad. Se recorta a 4:5 y Astro genera las versiones AVIF y WebP.
  - Actualizá también `educacion.fotoAlt`.
  - Borrá `src/assets/foto-relieve.webp`: es el relieve de la foto de ahora, para la [luz del sable](#efectos). Sin ese archivo la foto nueva se ve normal, sin el efecto. Para volver a tenerlo hay que generar el relieve de la foto nueva (el formato está explicado en `src/scripts/luz-sable.ts`).
- **CV**: reemplazá el PDF de `public/cv/` por otro con el mismo nombre, o cambiá la ruta en `contacto.cv`.
- **Colores de energía**:
  - Los valores están en `src/styles/tokens.css`: cada color tiene `--energia-*` y su versión `--energia-*-rgb`, y tenés que cambiar las dos.
  - Los nombres de cada color (el que leen los lectores de pantalla y el tooltip) están en `src/data/energias.ts`.

## Agregar una misión

Cada archivo `.md` de `src/content/misiones/` es una misión. El nombre del archivo define la URL: `mi-proyecto.md` se publica en `/misiones/mi-proyecto/`.

1. Copiá `src/content/misiones/_plantilla.md` y renombralo, por ejemplo, a `mi-proyecto.md`. Los archivos que empiezan con `_` no se publican.
2. Completá el frontmatter:

   | Campo                    | ¿Obligatorio? | Qué es                                                                           |
   | ------------------------ | ------------- | -------------------------------------------------------------------------------- |
   | `titulo`                 | Sí            | Nombre real del proyecto.                                                        |
   | `codigo`                 | Sí            | Nombre en clave que se ve grande. Va en mayúsculas, por ejemplo `ÓRBITA`.        |
   | `anio`                   | Sí            | Año, como número.                                                                |
   | `categoria`              | Sí            | Tipo de proyecto.                                                                |
   | `resumen`                | Sí            | Una línea: qué es y para quién.                                                  |
   | `problema` / `resultado` | Sí            | Una o dos oraciones cada uno.                                                    |
   | `stack`                  | Sí            | Lista de tecnologías, por ejemplo `['React', 'CSS3']`.                           |
   | `orden`                  | Sí            | Posición en la lista (menor = primero).                                          |
   | `repo` / `demo`          | No            | URLs completas, con `https://`. Aparecen como botones en la página de la misión. |
   | `imagen` / `imagenAlt`   | No            | Portada y su descripción (ver abajo).                                            |
   | `video` / `videoAlt`     | No            | Video en el lugar de la portada, en la página de la misión (ver abajo).          |
   | `holograma`              | No            | Portada de la tarjeta del inicio como holograma (ver abajo).                     |
   | `borrador`               | No            | Con `true`, solo se ve con `npm run dev`. Por defecto es `false`.                |

   El `resultado` tiene que responder al `problema`: qué cambió gracias al proyecto, mejor con un número o un hito concreto. Las funcionalidades van en "La solución".

3. Debajo del frontmatter escribí el cuerpo en Markdown, dividido en secciones con `##`. Empezá con `## La solución`: cómo resuelve el problema. Después podés sumar otras, como `## Mi parte` si fue en equipo, `## Cómo está hecho` o `## Lo que aprendí`. Los subtítulos dentro de una sección van con `###`.

**Imagen de portada**: guardala en `src/assets/misiones/` y referenciala con una ruta relativa al `.md`:

```yaml
imagen: '../../assets/misiones/mi-proyecto.webp'
imagenAlt: 'Pantalla principal de la app con el listado de turnos'
```

- Formato recomendado: horizontal 16:9, de al menos 1600 × 900 px, en JPG, PNG, WebP o AVIF.
- Si la imagen es vertical, por ejemplo un celular, agregale a los costados el mismo fondo hasta llegar a 1,9:1 (por ejemplo, 2194 × 1152). Así se ve entera en la página de la misión y al compartirla en redes. Si la usás vertical, en la página de la misión se recorta casi entera.
- Sin transparencia: en la tarjeta, lo transparente deja ver el fondo difuminado. Un logo con fondo transparente conviene ponerlo sobre un fondo oscuro.
- Astro la optimiza y genera varios tamaños. En la tarjeta (si la misión no tiene holograma) se ve entera, sobre un fondo hecho con la misma imagen difuminada. En la página de la misión se recorta a 16:9.
- La misma imagen se usa para compartir la misión en redes.
- Sin imagen, se muestra el nombre en clave en contorno.

**Video**: se muestra en la página de la misión, en el lugar de la portada. Guardalo en `public/videos/` y referencialo así:

```yaml
video: '/videos/mi-proyecto.mp4'
videoAlt: 'Qué muestra el video, para quien no puede verlo'
imagen: '../../assets/misiones/mi-proyecto.webp' # la imagen de espera
```

- Arranca solo, sin sonido y en bucle, cuando se ve al menos la mitad, y se pausa al pasar de largo. Si alguien lo pausa, queda pausado. No arranca solo con "reducir movimiento" ni con el ahorro de datos activado.
- `imagen` es lo que se ve mientras carga y la que se comparte en redes. Conviene que sea un cuadro del video (no el primero, si arranca en negro), de 1920 × 1080. Para que al compartir se vea entera, agregale a los costados el mismo fondo hasta 1,9:1 (2056 × 1080): en la página los costados quedan tapados.
- Formato: MP4 (H.264) horizontal 16:9, optimizado para web ("web optimized" o "faststart" al exportar). Cloudflare Pages no acepta archivos de más de 25 MiB.
- Si el archivo no existe, `npm run build` falla y dice cuál es.

**Holograma**: con este grupo, la tarjeta del inicio muestra el logo como un holograma que pasa a sus colores con el mouse encima (en el celular, al llegar al centro de la pantalla). La página de la misión y la imagen para redes no usan el holograma.

```yaml
holograma:
  logo: '../../assets/misiones/hologramas/mi-proyecto-logo.webp'
  luz: '../../assets/misiones/hologramas/mi-proyecto-luz.webp'
  fondo: '#0a1727'
  alt: 'Logo de mi proyecto'
```

- `logo`: el logo a color, con fondo transparente.
- `luz`: lo que se enciende en celeste. Es una imagen del mismo tamaño que `logo` donde solo cuenta la transparencia: lo opaco brilla y lo transparente no.
- `fondo`: el color que queda detrás del logo cuando pasa a color.
- `alt`: descripción del logo para lectores de pantalla.

Si un campo falta o tiene un formato inválido, `npm run dev` y `npm run build` muestran el error con el archivo y el campo.

## Efectos

| Efecto                                              | Dónde está                                                                                             |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Hologramas en las tarjetas de las misiones          | `components/Holograma.astro` y `scripts/hologramas.ts`                                                 |
| Salto al hiperespacio al tocar "Ver misión"         | `scripts/salto.ts`, `scripts/campo-estelar.ts` y `styles/global.css`                                   |
| Cortinilla en los demás cambios de página           | `styles/global.css`                                                                                    |
| La cámara baja cuando termina la intro              | `scripts/intro.ts` y `styles/global.css`                                                               |
| La luz del sable sobre la foto de Educación (WebGL) | `scripts/luz-sable.ts` y `components/Educacion.astro`                                                  |
| La ruta entre las carreras de Educación             | `components/Educacion.astro` y `scripts/hojas.ts`                                                      |
| Las piedras que levitan en Entrenamiento (WebGL)    | `scripts/levitacion.ts` (movimiento), `scripts/piedras.ts` (dibujo) y `components/Entrenamiento.astro` |

Con "reducir movimiento" no se anima nada. Sin JavaScript, o si el navegador no soporta alguno, la web funciona igual sin ese efecto.

## Cambiar fondos

El inicio, Entrenamiento y Contacto aceptan una imagen de fondo opcional. Para agregarla, guardá en `src/assets/fondos/` un archivo con el nombre de la sección: `hero`, `entrenamiento` o `contacto`, en `.jpg`, `.png`, `.webp` o `.avif`. Por ejemplo, `hero.jpg`.

- **Qué pasa sola**:
  - `src/utils/fondos.ts` detecta el archivo y Astro lo optimiza.
  - La sección le pone un velo oscuro para que el texto se lea, y las estrellas quedan por encima.
  - Sin archivo, la sección muestra solo el campo estelar. Para sacar un fondo, borrá el archivo.
- **Qué imagen usar**: oscura y de al menos 1920 px de ancho.
- Si agregás el archivo con `npm run dev` corriendo y no aparece, reinicialo.

## Personajes de Contacto

En pantallas de 1200 px o más, a la derecha de Contacto aparece un personaje animado que cambia con el color de energía: Darth Vader con la roja, Obi-Wan Kenobi con la azul, Yoda con la verde y Mace Windu con la violeta.

Cada uno es un archivo de `src/assets/personajes/` con el nombre de la energía: `rojo.webp`, `azul.webp`, `verde.webp` y `violeta.webp`. Para cambiar un personaje, reemplazá su archivo.

- **Qué pasa sola**:
  - `src/utils/personajes.ts` detecta el archivo y Astro genera dos versiones livianas, de 708 y 944 px de alto.
  - El navegador descarga solo el personaje de la energía activa, cuando la sección se acerca a la pantalla. En celulares y tablets no se muestra ni se descarga.
  - Al cambiar de energía, el personaje se desvanece y aparece el del nuevo color.
  - Sin archivo, esa energía no muestra personaje. Para sacar uno, borrá el archivo.
  - Con "reducir movimiento" se ve un cuadro quieto.
- **Qué imagen usar**:
  - WebP animado con fondo transparente, de 1180 px de alto.
  - De ancho, lo que ocupe el personaje: Vader mide 630 y Obi-Wan, con el sable extendido, 800. No pases de 800: lo que pasa de 700 se extiende hacia la izquierda, sobre el espacio libre que queda hasta el texto. Si necesita más, achicalo.
  - Los pies a la misma altura que los demás, a unos 56 px del borde de abajo del lienzo, y una escala parecida, para que el cambio de color no salte. Yoda es la excepción: está saltando, y la página lo sube hasta la altura del texto (ver `Personaje.astro`).
  - Un loop corto, como los 4 s del de Vader. Cuanto más largo, más pesa.
- La primera vez que se pide con `npm run dev`, puede tardar unos segundos en aparecer, porque Astro la procesa en ese momento. Si agregás el archivo con `npm run dev` corriendo y no aparece, reinicialo.

## Cambiar fuentes

Las fuentes se autoalojan con la [Fonts API de Astro](https://docs.astro.build/en/guides/fonts/):

- Se descargan una sola vez y se sirven desde el mismo sitio, con `font-display: swap`.
- Astro genera fuentes de respaldo con métricas ajustadas, así el texto no salta mientras cargan.

| Rol (en `tokens.css`) | Fuente                          | Dónde se usa                         |
| --------------------- | ------------------------------- | ------------------------------------ |
| `--font-titulo`       | Syncopate                       | Títulos de sección y de misión       |
| `--font-cuerpo`       | Archivo                         | Textos, menú, botones y pie          |
| `--font-mono`         | JetBrains Mono                  | Solo código                          |
| `--font-saga`         | Star Jedi (respaldo: Syncopate) | Solo el nombre del inicio y la intro |

- **Cambiar una fuente de Fontsource**, por ejemplo Syncopate por otra:
  - En `astro.config.mjs`, dentro de `fonts`, cambiá `name` por la familia nueva tal como figura en [fontsource.org](https://fontsource.org), y ajustá los `weights` y `styles`.
  - Si cambiás el `cssVariable`, actualizalo también en `src/styles/tokens.css` y en los `<Font>` de `src/layouts/Base.astro`.
- **Asignar otra fuente a un rol**: editá la variable en `src/styles/tokens.css`, por ejemplo `--font-titulo`.
- **Star Jedi** es un archivo local, `src/assets/fonts/starjedi.woff2`. Para usar otra fuente local, poné su `.woff2` en esa carpeta y cambiá la ruta en `astro.config.mjs`.
- **Precarga**: en `src/layouts/Base.astro`, `preload` decide qué fuentes se piden primero. Conviene precargar solo las que se ven apenas entra la página.

## Build y publicación

```bash
npm run build     # revisa tipos y genera dist/
npm run preview   # sirve dist/ en http://localhost:4321
```

`dist/` es el sitio completo y estático. Se publica en **Cloudflare Pages**, en <https://santiago-weidmann.pages.dev>. El proyecto está conectado a este repo de GitHub: cada push a `main` se construye y se publica solo, y los push a otras ramas generan una vista previa con su propia URL.

Para crear el proyecto en Cloudflare: **Workers & Pages** → **Create application** → **Pages** → **Import an existing Git repository**. Elegí este repo y completá:

| Opción                 | Valor                                                     |
| ---------------------- | --------------------------------------------------------- |
| Project name           | `santiago-weidmann` (define el subdominio de `pages.dev`) |
| Production branch      | `main`                                                    |
| Framework preset       | Astro                                                     |
| Build command          | `npm run build`                                           |
| Build output directory | `dist`                                                    |

No hace falta adaptador ni variables de entorno, porque el sitio es estático. Cloudflare usa la versión de Node de `.nvmrc`.

Lo único que corre en el servidor es `functions/videos/[archivo].ts`, que Cloudflare publica sola con cada push. Entrega los videos por partes, que es lo que pide Safari (iPhone, iPad y Mac) para reproducirlos: Pages, por su cuenta, manda siempre el archivo entero. `public/_routes.json` hace que corra solo en `/videos/`. El plan gratuito de Cloudflare alcanza para 100.000 pedidos por día.

Las dos constantes del principio de **`astro.config.mjs`**:

- `SITIO` es la URL pública. Se usa en las URLs canónicas, el sitemap, `robots.txt` y las imágenes para redes. Si pasás a un dominio propio, cambiala acá.
- `BASE` es la subcarpeta desde la que se sirve el sitio:
  - `'/'` sirve para Cloudflare Pages, un dominio propio, Netlify, Vercel o GitHub Pages de usuario.
  - Para GitHub Pages de proyecto, usá el nombre del repo, por ejemplo `'/portafolio'`.
  - Los links internos se adaptan solos.

Otros detalles:

- `public/_headers` tiene los encabezados que agrega Cloudflare Pages: protecciones básicas en todo el sitio y caché de un año para `/_astro/`, donde el build deja los archivos con hash en el nombre.
- La página 404 se genera como `dist/404.html`, y Cloudflare Pages la usa automáticamente.
- La imagen para compartir en redes es `public/og.png` (1200 × 630). Los íconos también están en `public/`: `favicon.svg`, `favicon.ico` y `apple-touch-icon.png`.
- `/intro/` es un extra y no una página de contenido: no aparece en el sitemap y lleva `noindex`.

## La intro

- En la home se muestra sola **una vez por sesión**, porque queda guardado en `sessionStorage`. Para verla de nuevo, usá "Ver intro" en el pie o abrí el sitio en una pestaña nueva.
- Se cierra con "Saltar intro", `Esc` o `Enter`.
- Al terminar o saltarla, el contenido sube desde abajo, como si bajara la cámara. Si entraste por un ancla (por ejemplo `/#contacto`), solo se funde.
- `/intro/` la muestra sola y termina con "Ver de nuevo" e "Ir al portafolio".
- Si el sistema tiene activado "reducir movimiento", se muestra una versión estática.

## Créditos

- **Syncopate, Archivo y JetBrains Mono**: licencia SIL Open Font License, vía Fontsource.
- **Star Jedi**: © 1998 Boba Fonts (Davide Canavero), distribuida como freeware para uso personal. Si el sitio pasara a tener uso comercial, revisá la licencia o cambiala por otra fuente.
- **Star Wars**: es una marca registrada de Lucasfilm Ltd. Este es un proyecto personal sin fines comerciales, inspirado en la saga.
- **Personajes de Contacto**: Darth Vader, Obi-Wan Kenobi, Yoda, Mace Windu y los demás personajes de la saga son propiedad de Lucasfilm Ltd. Si el sitio pasara a tener uso comercial, reemplazalos por imágenes propias o con licencia.
- **Íconos del IA toolkit**: [Lucide](https://lucide.dev), licencia ISC.
