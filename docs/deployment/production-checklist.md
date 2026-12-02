# Lista de producción

Esta lista separa lo que ya está en el repositorio de lo que solo puede completarse al desplegar. No fija un dominio. No incluye valores de variables de entorno.

## Hecho en el repositorio

- Compilación de producción con Vite: `npm run build` genera `dist/`.
- `vercel.json` reescribe `/sitemap.xml` y `/robots.txt` a las funciones de `api/`. El resto de las rutas que no son archivos estáticos ni `/api/` vuelve a `index.html`, para que una visita directa a `/tours` o `/admin/login` abra la aplicación.
- Cabeceras: `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy` y una política de contenido que permite el propio sitio, las fuentes de Google y las conexiones a Supabase.
- Metadatos de cada página pública en el navegador, datos estructurados y mapa generado al solicitarlo. El detalle está en `docs/seo/production.md`.
- El panel exige sesión de Supabase y `profiles.is_admin`. El registro público está desactivado en `supabase/config.toml`.
- Los tours oficiales siguen en borrador en la semilla. Publicarlos es una decisión de contenido, no del despliegue.

## Variables, solo por nombre

Definirlas en el proyecto de Vercel, no en el repositorio:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY` o `VITE_SUPABASE_ANON_KEY`
- `VITE_ADMIN_EMAIL`
- `VITE_SITE_URL`
- `SITE_URL`

`SUPABASE_SERVICE_ROLE_KEY` no debe existir en Vercel ni en ninguna variable `VITE_`. Solo la usa el script local de carga de fotografías.

`VITE_SITE_URL` y `SITE_URL` son el origen público, sin barra final. Si quedan vacías, el canónico y el mapa usan el dominio de la petición.

## Vercel

1. Importar el repositorio y usar el comando de compilación `npm run build` y el directorio `dist`.
2. Añadir las variables anteriores antes del primer build de producción.
3. No añadir otra reescritura que capture `/assets`, `/api`, `/sitemap.xml` o `/robots.txt`.
4. Una ruta desconocida responde con `index.html` y la aplicación muestra la página no encontrada. Esa respuesta no es un HTTP 404 del servidor.

## Supabase

1. Confirmar que el proyecto de producción es el mismo que usa el sitio.
2. En Authentication → URL Configuration, poner el dominio definitivo como Site URL. Añadir ese origen a las redirect URLs. El valor local `http://localhost:5173` de `supabase/config.toml` no sirve en producción.
3. Confirmar que el registro público sigue desactivado.
4. Confirmar que el correo de `VITE_ADMIN_EMAIL` tiene `profiles.is_admin` y que no hay otras cuentas administradoras.
5. Sustituir la contraseña temporal de desarrollo desde el panel, en Configuración. No se documenta ni se guarda en el repositorio.
6. Revisar que el bucket `tour-images` sigue privado.

## Dominio

1. Elegir el dominio definitivo fuera de este repositorio.
2. Conectarlo en Vercel.
3. Copiar ese origen, con `https` y sin barra final, a `VITE_SITE_URL` y `SITE_URL`.
4. Volver a desplegar para que el canónico del JavaScript use ese origen.
5. Actualizar la Site URL de Supabase con el mismo origen.

## SEO después del despliegue

1. Abrir una página pública y comprobar título, descripción, canónica, Open Graph y `lang`.
2. Abrir `/sitemap.xml` y confirmar que solo incluye páginas públicas y tours publicados.
3. Abrir `/robots.txt` y confirmar que bloquea `/admin` y señala el sitemap del dominio definitivo.
4. Confirmar que un borrador no aparece en el mapa ni se abre sin sesión.
5. Las vistas previas de WhatsApp, Facebook y X no están garantizadas: los metadatos se escriben en el navegador y la imagen de un tour usa una URL firmada que caduca.
6. No hay URLs separadas por idioma ni `hreflang`.

## Google Search Console

1. Verificar la propiedad del dominio definitivo.
2. Enviar `https://DOMINIO/sitemap.xml` cuando ese archivo ya responda en producción.
3. Revisar la cobertura después de publicar tours. Un borrador no debe enviarse.

## Publicación del contenido oficial

Un tour solo debe publicarse cuando tenga, en la base de datos:

- nombre, descripción corta y descripción completa en inglés y en español;
- categoría;
- al menos un precio mayor que cero, con etiqueta en ambos idiomas;
- fotografía de portada guardada en el almacenamiento privado.

No publicar un tour incompleto. El resumen del panel lista lo que falta. El correo, el horario y Facebook siguen vacíos hasta que la agencia los confirme.

## Pruebas después del despliegue

1. Inicio, catálogo, planificación, acerca de, contacto y una ruta inexistente.
2. Cambio de idioma y recarga.
3. Enlace de WhatsApp y de Instagram.
4. Inicio de sesión correcto, contraseña incorrecta, cambio de contraseña y cierre de sesión.
5. Una ruta de administración sin sesión vuelve al acceso.
6. Subir y retirar una fotografía de prueba, y borrar ese registro de prueba.
7. Publicar un tour solo cuando cumpla los requisitos, verlo en el sitio y en el sitemap, y devolverlo a borrador si todavía no debe estar visible.

## Entrega a la agencia

- Acceso de Vercel y de Supabase fuera del repositorio.
- Contraseña de administración sustituida y conocida solo por la agencia.
- Guía de uso en `docs/admin/user-guide.md`.
- Esta lista y `docs/seo/production.md`.
