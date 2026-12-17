/**
 * El video de la página de una misión: arranca solo cuando se ve al menos la mitad y se pausa al
 * pasar de largo (salvo en la ventana flotante). Si la persona lo pausa, queda pausado. Con
 * "reducir movimiento" o con el ahorro de datos activado no arranca solo. El video se pide recién
 * después de cargar la página.
 */

/** Desde esta parte visible se considera que se lo está mirando. */
const PARTE_A_LA_VISTA = 0.49;

type ConConexion = Navigator & { connection?: { saveData?: boolean } };

/** Si algo del video está dentro de la ventana. */
function enPantalla(video: HTMLVideoElement): boolean {
  const caja = video.getBoundingClientRect();
  return caja.bottom > 0 && caja.top < window.innerHeight;
}

function controlar(video: HTMLVideoElement): void {
  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)');
  const ahorro = (navigator as ConConexion).connection?.saveData === true;
  let aLaVista = false;
  let pausadoAMano = false;
  /** La próxima pausa la pidió este archivo, no la persona. */
  let pausaPropia = false;

  /** En imagen dentro de imagen: se ve aunque la página esté en otro lado. */
  const flotando = (): boolean => document.pictureInPictureElement === video;

  const arrancar = (): void => {
    if (!aLaVista || document.hidden || !video.paused) return;
    if (pausadoAMano || quieto.matches || ahorro) return;
    void video.play().catch(() => {
      // El navegador puede negarse (por ejemplo, en modo de bajo consumo): queda la imagen.
    });
  };

  const pausar = (): void => {
    if (video.paused) return;
    pausaPropia = true;
    video.pause();
  };

  video.addEventListener('pause', () => {
    // Es de la persona si no la pidió este archivo y el video estaba donde se puede tocar: los
    // navegadores también pausan solos lo que dejó de verse, y eso no cuenta.
    if (!pausaPropia && !document.hidden && (flotando() || enPantalla(video))) pausadoAMano = true;
    pausaPropia = false;
  });
  video.addEventListener('leavepictureinpicture', () => {
    if (!aLaVista) pausar();
  });
  video.addEventListener('play', () => {
    pausadoAMano = false;
  });
  document.addEventListener('visibilitychange', () => (document.hidden ? pausar() : arrancar()));
  quieto.addEventListener('change', () => (quieto.matches ? pausar() : arrancar()));

  new IntersectionObserver(
    (entradas) => {
      const entrada = entradas.at(-1);
      if (!entrada) return;
      if (entrada.intersectionRatio >= PARTE_A_LA_VISTA) {
        aLaVista = true;
        arrancar();
      } else if (!entrada.isIntersecting) {
        aLaVista = false;
        if (!flotando()) pausar();
      }
    },
    { threshold: [0, 0.5] },
  ).observe(video);
}

/** Pone en marcha el video de la misión, si la página tiene uno. */
export function iniciarVideoMision(): void {
  const video = document.querySelector<HTMLVideoElement>('[data-video-mision]');
  if (!video || !('IntersectionObserver' in window)) return;
  if (document.readyState === 'complete') controlar(video);
  else window.addEventListener('load', () => controlar(video), { once: true });
}
