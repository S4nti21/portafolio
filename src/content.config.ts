import { glob } from 'astro/loaders';
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';

/**
 * Misiones (proyectos). Cada archivo .md de src/content/misiones/ es una misión:
 * el frontmatter tiene los datos de la tarjeta y el cuerpo cuenta la solución.
 * Los archivos que empiezan con "_" se ignoran (sirven de plantilla).
 */
const misiones = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/misiones' }),
  schema: ({ image }) =>
    z.object({
      /** Nombre real del proyecto. */
      titulo: z.string(),
      /** Nombre en clave que se muestra grande (ej. ÓRBITA). */
      codigo: z.string(),
      anio: z.number().int().min(2000).max(2100),
      categoria: z.string(),
      /** Una línea: qué es el proyecto. */
      resumen: z.string(),
      problema: z.string(),
      resultado: z.string(),
      stack: z.array(z.string()).min(1),
      repo: z.url().optional(),
      demo: z.url().optional(),
      /** Ruta relativa al .md, por ejemplo ../../assets/misiones/orbita.webp */
      imagen: image().optional(),
      /** Descripción de la imagen para lectores de pantalla. */
      imagenAlt: z.string().optional(),
      /**
       * Video de la misión, en public/videos/. En su página va en el lugar de `imagen`, que queda
       * como imagen de espera y para redes.
       */
      video: z
        .string()
        .regex(
          /^\/videos\/[\w-]+\.mp4$/,
          'Va como /videos/nombre.mp4 (el archivo, en public/videos/)',
        )
        .optional(),
      /** Qué muestra el video, para lectores de pantalla. */
      videoAlt: z.string().optional(),
      /** Portada de la tarjeta del inicio como holograma. Sin esto, la tarjeta usa `imagen`. */
      holograma: z
        .object({
          /** Logo a sus colores, con fondo transparente. */
          logo: image(),
          /** Lo que se enciende: blanco sobre transparente, donde la opacidad es el brillo. */
          luz: image(),
          /** Color de fondo cuando pasa a color, en hexadecimal. */
          fondo: z.string().regex(/^#[0-9a-f]{6}$/i),
          /** Descripción del logo para lectores de pantalla. */
          alt: z.string(),
        })
        .optional(),
      /** Posición en la lista (menor = primero). */
      orden: z.number(),
      /** Si es true, la misión solo se ve en desarrollo (npm run dev). */
      borrador: z.boolean().default(false),
    }),
});

export const collections = { misiones };
