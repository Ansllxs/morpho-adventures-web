# SEO y despliegue

El sitio público sigue siendo una aplicación que se dibuja en el navegador. El idioma se elige en la misma dirección: inglés por defecto y español cuando la persona lo cambia. No hay direcciones separadas por idioma, así que no se publican etiquetas `hreflang`. Un buscador que no ejecuta JavaScript ve el HTML inicial en inglés.

Los metadatos de cada página —título, descripción, enlace canónico, Open Graph, tarjeta de X y datos estructurados— se actualizan cuando la página ya cargó. Google puede leerlos al ejecutar JavaScript. Las vistas previas de WhatsApp, Facebook o X normalmente no ejecutan JavaScript y no se pueden garantizar con esta arquitectura. La imagen de un tour en esos metadatos, además, usa una dirección firmada que caduca; no es una dirección pública permanente.

`sitemap.xml` y `robots.txt` se generan en el servidor a partir de los tours con estado publicado. Un borrador no entra en el mapa ni es visible para una visita anónima. Las rutas de administración quedan fuera del mapa y `robots.txt` pide no rastrear `/admin`. Eso no sustituye el inicio de sesión ni las políticas de la base de datos.

## Variables en el despliegue

- `VITE_SITE_URL`: origen público, sin barra final. Si queda vacío, el canónico usa el dominio desde el que se abre el sitio.
- `SITE_URL`: opcional. Si se define, el mapa del sitio y `robots.txt` usan ese origen. Si no, usan el dominio de la petición.
- `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` (o `VITE_SUPABASE_ANON_KEY`): las usa también la función que arma el mapa. La clave pública solo puede leer lo que las políticas ya permiten.

En Vercel, `/sitemap.xml` y `/robots.txt` apuntan a las funciones de `api/`. En local, el servidor de Vite responde esas mismas rutas. Publicar o retirar un tour actualiza el mapa sin un commit ni un nuevo despliegue; la respuesta puede quedar en caché unos minutos.

No hace falta un dominio inventado para desarrollar. El dominio definitivo, las cabeceras y la comprobación posterior al despliegue están en `docs/deployment/production-checklist.md`.
