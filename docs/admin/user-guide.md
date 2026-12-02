# Guía del panel de Morpho Adventures

Esta guía es para el equipo de la agencia. Desde el panel se actualiza el sitio público. No hace falta escribir código, hacer un commit ni pedir un nuevo despliegue: al guardar, el sitio usa la información de la base de datos.

## Entrar al panel

1. Abre la dirección del sitio y agrega `/admin/login`.
2. Escribe la contraseña de administración.
3. Pulsa **Ingresar al panel**.

El formulario no pide correo. La sesión se mantiene mientras el navegador sigue abierto. Si pasa mucho tiempo sin usarse, el panel vuelve a pedir la contraseña y muestra que la sesión expiró.

Para salir, usa **Cerrar sesión** en el menú lateral. En el teléfono, abre primero **Menú**.

## Crear un tour

1. En **Inicio**, pulsa **Agregar tour**. También está en **Tours**.
2. Elige **Español** o **Inglés** y escribe el nombre en los dos idiomas.
3. Elige la categoría. La descripción, la duración, la ubicación, los precios y las fotografías son opcionales.
4. Pulsa **Guardar tour**. El tour aparece en el sitio al momento.

Al editar un tour, su dirección pública no cambia aunque cambies el nombre.

## Qué se puede completar

- **Información general:** nombre, categoría, descripción, duración y ubicación.
- **Precios:** un precio y, si hace falta, precios adicionales. El tipo se elige en una lista y empieza en “Por persona”. El texto en inglés se escribe solo.
- **Detalles del tour:** servicios incluidos, recomendaciones y qué llevar.
- **Fotografías:** **Agregar fotografías**, elegir **Portada** y **Eliminar**.
- **Información adicional:** el resto de los datos que ya existan. Si no los abres, no se borran.

Deja vacío lo que todavía no esté confirmado.

## Fotografías

Se aceptan JPEG, PNG y WebP. Si una foto es muy grande, el navegador prepara una versión de hasta 1920 px. El archivo original de tu equipo no se modifica. La primera foto queda como portada cuando ninguna está marcada.

## Eliminar

**Eliminar** pide confirmación. El tour desaparece del sitio. Una categoría que todavía tiene tours no se puede eliminar: primero hay que cambiar esos tours de categoría.

## Categorías

1. Entra a **Categorías** y pulsa **+ Nueva categoría**.
2. Escribe el nombre en español y en inglés. La descripción y la fotografía son opcionales.
3. Pulsa **Guardar categoría**.

No se puede eliminar una categoría que todavía tenga tours. El panel lo explica y pide cambiar esos tours de categoría primero.

## Contacto

En **Configuración** se actualizan WhatsApp, Instagram, Facebook, correo, ubicación y horario. Facebook, correo y horario pueden quedar vacíos.

Todos los botones de WhatsApp usan el mismo mensaje del idioma activo. No hay mensajes distintos por tour.

## Cambiar la contraseña

1. Abre **Configuración**.
2. Escribe la contraseña actual, la nueva y la confirmación.
3. La nueva debe tener al menos 8 caracteres y ser distinta de la actual.
4. Pulsa **Guardar nueva contraseña**.

El aviso de éxito aparece solo si el cambio quedó hecho. Si la contraseña actual no coincide, no se cambia nada.

No envíes la contraseña por chat ni la anotes en el sitio.

## Si no puedes entrar

No hay recuperación de contraseña en el sitio público. La persona dueña del proyecto entra al panel de Supabase del proyecto Morpho Adventures, abre Authentication, elige la cuenta administradora y define una contraseña nueva. Con esa contraseña ya se puede usar **Iniciar sesión**.

El registro público permanece cerrado: no se crean cuentas de clientes desde el sitio.

## Inicio

**Inicio** muestra el total de tours y el total de categorías. Desde ahí se agrega un tour, se ven los tours y se administran las categorías.
