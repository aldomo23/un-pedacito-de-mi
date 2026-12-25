# Un pedacito de mí

Tres rompecabezas (12, 24 y 36 piezas) y una sorpresa final. HTML, CSS y JavaScript, sin dependencias ni instalación.

## Publicar en GitHub Pages

1. En GitHub crea un repositorio **público** llamado `un-pedacito-de-mi`.
2. Entra a **Add file → Upload files** y arrastra **el contenido** de esta carpeta (`index.html` debe quedar en la raíz, no dentro de otra carpeta). Confirma con **Commit changes**.
3. Ve a **Settings → Pages**. En **Source** elige **Deploy from a branch**, rama `main`, carpeta `/ (root)`, y guarda.
4. En unos minutos queda en `https://aldomo23.github.io/un-pedacito-de-mi/`.

Si usas otro nombre de repositorio o de usuario, cambia `og:url` y `og:image` en `index.html` para que WhatsApp muestre bien la vista previa.

## Personalizar

Todo está en `js/config.js`: nombres, mensajes, fotos, número de piezas y sorpresa.

**Video o nota de voz:** copia el archivo en `assets/sorpresa/` y escribe su ruta en `sorpresa.archivo`, con `tipo: 'video'` o `tipo: 'audio'`. Cada nivel tiene su propia `sorpresa` (`video`, `audio`, `imagen` o `enlace`). Usa MP4 (H.264) o MP3 y procura que pese menos de 25 MB, el límite al subir desde el navegador.

## Archivos

- `index.html`: pantallas
- `css/styles.css`: diseño
- `js/config.js`: textos y fotos
- `js/storage.js`: progreso guardado en el navegador
- `js/puzzle.js`: motor del rompecabezas
- `js/app.js`: navegación, celebración y final
- `assets/`: fotos, tipografía, portada de WhatsApp y sorpresa
