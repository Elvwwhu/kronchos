# Bitácora de Kronchos

Esta primera entrada reúne las decisiones previas a la creación del repositorio. Para las siguientes entregas, registra qué cambió para el comprador, qué archivos lo implementan y cómo se comprobó el resultado.

| Etapa | Decisión | Resultado en la tienda |
| --- | --- | --- |
| Identidad | Aplicar la guía «Tostado y miel» y los recursos oficiales de PROCEGRAM | Logo integrado en la cabecera, favicon del personaje y mascota con el paquete |
| Catálogo | Ofrecer la bolsa dulce crocante de 30 g a $1,25 | Sal y limón, sal con limón y ají y chocolate 50 % cacao aparecen como «Próximamente» |
| Compra | Permitir revisar cantidades, total y forma de pago antes de salir | Deuna y transferencia bancaria preparan un mensaje para el WhatsApp de pedidos. El comprador lo envía y adjunta su comprobante en el chat |
| Presentación de marca | Identificar la relación de Kronchos con PROCEGRAM | La portada enlaza a «Quiénes Somos», con los datos institucionales y el aviso de derechos reservados |

## Corrección de la entrada automática

La apertura podía omitirse al entrar con un fragmento en la URL o al cargar la tienda en una pestaña oculta. La variante de movimiento reducido también hacía poco perceptible la transición. El inicio de la escena dependía además de la carga de las imágenes.

Ahora la secuencia empieza cuando la portada es visible. El logo y el chocho dan paso a la tienda en tres segundos. A continuación se mueve el personaje con su paquete. Si el sistema solicita movimiento reducido, el logo permanece quieto y el chocho se abre sin giro. El carrito conserva una respuesta visual corta cerca de la bolsa.

## Cómo repetir las pruebas

1. Abre `index.html` y espera sin tocar la pantalla. Observa primero la apertura y después el movimiento del personaje. Repite con movimiento reducido activado en el navegador o en el sistema.
2. Abre `index.html#sabor` en una pestaña nueva. Prueba también abrir la portada en segundo plano y traerla al frente. La entrada debe verse al mostrar la página.
3. Entra en «Quiénes Somos» y vuelve a la tienda. Comprueba que puedes navegar al producto y que los tres sabores pendientes siguen identificados.
4. Añade dos bolsas. Comprueba la semilla, las dos unidades y el total de **$2,50**. En «Finalizar compra», alterna entre Deuna y transferencia bancaria. El enlace debe contener el método elegido, la cantidad, el total y el destinatario **+593 983665962**. Para una prueba local basta con inspeccionar el enlace.

La [grabación de referencia](qa/entrada-kronchos.mp4) muestra una carga con movimiento reducido en Chrome. El recorrido de compra también se probó con anchos de ventana de 390, 768 y 1360 píxeles.
