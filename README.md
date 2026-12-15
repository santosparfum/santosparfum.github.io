# Santos Parfum — Catálogo en línea

Catálogo web estático: promociones de Navidad, búsqueda, categorías, filtro por marca, orden por precio y pedido por WhatsApp.

## Archivos

- `index.html`, `styles.css`, `app.js`: la página.
- `productos.js`: los productos (nombre, marca, precio de venta e imagen).
- `promos.js`: las promociones de Navidad (los productos que incluye cada combo y su precio especial). Aparecen en una ventana al abrir la página y en la sección "Combos de regalo".
- `config.js`: el número de WhatsApp que recibe los pedidos.
- `img/`: las fotos de los productos, recortadas a 600×800.

## Cambiar el número de WhatsApp

En `config.js`, pon el número con código de país, sin `+` ni espacios. Ejemplo: `573001234567`.

## Publicar con GitHub Pages

Settings → Pages → Branch `main`, carpeta `/ (root)`.
