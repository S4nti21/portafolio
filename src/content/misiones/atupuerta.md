---
titulo: 'ATuPuerta: delivery de productos variados'
codigo: 'HALCÓN'
anio: 2026
categoria: 'Proyecto anual en equipo'
resumen: 'Plataforma de delivery para comercios de cualquier rubro, no solo de comida: cuatro roles, pago con Mercado Pago, seguimiento del repartidor en vivo y un asistente de ayuda con RAG.'
problema: 'Las apps de reparto más conocidas (PedidosYa, Rappi, Glovo, Uber) cobran una comisión de entre el 15 y el 30 %, además del envío: el cliente paga más y el comercio gana menos. Y casi todas se especializan en comida.'
resultado: 'Frontend y backend ya funcionan integrados, con pagos de prueba en Mercado Pago: un comercio de cualquier rubro puede vender con delivery sin ceder un porcentaje de cada venta.'
stack:
  - 'Node.js'
  - 'Express'
  - 'MySQL'
  - 'React 19'
  - 'Vite'
  - 'Socket.IO'
  - 'Mercado Pago'
  - 'Mapbox'
  - 'Leaflet'
  - 'PostgreSQL (pgvector)'
  - 'Ollama'
  - 'Gemini'
repo: 'https://github.com/AaronJuarez-P/Proyecto-aTuPuerta-PP2'
imagen: '../../assets/misiones/atupuerta.webp'
imagenAlt: 'Cierre del video: ATuPuerta, delivery para comercios de cualquier rubro, con sus tecnologías y la web en una computadora y un celular.'
video: '/videos/atupuerta.mp4'
videoAlt: 'Frente a las apps que cobran hasta un 30 %, cada comercio vende con delivery, con seguimiento en vivo y entrega con código.'
holograma:
  logo: '../../assets/misiones/hologramas/atupuerta-logo.webp'
  luz: '../../assets/misiones/hologramas/atupuerta-luz.webp'
  fondo: '#0d1714'
  alt: 'Logo de ATuPuerta: todo lo que necesitás, en un solo lugar.'
orden: 3
borrador: false
---

## La solución

Armamos una plataforma de delivery que no se queda con un porcentaje de cada venta: el cliente paga el precio que pone el comercio, sin recargos, y el repartidor cobra por distancia, con un monto base más un adicional por kilómetro. Y sirve para cualquier rubro, no solo comida: hoy reúne supermercados, librerías, ferreterías y tiendas de ropa.

Cada uno de los cuatro roles tiene su panel. El **cliente** compra, paga con Mercado Pago y sigue al repartidor en vivo en el mapa; el **comercio** gestiona sus productos, el stock, los precios y los pedidos; el **repartidor** toma pedidos y confirma cada entrega, y el **administrador** supervisa todo. Los avisos de cada pedido llegan como notificaciones push.

### El Portero, un asistente con RAG

El Portero contesta dudas sobre la app usando solo los documentos del Centro de ayuda. Busca por significado, no por palabras: encuentra los tres fragmentos más parecidos a la pregunta y Gemini redacta la respuesta con eso.

Tiene dos barreras para no inventar. Si ningún fragmento se parece lo suficiente, contesta que no lo encuentra, sin consultar al modelo. Y si lo que encontró no alcanza para responder, el prompt lo obliga a decirlo. Cada respuesta muestra su fuente, así cualquiera puede comprobar de dónde salió.

## Mi parte

Lo hicimos en equipo como proyecto anual de la Práctica Profesionalizante 2 del IES Santa Fe, con Aarón Juarez en el backend y Gonzalo Silva y Jerónimo Ocampo en el frontend. Yo trabajé en el backend y después integré el frontend con la API.

- Integré los pagos con Mercado Pago, en modo sandbox. El webhook es idempotente, porque Mercado Pago reintenta las notificaciones, y si se rechaza una compra los productos vuelven al stock.
- Hice el seguimiento del repartidor en vivo con Socket.IO, sobre un mapa de Leaflet y OpenStreetMap.
- Migré las rutas y la geocodificación de Google Maps a Mapbox, con la búsqueda de direcciones limitada a la zona de reparto.
- Armé el catálogo de productos, con stock y precios, y el flujo completo del repartidor.
- Conecté el frontend con el backend por fases: sesión real y login de los cuatro roles, compra, pago y seguimiento del cliente, paneles del comercio y del repartidor, perfil, notificaciones, reclamos y administración.
- Hice el Portero, el asistente de ayuda con RAG: escribí los documentos que usa, los indexé y lo conecté al backend.

## Cómo está hecho

El backend usa Node.js y Express con MySQL, JWT y bcryptjs para la autenticación, Web Push para las notificaciones, y helmet con express-rate-limit para la seguridad.

El frontend está hecho con React 19 y Vite, con React Router y rutas protegidas por rol, el cliente de Socket.IO, Leaflet y Oxlint.

El Portero es un módulo aparte, conectado al backend por un solo servicio: si se apaga o falla, el resto de la app sigue igual. Cada documento se divide en un fragmento por pregunta, y sus embeddings (bge-m3, con Ollama) se guardan en PostgreSQL con pgvector. Todo eso corre en forma local; lo único en la nube es Gemini.
