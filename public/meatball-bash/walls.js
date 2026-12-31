// Wall art. hang: frame (lit frame) | paste (pasted-up poster). glow is the frame light.
const ART = {
  graffitiPasta: { name: 'Graffiti Pasta', image: 'logos/graffiti-pasta.jpg', hang: 'frame', glow: '#3ddc3d' },
  monogram: { name: 'GP', image: 'logos/gp-monogram.jpg', hang: 'frame', glow: '#ffc22e' },
  pastaLife: { name: 'Pasta Life', image: 'logos/pasta-life.jpg', hang: 'frame', glow: '#fff1cf' },
  penneCrew: { name: 'The penne crew', image: 'logos/penne-crew.jpg', hang: 'paste' },
  band: { name: 'theGraffiti Pastas', image: 'logos/the-graffiti-pastas.jpg', hang: 'frame', glow: '#ff2ff0' },
};
// What hangs where, by distance in feet. Use a name from ART, or tomato | mangia (painted posters).
// 50, 125, 225, 350, 500 and 750 are taken by the landmarks.
const WALL = {
  25: 'monogram', 75: 'graffitiPasta', 100: 'tomato', 150: 'penneCrew', 175: 'pastaLife', 200: 'mangia', 250: 'monogram', 275: 'band',
  300: 'graffitiPasta', 325: 'tomato', 375: 'penneCrew', 400: 'monogram', 425: 'mangia', 450: 'pastaLife', 475: 'graffitiPasta',
};
const STREET = ['mangia', 'penneCrew', 'monogram']; // outside, one every 50 feet from 525 on, repeating
const OVER_STOVE = 'graffitiPasta';
