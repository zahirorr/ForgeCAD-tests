// ForgeCAD script: 65% keyboard inspired by reference image.
// Focus: visual proportions + color theme (red/pink keycaps, dark modifiers, RGB underglow).

const U = 19.05; // key unit (mm)
const KEY_SPACING = 19.05;
const KEY_TOP = 13.8;
const KEY_BOTTOM = 18.0;
const KEY_HEIGHT = 10.5;

const COLORS = {
  caseTop: '#2f3238',
  caseBottom: '#1d1f24',
  keyRedA: '#a7131e',
  keyRedB: '#f07e86',
  keyDark: '#2f3237',
  accentOrange: '#ff6200',
  accentBlue: '#47a8ff',
  rgb1: '#00eaff',
  rgb2: '#7b2dff',
  rgb3: '#39ff14'
};

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hexBlend(hexA, hexB, t) {
  const a = hexA.replace('#', '');
  const b = hexB.replace('#', '');
  const ar = parseInt(a.slice(0, 2), 16);
  const ag = parseInt(a.slice(2, 4), 16);
  const ab = parseInt(a.slice(4, 6), 16);
  const br = parseInt(b.slice(0, 2), 16);
  const bg = parseInt(b.slice(2, 4), 16);
  const bb = parseInt(b.slice(4, 6), 16);
  const r = Math.round(lerp(ar, br, t)).toString(16).padStart(2, '0');
  const g = Math.round(lerp(ag, bg, t)).toString(16).padStart(2, '0');
  const bl = Math.round(lerp(ab, bb, t)).toString(16).padStart(2, '0');
  return `#${r}${g}${bl}`;
}

// ForgeCAD helpers expected:
// box({x,y,z}), extrudeLinear(), polygon(), color(), translate(), rotate(), union(), difference(), hull().

function keycap(unit = 1, colorHex = COLORS.keyRedA) {
  const w = unit * KEY_BOTTOM - 0.9;
  const bottom = box({ x: w, y: KEY_BOTTOM - 0.9, z: KEY_HEIGHT * 0.55 });
  const top = translate(
    [0, 0, KEY_HEIGHT * 0.45],
    box({ x: unit * KEY_TOP, y: KEY_TOP, z: KEY_HEIGHT * 0.55 })
  );

  const shell = hull(bottom, top);
  const tilt = rotate([6, 0, -5], shell);
  return color(colorHex, tilt);
}

function keyboardCase(width, depth) {
  const lower = color(COLORS.caseBottom, box({ x: width, y: depth, z: 11 }));
  const upper = translate([0, 0, 9], color(COLORS.caseTop, box({ x: width - 3, y: depth - 3, z: 6 })));

  const accentRing = translate(
    [0, 0, 8.7],
    color(
      COLORS.accentOrange,
      difference(
        box({ x: width - 2, y: depth - 2, z: 0.9 }),
        box({ x: width - 5.2, y: depth - 5.2, z: 1.1 })
      )
    )
  );

  const frontLight = translate([0, -(depth / 2) + 2.5, 2.4], color(COLORS.accentBlue, box({ x: width - 14, y: 1.1, z: 0.5 })));

  return union(lower, upper, accentRing, frontLight);
}

function layoutRows() {
  // Approximate 65% layout (5 rows including bottom row).
  // Each row item: [unit, kind]
  return [
    [[1,'dark'], ...new Array(12).fill([1,'red']), [1,'dark']],
    [[1.5,'dark'], ...new Array(12).fill([1,'red']), [1.5,'dark']],
    [[1.75,'dark'], ...new Array(11).fill([1,'red']), [1.75,'dark']],
    [[2.25,'dark'], ...new Array(10).fill([1,'red']), [1.75,'dark']],
    [[1.25,'dark'], [1.25,'dark'], [1.25,'dark'], [6.25,'red'], [1,'dark'], [1,'dark'], [1,'dark']]
  ];
}

function buildKeys() {
  const rows = layoutRows();
  const keyMeshes = [];
  const rowPitch = KEY_SPACING;

  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    const y = (rows.length - 1 - r) * rowPitch;
    let xCursor = 0;

    for (let c = 0; c < row.length; c++) {
      const [u, kind] = row[c];
      const xCenter = xCursor + (u * U) / 2;
      const t = (r * 0.18 + c * 0.04) % 1;
      const redShade = hexBlend(COLORS.keyRedA, COLORS.keyRedB, t);
      const capColor = kind === 'dark' ? COLORS.keyDark : redShade;

      const cap = translate([xCenter, y, 13.5], keycap(u, capColor));
      keyMeshes.push(cap);
      xCursor += u * U;
    }
  }

  // center around origin
  const totalWidth = rows[0].reduce((s, [u]) => s + u * U, 0);
  const totalDepth = (rows.length - 1) * rowPitch + KEY_SPACING;
  return {
    mesh: translate([-totalWidth / 2, -totalDepth / 2, 0], union(...keyMeshes)),
    width: totalWidth + 14,
    depth: totalDepth + 14
  };
}

function addRGBStrips(width, depth) {
  const strips = [];
  const colors = [COLORS.rgb1, COLORS.rgb2, COLORS.rgb3, COLORS.rgb2];
  for (let i = 0; i < 4; i++) {
    const y = -depth / 2 + 4 + i * ((depth - 8) / 4);
    strips.push(
      translate([0, y, 10.2], color(colors[i], box({ x: width - 6, y: 0.9, z: 0.35 })))
    );
  }
  return union(...strips);
}

function main() {
  const keys = buildKeys();
  const chassis = keyboardCase(keys.width, keys.depth);
  const rgb = addRGBStrips(keys.width, keys.depth);

  return union(chassis, keys.mesh, rgb);
}

return main();
