import '@material/web/button/filled-button.js';
import '@material/web/iconbutton/filled-tonal-icon-button.js';
import '@material/web/ripple/ripple.js';
import '@material/web/progress/circular-progress.js';
import { Hct, TonalPalette, hexFromArgb } from '@material/material-color-utilities';

// Derive the controls from each photograph while keeping blues in the station's palette.
window.bahiaPalette = function (image) {
  try {
    const ctx = document.createElement("canvas").getContext("2d");
    ctx.drawImage(image, 0, 0, 12, 12);
    const pixels = ctx.getImageData(0, 0, 12, 12).data;
    let best = Hct.fromInt(0xff174ace);
    let chroma = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      const color = Hct.fromInt((0xff000000 | pixels[i] << 16 | pixels[i + 1] << 8 | pixels[i + 2]) >>> 0);
      if (color.chroma > chroma) { best = color; chroma = color.chroma; }
    }
    const hue = chroma < 14 ? 240 : Math.max(231, Math.min(268, best.hue));
    const blue = TonalPalette.fromHueAndChroma(hue, 65);
    for (const tone of [25, 35, 41, 81, 90, 95]) {
      document.body.style.setProperty("--tone-" + tone, hexFromArgb(blue.tone(tone)));
    }
  } catch {
    // Remote artwork may be cross-origin. Keep the established palette.
  }
};
