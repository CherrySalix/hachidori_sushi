# Catálogo Digital y Pedidos por WhatsApp (Plantilla Reutilizable)

Aplicación web **móvil-first** construida con **React + Vite + Tailwind CSS** para presentar un catálogo de alimentos y enviar pedidos directos por WhatsApp, diseñada como **plantilla reutilizable** controlada desde un único archivo: [`src/config/businessConfig.js`](src/config/businessConfig.js).

## Funcionalidades incluidas

- **Configuración centralizada (`src/config/businessConfig.js`):** Nombre del negocio, redes, líneas de WhatsApp configurables, paleta de marca inyectada como variables CSS, categorías, notas aclaratorias de subtotal (`subtotalDisclaimer`), extras con costo por platillo y productos.
- **Buscador y categorías fijas al hacer scroll:** Filtrado instantáneo insensible a acentos y barra fija superior en móvil y escritorio.
- **Carrito persistido en `localStorage`:** Barra flotante inferior con conteo de platillos y subtotal estimado en vivo.
- **Extras con costo, alergias y nota general:** Checkboxes opcionales con precio (`+$XX`) en platillos configurables (como Gohan), chips rápidos de alergias/cambios y campo libre por platillo y para todo el pedido.
- **Checkout en Modal/Drawer listo para WhatsApp:**
  - Nombre del cliente obligatorio.
  - Entrega: **Recoger en local** o **Envío a domicilio (Mandadito)**.
  - **Ubicación GPS verificable:** Botón `📍 Compartir mi ubicación GPS` (`navigator.geolocation`) que genera el enlace de Google Maps con coordenadas y permite agregar una referencia o enlace manual si se niega el permiso.
  - **Método de pago:** **Efectivo** (con campo opcional `¿Con cuánto pagas?` y cálculo de cambio en vivo) o **Transferencia**.
  - **Mensaje listo para `wa.me`:** Abre WhatsApp con el detalle numerado, extras, notas/alergias, entrega, enlace de Google Maps (si aplica), forma de pago, subtotal estimado y aviso aclaratorio, más botón auxiliar para copiar el pedido.

---

## Instalación y desarrollo local

### Requisitos
- Node.js 20 o superior

### Comandos

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar servidor de desarrollo
npm run dev

# 3. Ejecutar pruebas unitarias
npm test

# 4. Compilar para producción
npm run build
```

> **Nota para Windows PowerShell:** Si la política de ejecución bloquea scripts `.ps1`, usa `npm.cmd install`, `npm.cmd run dev`, `npm.cmd test` y `npm.cmd run build`.

---

## Cómo clonar y adaptar esta plantilla para otro negocio

Puedes reutilizar este proyecto para taquerías, pizzerías, cafeterías, dark kitchens o cualquier restaurante local editando **únicamente** `src/config/businessConfig.js` y agregando tus imágenes en `src/assets/`:

1. **Agrega las imágenes de tu negocio:**
   Coloca tu logo y fotos dentro de una carpeta en `src/assets/` (por ejemplo `src/assets/mi_negocio/`).

2. **Edita `src/config/businessConfig.js`:**
   - **`storageKey`:** Cambia la clave (ej. `'mi_negocio_cart_v1'`) para no mezclar carritos si alojas varios sitios en el mismo dominio.
   - **`business`:** Actualiza `name`, `handle`, `tagline`, `currencySymbol`, `countryCode` (ej. `'52'`), `subtotalDisclaimer` y `logo`.
   - **`whatsappNumbers`:** Configura una o varias líneas de atención (`phone` a 10 dígitos sin espacios y `display` legible).
   - **`theme`:** Cambia los colores hexadecimales (`bg`, `surface`, `dark`, `ink`, `muted`, `primary`, `secondary`, `accent`). La interfaz actualiza automáticamente todas las variables CSS.
   - **`quickNoteSuggestions`:** Ajusta las etiquetas rápidas según tu giro (ej. `'Sin cebolla'`, `'Extra queso'`, `'Salsa aparte'`).
   - **`categories` y `products`:** Define tus categorías y platillos con `id`, `name`, `category`, `price`, `inside`/`outside` (o `description`), `extras` opcionales con `{ id, label, price }`, `badge`, `spicy` e `image`.

3. **Actualiza el título y metadatos en `index.html`:**
   Cambia `<title>`, `<meta name="description">` y `<meta name="theme-color">` con los datos de tu marca.

4. **Compila y publica:**
   Ejecuta `npm run build` y sube la carpeta `dist/` a Vercel, Netlify, Cloudflare Pages o GitHub Pages.

> **Privacidad:** Evita publicar en repositorios públicos números personales no autorizados, datos bancarios/CLABE o direcciones privadas dentro de `businessConfig.js` o `README.md`.

---

## Estructura del proyecto

```text
src/
├── assets/                 # Logo y fotografías de catálogo
├── config/
│   └── businessConfig.js   # Archivo centralizado de marca, tema, teléfonos y menú
├── components/
│   ├── HeaderHero.jsx      # Cabecera oscura con logo, teléfonos y producto destacado
│   ├── StickyFilterBar.jsx # Buscador y pestañas de categorías fijas arriba
│   ├── ProductCard.jsx     # Tarjeta de producto móvil-first
│   ├── ProductDetailModal.jsx # Modal de extras con costo, alergias y notas
│   ├── FloatingCartBar.jsx # Barra inferior flotante del carrito
│   ├── CheckoutDrawer.jsx  # Drawer de entrega, GPS, pago y envío a WhatsApp
│   └── Footer.jsx          # Pie con contacto rápido
├── hooks/
│   ├── useCart.js          # Estado del carrito con persistencia en localStorage
│   └── useGeolocation.js   # Captura GPS y generación de enlace Google Maps
├── utils/
│   ├── filterProducts.js   # Búsqueda insensible a acentos y filtrado por categoría
│   ├── formatCurrency.js   # Formato de moneda y cálculo de cambio en efectivo
│   └── whatsapp.js         # Constructor del mensaje y URL wa.me
└── __tests__/              # Pruebas unitarias con Vitest
```
