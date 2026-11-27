# Arquitectura de la tienda Kronchos

## Abrir la tienda

Abrir `index.html` directamente en el navegador. Mantener `quienes-somos.html` y la carpeta `public/` junto a él. Ambas páginas funcionan con fuentes, imágenes y scripts locales. La salida hacia WhatsApp requiere conexión. Si el navegador restringe el almacenamiento local, el carrito conserva la selección durante esa visita.

La misma portada se sirve con Next.js. Desde la raíz, ejecutar `npm ci` y `npm run dev`, y abrir http://localhost:3000. Para verificar el proyecto, ejecutar `npm run build` y `npm run typecheck`. Para servir la compilación, ejecutar `npm start`.

## Archivos activos

```text
Kronchos/
├── index.html                      Portada completa y accesible, HTML y símbolos SVG
├── quienes-somos.html              Presentación de la marca y espacio para su historia oficial
├── AGENTS.md                       Roles y reglas del equipo
├── PRODUCT.md                      Información confirmada del producto
├── skills.md                       Criterios de diseño, herramientas y fuentes
├── .agents/skills/                 Skills de Codex
├── .agent/skills/                  Skills de Antigravity
├── Imagenes/                       Originales entregados
├── docs/
│   ├── arquitectura.md
│   └── brand/guia-de-marca-kronchos.pdf
├── public/
│   ├── media/
│   │   ├── brand/                  Logo y personaje oficiales
│   │   ├── products/               Empaque real
│   │   └── editorial/              Afiche de sabores e imágenes editoriales
│   └── store/
│       ├── fonts/                  Fuentes WOFF2 y licencias
│       ├── catalog.js              Sabor, peso, precio y formato de moneda
│       ├── cart.js                 Compra, diálogo, mensajes y persistencia
│       ├── checkout.css            Resumen, pago y comprobante
│       ├── about.css               Página «Quiénes Somos»
│       ├── flavors.css             Ventanas sobre el afiche original para cada sabor
│       ├── intro.css               Apertura de la portada desde un chocho
│       ├── intro.js                Inicio, salida y coordinación con el personaje
│       ├── store.css               Marca, componentes y diseño adaptable
│       ├── motion.css              Entradas, presión y saludo del personaje
│       └── motion.js               Secuencia, física de resorte y vuelo al carrito
├── src/app/
│   ├── layout.tsx                  Metadatos generales de Next
│   ├── route.ts                    Sirve el documento principal desde Next
│   └── quienes-somos.html/route.ts Sirve la presentación de marca
├── next.config.mjs                 Alias de /index.html para el servidor
├── package.json
├── package-lock.json
└── tsconfig.json
```

## Cambios de catálogo y movimiento

En «Finalizar compra», el cliente elige Deuna o transferencia bancaria. El sitio prepara el número internacional `593983665962` y el texto del pedido a partir de la cantidad y del importe unitario en centavos. El cliente revisa y envía el mensaje en WhatsApp, y adjunta allí la captura para su validación. El enlace se prueba inspeccionando su destinatario y texto, sin transmitir pedidos.

La unidad monetaria interna es el centavo. El script de catálogo proporciona el precio a la ficha y al carrito. Al cambiar la oferta, sincronizar también el texto inicial disponible sin JavaScript en `index.html` y su descripción. Los tres diseños «Próximamente» representan sabores del afiche que todavía no están a la venta en la web.

El carrito anuncia cambios con una región de estado y comunica la adición mediante el evento `kronchos:added`. La capa de movimiento escucha ese evento y respeta la preferencia de movimiento reducido. El héroe usa las versiones transparentes del personaje y la bolsa en un mismo grupo animado. La entrada dura tres segundos y da paso automáticamente a la escena del personaje. La carpeta de marca contiene también el logo transparente y el favicon del personaje.

