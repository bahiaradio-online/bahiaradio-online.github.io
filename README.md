# Bahía Radio Online — Sitio oficial y Android App Links

Sitio web estático oficial de **Bahía Radio Online** (*Siempre contigo*) alojado en GitHub Pages:

- **Reproductor en vivo:** https://bahiaradio-online.github.io/envivo
- **Pedir una canción:** https://bahiaradio-online.github.io/pedir
- **Verificación de Android App Links:** https://bahiaradio-online.github.io/.well-known/assetlinks.json
- **Aplicación Android (código fuente y APK oficial):** https://github.com/bahiaradio-online/bahia-radio-online

## Interfaz y recursos

El reproductor combina componentes de Material Web con controles adaptados al diseño de la app Android. La paleta se calcula en el navegador con Material Color Utilities. Las fuentes, las imágenes y el paquete de componentes se sirven desde `assets/`.

Para regenerar el paquete de componentes desde la raíz del repositorio con Node.js y npm, ejecuta

```sh
cd tools/material
npm ci
./node_modules/.bin/esbuild material.js --bundle --minify --legal-comments=linked --outfile=../../assets/material.min.js
```

Para exportar la vista previa al compartir, abre `tools/banner.html` desde un servidor local y captura el área de 1200 × 630 píxeles a escala 1 tras cargar la fuente y la portada. Al publicar otra versión, actualiza los metadatos de las tres rutas y conserva las imágenes de enlaces anteriores.

## Identidad Pacífico · 2.2.0

La portada inicial de la radio es [Pacífico](assets/pacifico.webp). El [símbolo de Bahía](assets/bahia-logo.svg) une el sol, las olas y el botón de reproducción. El navegador ajusta los colores a la carátula y permite cambiar entre claro y oscuro. La galería web tiene seis opciones. Android comparte las seis portadas y añade personalización del color y del marco. En la web, el botón de señal anuncia la fuente activa. Los controles del historial y las favoritas identifican cada canción.

El enlace de escucha para compartir es https://bahiaradio-online.github.io/envivo/?v=210 y las tres rutas apuntan al [banner de 1200 × 630](assets/bahia-pacifico-210.jpg). El botón de descarga consulta la última versión estable de GitHub Releases.

## Pruebas locales

Ejecuta `python3 -m http.server 8044` desde la raíz y visita `http://localhost:8044/`, `/envivo/` y `/pedir/`. Revisa los temas, las flechas del teclado, el deslizamiento, el selector de señal y el modo de movimiento reducido. Al sincronizar con la carpeta `docs/` de Android conserva `.well-known/assetlinks.json` y `tools/` en este repositorio.

## Navegación

La web abre el reproductor directamente, sin registro. En Explorar se agrupan el historial de este navegador, los artistas ordenados por frecuencia en ese historial y el acceso a la agenda semanal. Biblioteca incluye favoritas y las canciones de la sesión actual. Las escuchas de sesión se reinician al recargar, mientras que el historial se conserva en el navegador hasta un máximo de 50 canciones distintas.

El botón + reúne pedidos, saludos y compartir. Mi Bahía permite cambiar portada y tema y abrir el temporizador. Los enlaces de pedidos y programación continúan usando el catálogo y la agenda de la emisora. El audio sigue activo al abrir los paneles.
