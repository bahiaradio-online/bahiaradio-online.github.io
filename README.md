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
