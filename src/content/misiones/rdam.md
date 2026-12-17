---
titulo: 'RDAM: certificados digitales de deuda alimentaria'
codigo: 'HOLOCRÓN'
anio: 2026
categoria: 'Proyecto académico (full stack)'
resumen: 'Sistema full stack que digitaliza el trámite del certificado de deuda alimentaria: solicitud, pago online y entrega por email.'
problema: 'Pedir un certificado de deuda alimentaria exige ir en persona, pagar en ventanilla y después volver a retirarlo.'
resultado: 'De tres pasos presenciales a ninguno: el certificado se pide y se paga online, llega por email y cada paso queda auditado.'
stack:
  - 'Java 17'
  - 'Spring Boot 3.2'
  - 'Spring Security (JWT)'
  - 'MySQL 8'
  - 'React 19'
  - 'TypeScript'
  - 'Node.js'
  - 'Docker Compose'
  - 'GitHub Actions'
repo: 'https://github.com/S4nti21/RDAM'
imagen: '../../assets/misiones/rdam.webp'
imagenAlt: 'Cierre del video: RDAM, certificados digitales de deuda alimentaria, con sus tecnologías y la pantalla de inicio del sistema.'
video: '/videos/rdam.mp4'
videoAlt: 'El certificado se pide y se paga online, un operador revisa la solicitud y ya no puede volver atrás.'
holograma:
  logo: '../../assets/misiones/hologramas/rdam-logo.webp'
  luz: '../../assets/misiones/hologramas/rdam-luz.webp'
  fondo: '#0a1727'
  alt: 'RDAM: certificados digitales de deuda alimentaria.'
orden: 2
borrador: false
---

## La solución

Llevé el trámite entero a la web. El ciudadano carga la solicitud, paga el arancel online a través de una pasarela externa y recibe el certificado por email. Del otro lado, un operador revisa cada solicitud y la resuelve.

- Separa los permisos en tres roles (ciudadano, operador y administrador), con autenticación por JWT.
- Hace avanzar cada solicitud en un solo sentido: nunca vuelve atrás, y lo garantizan un trigger en la base de datos y la validación del backend. Todo queda auditado.

### La integración de pago

Es la parte que más trabajé. El backend cifra el monto y las URLs de retorno con AES-256-CBC, y el navegador los envía a la pasarela con un POST de formulario. La pasarela confirma el pago con un webhook firmado con HMAC-SHA256, y el backend valida esa firma antes de dar el pago por bueno: sin eso, cualquiera podría marcar una solicitud como pagada.

## Cómo está hecho

El backend usa Java 17, Spring Boot 3.2, Spring Security (JWT), Spring Data JPA, MapStruct y MySQL 8, y expone 32 endpoints REST documentados con OpenAPI/Swagger. El frontend está hecho con React 19, TypeScript estricto, Vite 7 y CSS propio con design tokens.

La pasarela de pago es un simulador en Node.js con Express. Los 4 servicios corren en Docker Compose, con nginx, y la integración continua está en GitHub Actions. Todo se levanta con un solo comando: `docker compose up --build`.

## El contexto

Lo hice como proyecto académico en el Summer Campus 2026 de i2T. El organismo y los datos son ficticios.
