// The modern kit's pictures: canvas painters for artwork, a chessboard, a clock face and an aquarium
// backdrop. Recipes use them as k.m('canvas', '#ffffff', { map: 'art', arg: colour }). Each paint(T, size, arg) gets
// the engine's paint toolkit T = { canvas(w, h), rng(seed), THREE: { Color } } and returns a canvas. No imports.
export const textures = {
  art: {
    paint(T, size, color) {
      const { canvas, rng, THREE } = T;
      const c = canvas(size, Math.round(size * 1.25)), x = c.getContext('2d'), h = c.height, r = rng(parseInt(color.slice(1), 16));
      const base = new THREE.Color(color), css = (col) => `#${col.getHexString()}`;
      const pal = [base, base.clone().offsetHSL(0.08, 0, -0.15), base.clone().offsetHSL(-0.5, -0.2, 0.05), new THREE.Color('#263238'), new THREE.Color('#f2cc8f')];
      x.fillStyle = '#f3eee4'; x.fillRect(0, 0, size, h);
      x.fillStyle = css(pal[2].clone().lerp(new THREE.Color('#f3eee4'), 0.6)); x.fillRect(0, h * 0.62, size, h * 0.38);
      x.fillStyle = css(pal[0]); x.beginPath(); x.arc(size * 0.62, h * 0.38, size * 0.22, 0, 6.29); x.fill();
      x.fillStyle = css(pal[1]); x.beginPath(); x.arc(size * 0.3, h * 0.62, size * 0.26, Math.PI, 0); x.fill();
      x.fillStyle = css(pal[3]); x.fillRect(size * 0.12, h * 0.15, size * 0.06, h * 0.47);
      x.strokeStyle = css(pal[4]); x.lineWidth = size * 0.025; x.beginPath(); x.arc(size * 0.7, h * 0.7, size * 0.14, Math.PI, 2 * Math.PI); x.stroke();
      for (let i = 0; i < size * 3; i++) { x.fillStyle = `rgba(0,0,0,${r() * 0.035})`; x.fillRect(r() * size, r() * h, 2, 2); }
      return c;
    },
  },
  art_wide: {
    paint(T, size, color) {
      const { canvas, rng, THREE } = T;
      const w = size * 2, c = canvas(w, size), x = c.getContext('2d'), base = new THREE.Color(color);
      const g = x.createLinearGradient(0, 0, 0, size);
      g.addColorStop(0, `#${base.clone().lerp(new THREE.Color('#fbe3c0'), 0.5).getHexString()}`);
      g.addColorStop(0.55, `#${base.getHexString()}`);
      g.addColorStop(0.56, `#${base.clone().multiplyScalar(0.45).getHexString()}`);
      g.addColorStop(1, `#${base.clone().multiplyScalar(0.25).getHexString()}`);
      x.fillStyle = g; x.fillRect(0, 0, w, size);
      x.fillStyle = 'rgba(255,240,200,0.9)'; x.beginPath(); x.arc(w * 0.58, size * 0.5, size * 0.12, Math.PI, 0); x.fill();
      x.fillStyle = 'rgba(255,240,200,0.25)';
      for (let i = 0; i < 6; i++) x.fillRect(w * 0.5 + i * 3 - 30, size * (0.6 + i * 0.05), 60 - i * 8, 2);
      return c;
    },
  },
  chess: {
    paint(T, size) {
      const { canvas, rng, THREE } = T;
      const c = canvas(size), x = c.getContext('2d'), s = size / 8;
      for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#5b3a26' : '#e8d6b4'; x.fillRect(i * s, j * s, s, s); }
      return c;
    },
  },
  clock: {
    paint(T, size, color) {
      const { canvas, rng, THREE } = T;
      const c = canvas(size), x = c.getContext('2d'), m = size / 2;
      x.fillStyle = color === '#2b2b2b' ? '#1d1d1d' : '#fbfaf7'; x.fillRect(0, 0, size, size);
      const ink = color === '#2b2b2b' ? '#f4f4f2' : '#222';
      x.fillStyle = ink;
      for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; x.save(); x.translate(m, m); x.rotate(a); x.fillRect(-size * 0.012, -m * 0.9, size * 0.024, size * (i % 3 ? 0.05 : 0.1)); x.restore(); }
      x.font = `600 ${size * 0.1}px system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText('12', m, m * 0.36); x.fillText('6', m, m * 1.64); x.fillText('3', m * 1.64, m); x.fillText('9', m * 0.36, m);
      return c;
    },
  },
  aquarium: {
    paint(T, size) {
      const { canvas, rng, THREE } = T;
      const c = canvas(size * 2, size), x = c.getContext('2d'), w = c.width, h = c.height, r = rng(71);
      const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5fc4d8'); g.addColorStop(1, '#0f4f66'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = '#d9c7a1'; x.fillRect(0, h * 0.86, w, h * 0.14);
      for (let i = 0; i < 14; i++) { const px = r() * w, ph = h * (0.25 + r() * 0.5); x.strokeStyle = `hsl(${100 + r() * 40},55%,${25 + r() * 20}%)`; x.lineWidth = 3 + r() * 5; x.beginPath(); x.moveTo(px, h * 0.88); x.quadraticCurveTo(px + (r() - 0.5) * 40, h * 0.88 - ph / 2, px + (r() - 0.5) * 30, h * 0.88 - ph); x.stroke(); }
      for (let i = 0; i < 5; i++) { x.fillStyle = `rgba(160,160,170,0.9)`; x.beginPath(); x.ellipse(r() * w, h * 0.88, 10 + r() * 16, 6 + r() * 8, 0, Math.PI, 0); x.fill(); }
      return c;
    },
  },
};
