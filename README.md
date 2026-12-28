# Kronchos · PROCEGRAM

Tienda en español de Ecuador para combinar cuatro sabores de chochos tostados. Cada bolsa cuesta USD 1,25. El cliente revisa las cantidades, selecciona Deuna o transferencia bancaria y abre WhatsApp con el pedido preparado. El comercio confirma el importe, valida el comprobante y coordina la entrega.

[Manual de marca](docs/brand/guia-de-marca-kronchos.pdf) · [Arquitectura](docs/arquitectura.md) · [Auditoría y pruebas](docs/auditoria.md) · [Ficha del producto](PRODUCT.md)

## Uso local

Para abrir la versión portátil, conserva juntos `index.html`, `quienes-somos.html` y `public/`. Abre el primer archivo en el navegador. Las imágenes, las fuentes y los scripts se sirven localmente. WhatsApp requiere conexión.

Para probar las rutas web, las cabeceras y el SEO, usa Node.js 24 y npm desde la raíz del repositorio.

```sh
npm ci
npm run dev
```

Abre http://127.0.0.1:3000. Usa «Elegir mis sabores», ajusta el número de bolsas y añade una o varias presentaciones. El importe de la ficha refleja la cantidad. En el carrito puedes modificar o retirar cada línea. En «Finalizar compra», elige el método y revisa el texto antes de enviarlo. La captura del comprobante se adjunta en WhatsApp.

## Arquitectura y mantenimiento

Next.js sirve dos documentos HTML compartidos con la versión portátil. Los módulos del navegador se ejecutan sin un servicio de cuentas ni base de datos. Los totales se calculan en centavos. El carrito conserva las cantidades en el dispositivo.

- Actualiza cada sabor en [catalog.js](public/store/catalog.js) y en el HTML inicial. Conserva los identificadores para recuperar carritos anteriores.
- Al cambiar un precio, revisa también la portada, la descripción, la ficha de producto y el manual. Mantén los pesos reales de cada bolsa.
- Al cambiar el destino de WhatsApp, actualiza el enlace de respaldo de la portada y [cart.js](public/store/cart.js). Verifica ambos métodos sin enviar un pedido.
- Las versiones de las dependencias quedan fijadas en el archivo de bloqueo. Revisa los avisos de npm antes de publicar y vuelve a probar después de actualizar.

## Compilación y despliegue

```sh
npm run typecheck
npm audit
npm run build
npm start
```

El servidor local escucha en 127.0.0.1:3000. Para producción usa un alojamiento compatible con Next.js y Node o un proxy HTTPS delante del proceso. En servicios que exigen escuchar en todas las interfaces, usa `npx next start -H 0.0.0.0 -p "$PORT"` en un entorno POSIX con el puerto asignado. Incluye los HTML de la raíz y la carpeta pública en el artefacto desplegado.

Define `SITE_URL` en el servidor solo al autorizar la publicación. Usa el origen HTTPS definitivo, en minúsculas, sin ruta ni parámetros. Reinicia el proceso y comprueba la etiqueta canónica de ambas páginas, `/robots.txt` y `/sitemap.xml`. Con la variable vacía se excluye la vista previa de la indexación. Restringe el acceso a las vistas privadas desde el alojamiento.

Configura el certificado, la redirección HTTP a HTTPS y HSTS en el proveedor una vez validado el dominio. Publica únicamente la aplicación. Evita servir la raíz del repositorio como directorio web. Para revertir, vuelve a desplegar la última revisión aprobada con su archivo de bloqueo.
