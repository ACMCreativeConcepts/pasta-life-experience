// Beer brands. Every bottle, cap, neon sign, wall poster and shelf in the game reads from this list.
// To add a sponsor, copy a line and change it. All names here are made up; use a real brand only
// with its written permission.
//   name    two short words fit best          style   small line under the name
//   glass   bottle colour                     label   label colour
//   ink     lettering colour                  accent  cap, stripe and neon colour
//   mark    moth | bolt | crown | wave        logo    optional image (transparent PNG); replaces name and mark
const BRANDS = [
  { name: 'Loud Moth', style: 'Lager', glass: '#8a4316', label: '#fff1cf', ink: '#1d1233', accent: '#ff2f7d', mark: 'moth' },
  { name: 'Tall Fib', style: 'Pale ale', glass: '#1f7a4d', label: '#f4f52c', ink: '#1d1233', accent: '#ff6a1f', mark: 'crown' },
  { name: 'Porch Thunder', style: 'IPA', glass: '#3b2a78', label: '#15d6cf', ink: '#1d1233', accent: '#f4f52c', mark: 'bolt' },
  { name: 'Neon Heron', style: 'Seltzer', glass: '#c9f3ee', label: '#ff2f7d', ink: '#fff8ea', accent: '#15d6cf', mark: 'wave' },
  { name: 'Brick Alley', style: 'Stout', glass: '#2b1712', label: '#ff6a1f', ink: '#1d1233', accent: '#fff1cf', mark: 'crown' },
  { name: 'Your Beer', style: 'Goes here', glass: '#8a4316', label: '#ffffff', ink: '#c4122f', accent: '#ffffff', mark: 'wave' },
];
// Liquor bottles. They are thick glass, so they stop the cap at any speed. shape: square | tall
const SPIRITS = [
  { name: 'Old Alibi', style: 'Whiskey', shape: 'square', glass: '#c9691b', label: '#1d1233', ink: '#ffd35a', accent: '#1d1233', mark: 'crown' },
  { name: 'Cold Shoulder', style: 'Vodka', shape: 'tall', glass: '#bfe9f7', label: '#2457d6', ink: '#ffffff', accent: '#e9f1f7', mark: 'bolt' },
];
// House signs: the big framed murals on the wall, in order. Pictures are 5 wide by 4 tall.
const HOUSE = [
  { name: 'Life Behind Bars', image: 'logos/lbb.jpg', glow: '#ff8a2a' },
  { name: 'Graffiti Pasta', image: 'logos/graffiti-pasta.jpg', glow: '#3ddc3d' },
];
