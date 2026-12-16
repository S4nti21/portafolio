/**
 * Todos los datos y textos del portafolio, en un solo lugar.
 * Para cambiar un texto, un link o una habilidad, editá este archivo.
 * (Las misiones están aparte, en src/content/misiones/.)
 */

export type IdSeccion = 'historia' | 'entrenamiento' | 'misiones' | 'contacto';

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

export interface NivelEntrenamiento {
  rango: string;
  descripcion: string;
  /** Largo del sable, de 0 a 1. Sin largo, el nivel se muestra sin sable. */
  largo?: number;
  habilidades: string[];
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
    presentacion: string;
    botonPrincipal: string;
    botonSecundario: string;
  };
  historia: {
    destacado: string;
    texto: string;
    datos: Dato[];
    fotoAlt: string;
  };
  entrenamiento: {
    niveles: NivelEntrenamiento[];
  };
  misiones: {
    bajada: string;
  };
  contacto: {
    bajada: string;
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
    historia: { titulo: 'Mi historia', enlace: 'Mi historia' },
    entrenamiento: { titulo: 'Entrenamiento', enlace: 'Entrenamiento' },
    misiones: { titulo: 'Misiones', enlace: 'Misiones' },
    contacto: { titulo: 'Contacto', enlace: 'Contacto' },
  },
  hero: {
    presentacion:
      'Desarrollador de software junior en Santa Fe, Argentina. Hago aplicaciones web con Java, Spring y React.',
    botonPrincipal: 'Ver misiones',
    botonSecundario: 'Contacto',
  },
  historia: {
    destacado:
      'La primera app que puse en producción la hice para el negocio de mi familia. Se usa todos los días.',
    texto:
      'Programación, desarrollo web y bases de datos los aprendí en la carrera y haciendo proyectos. Con esa app, además, aprendí a entender primero cómo trabaja la gente y a escribir código después. Ahora quiero seguir aprendiendo en un equipo.',
    datos: [
      { etiqueta: 'Vivo en', valor: 'Santa Fe, Argentina' },
      {
        etiqueta: 'Estudio',
        valor: 'Tecnicatura en Desarrollo de Software en el I.E.S., último año',
      },
      { etiqueta: 'Idiomas', valor: 'Español nativo, inglés técnico' },
      { etiqueta: 'Busco', valor: 'Mi primer trabajo, full-time o junior' },
    ],
    fotoAlt: 'Retrato de Santiago Weidmann',
  },
  entrenamiento: {
    niveles: [
      {
        rango: 'Caballero',
        descripcion: 'Lo que uso con confianza',
        largo: 1,
        habilidades: ['Java', 'Spring', 'JavaScript', 'React', 'HTML5', 'CSS3', 'MySQL'],
      },
      {
        rango: 'Padawan',
        descripcion: 'Lo que estoy entrenando',
        largo: 0.55,
        habilidades: ['Angular', 'Node.js', 'TypeScript', 'Astro'],
      },
      {
        rango: 'Arsenal',
        descripcion: 'Herramientas del día a día',
        habilidades: ['Git y GitHub', 'IA aplicada al desarrollo (prompting)'],
      },
    ],
  },
  misiones: {
    bajada: 'Mis proyectos: una app que ya está en producción y otros que hice como estudiante.',
  },
  contacto: {
    bajada: 'Si buscás un desarrollador junior, escribime.',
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
    episodio: 'Episodio I',
    tituloEpisodio: 'Las espadas perdidas',
    parrafos: [
      'Los pedidos de Productos Weidmann viven entre papeles y mensajes de WhatsApp, y las espadas que la empresa presta para armar brochets gigantes muchas veces no vuelven.',
      'Santiago Weidmann, estudiante del último año de Desarrollo de Software en Santa Fe, decide construir la app que ponga orden en el negocio de su familia y siga cada espada hasta que vuelva a casa…',
    ],
    resumenEstatico:
      'Santiago Weidmann, estudiante de Desarrollo de Software en Santa Fe, decide construir la app que ponga orden en el negocio de su familia y siga cada espada hasta que vuelva a casa.',
  },
  seo: {
    titulo: 'Santiago Weidmann · Desarrollador de Software Jr. (Java · React)',
    descripcion:
      'Portafolio de Santiago Weidmann, desarrollador de software Jr. en Santa Fe, Argentina. Aplicaciones web con Java, Spring, React y JavaScript.',
  },
};
