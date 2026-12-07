# DIXZ/WA — Catálogo de WhatsApp

Catálogo web adaptable para comparar opciones de números para WhatsApp por país, modalidad, disponibilidad, tasa de éxito y precio final. La interfaz conserva el precio fuente en A y permite ver el precio final en pesos colombianos o dólares estadounidenses.

## Datos y precios

El catálogo contiene 140 opciones registradas en una observación del 6 de diciembre de 2026. Las tasas que no se veían se conservan como `null` y se presentan como “Sin dato visible”, nunca como 0%. La disponibilidad puede cambiar; la página no se actualiza en tiempo real ni realiza compras.

El cálculo del precio final es `(precio en A × 900 COP) + 3.000 COP`. La vista USD divide el precio final entre 3.500. Las tasas de conversión son fijas e informativas.

Los datos están en `data/catalogo_whatsapp.csv` y `public/data/catalog.json`; este último archivo es el que consulta la interfaz.

## Ejecutar localmente

No se requieren dependencias de JavaScript. Con Python 3 instalado, desde la raíz del proyecto ejecuta:

```sh
python3 -m http.server 3000 --bind 0.0.0.0 --directory public
```

Luego abre `http://localhost:3000`. La página ofrece búsqueda por país u opción; filtros de precio máximo, nivel de disponibilidad y tasa mínima; ordenamiento por precio, disponibilidad, tasa o nombre; y botones visibles para cambiar entre COP y USD.

## Estructura

- `public/`: página, estilos, lógica de filtros y JSON consumido por el navegador.
- `data/catalogo_whatsapp.csv`: archivo consolidado de la observación.
- `TODO.md`: estado de los resultados del proyecto.
