// Beers. Every bottle and cap in the game reads from this list. The labels are blank for now.
// To add a sponsor, fill in name and style, or give a logo. Use a real brand only with its
// written permission.
//   name    blank, or two short words         style   small line under the name
//   glass   bottle colour                     label   label colour
//   ink     lettering colour                  accent  cap and stripe colour
//   mark    moth | bolt | crown | wave        logo    optional image (transparent PNG); replaces name and mark
const BRANDS = [
  { name: '', glass: '#8a4316', label: '#fff1cf', ink: '#1d1233', accent: '#ff2f7d' },
  { name: '', glass: '#1f7a4d', label: '#f4f52c', ink: '#1d1233', accent: '#ff6a1f' },
  { name: '', glass: '#3b2a78', label: '#15d6cf', ink: '#1d1233', accent: '#f4f52c' },
  { name: '', glass: '#c9f3ee', label: '#ff2f7d', ink: '#fff8ea', accent: '#15d6cf' },
  { name: '', glass: '#2b1712', label: '#ff6a1f', ink: '#1d1233', accent: '#fff1cf' },
  { name: '', glass: '#8a4316', label: '#ffffff', ink: '#c4122f', accent: '#ffffff' },
];
// Liquor bottles. They are thick glass, so they stop the cap at any speed. shape: square | tall
const SPIRITS = [
  { name: 'Old Alibi', style: 'Whiskey', shape: 'square', glass: '#c9691b', label: '#1d1233', ink: '#ffd35a', accent: '#1d1233', mark: 'crown' },
  { name: 'Cold Shoulder', style: 'Vodka', shape: 'tall', glass: '#bfe9f7', label: '#2457d6', ink: '#ffffff', accent: '#e9f1f7', mark: 'bolt' },
];
// Wall art. hang: frame (lit frame) | paste (pasted-up poster). glow is the frame light.
const ART = {
  lbb: { name: 'Life Behind Bars', image: 'logos/lbb.jpg', hang: 'frame', glow: '#ff8a2a' },
  graffitiPasta: { name: 'Graffiti Pasta', image: 'logos/graffiti-pasta.jpg', hang: 'frame', glow: '#3ddc3d' },
  monogram: { name: 'GP', image: 'logos/gp-monogram.jpg', hang: 'frame', glow: '#ffc22e' },
  pastaLife: { name: 'Pasta Life', image: 'logos/pasta-life.jpg', hang: 'frame', glow: '#fff1cf' },
  penneCrew: { name: 'The penne crew', image: 'logos/penne-crew.jpg', hang: 'paste' },
  band: { name: 'theGraffiti Pastas', image: 'logos/the-graffiti-pastas.jpg', hang: 'frame', glow: '#ff2ff0' },
};
// What hangs where, by distance in feet. Use a name from ART, or tony | darts | bottle (a wordless
// poster, held open for a sponsor). 50, 125, 225, 350, 500 and 750 are taken by the landmarks.
const WALL = {
  25: 'lbb', 75: 'graffitiPasta', 100: 'pastaLife', 150: 'penneCrew', 175: 'monogram', 200: 'band', 250: 'lbb', 275: 'bottle',
  300: 'graffitiPasta', 325: 'pastaLife', 375: 'tony', 400: 'monogram', 425: 'band', 450: 'darts', 475: 'lbb',
};
const STREET = ['tony', 'penneCrew', 'monogram']; // outside, one every 50 feet from 525 on, repeating
const OVER_BAR = 'lbb', JUKEBOX = 'band';
