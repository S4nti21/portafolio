/**
 * Todos los datos y textos del portafolio, en un solo lugar.
 * Para cambiar un texto, un link o una habilidad, editá este archivo.
 * (Las misiones están aparte, en src/content/misiones/.)
 */

import type { Icono } from './iconos';

export type IdSeccion = 'educacion' | 'entrenamiento' | 'misiones' | 'contacto';

export interface Seccion {
  /** Título grande de la sección. */
  titulo: string;
  /** Texto del link en la barra de navegación. */
  enlace: string;
}

export interface Dato {
  etiqueta: string;
  valor: string;
}

export interface Estudio {
  titulo: string;
  institucion: string;
  /** Años como se leen: "2024 – 2026" o "Desde 2027". */
  periodo: string;
  /** En la ruta de Educación: punto lleno si está terminada, aro si no. */
  terminado?: boolean;
}

export interface Herramienta {
  nombre: string;
  /** Nombre del ícono en data/iconos.ts. */
  icono: Icono;
}

export interface GrupoHabilidades {
  /** Subtítulo del grupo (Backend, Frontend…). Si no hay, el nivel es un solo grupo. */
  titulo?: string;
  habilidades: string[];
}

export interface NivelEntrenamiento {
  rango: string;
  descripcion: string;
  /** Cada habilidad es una piedra; cada grupo, una pila. */
  grupos: GrupoHabilidades[];
  /** Las piedras quedan en el aire en vez de apiladas: todavía se está aprendiendo. */
  enElAire?: boolean;
  /** Grilla de herramientas con ícono, junto a las piedras. */
  toolkit?: { titulo: string; herramientas: Herramienta[] };
}

export interface Perfil {
  nombre: string;
  rol: string;
  ubicacion: {
    ciudad: string;
    region: string;
    pais: string;
    codigoPais: string;
  };
  secciones: Record<IdSeccion, Seccion>;
  hero: {
    /** Atajos que se ven solo en pantallas sin menú (menos de 1024 px). */
    botonPrincipal: string;
    botonSecundario: string;
  };
  educacion: {
    /** Del más nuevo al más viejo. */
    estudios: Estudio[];
    datos: Dato[];
    fotoAlt: string;
  };
  entrenamiento: {
    niveles: NivelEntrenamiento[];
  };
  contacto: {
    email: string;
    linkedin: string;
    github: string;
    /** Ruta del CV dentro de public/. */
    cv: string;
    /** Poné true para mostrar el teléfono en la sección de contacto. */
    mostrarTelefono: boolean;
    telefono: {
      /** Como se lee en pantalla. */
      visible: string;
      /** Formato internacional para el link tel: (Argentina, celular: +54 9 …). */
      enlace: string;
    };
  };
  footer: {
    hechoEn: string;
  };
  intro: {
    lineaInicial: string;
    episodio: string;
    tituloEpisodio: string;
    parrafos: string[];
    /** Versión corta para quien prefiere movimiento reducido. */
    resumenEstatico: string;
  };
  seo: {
    titulo: string;
    descripcion: string;
  };
}

export const perfil: Perfil = {
  nombre: 'Santiago Weidmann',
  rol: 'Desarrollador de Software Jr.',
  ubicacion: {
    ciudad: 'Santa Fe',
    region: 'Santa Fe',
    pais: 'Argentina',
    codigoPais: 'AR',
  },
  secciones: {
    educacion: { titulo: 'Educación', enlace: 'Educación' },
    entrenamiento: { titulo: 'Entrenamiento', enlace: 'Entrenamiento' },
    misiones: { titulo: 'Misiones', enlace: 'Misiones' },
    contacto: { titulo: 'Contacto', enlace: 'Contacto' },
  },
  hero: {
    botonPrincipal: 'Ver misiones',
    botonSecundario: 'Contacto',
  },
  educacion: {
    estudios: [
      {
        titulo: 'Ciclo de Licenciatura en Ciberseguridad',
        institucion: 'Universidad Gastón Dachary (UGD)',
        periodo: 'Desde 2027',
      },
      {
        titulo: 'Técnico Superior en Desarrollo de Software',
        institucion: 'Instituto de Estudios Superiores (I.E.S.)',
        periodo: '2024 – 2026',
        terminado: true,
      },
    ],
    datos: [
      { etiqueta: 'Vivo en', valor: 'Santa Fe, Argentina' },
      { etiqueta: 'Idiomas', valor: 'Español nativo, inglés técnico básico' },
    ],
    fotoAlt: 'Retrato de Santiago Weidmann',
  },
  entrenamiento: {
    niveles: [
      {
        rango: 'Caballero',
        descripcion: 'Lo que uso con confianza',
        grupos: [
          {
            titulo: 'Backend',
            habilidades: ['Java', 'Spring Boot', 'Spring Security', 'Node.js', 'Express'],
          },
          {
            titulo: 'Frontend',
            habilidades: ['JavaScript', 'TypeScript', 'React', 'Angular', 'Astro', 'HTML5', 'CSS3'],
          },
          { titulo: 'Bases de datos', habilidades: ['MySQL', 'Supabase', 'PostgreSQL'] },
        ],
      },
      {
        rango: 'Padawan',
        descripcion: 'Lo que empiezo a estudiar',
        enElAire: true,
        grupos: [
          {
            habilidades: [
              'Criptografía',
              'Hardening',
              'Seguridad de redes',
              'Hacking ético',
              'DevSecOps',
              'Seguridad en la nube',
            ],
          },
        ],
      },
      {
        rango: 'Arsenal',
        descripcion: 'Herramientas del día a día',
        grupos: [{ habilidades: ['Git', 'GitHub', 'Docker', 'GitHub Actions', 'Vite'] }],
        toolkit: {
          titulo: 'IA toolkit',
          herramientas: [
            { nombre: 'Claude Code', icono: 'square-terminal' },
            { nombre: 'MCP', icono: 'plug' },
            { nombre: 'Skills', icono: 'wrench' },
            { nombre: 'Sub-agentes', icono: 'bot' },
            { nombre: 'Hooks', icono: 'webhook' },
            { nombre: 'Prompt engineering', icono: 'message-square-code' },
            { nombre: 'Spec-driven development', icono: 'clipboard-list' },
            { nombre: 'RAG', icono: 'file-search' },
            { nombre: 'Function calling', icono: 'square-function' },
            { nombre: 'Evals', icono: 'gauge' },
            { nombre: 'Guardrails', icono: 'shield-check' },
          ],
        },
      },
    ],
  },
  contacto: {
    email: 'sweidmann13@gmail.com',
    linkedin: 'https://www.linkedin.com/in/santiago-weidmann/',
    github: 'https://github.com/S4nti21',
    cv: '/cv/CV_Santiago_Weidmann_ATS.pdf',
    mostrarTelefono: false,
    telefono: { visible: '3404-529854', enlace: '+5493404529854' },
  },
  footer: {
    hechoEn: 'Hecho en Santa Fe',
  },
  intro: {
    lineaInicial: 'Hace no tanto tiempo, en una ciudad no tan lejana…',
    episodio: 'Episodio II',
    tituloEpisodio: 'El lado seguro',
    parrafos: [
      'Santiago Weidmann ya es Técnico Superior en Desarrollo de Software: aprendió a construir aplicaciones web de punta a punta.',
      'Ahora empieza una nueva etapa, la Licenciatura en Ciberseguridad, para aprender también a defenderlas…',
    ],
    resumenEstatico:
      'Santiago Weidmann ya es Técnico Superior en Desarrollo de Software. Ahora empieza la Licenciatura en Ciberseguridad, para aprender también a defender lo que construye.',
  },
  seo: {
    titulo: 'Santiago Weidmann · Desarrollador de Software Jr. (Java · React)',
    descripcion:
      'Portafolio de Santiago Weidmann, desarrollador de software Jr. en Santa Fe, Argentina. Aplicaciones web con Java, Spring, React y JavaScript.',
  },
};
