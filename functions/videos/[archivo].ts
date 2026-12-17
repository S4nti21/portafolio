/**
 * Entrega los videos por partes (206 Partial Content).
 *
 * Safari (iPhone, iPad y Mac) solo reproduce un video si el servidor responde a los pedidos con
 * Range, y Cloudflare Pages siempre manda el archivo entero (200). Esta función pide el archivo y
 * devuelve la parte que se pidió. Corre solo en /videos/ (ver public/_routes.json).
 */
interface Contexto {
  request: Request;
  env: { ASSETS: { fetch: (pedido: Request) => Promise<Response> } };
}

/**
 * "bytes=0-1", "bytes=100-" o "bytes=-500" → primer y último byte en un archivo de `total` bytes.
 * Devuelve null si no es un único rango bien escrito: en ese caso va el archivo entero.
 */
function leerRango(cabecera: string, total: number): [number, number] | null {
  const [, desde, hasta] = /^bytes=(\d*)-(\d*)$/.exec(cabecera.trim()) ?? [];
  if (desde === undefined || hasta === undefined || (!desde && !hasta)) return null;
  // Sin principio: los últimos `hasta` bytes.
  if (!desde) return [Math.max(0, total - Number(hasta)), total - 1];
  const primero = Number(desde);
  if (hasta && Number(hasta) < primero) return null;
  return [primero, hasta ? Math.min(Number(hasta), total - 1) : total - 1];
}

export const onRequest = async ({ request, env }: Contexto): Promise<Response> => {
  // El archivo se pide entero y sin comprimir: el recorte lo hace esta función.
  const cabeceras = new Headers(request.headers);
  cabeceras.delete('range');
  cabeceras.delete('accept-encoding');
  const archivo = await env.ASSETS.fetch(new Request(request, { headers: cabeceras }));
  // 304, 404…: pasa tal cual.
  if (archivo.status !== 200) return archivo;

  const salida = new Headers(archivo.headers);
  salida.set('Accept-Ranges', 'bytes');
  const rango = request.method === 'GET' ? request.headers.get('range') : null;
  // If-Range: la parte solo sirve si el navegador tiene la misma versión del archivo.
  const version = request.headers.get('if-range');
  if (!rango || (version && version !== archivo.headers.get('etag'))) {
    return new Response(archivo.body, { headers: salida });
  }

  const contenido = await archivo.arrayBuffer();
  const total = contenido.byteLength;
  const parte = leerRango(rango, total);
  if (!parte) return new Response(contenido, { headers: salida });

  const [primero, ultimo] = parte;
  if (primero >= total || primero > ultimo) {
    salida.set('Content-Range', `bytes */${total}`);
    salida.delete('Content-Length');
    return new Response(null, { status: 416, headers: salida });
  }
  const largo = ultimo - primero + 1;
  salida.set('Content-Range', `bytes ${primero}-${ultimo}/${total}`);
  salida.set('Content-Length', String(largo));
  return new Response(new Uint8Array(contenido, primero, largo), { status: 206, headers: salida });
};
