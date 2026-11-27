# Kronchos · Capacidades y flujo de diseño

## Preparación local

Las skills aportan instrucciones a los agentes. Se cargan en el entorno de diseño y desarrollo. Las dependencias del futuro sitio se decidirán con el componente que las necesite.

| Fuente revisada | Selección del proyecto | Instalación presente |
|---|---|---|
| [README de Emil Kowalski](https://github.com/emilkowalski/skills/blob/64eb3deb9a5fbfa041faf783e0bc3fd635872e9c/README.md) | `emil-design-eng` para especificar respuestas y `review-animations` para revisar una interacción existente | Copia de cada skill y licencia MIT en ambos entornos |
| [README de Impeccable](https://github.com/pbakaus/impeccable/blob/9e460a87ef338ee9d12c7beed8fedc597a5af5f7/README.md) | `impeccable` 4.11.0 para contexto, crítica, accesibilidad y acabado | Distribución específica de cada agente y licencia Apache-2.0. Instalación manual local |

**Rutas.** Codex lee `.agents/skills/<nombre>/SKILL.md`. Antigravity dispone de `.agent/skills/<nombre>/SKILL.md`. Abrir la raíz Kronchos en el agente y recargar el entorno para descubrir las copias. En Codex, verificar los tres nombres en `/skills`. En Antigravity, seleccionar la skill desde el entorno o referenciar su archivo en el encargo.

**Reproducción en un proyecto nuevo.** Desde la raíz, con Node.js y npx disponibles, el README de Emil indica `npx skills@latest add emilkowalski/skills`. Elegir las dos skills de la tabla y el alcance de proyecto. Para Impeccable, usar `npx impeccable install`, elegir Codex y Google Antigravity, el alcance de proyecto y recargar el editor. Para reproducir exactamente esta entrega, usar las revisiones enlazadas y copiar los directorios completos, conservando las licencias. Mantener juntas las versiones de ambos entornos al actualizar.

**Configuración.** El método de copia manual de Impeccable proporciona la skill y sus referencias. El hook automático y los subagentes son opcionales y requieren el instalador oficial. Si el equipo habilita el hook en Codex, debe revisarlo en `/hooks`. En la primera sesión de prototipo, ejecutar `$impeccable init` en Codex o `/impeccable init` en el entorno que use comandos con barra. Indicar público B2C, compra móvil de chochos tostados y guía PDF. Revisar el `PRODUCT.md` resultante. Cuando haya un sistema visual implementado, `impeccable document` permite reflejarlo en `DESIGN.md`.

## Flujo para el primer prototipo autorizado

1. **Definir la decisión.** Producto entrega una presentación real, su precio confirmado y el contenido neto. Diseño compone una ficha de 390 px con una acción principal e identifica qué cambia al seleccionar otra presentación.
2. **Revisar jerarquía.** Pedir a Impeccable una crítica acotada. Ejemplo en Codex: `$impeccable critique la ficha móvil; comprueba si se distinguen presentación, precio y acción principal`. Registrar el problema concreto y ajustar composición o texto antes del movimiento.
3. **Especificar la interacción.** Aplicar `emil-design-eng` a la selección, la presión del botón y la respuesta del carrito. Preferir CSS para una transición local. Reservar Motion para coordinación entre elementos si el stack elegido es React.
4. **Revisar movimiento implementado.** Invocar explícitamente `$review-animations` en Codex sobre el componente de compra. Entregar archivo, gesto y comportamiento esperado. Repetir con teclado, varios toques rápidos y movimiento reducido.
5. **Cerrar el componente.** Usar `$impeccable audit` sobre la ficha para revisar foco, contraste y comportamiento móvil, y `$impeccable polish` para resolver detalles observados. Verificar que nombre, presentación, precio y texto de confirmación coinciden en el recorrido. La salida es una captura, los hallazgos resueltos y las decisiones pendientes.

## Capacidades técnicas requeridas

| Capacidad | Regla verificable de Kronchos |
|---|---|
| Componentes y tokens | Compartir colores, tipografía, radios y espaciados. Priorizar HTML semántico, botón con etiqueta y controles de selección identificables. |
| Foto y rendimiento | Servir tamaños responsivos, reservar la relación de aspecto y mantener visible la primera foto. Zoom máximo 1,03 solo con hover y puntero preciso. |
| Movimiento | Presión de 90 ms, cambio de presentación de 120 ms y confirmación de 160 ms. Entrada secundaria de 220 ms, curva `cubic-bezier(0.2, 0.8, 0.2, 1)`. Animar opacidad o transformaciones. |
| Catálogo y scroll | Primera fila visible desde el render inicial. Revelar filas secundarias una vez, con 35 ms entre tarjetas y máximo de 105 ms de retraso. En Motion, usar `viewport={{ once: true }}`. |
| Conversión accesible | Objetivo táctil de 44 px, foco con contorno de 2 px y texto normal con contraste mínimo de 4,5:1. Con `prefers-reduced-motion: reduce`, presentar el estado final, mantener el anuncio de confirmación y usar scroll inmediato. |
| Prueba de uso | Pedir a un comprador que identifique el peso y el precio y añada una bolsa. Registrar primer toque, dudas y éxito sin ayuda. Una revisión visual por sí sola no demuestra una mejora de conversión. |
