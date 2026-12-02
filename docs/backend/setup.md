# Preparación de Supabase

Esta guía deja listo el proyecto, la base de datos, el almacenamiento y el acceso de administradores. El sitio sigue usando los datos locales hasta que las variables de entorno existan y las migraciones se apliquen en el proyecto que crees. No hay una conexión remota verificada en este repositorio.

## 1. Crear el proyecto

1. Entra en [https://supabase.com/dashboard](https://supabase.com/dashboard).
2. Crea un proyecto nuevo para Morpho Adventures.
3. Guarda la contraseña de la base de datos fuera del repositorio.
4. En **Project Settings → API** copia:
   - Project URL
   - La clave **anon** o la clave **publishable**
5. No copies la **service role** hacia ninguna variable que empiece por `VITE_`.

## 2. Variables de entorno

Crea un archivo `.env.local` en la raíz del repositorio. `.env` y `.env.local` ya están ignorados por Git. `.env.example` se conserva solo con placeholders.

```bash
cp .env.example .env
```

Completa:

```bash
VITE_SUPABASE_URL=https://TU_PROYECTO.supabase.co
VITE_SUPABASE_ANON_KEY=
VITE_SUPABASE_PUBLISHABLE_KEY=
VITE_ADMIN_EMAIL=
SUPABASE_SERVICE_ROLE_KEY=
```

Usa una sola clave pública: `VITE_SUPABASE_ANON_KEY` o `VITE_SUPABASE_PUBLISHABLE_KEY`. Si existen las dos, el navegador usa la publishable. `SUPABASE_SERVICE_ROLE_KEY` solo la usa `scripts/upload-tour-photos.mjs`.

`VITE_ADMIN_EMAIL` es el identificador interno de la única cuenta administradora. El formulario de acceso pide solo la contraseña y Supabase Auth entra con ese correo. No es un secreto: queda dentro del sitio publicado. La contraseña no va en `.env` ni en el código.

Sin estas variables el cliente queda en `null`. El sitio público muestra el aviso de que no pudo cargar las experiencias; ya no usa el catálogo estático como respaldo. El panel de administración queda cerrado: una configuración ausente no concede acceso. Las rutas de gestión solo se abren con una sesión de Supabase cuyo perfil tenga `is_admin`.

`VITE_SITE_URL` y `SITE_URL` se documentan en `docs/deployment/production-checklist.md`. No llevan un dominio inventado.

## 3. Aplicar las migraciones

Instala la CLI si todavía no la tienes:

```bash
brew install supabase/tap/supabase
supabase login
supabase link --project-ref TU_PROJECT_REF
```

Revisa el proyecto vinculado antes de continuar. Después aplica las migraciones versionadas:

```bash
supabase db push
```

Los archivos están en `supabase/migrations/`, en este orden:

1. `20261201120000_schema.sql` — tablas, llaves, restricciones, índices y funciones.
2. `20261201120100_rls.sql` — Row Level Security.
3. `20261201120200_storage.sql` — bucket privado `tour-images`.
4. `20261201120300_seed.sql` — categorías, 13 tours, traducciones, precios y rutas locales de las fotografías.

La importación se puede volver a ejecutar. Usa `on conflict` y no crea registros duplicados. Tampoco devuelve a borrador un tour que ya hayas publicado, ni borra un correo o un horario que después agregues en `site_settings`.

Si prefieres el SQL Editor, pega cada archivo completo y en el mismo orden. No ejecutes estas migraciones contra una base que no hayas identificado.

## 4. Datos iniciales

La semilla copia solo información ya verificada:

- Cinco categorías, con nombre en inglés y español.
- Trece tours, con el mismo slug, precio en USD y textos bilingües que usa el sitio.
- Opciones de precio individual y doble para ATV Jungle & Maleku y Discovery Adventure.
- Las fotografías que hoy muestra cada ficha, guardadas como ruta local.
- WhatsApp `+506 8613 0148`, Instagram `@morphoadventures_` y ubicación `La Fortuna, Costa Rica`.

La semilla inserta los tours como borrador. La migración posterior deja público cada tour que tiene categoría. El correo público es `info@morphoadventures.com`. Facebook queda vacío porque no hay un dato oficial.

Los archivos originales de `src/assets` no se modifican ni se eliminan.

## 5. Subir las fotografías

Después de aplicar la semilla, y solo cuando `.env.local` tenga la URL y `SUPABASE_SERVICE_ROLE_KEY` sin prefijo `VITE_`:

```bash
node scripts/upload-tour-photos.mjs
```

El script sube al bucket privado las imágenes cuyo `storage_path` todavía está vacío y escribe esa ruta en `tour_images` o `categories`. Si falta una credencial, termina con error y no informa una subida. Las fotografías de un borrador no quedan en una URL pública.

Límites del bucket:

- Privado.
- Máximo 10 MB por archivo.
- Solo `image/jpeg`, `image/png` y `image/webp`.

## 6. Crear el primer administrador

1. En **Authentication → Providers → Email**, desactiva los registros públicos. `supabase/config.toml` también deja `enable_signup = false` para el entorno local de la CLI.
2. Elige el correo que usarás en `VITE_ADMIN_EMAIL`. Conviene que sea un buzón real controlado por el dueño del proyecto, porque ese correo es la vía de recuperación desde el panel de Supabase.
3. En **Authentication → Users**, crea ese usuario y define allí la contraseña inicial. Márcalo como confirmado. No hay una contraseña por defecto en el código ni en el repositorio.
4. En el SQL Editor, autoriza solo a ese usuario. Sustituye el UUID que muestra el panel:

```sql
update public.profiles
set is_admin = true
where id = 'UUID_DEL_USUARIO';
```

Esa instrucción funciona desde el SQL Editor porque no hay un `auth.uid()` de navegador. Desde la aplicación, nadie puede otorgarse `is_admin`, ni siquiera un administrador puede cambiar su propio privilegio. Un usuario autenticado sin esa marca no puede crear, editar ni borrar registros.

El acceso del sitio pide únicamente la contraseña. Supabase Auth la combina con `VITE_ADMIN_EMAIL`. La sesión sigue en el cliente de Supabase y las rutas del panel comprueban `profiles.is_admin`.

## 7. Contraseña del administrador

La agencia cambia la contraseña dentro del panel, en **Configuración → Seguridad**, después de iniciar sesión. El formulario pide la contraseña actual, la nueva y la confirmación. La nueva debe tener al menos 8 caracteres y coincidir. Antes de guardarla, la aplicación vuelve a autenticar la contraseña actual con Supabase. Solo entonces llama a `updateUser`. Si Supabase acepta el cambio, cierra las otras sesiones y mantiene la sesión actual. El mensaje de éxito aparece únicamente después de esa confirmación.

No existe un formulario público de registro ni de recuperación por correo. Si la agencia pierde el acceso, el dueño del proyecto entra al panel de Supabase:

1. Abre **Authentication → Users**.
2. Selecciona el usuario cuyo correo es `VITE_ADMIN_EMAIL`.
3. Restablece la contraseña desde esa ficha. Si el proyecto envía un correo de recuperación, el buzón de `VITE_ADMIN_EMAIL` tiene que poder recibirlo.
4. La agencia entra con la contraseña nueva y, si quiere, la vuelve a cambiar en **Configuración → Seguridad**.

La contraseña no se guarda en la base de la aplicación, en `localStorage`, en los registros ni en el código. Vive solo en Supabase Auth.

## 8. Seguridad

- RLS está activo y forzado en todas las tablas de la aplicación.
- Un visitante, anónimo o autenticado, lee categorías, traducciones de categorías y `site_settings`.
- Un visitante lee un tour, su traducción, itinerario, precios, fotografías y preguntas solo cuando `tours.status` es `published`.
- Los borradores y los perfiles no son visibles para el público.
- Solo `profiles.is_admin = true` puede administrar el contenido.
- El trigger `profiles_protect_admin_flag` rechaza el cambio de privilegios hecho por el propio usuario.
- El bucket es privado. La lectura pública exige que la ruta pertenezca a un tour publicado o a la fotografía de una categoría.
- La service role key no entra al navegador.

Para comprobar las políticas después de aplicarlas, usa dos sesiones en el SQL Editor:

```sql
-- Visitante: no debe devolver filas mientras los tours sigan en draft.
set local role anon;
select slug, status from public.tours;
select * from public.profiles;

-- Administrador: sustituye el UUID y vuelve a probar como authenticated
-- desde el cliente, no con la service role.
```

También puedes guardar un tour de prueba desde una cuenta administradora y confirmar que el visitante ve ese tour. Después elimínalo.

## 9. Estado verificado del proyecto remoto

El proyecto vinculado es `morpho-adventures` (`pavxctuheuvwmovowktl`). Las cuatro migraciones están aplicadas. El sitio público lee categorías, tours publicados, traducciones, precios, fotografías y `site_settings` con la clave publicable. No usa el catálogo local si esa lectura falla.

El registro público está desactivado. La única cuenta, `angie02alpizar@gmail.com`, tiene `profiles.is_admin = true`. `VITE_ADMIN_EMAIL` vive en `.env.local`. La contraseña no está en el repositorio. El ingreso pide solo la contraseña. Cambiarla se hace en **Configuración**, en **Cambiar contraseña**, después de entrar.

Los archivos originales de `src/assets` no se modificaron. El sitio público usa copias WebP de esas fotografías. Una fotografía de tour solo obtiene una dirección firmada cuando el tour es visible. Las de categorías sí, porque su política permite la lectura de esa ruta.

Seis tours no tienen fotografías en Storage: `lake-arenal-kayak`, `tubing`, `horseback-riding`, `canopy-rappel`, `coffee-chocolate-tour` y `combo-full-day`. Los trece tours oficiales están visibles. Rafting clase III–IV usa las mismas fotografías de rafting que la clase II–III, en orden inverso.

## 10. Qué falta para decir que está conectado

Hace falta crear el proyecto, completar `.env` —incluida `VITE_ADMIN_EMAIL`—, ejecutar `supabase db push` y entrar con la contraseña del administrador autorizado. Hasta que eso ocurra, las pantallas siguen leyendo el catálogo local y un intento de inicio de sesión no se considera exitoso.
