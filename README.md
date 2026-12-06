# Catálogo WA — SMS Virtual

Una página estática y adaptable para explorar las opciones de WhatsApp que se observaron en el catálogo de SMS Virtual. Presenta país u opción, tasa de éxito visible, disponibilidad mostrada y precio en unidades A.

## Datos

El catálogo es una captura observada el 6 de diciembre de 2026 en [app.smsvirtual.org](https://app.smsvirtual.org/), servicio WA, pestaña Activación. Incluye 140 opciones. Los datos aparecen tanto en `data/catalog_smsvirtual.csv` como en `public/data/catalog.json`; este último es la fuente que consulta la interfaz. Las 63 tasas que no eran visibles se conservan como `null` y se presentan como “Sin dato visible”, nunca como 0%. Los niveles de disponibilidad y los precios se muestran tal como se recopilaron; “A” no se convierte a moneda.

La disponibilidad y la tasa pueden cambiar en el sitio de origen. Esta página **no es un inventario en tiempo real** ni realiza compras. No incluye un recolector ni una tarea programada.

## Ejecutar localmente

No se requieren dependencias de JavaScript. Con Python 3 instalado, desde la raíz del proyecto ejecuta:

```sh
python3 -m http.server 3000 --bind 0.0.0.0 --directory public
```

Luego abre `http://localhost:3000`. La página ofrece búsqueda por país u opción; filtro de precio máximo, nivel de disponibilidad y tasa mínima; y ordenamiento por precio, disponibilidad, tasa o nombre.

## Estructura

- `public/`: página, estilos, lógica de filtros, JSON consumido por el navegador y manifiesto de ruta WebDev.
- `data/catalog_smsvirtual.csv`: archivo fuente consolidado de la observación.
- `TODO.md`: estado de los resultados solicitados.
