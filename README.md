# Kronchos

Tienda de chochos tostados de PROCEGRAM. La portada presenta el sabor dulce crocante, a **$1,25 por bolsa de 30 g**. El cliente elige la cantidad, revisa el total y continúa en WhatsApp con su pedido preparado.

## Abrir la tienda

Descarga o clona el repositorio y abre `index.html` en un navegador. Conserva `public/` y `quienes-somos.html` junto al archivo. Las imágenes, las fuentes y las animaciones se cargan desde la misma carpeta. Solo el paso a WhatsApp requiere conexión.

Para desarrollar con el servidor Next.js, ejecuta desde la raíz:

```sh
npm ci
npm run dev
```

Abre [la tienda local](http://localhost:3000). Para comprobar y servir la compilación:

```sh
npm run build
npm run typecheck
npm start
```

## Dónde hacer cambios

| Si quieres cambiar… | Empieza aquí |
| --- | --- |
| Portada, escena del personaje o catálogo visible | [index.html](index.html) |
| Historia y contacto de PROCEGRAM | [quienes-somos.html](quienes-somos.html) |
| Precio y sabores | [catalog.js](public/store/catalog.js) y el contenido inicial de la portada |
| Entrada de tres segundos | [intro.js](public/store/intro.js) y [intro.css](public/store/intro.css) |
| Movimiento del personaje y vuelo de la semilla | [motion.js](public/store/motion.js) y [motion.css](public/store/motion.css) |
| Carrito, forma de pago y mensaje para WhatsApp | [cart.js](public/store/cart.js) |

## Documentación del proyecto

- [Bitácora de decisiones y pruebas](docs/proceso.md)
- [Grabación de la entrada con movimiento reducido](docs/qa/entrada-kronchos.mp4)
- [Guía de marca en PDF](docs/brand/guia-de-marca-kronchos.pdf) y [ficha del producto](PRODUCT.md)
- [Arquitectura](docs/arquitectura.md), [acuerdo de trabajo](AGENTS.md) y [skills de diseño y animación](skills.md)
