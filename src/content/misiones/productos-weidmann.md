---
titulo: 'Gestión interna de Productos Weidmann'
codigo: 'ARMERÍA'
anio: 2026
categoria: 'App de gestión (PWA)'
resumen: 'App web en producción para Productos Weidmann, el negocio de mi familia: pedidos, cuentas corrientes y préstamo de espadas en tiempo real.'
problema: 'Los pedidos se seguían a mano, en papel y por WhatsApp, sin un lugar donde ver en qué estado estaba cada uno. Además, las espadas que la empresa presta a sus clientes para armar brochets gigantes muchas veces no volvían.'
resultado: 'Está en producción y se usa todos los días en el local y el depósito: reemplazó al papel y a WhatsApp en el seguimiento de los pedidos, y cada espada prestada queda registrada hasta que vuelve.'
stack: ['React 18', 'Vite 5', 'React Router', 'Supabase', 'PWA (Workbox)', 'ESLint 9', 'Vitest']
imagen: '../../assets/misiones/productos-weidmann.webp'
imagenAlt: 'Cierre del video: las pantallas de la app de Productos Weidmann ensartadas en una espada, junto a la lista de pedidos, espadas y cuentas corrientes.'
video: '/videos/productos-weidmann.mp4'
videoAlt: 'Los pedidos pasan del papel y WhatsApp a la app, que muestra su estado en tiempo real, quién tiene cada espada y las cuentas corrientes.'
holograma:
  logo: '../../assets/misiones/hologramas/productos-weidmann-logo.webp'
  luz: '../../assets/misiones/hologramas/productos-weidmann-luz.webp'
  fondo: '#f1c751'
  alt: 'Logo de Productos Weidmann.'
orden: 1
borrador: false
---

## La solución

Desarrollé una app web a medida del flujo de trabajo de la empresa, que se usa desde el celular o la PC. Cada pedido tiene un estado que se actualiza en tiempo real en todos los dispositivos, y de cada espada prestada queda registrado quién la tiene, con un recordatorio de devolución por WhatsApp que sale con un solo toque.

Tiene dos roles: **producción**, para cargar y actualizar pedidos y préstamos desde el local o el depósito, y **administración**, que además maneja cuentas corrientes, remitos, productos y precios.

### Qué hace

- Registra cada pedido con su estado (Pendiente, Completado, Entregado o Cancelado), deja editarlo y sincroniza los cambios en tiempo real entre dispositivos.
- Guarda un historial con filtros y borra los registros antiguos de forma automática.
- Lleva la cuenta de quién tiene cada espada, registra su devolución y tiene listo el recordatorio por WhatsApp.
- Maneja las cuentas corrientes de los mayoristas: saldo, movimientos, pedidos con precios editables, pagos y remitos en PDF. Los movimientos no se borran: se anulan con un motivo, así queda trazabilidad completa.
- Resume la semana en la pantalla de inicio: pedidos por estado y préstamos activos y devueltos.
- Se instala como PWA y funciona sin conexión.

### Por qué una PWA

En planta, los celulares y tablets están expuestos a humedad, suciedad y uso rudo, así que no tenía sentido apostar a equipos de gama alta. Elegí una PWA liviana que corre bien en equipos viejos o de gama baja. Supabase funciona como base de datos y capa de tiempo real: el frontend se conecta directo, sin un backend propio que mantener.

## Lo que aprendí

Es mi primer proyecto en producción real, y lo hice para el negocio de mi familia. Antes de escribir una línea de código tuve que entender todo el proceso, y me llevo que las decisiones técnicas se piensan para el contexto en el que se usa la app, no solo para la demo. Seguro hay mucho margen de mejora y es el primer paso de un camino largo, pero estoy orgulloso de que hoy se use todos los días.
