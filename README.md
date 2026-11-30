This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

La tienda y el panel usan Montserrat para encabezados y Lato (400 y 700) para texto e interfaz. El layout raíz carga las variantes latinas desde los paquetes Fontsource con `next/font/local`, sin solicitudes a Google Fonts.

## Panel de administración

`/admin` redirige a `/admin/dashboard` y `/auth` a `/auth/login`; son accesos directos, no páginas independientes.

En `/admin/dashboard`, las cuentas administradoras pueden administrar páginas (`pages`) y el catálogo (`products`), además de consultar imágenes destacadas (`media`) y pedidos recientes (`orders`). Desde Cuenta, el administrador accede a su perfil y seguridad en `/admin/dashboard/cuenta` y `/admin/dashboard/cuenta/seguridad`. Las cuentas sin permisos administrativos acceden a su perfil, no al contenido del CMS.

En **Contenido → Páginas → Nueva página**, se puede escribir un título, elegir una URL opcional y ordenar bloques de texto, subtítulo e imagen con una vista previa. La **Descripción SEO** es opcional y admite hasta 160 caracteres; si está vacía, se usa como resumen el primer bloque de texto publicado. Las imágenes usan rutas existentes en `/images/` y requieren texto alternativo. **Guardar borrador** no cambia lo que se ve en la tienda; **Publicar** actualiza `/paginas/<url>`. Se puede retirar una página sin borrar su borrador. Las páginas del sistema siguen intactas y las nuevas no se añaden automáticamente al menú de la tienda.

Las tarjetas de la tienda muestran hasta dos líneas de la descripción del producto. El catálogo permite listar, crear, editar y eliminar productos. Para publicar se necesita una categoría existente, una imagen del sitio bajo `/images/` y un precio en CLP. Si se deja vacía la oferta, se usa solo el precio normal; si se indica, debe ser menor que el precio normal. El formulario valida con Zod y muestra los errores junto a cada campo, sin borrar lo ingresado; el servidor vuelve a validar antes de guardar. Al guardar una edición, el formulario confirma los cambios o avisa si no hay diferencias, sin reescribir el producto. La URL pública se genera al crear y no cambia al editar. Los productos con valoraciones o colecciones no se pueden eliminar; los pedidos anteriores conservan los datos de los productos eliminados.

Las tablas de **Productos**, **Colecciones**, **Descuentos** y **Pedidos** usan TanStack Table con búsqueda, filtros combinables, orden y paginación en el servidor. La URL conserva la búsqueda, los filtros, el orden, el tamaño y la página. Se pueden mostrar 10, 20, 50 o 100 filas, ocultar columnas y exportar las filas seleccionadas de la página actual a CSV; la selección se limpia al cambiar de vista. En Productos, el orden de precio considera la oferta si existe y la columna **Stock** muestra las unidades disponibles. El campo **Stock (unidades)** se puede ajustar al crear o editar el producto. El submenú **Colecciones** permite crear y renombrar grupos, agregar o quitar productos y eliminar una colección sin borrar sus productos. Las colecciones son administrativas: agrupar productos no modifica sus categorías ni crea páginas públicas nuevas.

En el menú lateral, la flecha de **Productos** o **Contenido** despliega su submenú sin abandonar la página. La sección de la página actual se abre automáticamente.

El menú también enlaza a **Categorías** (consulta), **Contenido** (páginas y medios), **Analítica** (indicadores del escritorio) y **Descuentos** (productos con un precio de oferta válido). **Inventario** lista las existencias y enlaza al editor de cada producto. **Clientes** y **Finanzas** siguen siendo páginas informativas.

La migración que incorpora stock deja en `0` los productos existentes; la migración del historial registra el saldo vigente como apertura, sin inventar existencias. Carga los valores reales desde **Productos → Inventario** antes de habilitar el checkout. El carrito consulta disponibilidad actual y el servidor la vuelve a comprobar al registrar el pedido. Los pedidos pendientes reservan stock; un administrador puede cancelarlos desde su detalle y la reposición queda registrada en la misma transacción. Los pedidos pagados requieren un flujo de reembolso y no se cancelan desde esa acción. El editor de producto muestra los últimos 50 movimientos.

El escritorio filtra 7, 30 o 90 días calendario (UTC, incluido hoy). Muestra pedidos, pendientes, importe solicitado y ticket promedio de todos los estados, no ingresos cobrados. El gráfico diario incluye días sin pedidos; la clasificación suma unidades de las líneas persistidas. La tarjeta de pendientes mantiene el período al abrir el listado y cada pedido tiene un detalle protegido en `/admin/dashboard/orders/[id]`.

Los datos personales del cliente están en `/mi-cuenta/mis-datos` y la seguridad en `/mi-cuenta/seguridad`. Hay tres rutas informativas bajo `/mi-cuenta`: `direcciones`, `notificaciones` y `ayuda`. Enlazan con las funciones existentes; no almacenan direcciones ni mensajes.

El historial está en `/mi-cuenta/pedidos` y cada comprobante en `/mi-cuenta/pedidos/comprobante?id=…`. Los pedidos invitados siguen limitados a la cookie del navegador; las demás secciones personales requieren sesión. Las antiguas URLs `/order` y `/order/success` redirigen conservando sus parámetros.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
