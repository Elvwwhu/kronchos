![Kronchos de PROCEGRAM. Chochos deshidratados ecuatorianos en cuatro sabores](docs/brand/banner.png)

# Kronchos · PROCEGRAM

Tienda en español de Ecuador para combinar cuatro sabores de chochos deshidratados. Cada bolsa cuesta USD 1,25. El cliente revisa las cantidades, selecciona Deuna o transferencia bancaria y abre WhatsApp con el pedido preparado. El comercio confirma el importe, valida el comprobante y coordina la entrega.

[Logotipo vigente en SVG](public/media/brand/kronchos.svg) · [PNG transparente](public/media/brand/logo-transparente.png) · [Manual de marca de referencia](docs/brand/guia-de-marca-kronchos.pdf) · [Arquitectura](docs/arquitectura.md) · [Auditoría y pruebas](docs/auditoria.md) · [Ficha del producto](PRODUCT.md)

## Por dónde empezar

1. **Ver la tienda.** [Descarga el ZIP de main](https://github.com/Elvwwhu/kronchos/archive/refs/heads/main.zip), extrae la carpeta completa y abre **index.html**.
2. **Editar el contenido.** La portada y el catálogo están en [index.html](index.html). La historia de PROCEGRAM está en [quienes-somos.html](quienes-somos.html).
3. **Trabajar con el servidor.** Sigue la instalación local y revisa la configuración antes de desplegar.

| Carpeta o archivo | Contenido |
| --- | --- |
| [public/store](public/store/) | Interfaz en css/, catálogo y carrito en js/, tipografías y licencias en fonts/ |
| [public/media](public/media/) | Marca, imágenes editoriales y empaques en cinco resoluciones |
| [src/app](src/app/) y [src/lib](src/lib/) | Rutas de Next.js, lectura del HTML y SEO |
| [docs/brand](docs/brand/) | Banner, manual y originales de la marca |
| [docs/historial](docs/historial/proceso.md) y [docs/equipo](docs/equipo/skills.md) | Bitácora, grabación de referencia y herramientas opcionales |
| [AGENTS.md](AGENTS.md) y [PRODUCT.md](PRODUCT.md) | Acuerdos de trabajo y datos comerciales |
| package.json, package-lock.json, tsconfig.json, next.config.mjs y .env.example | Dependencias, compilación y configuración del servidor |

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

- Actualiza cada sabor en [catalog.js](public/store/js/catalog.js) y en el HTML inicial. Conserva los identificadores para recuperar carritos anteriores.
- Al cambiar un precio, revisa también la portada, la descripción, la ficha de producto y el manual. Mantén los pesos reales de cada bolsa.
- Al cambiar el destino de WhatsApp, actualiza el enlace de respaldo de la portada y [cart.js](public/store/js/cart.js). Verifica ambos métodos sin enviar un pedido.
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

## Generar el ZIP

En un clon con Git, ejecuta `npm run zip` desde la raíz. El archivo `Kronchos.zip` contiene una sola carpeta con la última revisión confirmada. Los cambios sin commit quedan fuera. GitHub genera su propia descarga desde **Code → Download ZIP** con la carpeta `kronchos-main`. Ambas opciones incluyen el proyecto y el manual sin instalaciones locales, cachés ni secretos del entorno.
