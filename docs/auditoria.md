# Auditoría de la tienda

## Alcance y procedencia

La revisión parte de 136bf00, que aún ofrecía una sola presentación. Se recuperó el catálogo de cuatro sabores desde una copia portátil y se reconstruyeron ajustes de la portada y del carrito a partir del historial. La ilustración de abrazo corresponde a la variante disponible con el brazo corto cruzado por delante. Falta cotejarla con el último PNG adjuntado. La documentación anterior de proceso y la grabación de entrada son históricas.

## Controles y límites

| Área | Cambio y verificación |
| --- | --- |
| Navegador | La política CSP limita recursos al origen propio, bloquea objetos y marcos y restringe formularios. Se añadieron nosniff, protección contra incrustación, política de referente y restricciones de cámara, micrófono, geolocalización y pagos del navegador. |
| Rutas | La lectura de HTML usa dos rutas fijas. Originales y documentos se guardan fuera de public. Los archivos HTML locales funcionan sin las cabeceras HTTP del servidor. |
| Carrito | Se admiten cantidades decimales enteras positivas escritas con dígitos y acotadas al rango seguro de centavos. Se descartan valores locales mal formados y se validan producto, incremento y forma de pago. |
| Datos | Solo se guardan cantidades por identificador en el navegador. El enlace de WhatsApp contiene pedido y forma de pago. El comprobante se comparte directamente con el comercio. El comprador puede modificar el mensaje. El comercio debe verificar el total y la recepción del pago. |
| Dependencias | Se retiraron los dos paquetes Fontsource y Lucide React porque el sitio usa fuentes locales e iconos SVG. npm audit devolvió cero avisos conocidos sobre el bloqueo revisado. |
| SEO | Títulos, descripciones y un H1 por página. Imágenes informativas con texto alternativo y capas repetidas decorativas. Canónicas, mapa XML y robots generados con SITE_URL. |

## Pruebas locales

- Compilación de producción y revisión de tipos. Chrome en 320, 390 y 1360 px, con movimiento reducido en la primera medida.
- Portada al inicio, cuatro entradas escalonadas y cambio de cantidad de tres a dos bolsas. Total de USD 2,50 en ambos métodos, destino de WhatsApp y cierre con Escape.
- Servidor de prueba sin dominio y con el origen reservado https://tienda.example. Se verificaron las cinco cabeceras, las dos redirecciones y la generación de las dos URLs de producción.
- Las cantidades locales con formato hexadecimal se descartaron. Una bolsa de cada sabor produjo USD 5,00. Se comprobó el enlace sin transmitir pedidos.

## Antes de publicar

Confirmar la autorización del comercio, el dominio, los datos de contacto y los derechos de las artes. Revisar HTTPS y copias de seguridad en el alojamiento. Probar una restauración y verificar los enlaces desde un teléfono real. El alcance local no permite acreditar controles del proveedor ni ventas reales.
