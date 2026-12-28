# Estructura de la tienda

| Ruta | Función |
| --- | --- |
| `index.html`, `quienes-somos.html` | Documentos portátiles y fuente de las páginas web |
| `src/app/` | Rutas GET de inicio, empresa, robots y mapa XML |
| `src/lib/site.ts` | Lista cerrada de documentos y validación del origen HTTPS |
| `src/lib/storefront.ts` | Lectura de los dos archivos, rutas públicas, canónicas e indexación |
| `next.config.mjs` | Cabeceras, redirecciones 308 y archivos incluidos en despliegue |
| `public/media/brand/` | Logotipo, favicon, personaje y abrazo |
| `public/media/products/empaques/` | Cuatro sabores en cinco resoluciones WebP |
| `public/media/editorial/` | Composición de la familia de productos |
| `public/store/` | Estilos en css/, lógica en js/ y fuentes locales con licencias en fonts/ |
| `docs/brand/` | Manual anterior al cambio de leyenda y artes de referencia fuera del directorio público |
| `docs/historial/` | Registro histórico de etapas anteriores |
| `docs/equipo/skills.md` | Herramientas de diseño y revisión del equipo |

## Logotipo y empaques

El archivo vigente es [kronchos.svg](../public/media/brand/kronchos.svg). La leyenda es «Chochos deshidratados». Los trazos están convertidos en curvas. Para conservar la apertura por la primera «o», mantén el lienzo de 954 × 364 y el centro de la letra en (258,6; 208,5).

Los WebP de producto conservan el arte recibido. La clase `.pack` añade [descriptor.svg](../public/media/brand/descriptor.svg) sobre la franja de cada sabor. Usa la composición completa al exportar otras piezas. Los originales y el manual de referencia reflejan la identidad anterior.

## Recorrido

La página carga el logo y abre la escena por la primera «o». La portada combina dos capas del mismo personaje y cuatro empaques independientes. La preferencia de movimiento reducido sustituye el zoom por un fundido. El catálogo y el enlace directo de WhatsApp siguen disponibles con JavaScript desactivado.

El catálogo define precio, peso e identificadores. El módulo de estado recupera cantidades y calcula importes. El controlador sincroniza los botones, el diálogo y el enlace de salida. El enlace lleva una línea por sabor, el total y la forma de pago. El usuario decide cuándo enviar el mensaje. PROCEGRAM contrasta el importe con el catálogo y valida el pago en su canal.

Las rutas públicas son `/` y `/quienes-somos`. Las direcciones anteriores terminadas en HTML redirigen a las rutas canónicas en el servidor. Los enlaces locales conservan sus extensiones para poder abrir la tienda desde el disco.
