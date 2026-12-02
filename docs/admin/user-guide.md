# Guía del panel de Morpho Adventures

Esta guía es para el equipo de la agencia. Desde el panel se actualiza el sitio público. No hace falta escribir código, hacer un commit ni pedir un nuevo despliegue: al guardar, el sitio usa la información de la base de datos.

## Entrar al panel

1. Abre la dirección del sitio y agrega `/admin/login`.
2. Escribe la contraseña de administración.
3. Pulsa **Ingresar al panel**.

El formulario no pide correo. La sesión se mantiene mientras el navegador sigue abierto. Si pasa mucho tiempo sin usarse, el panel vuelve a pedir la contraseña y muestra que la sesión expiró.

Para salir, usa **Cerrar sesión** en el menú lateral. En el teléfono, abre primero **Menú**.

## Crear un tour

1. En **Resumen**, pulsa **+ Nuevo tour**. También puedes entrar a **Tours** y usar el mismo botón.
2. Completa los textos en **Español (ES)** y en **Inglés (EN)**. El precio, la categoría, las fotos y el estado se comparten: no hace falta repetirlos en cada idioma.
3. El slug se crea a partir del nombre. Puedes corregirlo. Si más adelante cambias el nombre, el slug no cambia solo.
4. Pulsa **Guardar**. El botón dirá **Guardando…** mientras trabaja. El aviso de éxito aparece solo cuando la base de datos confirmó el cambio.
5. Recarga la página para comprobar que la ficha sigue ahí.

Un tour incompleto puede guardarse como **Borrador**. Un borrador no se ve en el sitio, ni siquiera si alguien conoce su enlace.

## Editar los dos idiomas

En la ficha del tour, las pestañas organizan el trabajo:

- **Información general:** nombre, descripciones, ubicación, categoría y precios.
- **Detalles de la experiencia:** duración, horarios, dificultad, edad, grupo, transporte, alimentación, destacados, incluidos, excluidos, qué llevar, requisitos y recomendaciones.
- **Itinerario:** paradas con título y detalle. Se pueden subir, bajar o quitar.
- **Preguntas frecuentes:** cada pregunta necesita su respuesta.

Deja vacío lo que la agencia todavía no haya confirmado. No completes datos de adorno.

Si sales con cambios sin guardar, el navegador pide confirmación.

## Precios

En **Información general**, usa **Añadir precio**. Cada precio lleva:

- etiqueta en español;
- etiqueta en inglés;
- monto en dólares, mayor que cero y con hasta dos decimales.

Puedes tener una sola tarifa o varias, por ejemplo individual y doble, o una tarifa propia de ese tour. **Quitar precio** elimina esa opción al guardar.

## Fotografías

En la pestaña **Fotos**:

1. Arrastra las imágenes o pulsa **Añadir fotos**. También puedes elegirlas desde el teléfono.
2. Se aceptan JPEG, PNG y WebP.
3. Si una foto es muy grande, el navegador prepara una versión de hasta 1920 px antes de subirla. El archivo original de tu equipo no se modifica.
4. Escribe el texto alternativo en español y en inglés.
5. La primera foto es la portada. Usa **Usar como portada**, **Subir**, **Bajar** o arrastra la fila para ordenar la galería.
6. **Reemplazar** cambia una foto. **Quitar** la saca de la ficha al guardar.
7. Pulsa **Guardar**. Verás el avance de cada subida.

Si una foto no se puede subir, la ficha anterior permanece guardada.

## Publicar y ocultar

En **Publicación** elige **Borrador** o **Publicado** y, si corresponde, marca **Tour destacado**.

Para publicar hacen falta:

- nombre, descripción corta y descripción completa en español y en inglés;
- una categoría;
- al menos un precio válido;
- una portada ya subida;
- un slug que no esté repetido.

Si falta algo, el panel lo explica en español y no publica el tour.

También puedes usar **Publicar** o **Pasar a borrador** desde la lista de tours. Esas acciones piden el mismo contenido mínimo.

Un tour publicado aparece en el catálogo y en su página al recargar el sitio. Al pasarlo a borrador deja de verse, también por el enlace directo.

## Orden de los tours

En **Tours**, **Subir** y **Bajar** cambian el orden. Quita la búsqueda y los filtros antes de ordenar. **Destacar** marca el tour para mostrarlo entre los destacados.

**Eliminar** pide confirmación. Esa acción borra el tour y sus fotografías de forma permanente.

## Categorías

1. Entra a **Categorías** y pulsa **+ Nueva categoría**.
2. Escribe el nombre en español, en inglés o en ambos. La descripción es opcional.
3. El slug se puede editar.
4. Sube una fotografía de la categoría, con su texto alternativo.
5. Pulsa **Guardar categoría**.

**Subir** y **Bajar** cambian el orden en el sitio.

No se puede eliminar una categoría que todavía tenga tours. El panel indica cuántos tiene y pide reasignarlos primero. Si no tiene tours, la eliminación pide confirmación.

## Contacto y mensajes de WhatsApp

En **Configuración**, sección **Información de contacto**, se actualizan:

- número de WhatsApp, con código de país;
- Instagram, como usuario o como enlace;
- Facebook, como enlace;
- correo;
- ubicación;
- horario;
- los mensajes de WhatsApp en español y en inglés.

Los mensajes cubren la consulta general, un tour, hospedaje, restaurantes, la planificación del viaje y el contacto. El mensaje de un tour debe conservar `{name}` para insertar el nombre de cada experiencia. `{option}` inserta la tarifa elegida. Así, los tours nuevos usan los mismos mensajes sin escribirlos otra vez.

Pulsa **Guardar configuración**. El sitio público toma el número, las redes y los mensajes en la siguiente visita o al recargar.

El correo y el horario pueden quedar vacíos. En ese caso el sitio muestra que todavía están pendientes.

## Cambiar la contraseña

1. Entra al panel.
2. Abre **Configuración** y baja a **Seguridad**.
3. Escribe la contraseña actual, la nueva y la confirmación.
4. La nueva debe tener al menos 8 caracteres y ser distinta de la actual.
5. Pulsa **Guardar nueva contraseña**.

El aviso de éxito aparece solo si el cambio quedó hecho. Si la contraseña actual no coincide, no se cambia nada. Puedes mostrar u ocultar cada campo con el botón junto a la casilla.

No envíes la contraseña por chat ni la anotes en el sitio.

## Si no puedes entrar

No hay recuperación de contraseña en el sitio público. La persona dueña del proyecto entra al panel de Supabase del proyecto Morpho Adventures, abre Authentication, elige la cuenta administradora y define una contraseña nueva. Con esa contraseña ya se puede usar **Iniciar sesión**.

El registro público permanece cerrado: no se crean cuentas de clientes desde el sitio.

## Qué muestra el resumen

**Resumen** cuenta los tours registrados, los publicados, los borradores y las categorías. También lista los tours modificados hace poco, los que no tienen portada y los que todavía no tienen todo lo necesario para publicarse. Desde ahí se crea un tour, se administran las categorías y se abre el contacto.
