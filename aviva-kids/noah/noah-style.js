{
  // ---------------------------------------------------------------- content (Aviva Kids: Noah's ark, Genesis 6-9)
  // A pop-up book is a list of spreads. Each spread has a printed floor (both pages, seen from above), a few words on
  // a paper ribbon, and paper pieces that stand on real fold mechanisms:
  //   fold 'v'      a V-fold glued across the gutter; z = where its crease meets the gutter, alpha = gutter-to-glue angle
  //   fold 'box'    a cut-out standing `depth` in front of one wing of a V-fold, held by a paper strap
  //   fold 'float'  a piece glued to a wing on a small tab, floating `gap` in front of it; `sway` = tremble on landing
  //   slide         (on a 'v') the card comes up through a slit in the page, driven by the pull tab
  // Every piece is drawn flat in world units, y up, x = 0 on the crease, y = 0 on the page.
  // Inks: the Aviva Kids palette (sun yellow #FCE557, cream #FFF6D6, coral #FF6B6B, navy #1B2452) plus story colours.
  const C = {
    card: '#f5ecd9', cream: '#fff6d6', white: '#fffaf0', navy: '#1b2452', coral: '#ff6b6b', coralDk: '#e2504f', pink: '#ffb3a7',
    yellow: '#fce557', gold: '#f3b63a', orange: '#f28a36', wood: '#b9773d', woodDk: '#7c4822', woodLt: '#deaa6e',
    leaf: '#6fae5a', sage: '#a9d08e', deep: '#2f6e55', sky: '#bfe4f2', sea: '#3d95cf', seaDk: '#22608f', seaLt: '#93d2ef',
    storm: '#6b7499', stormDk: '#454e74', grey: '#a6aec0', greyDk: '#7e869b', skin: '#c98a5b', skinDk: '#a86c42',
    blue: '#4b8fe0', green: '#58b85f', indigo: '#5a5fc8', violet: '#9a6fd6', rock: '#a99fb8', rockDk: '#857b97',
  };
  const PAGE_W = 5.6, PAGE_D = 6.4;
  // Two languages share one book. window.NOAH_LANG = 'en' | 'es' picks the ribbon words and the narration clock.
  const LANG = (typeof window !== 'undefined' && window.NOAH_LANG === 'es') ? 'es' : 'en';
  const WORDS = {
    en: [['Noah builds', 'the ark.'], ['Two by two', 'they came.'], ['Rain for', '40 days.'], ['God\u2019s', 'promise.']],
    es: [['Noé construye', 'el arca.'], ['De dos', 'en dos.'], ['Lluvia por', '40 días.'], ['La promesa', 'de Dios.']],
  }[LANG];
  const TURN = 1.25, TURNS = [-1.03, 6.6, 14.55, 22.1];  // the first turn is under way on frame one
  const PULL = [27.0, 28.1];                            // the pull tab slides out and the rainbow rises
  const STORY_END = 34.6;                             // the story itself; everything after it is the Aviva Kids sign-off
  const LOGO = STORY_END + 0.9;                          // the logo springs up from behind the book
  const DURATION = 41.0;
  // the narrator: one line per page, each starting as its page settles
  const VO = [0.45, 7.7, 15.65, 23.25, 27.45];
  const BANGS = { en: [3.99, 4.39, 4.79], es: [4.6, 4.95, 5.31] }[LANG];   // "Bang, bang, bang!" / "¡Pum, pum, pum!" inside line 1
  const pulled = (t) => K.seg(t, PULL[0], PULL[1], K.ease.inOut);

  // ---- small printed motifs
  const flower = (a, x, y, r, n, col, mid) => { for (let k = 0; k < n; k++) { const q = (k + 0.25) / n * 6.2832; a.disc(col, x + Math.cos(q) * r * 0.58, y + Math.sin(q) * r * 0.58, r * 0.45, r * 0.25, q); } a.disc(mid, x, y, r * 0.36); };
  const stem = (a, x0, y0, x1, y1, bend = 0, w = 0.1) => a.line(C.deep, w, (c) => { c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + bend, (y0 + y1) / 2, x1, y1); });
  const leaf = (a, x, y, len, q, col = C.leaf) => a.path(col, (c) => { const ex = x + Math.cos(q) * len, ey = y + Math.sin(q) * len; c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(q + 0.7) * len * 0.62, y + Math.sin(q + 0.7) * len * 0.62, ex, ey); c.quadraticCurveTo(x + Math.cos(q - 0.7) * len * 0.62, y + Math.sin(q - 0.7) * len * 0.62, x, y); });
  const grass = (a, x0, x1, h, col, seed) => a.path(col, (c) => { const r = K.rng(seed); c.moveTo(x0, -0.1); for (let x = x0; x < x1 - 0.05;) { const w = r.range(0.13, 0.24); c.lineTo(x + w * r.range(0.2, 0.8), h * r.range(0.75, 1.5)); x += w; c.lineTo(Math.min(x, x1), h * 0.5); } c.lineTo(x1, -0.1); });
  const cloud = (a, col, x, y, s) => { a.box(col, x - 0.95 * s, y - 0.3 * s, 1.9 * s, 0.5 * s, 0.25 * s); a.disc(col, x - 0.52 * s, y + 0.05 * s, 0.4 * s); a.disc(col, x + 0.05 * s, y + 0.25 * s, 0.52 * s); a.disc(col, x + 0.6 * s, y + 0.02 * s, 0.38 * s); };
  const cypress = (a, x, y, h, col = C.deep) => { a.box(C.woodDk, x - 0.05, y - 0.05, 0.1, h * 0.35); a.disc(col, x, y + h * 0.58, h * 0.16, h * 0.42); };
  const tree = (a, x, y, h, col = C.leaf) => { a.box(C.woodDk, x - 0.06, y - 0.05, 0.12, h * 0.5); a.disc(col, x, y + h * 0.66, h * 0.3, h * 0.32); };
  const arm = (a, pts) => { a.line(C.cream, 0.13, (c) => { c.moveTo(pts[0], pts[1]); c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); }); a.line(C.navy, 0.045, (c) => { c.moveTo(pts[0], pts[1]); c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); }, [0.1, 0.12]); };
  const DIGIT = {   // lining numerals drawn as strokes in a 1 x 1.4 box (Fraunces only prints old-style figures)
    1: (c) => { c.moveTo(-0.22, 0.45); c.lineTo(0.05, 0.7); c.lineTo(0.05, -0.7); c.moveTo(-0.25, -0.7); c.lineTo(0.35, -0.7); },
    2: (c) => { c.moveTo(-0.38, 0.38); c.bezierCurveTo(-0.3, 0.8, 0.4, 0.8, 0.38, 0.32); c.bezierCurveTo(0.36, 0.0, -0.1, -0.25, -0.4, -0.7); c.lineTo(0.42, -0.7); },
    3: (c) => { c.moveTo(-0.36, 0.5); c.bezierCurveTo(-0.2, 0.8, 0.38, 0.78, 0.36, 0.38); c.bezierCurveTo(0.34, 0.08, 0.05, 0.02, -0.08, 0.02); c.moveTo(-0.08, 0.02); c.bezierCurveTo(0.5, 0.02, 0.48, -0.75, 0.0, -0.72); c.bezierCurveTo(-0.22, -0.72, -0.36, -0.6, -0.42, -0.48); },
    4: (c) => { c.moveTo(0.2, -0.7); c.lineTo(0.2, 0.7); c.lineTo(-0.42, -0.28); c.lineTo(0.45, -0.28); },
  };
  const stepNo = (a, n) => { a.disc(C.coral, -3.5, -2.45, 0.46); a.disc(C.cream, -3.5, -2.45, 0.37); xform(a, -3.5, -2.45, 0.32, 0.32, () => a.line(C.navy, 0.24, DIGIT[n])); };
  const xform = (a, x, y, sx, sy, fn) => { const c = a.ctx; c.save(); c.translate(x, y); c.scale(sx, sy); fn(); c.restore(); };
  // a row of wave crests with foam caps, standing on y = -0.1
  const waves = (a, x0, x1, h, col, foam, period, seed) => {
    const top = (x) => h * (0.55 + 0.45 * Math.pow(Math.abs(Math.sin((x - x0) * Math.PI / period + seed)), 0.7));
    a.ridge(col, x0, x1, top);
    a.line(foam, 0.07, (c) => { for (let x = x0 + 0.05; x <= x1 - 0.05; x += 0.08) c.lineTo(x, top(x) - 0.06); });
    for (let k = -1; k < (x1 - x0) / period + 1; k++) { const xc = x0 + (k + 0.5 - seed / Math.PI) * period; if (xc > x0 + 0.12 && xc < x1 - 0.12) a.disc(foam, xc, top(xc) - 0.05, 0.1, 0.065); }
  };

  // ---- people (feet at x, y; about 1.75 * s tall; face = 1 looks right, -1 left)
  const person = (a, x, y, s, o) => xform(a, x, y, s * (o.face || 1), s, () => {
    const sleeve = o.sleeve || o.robe, hand = (hx, hy) => a.disc(C.skin, hx, hy, 0.075);
    const limb = (pts) => a.line(sleeve, 0.14, (c) => { c.moveTo(pts[0], pts[1]); c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); });
    a.disc(C.woodDk, -0.15, 0.03, 0.13, 0.065); a.disc(C.woodDk, 0.15, 0.03, 0.13, 0.065);                                  // sandals
    a.path(o.robe, (c) => { c.moveTo(-0.34, 0.02); c.lineTo(0.34, 0.02); c.quadraticCurveTo(0.31, 0.6, 0.21, 1.02); c.lineTo(-0.21, 1.02); c.quadraticCurveTo(-0.31, 0.6, -0.34, 0.02); });
    a.box(o.trim, -0.06, 0.02, 0.12, 0.98);
    a.box(o.belt || C.navy, -0.28, 0.55, 0.56, 0.09, 0.04);
    if (o.arms === 'hammer') {
      limb([-0.18, 0.92, -0.38, 0.72, -0.3, 0.56]); hand(-0.3, 0.55);
      limb([0.18, 0.92, 0.42, 1.0, 0.44, 1.36]); hand(0.44, 1.38);
      const hx = 0.44, hy = 1.38, dx = 0.423, dy = 0.906, px = -dy, py = dx, L = 0.36;
      a.line(C.woodDk, 0.06, (c) => { c.moveTo(hx - dx * 0.06, hy - dy * 0.06); c.lineTo(hx + dx * L, hy + dy * L); });
      const cx = hx + dx * L, cy = hy + dy * L;
      a.path(C.greyDk, (c) => { c.moveTo(cx + px * 0.17 - dx * 0.06, cy + py * 0.17 - dy * 0.06); c.lineTo(cx + px * 0.17 + dx * 0.06, cy + py * 0.17 + dy * 0.06); c.lineTo(cx - px * 0.15 + dx * 0.06, cy - py * 0.15 + dy * 0.06); c.lineTo(cx - px * 0.15 - dx * 0.06, cy - py * 0.15 - dy * 0.06); });
    } else if (o.arms === 'up') {
      limb([-0.18, 0.92, -0.42, 1.2, -0.5, 1.6]); hand(-0.5, 1.62); limb([0.18, 0.92, 0.42, 1.2, 0.5, 1.6]); hand(0.5, 1.62);
    } else if (o.arms === 'wave') {
      limb([-0.18, 0.92, -0.36, 0.72, -0.3, 0.55]); hand(-0.3, 0.54); limb([0.18, 0.92, 0.44, 1.12, 0.48, 1.5]); hand(0.48, 1.52);
    } else { limb([-0.18, 0.92, -0.34, 0.72, -0.3, 0.55]); hand(-0.3, 0.54); limb([0.18, 0.92, 0.34, 0.72, 0.3, 0.55]); hand(0.3, 0.54); }
    a.path(o.hood, (c) => { c.moveTo(-0.31, 0.98); c.lineTo(-0.31, 1.33); c.quadraticCurveTo(-0.31, 1.68, 0, 1.68); c.quadraticCurveTo(0.31, 1.68, 0.31, 1.33); c.lineTo(0.31, 0.98); });
    a.disc(C.skin, 0, 1.3, 0.2, 0.23);
    a.box(o.band || o.trim, -0.24, 1.45, 0.48, 0.075, 0.03);
    if (o.beard) {
      a.path(C.white, (c) => { c.moveTo(-0.2, 1.3); c.quadraticCurveTo(-0.22, 0.88, 0, 0.84); c.quadraticCurveTo(0.22, 0.88, 0.2, 1.3); c.quadraticCurveTo(0.1, 1.17, 0, 1.2); c.quadraticCurveTo(-0.1, 1.17, -0.2, 1.3); });
      a.line(C.navy, 0.025, (c) => c.arc(0, 1.17, 0.06, 3.5, 5.9));
    } else {
      a.line(C.navy, 0.025, (c) => c.arc(0, 1.25, 0.07, 3.5, 5.9));
      a.disc(C.pink, -0.12, 1.24, 0.045); a.disc(C.pink, 0.12, 1.24, 0.045);
    }
    a.disc(C.navy, -0.075, 1.33, 0.027); a.disc(C.navy, 0.075, 1.33, 0.027);
  });

  // ---- animals (feet on x, y; facing +x when face = 1)
  const giraffe = (a, x, y, s, face, seed) => xform(a, x, y, s * face, s, () => {
    const Y = C.yellow, neck = (c) => { c.moveTo(0.2, 1.08); c.lineTo(0.48, 2.12); c.lineTo(0.7, 2.06); c.lineTo(0.56, 0.95); };
    [-0.42, -0.28, 0.28, 0.42].forEach((lx) => { a.box(Y, lx - 0.05, 0, 0.1, 1.0, 0.03); a.box(C.woodDk, lx - 0.055, 0, 0.11, 0.08, 0.02); });
    a.line(Y, 0.04, (c) => { c.moveTo(-0.55, 1.1); c.lineTo(-0.68, 0.78); }); a.disc(C.woodDk, -0.69, 0.75, 0.04, 0.07);
    a.path(Y, neck); a.disc(Y, 0, 1.08, 0.6, 0.3);
    a.disc(Y, 0.74, 2.12, 0.25, 0.12, -0.35); a.disc(Y, 0.58, 2.18, 0.13);
    for (const ox of [0.52, 0.64]) { a.line(Y, 0.045, (c) => { c.moveTo(ox, 2.24); c.lineTo(ox - 0.03, 2.43); }); a.disc(C.woodDk, ox - 0.03, 2.44, 0.045); }
    a.disc(Y, 0.42, 2.27, 0.1, 0.045, 0.5);
    a.clip((c) => { c.ellipse(0, 1.08, 0.6, 0.3, 0, 0, 7); neck(c); c.closePath(); }, () => { const r = K.rng(seed); for (let i = 0; i < 30; i++) a.disc(C.orange, r.range(-0.6, 0.72), r.range(0.8, 2.1), r.range(0.06, 0.1), r.range(0.05, 0.08), r.range(0, 3)); });
    a.line(C.orange, 0.05, (c) => { c.moveTo(0.22, 1.2); c.lineTo(0.48, 2.14); });
    a.disc(C.navy, 0.76, 2.16, 0.03); a.disc(C.woodDk, 0.94, 2.06, 0.02);
  });
  const elephant = (a, x, y, s, face) => xform(a, x, y, s * face, s, () => {
    const G = C.grey;
    [-0.42, -0.2, 0.18, 0.4].forEach((lx) => { a.box(G, lx - 0.09, 0, 0.18, 0.62, 0.05); a.disc(C.cream, lx, 0.05, 0.05, 0.03); });
    a.line(C.greyDk, 0.04, (c) => { c.moveTo(-0.6, 0.85); c.lineTo(-0.72, 0.55); });
    a.disc(G, 0, 0.85, 0.63, 0.43);
    a.line(G, 0.17, (c) => { c.moveTo(0.78, 0.9); c.quadraticCurveTo(1.02, 0.62, 0.94, 0.32); c.quadraticCurveTo(0.92, 0.18, 1.05, 0.22); });
    a.disc(G, 0.56, 0.98, 0.32, 0.3);
    a.disc(C.greyDk, 0.4, 1.0, 0.2, 0.28, 0.2); a.disc(C.pink, 0.42, 0.98, 0.12, 0.19, 0.2);
    a.line(C.white, 0.06, (c) => { c.moveTo(0.76, 0.74); c.quadraticCurveTo(0.88, 0.62, 0.95, 0.68); });
    a.disc(C.navy, 0.68, 1.08, 0.032);
  });
  const lion = (a, x, y, s, face, mane) => xform(a, x, y, s * face, s, () => {
    const G = C.gold;
    [-0.36, -0.22, 0.22, 0.36].forEach((lx) => a.box(G, lx - 0.06, 0, 0.12, 0.44, 0.04));
    a.line(G, 0.05, (c) => { c.moveTo(-0.48, 0.58); c.quadraticCurveTo(-0.78, 0.68, -0.74, 0.95); }); a.disc(C.woodDk, -0.74, 0.98, 0.07);
    a.disc(G, 0, 0.58, 0.53, 0.25);
    if (mane) { for (let k = 0; k < 10; k++) { const q = k / 10 * 6.283; a.disc(C.orange, 0.52 + Math.cos(q) * 0.24, 0.8 + Math.sin(q) * 0.24, 0.12); } a.disc(C.orange, 0.52, 0.8, 0.26); }
    else { a.disc(G, 0.42, 0.96, 0.07); a.disc(G, 0.64, 0.97, 0.07); }
    a.disc(G, 0.54, 0.79, 0.2, 0.19);
    a.disc(C.cream, 0.6, 0.72, 0.1, 0.075); a.disc(C.navy, 0.64, 0.77, 0.04, 0.028);
    a.disc(C.navy, 0.5, 0.84, 0.027); a.disc(C.navy, 0.64, 0.85, 0.027);
  });
  const sheep = (a, x, y, s, face) => xform(a, x, y, s * face, s, () => {
    [-0.25, -0.12, 0.14, 0.27].forEach((lx) => a.box(C.navy, lx - 0.04, 0, 0.08, 0.38, 0.03));
    [[-0.3, 0.52], [-0.16, 0.66], [0.02, 0.7], [0.2, 0.65], [0.32, 0.52], [0.18, 0.4], [-0.02, 0.38], [-0.2, 0.4]].forEach(([px, py]) => a.disc(C.white, px, py, 0.17));
    a.disc(C.white, 0, 0.54, 0.32, 0.18);
    a.disc(C.navy, 0.46, 0.64, 0.13, 0.17, -0.4); a.disc(C.navy, 0.36, 0.74, 0.09, 0.045, 0.4);
    a.disc(C.white, 0.4, 0.79, 0.08); a.disc(C.white, 0.5, 0.68, 0.028);
  });
  const bird = (a, x, y, s, face, col, wing, branch) => xform(a, x, y, s * face, s, () => {
    a.path(col, (c) => { c.moveTo(-0.32, 0.02); c.lineTo(-0.72, 0.16); c.lineTo(-0.66, -0.1); });
    a.disc(col, 0, 0, 0.42, 0.2, 0.08); a.disc(col, 0.38, 0.12, 0.16);
    a.path(C.orange, (c) => { c.moveTo(0.5, 0.15); c.lineTo(0.68, 0.1); c.lineTo(0.5, 0.06); });
    if (branch) { a.line(C.deep, 0.035, (c) => { c.moveTo(0.6, 0.1); c.lineTo(0.98, -0.08); }); leaf(a, 0.72, 0.05, 0.22, -0.9, C.leaf); leaf(a, 0.85, -0.01, 0.22, 0.6, C.sage); leaf(a, 0.95, -0.07, 0.2, -0.5, C.leaf); }
    a.path(wing, (c) => { c.moveTo(-0.18, 0.06); c.quadraticCurveTo(-0.12, 0.62, 0.3, 0.66); c.quadraticCurveTo(0.14, 0.3, 0.14, 0.04); });
    a.disc(C.navy, 0.42, 0.16, 0.027);
  });

  // ---- the ark (hull 4.6 long, 2.35 high at s = 1, keel on y)
  const hull = (c) => { c.moveTo(-2.3, 1.0); c.lineTo(2.3, 1.0); c.quadraticCurveTo(2.15, 0.12, 1.55, 0); c.lineTo(-1.55, 0); c.quadraticCurveTo(-2.15, 0.12, -2.3, 1.0); };
  const ark = (a, x, y, s, doorOpen) => xform(a, x, y, s, s, () => {
    a.box(C.yellow, -1.45, 0.85, 2.9, 0.95, 0.05);
    a.box(doorOpen ? C.navy : C.woodDk, -0.26, 0.92, 0.52, 0.66, 0.08);
    for (const wx of [-1.12, 0.66]) { a.box(C.woodDk, wx - 0.04, 1.2, 0.54, 0.38, 0.07); a.box(C.navy, wx, 1.24, 0.46, 0.3, 0.05); }
    a.path(C.coral, (c) => { c.moveTo(-1.78, 1.74); c.lineTo(1.78, 1.74); c.lineTo(1.16, 2.35); c.lineTo(-1.16, 2.35); });
    for (let k = 1; k < 4; k++) a.line(C.coralDk, 0.04, (c) => { const yy = 1.74 + k * 0.15, w = 1.78 - k * 0.155; c.moveTo(-w, yy); c.lineTo(w, yy); });
    a.box(C.cream, -1.8, 1.7, 3.6, 0.08, 0.03);
    a.path(C.wood, hull);
    a.clip(hull, () => { for (const yy of [0.22, 0.45, 0.68]) a.line(C.woodDk, 0.035, (c) => { c.moveTo(-2.4, yy); c.lineTo(2.4, yy); }); const r = K.rng(5); for (let i = 0; i < 14; i++) { const xx = r.range(-2, 2), yy = r.pick([0.11, 0.33, 0.56, 0.8]); a.line(C.woodDk, 0.03, (c) => { c.moveTo(xx, yy - 0.1); c.lineTo(xx, yy + 0.1); }); } });
    a.box(C.woodDk, -2.36, 0.93, 4.72, 0.13, 0.05);
  });
  // half built: ribs, a few rows of planks, posts for the house
  const arkFrame = (a, x, y, s) => xform(a, x, y, s, s, () => {
    for (const px of [-1.35, 1.35]) a.box(C.woodLt, px - 0.05, 0.9, 0.1, 0.95, 0.02);
    a.box(C.woodLt, -1.45, 1.78, 2.9, 0.09, 0.02);
    a.clip(hull, () => {
      for (let rx = -2.1; rx <= 2.11; rx += 0.38) a.box(C.woodLt, rx - 0.045, -0.1, 0.09, 1.2);
      a.box(C.wood, -2.4, -0.1, 4.8, 0.58);
      for (const yy of [0.15, 0.36]) a.line(C.woodDk, 0.035, (c) => { c.moveTo(-2.4, yy); c.lineTo(2.4, yy); });
    });
    a.line(C.woodDk, 0.1, (c) => { c.moveTo(-2.3, 1.06); c.quadraticCurveTo(-2.15, 0.12, -1.55, 0); c.lineTo(1.55, 0); c.quadraticCurveTo(2.15, 0.12, 2.3, 1.06); });
    a.line(C.woodLt, 0.08, (c) => { c.moveTo(-2.3, 1.0); c.lineTo(2.3, 1.0); });
    for (const lx of [1.7, 2.05]) a.line(C.woodDk, 0.06, (c) => { c.moveTo(lx, 0.0); c.lineTo(lx + 0.35, 1.5); });     // a ladder against the stern
    for (let k = 1; k < 5; k++) a.line(C.woodDk, 0.05, (c) => { const u = k / 5; c.moveTo(1.7 + 0.35 * u, 1.5 * u); c.lineTo(2.05 + 0.35 * u, 1.5 * u); });
  });

  const SPREADS = [
    { // ------------------------------------------------------------ 1. Noah builds the ark
      words: WORDS[0],
      floor(a) {
        a.box('#d6ebb2', -5.42, -3.02, 10.84, 6.04, 0.45);
        a.disc('#c5e19c', -3.0, 0.8, 2.3, 1.2, 0.2); a.disc('#c5e19c', 3.2, -0.6, 2.2, 1.1, -0.15); a.disc('#c5e19c', 0.5, 2.3, 2.6, 0.6);
        const r = K.rng(4); for (let i = 0; i < 40; i++) { const x = r.range(-5, 5), y = r.range(-2.7, 2.7), k = r.pick([C.cream, C.yellow, C.pink]); for (let q = 0; q < 5; q++) a.disc(k, x + 0.075 * Math.cos(q * 1.257), y + 0.075 * Math.sin(q * 1.257), 0.055); a.disc(C.orange, x, y, 0.035); }
        for (let i = 0; i < 26; i++) { const x = r.range(-2.4, 2.6), y = r.range(-1.6, 1.2), q = r.range(0, 6); a.line(C.woodLt, 0.05, (c) => c.arc(x, y, r.range(0.07, 0.13), q, q + 3.6)); }   // wood shavings
        stepNo(a, 1);
      },
      parts: [
        { id: 'land', fold: 'v', z: -1.0, alpha: 76, size: [9.8, 3.2], art(a) {
          const far = (x) => 1.35 + 0.42 * Math.cos((x + 1.4) * 0.62), near = (x) => 0.75 + 0.26 * Math.cos((x - 2.2) * 0.7);
          a.disc(C.yellow, 2.3, 1.75, 1.15); a.disc('#fff1a0', 2.3, 1.75, 0.8);
          cloud(a, C.white, 1.25, 2.35, 0.62);
          [[-3.7, 1.25], [-3.15, 0.95], [-4.25, 0.8], [3.9, 1.0]].forEach(([x, h]) => cypress(a, x, far(x) - 0.1, h));
          a.ridge(C.sage, -4.9, 4.9, far); a.ridge(C.leaf, -4.9, 4.9, near);
          const r = K.rng(9); for (let i = 0; i < 24; i++) { const x = r.range(-4.6, 4.6); a.disc(r.pick([C.cream, C.yellow, C.pink]), x, r.range(0.1, near(x) - 0.12), 0.06); }
        } },
        { fold: 'box', on: 'land', span: [-4.6, -2.4], depth: 1.35, strap: 0.75, height: 1.9, art(a) {      // a pile of logs
          grass(a, -4.55, -2.45, 0.3, C.deep, 3);
          [[-4.05, 0.42], [-3.47, 0.42], [-2.89, 0.42], [-3.76, 0.94], [-3.18, 0.94], [-3.47, 1.46]].forEach(([x, y]) => { a.disc(C.woodDk, x, y, 0.31); a.disc(C.woodLt, x, y, 0.25); a.line(C.wood, 0.03, (c) => c.arc(x, y, 0.15, 0, 6.3)); a.disc(C.wood, x, y, 0.04); });
        } },
        { fold: 'box', on: 'land', span: [2.4, 4.6], depth: 1.2, strap: 0.7, height: 1.8, art(a) {          // a sawhorse, a plank and a saw
          grass(a, 2.45, 4.55, 0.3, C.deep, 5);
          for (const [x0, x1] of [[2.75, 3.0], [3.25, 3.0], [3.85, 4.1], [4.35, 4.1]]) a.line(C.woodDk, 0.09, (c) => { c.moveTo(x0, 0.05); c.lineTo(x1, 0.95); });
          a.box(C.wood, 2.5, 0.92, 2.0, 0.2, 0.04); a.box(C.woodLt, 2.62, 1.12, 1.75, 0.14, 0.03);
          a.path(C.grey, (c) => { c.moveTo(3.0, 1.26); c.lineTo(3.95, 1.26); c.lineTo(3.95, 1.5); c.lineTo(3.2, 1.62); }); for (let x = 3.05; x < 3.95; x += 0.09) a.path(C.grey, (c) => { c.moveTo(x, 1.27); c.lineTo(x + 0.045, 1.2); c.lineTo(x + 0.09, 1.27); });
          a.box(C.coral, 3.9, 1.22, 0.4, 0.34, 0.08); a.box(C.card, 4.0, 1.31, 0.18, 0.14, 0.05);
        } },
        { id: 'ark', fold: 'v', z: 0.6, alpha: 58, size: [5.4, 2.4], art(a) {
          arkFrame(a, 0, 0.15, 1.0);
          grass(a, -2.45, 2.45, 0.28, C.deep, 7);
        } },
        { fold: 'float', on: 'ark', side: -1, at: [-1.25, 0.95], gap: 0.3, sway: 1, area: [-2.35, 0.75, -0.4, 3.05], art(a) {   // Noah on a scaffold board, hammering
          a.box(C.wood, -2.25, 0.84, 1.75, 0.13, 0.03);
          person(a, -1.55, 0.97, 1.1, { robe: C.blue, trim: C.yellow, hood: C.cream, band: C.coral, beard: true, arms: 'hammer', face: 1 });
        } },
      ],
    },
    { // ------------------------------------------------------------ 2. the animals come two by two
      words: WORDS[1],
      floor(a) {
        a.box('#f2e2ab', -5.42, -3.02, 10.84, 6.04, 0.45);
        a.disc('#d7e8ac', -3.6, 1.6, 2.0, 1.0, 0.2); a.disc('#d7e8ac', 3.8, 1.4, 1.8, 1.1, -0.1); a.disc('#d7e8ac', 0, -2.4, 3.4, 0.5);
        const prints = (x0, y0, x1, y1, n, hoof) => { for (let i = 0; i < n; i++) { const u = i / (n - 1), x = K.lerp(x0, x1, u), y = K.lerp(y0, y1, u) + (i % 2 ? 0.14 : -0.14); if (hoof) { a.disc(C.woodLt, x - 0.04, y, 0.05, 0.08); a.disc(C.woodLt, x + 0.04, y, 0.05, 0.08); } else { a.disc(C.woodLt, x, y, 0.08, 0.07); for (let k = 0; k < 3; k++) a.disc(C.woodLt, x + 0.1, y - 0.08 + k * 0.08, 0.03); } } };
        prints(-5.0, -1.4, -0.6, 0.2, 10, false); prints(5.0, -1.2, 0.6, 0.2, 10, true); prints(-4.6, -2.0, -0.9, -0.5, 8, true); prints(4.6, -2.0, 0.9, -0.5, 8, false);
        stepNo(a, 2);
      },
      parts: [
        { id: 'ark', fold: 'v', z: -1.0, alpha: 76, size: [9.8, 3.5], art(a) {
          a.ridge(C.sage, -4.9, 4.9, (x) => 0.55 + 0.18 * Math.cos(x * 0.9));
          tree(a, -4.3, 0.5, 1.5); tree(a, 4.25, 0.5, 1.3, C.deep); cypress(a, -3.75, 0.5, 1.1);
          ark(a, 0, 0.32, 1.28, true);
          a.path(C.woodLt, (c) => { c.moveTo(-0.32, 1.5); c.lineTo(0.32, 1.5); c.lineTo(1.35, -0.1); c.lineTo(0.6, -0.1); });     // the ramp up to the door
          for (let k = 1; k < 6; k++) a.line(C.wood, 0.04, (c) => { const u = k / 6; c.moveTo(K.lerp(-0.32, 0.6, u), K.lerp(1.5, -0.1, u)); c.lineTo(K.lerp(0.32, 1.35, u), K.lerp(1.5, -0.1, u)); });
        } },
        { fold: 'box', on: 'ark', span: [-4.65, -2.35], depth: 1.35, strap: 0.75, height: 2.3, art(a) {
          grass(a, -4.6, -2.4, 0.26, C.deep, 13);
          giraffe(a, -4.1, 0.12, 0.82, 1, 2); giraffe(a, -3.15, 0.12, 0.68, 1, 3);
        } },
        { fold: 'box', on: 'ark', span: [2.35, 4.65], depth: 1.2, strap: 0.7, height: 1.6, art(a) {
          grass(a, 2.4, 4.6, 0.26, C.deep, 15);
          elephant(a, 3.95, 0.12, 0.82, -1); elephant(a, 3.2, 0.12, 0.62, -1);
        } },
        { id: 'pairs', fold: 'v', z: 0.75, alpha: 58, size: [5.2, 1.9], art(a) {
          grass(a, -2.5, 2.5, 0.26, C.deep, 17);
          lion(a, -2.05, 0.12, 0.95, 1, true); lion(a, -1.05, 0.12, 0.85, 1, false);
          sheep(a, 1.85, 0.12, 1.0, -1); sheep(a, 1.0, 0.12, 0.88, -1);
        } },
        { fold: 'float', on: 'ark', side: 1, at: [2.3, 1.55], gap: 0.4, sway: 1, area: [1.9, 1.4, 4.0, 3.35], art(a) {   // two birds fly in
          arm(a, [2.3, 1.55, 3.3, 1.8, 3.35, 2.45]); arm(a, [3.35, 2.45, 3.0, 2.85, 2.55, 2.9]);
          bird(a, 3.4, 2.5, 0.5, -1, C.blue, '#7fb4f0'); bird(a, 2.6, 2.92, 0.45, -1, C.blue, '#7fb4f0');
        } },
      ],
    },
    { // ------------------------------------------------------------ 3. rain for forty days
      words: WORDS[2],
      floor(a) {
        a.box('#4d9cd2', -5.42, -3.02, 10.84, 6.04, 0.45);
        a.clip((c) => c.roundRect(-5.42, -3.02, 10.84, 6.04, 0.45), () => {
          for (let j = -6; j <= 6; j++) a.line('#76bde6', 0.06, (c) => { for (let x = -5.6; x <= 5.6; x += 0.1) c.lineTo(x, j * 0.5 + 0.12 * Math.sin(x * 2.2 + j)); }, [0.5, 0.35]);
          const r = K.rng(21); for (let i = 0; i < 26; i++) { const x = r.range(-5, 5), y = r.range(-2.7, 2.7); a.line(C.seaLt, 0.04, (c) => c.ellipse(x, y, 0.22, 0.12, 0, 0, 7)); a.line(C.seaLt, 0.03, (c) => c.ellipse(x, y, 0.1, 0.055, 0, 0, 7)); }
        });
        stepNo(a, 3);
      },
      parts: [
        { id: 'storm', fold: 'v', z: -1.0, alpha: 76, size: [9.8, 3.5], art(a) {
          a.box('#7a86ab', -4.75, 0.3, 9.5, 2.3, 0.12);                                            // the grey sky, printed with rain
          const r = K.rng(31); a.clip((c) => c.rect(-4.75, 0.3, 9.5, 2.3), () => { for (let i = 0; i < 90; i++) { const x = r.range(-4.7, 4.9), y = r.range(0.5, 2.5); a.line(C.seaLt, 0.045, (c) => { c.moveTo(x, y); c.lineTo(x - 0.1, y - 0.4); }); } });
          a.ridge(C.seaDk, -4.9, 4.9, (x) => 0.75 + 0.14 * Math.sin(x * 2.1));
          for (let i = 0; i < 6; i++) cloud(a, i % 2 ? C.storm : C.stormDk, -4.0 + i * 1.6, 2.45 + (i % 2) * 0.15, 0.95);
          cloud(a, C.grey, -1.6, 2.75, 0.6); cloud(a, C.grey, 2.9, 2.7, 0.55);
        } },
        { fold: 'box', on: 'storm', span: [-4.6, -2.2], depth: 1.35, strap: 0.6, height: 1.3, art(a) { waves(a, -4.55, -2.25, 1.15, C.sea, C.white, 0.78, 0.4); } },
        { fold: 'box', on: 'storm', span: [2.2, 4.6], depth: 1.2, strap: 0.6, height: 1.2, art(a) { waves(a, 2.25, 4.55, 1.05, C.sea, C.white, 0.74, 1.3); } },
        { id: 'ark', fold: 'v', z: 0.55, alpha: 58, size: [5.6, 3.0], art(a) {
          ark(a, 0, 0.32, 1.03, false);
          waves(a, -2.6, 2.6, 0.62, C.sea, C.white, 0.66, 0.9);
        } },
        { fold: 'float', on: 'storm', side: -1, at: [-2.2, 2.45], gap: 0.5, sway: 1, area: [-3.4, 1.2, -1.1, 2.75], art(a) {   // big drops on a paper arm
          arm(a, [-2.2, 2.45, -2.9, 2.1, -2.5, 1.55]);
          for (const [x, y, s] of [[-2.5, 1.5, 0.26], [-1.6, 1.9, 0.2], [-3.05, 1.75, 0.18]]) { a.path(C.seaLt, (c) => { c.moveTo(x, y + s * 1.7); c.quadraticCurveTo(x + s, y + s * 0.3, x, y - s * 0.4); c.quadraticCurveTo(x - s, y + s * 0.3, x, y + s * 1.7); }); a.disc(C.white, x - s * 0.3, y + s * 0.2, s * 0.15); }
          a.line(C.navy, 0.04, (c) => { c.moveTo(-2.5, 1.55); c.lineTo(-1.6, 1.95); }, [0.08, 0.1]); a.line(C.navy, 0.04, (c) => { c.moveTo(-2.5, 1.55); c.lineTo(-3.05, 1.8); }, [0.08, 0.1]);
        } },
      ],
    },
    { // ------------------------------------------------------------ 4. the dove, dry land and the rainbow
      words: WORDS[3],
      floor(a) {
        a.box('#d3ebaf', -5.42, -3.02, 10.84, 6.04, 0.45);
        a.disc('#bfe0f0', -1.6, -1.3, 0.8, 0.35, 0.1); a.disc('#bfe0f0', 2.4, 0.9, 0.6, 0.28, -0.2); a.disc('#bfe0f0', -4.2, 1.6, 0.5, 0.22);   // puddles left by the flood
        const r = K.rng(44); for (let i = 0; i < 46; i++) { const x = r.range(-5, 5), y = r.range(-2.7, 2.7), k = r.pick([C.cream, C.yellow, C.pink, C.coral]); for (let q = 0; q < 5; q++) a.disc(k, x + 0.075 * Math.cos(q * 1.257), y + 0.075 * Math.sin(q * 1.257), 0.055); a.disc(C.orange, x, y, 0.035); }
        stepNo(a, 4);
        a.box(C.navy, 0.9, -2.66, 3.1, 0.075, 0.035);                                    // the slot the pull tab runs in
      },
      parts: [
        { fold: 'v', z: -1.55, alpha: 76, size: [9.6, 4.2], slide: (t) => -4.3 * (1 - pulled(t)), art(a) {   // the rainbow, under the page until the tab is pulled
          [C.coral, C.orange, C.yellow, C.green, C.blue, C.indigo, C.violet].forEach((col, i) => a.line(col, 0.215, (c) => c.arc(0, 0.05, 3.85 - i * 0.2, 0, Math.PI)));
          cloud(a, C.white, -3.25, 0.32, 0.85); cloud(a, C.white, 3.25, 0.32, 0.85);
        } },
        { id: 'ararat', fold: 'v', z: -1.0, alpha: 76, size: [9.8, 3.0], art(a) {
          a.disc(C.yellow, 2.9, 1.55, 0.85); a.disc('#fff1a0', 2.9, 1.55, 0.58);
          const peak = (c, x0, xp, hp, x1) => { c.moveTo(x0, -0.1); c.lineTo(xp - 0.12, hp - 0.05); c.quadraticCurveTo(xp, hp + 0.06, xp + 0.12, hp - 0.05); c.lineTo(x1, -0.1); };
          a.path(C.rockDk, (c) => peak(c, -4.9, -3.3, 1.75, -1.6)); a.path(C.rockDk, (c) => peak(c, 1.2, 2.3, 1.6, 4.9));
          const big = (c) => peak(c, -3.0, -0.4, 2.45, 2.4);
          a.path(C.rock, big); a.clip(big, () => a.path(C.white, (c) => { c.moveTo(-1.2, 1.7); c.lineTo(-0.75, 1.86); c.lineTo(-0.45, 1.66); c.lineTo(-0.1, 1.84); c.lineTo(0.35, 1.62); c.lineTo(0.4, 3); c.lineTo(-1.3, 3); }));
          ark(a, -0.4, 2.22, 0.3, true);
          a.ridge(C.leaf, -4.9, 4.9, (x) => 0.62 + 0.22 * Math.cos((x - 1.0) * 0.8)); a.ridge(C.sage, -4.9, 4.9, (x) => 0.32 + 0.1 * Math.cos(x * 1.6));
        } },
        { fold: 'box', on: 'ararat', span: [-4.6, -2.4], depth: 1.35, strap: 0.75, height: 2.0, art(a) {   // an olive tree
          grass(a, -4.55, -2.45, 0.3, C.deep, 23);
          a.path(C.woodDk, (c) => { c.moveTo(-3.65, 0.05); c.quadraticCurveTo(-3.45, 0.6, -3.62, 1.0); c.lineTo(-3.38, 1.0); c.quadraticCurveTo(-3.3, 0.55, -3.35, 0.05); });
          [[-3.95, 1.25, 0.45], [-3.1, 1.3, 0.48], [-3.52, 1.55, 0.52]].forEach(([x, y, r]) => a.disc(C.sage, x, y, r, r * 0.78));
          const r = K.rng(5); for (let i = 0; i < 16; i++) leaf(a, r.range(-4.25, -2.75), r.range(1.0, 1.85), 0.2, r.range(0, 6.3), C.leaf);
          for (let i = 0; i < 9; i++) a.disc(C.deep, r.range(-4.2, -2.8), r.range(1.0, 1.85), 0.05, 0.065);
        } },
        { fold: 'box', on: 'ararat', span: [2.4, 4.6], depth: 1.2, strap: 0.7, height: 1.3, art(a) {
          grass(a, 2.45, 4.55, 0.3, C.deep, 25);
          sheep(a, 3.0, 0.14, 0.82, 1); sheep(a, 3.95, 0.14, 0.9, 1);
          flower(a, 2.7, 0.35, 0.16, 6, C.yellow, C.orange); flower(a, 4.4, 0.33, 0.15, 6, C.pink, C.yellow);
        } },
        { id: 'family', fold: 'v', z: 0.7, alpha: 58, size: [5.0, 2.6], art(a) {
          grass(a, -2.3, 2.3, 0.3, C.deep, 27);
          person(a, -1.1, 0.16, 1.18, { robe: C.blue, trim: C.yellow, hood: C.cream, band: C.coral, beard: true, arms: 'up', face: 1 });
          person(a, 1.1, 0.16, 1.1, { robe: C.coral, trim: C.cream, hood: C.yellow, band: C.orange, sleeve: C.coral, arms: 'wave', face: -1 });
          flower(a, 0.05, 0.42, 0.22, 7, C.yellow, C.orange); flower(a, -2.0, 0.38, 0.17, 6, C.pink, C.yellow); flower(a, 2.0, 0.4, 0.18, 6, C.cream, C.yellow);
        } },
        { fold: 'float', on: 'family', side: -1, at: [-1.62, 2.06], gap: 0.3, sway: 1, area: [-3.15, 1.9, -1.3, 3.55], art(a) {   // the dove brings back an olive leaf
          arm(a, [-1.62, 2.06, -1.75, 2.75, -2.25, 2.78]);
          bird(a, -2.35, 2.82, 0.78, 1, C.white, C.sky, true);
        } },
      ],
    },
  ];

  // ---------------------------------------------------------------- the book's clock (picture and sound both read it)
  const flip = (t, t0) => { const u = (t - t0) / TURN; if (u <= 0) return 0; if (u < 1) return Math.PI * u * u * (2.2 - 1.2 * u); const v = t - t0 - TURN; return Math.PI - 0.034 * Math.abs(Math.sin(v * 11)) * Math.exp(-v * 6); };
  const landed = (s) => TURNS[s] + TURN;

  window.NOAH = { TURNS, TURN, PULL, DURATION, VO, LANG, landed };
  window.NOAH_STYLE = registerStyle({
    id: 'paper-pop-up-noah',
    name: 'Paper Pop-Up',
    family: 'Material worlds',
    look: 'A pop-up book open on a wooden table in lamplight. Every scene is built from flat die-cut card: printed in a few flat colours, creased down the middle, standing in layers on real fold mechanisms, with a pale core showing on every cut edge.',
    motion: 'Only the pages move. As a page turns, the scene on the old spread is pressed flat under it and the next one is pulled up out of the gutter by its own folds, layer after layer; pieces on paper arms tremble when the page lands. A pull tab slides out to change one thing on the last spread.',
    light: 'One warm desk lamp from the upper left with soft-edged shadows, so each layer throws a shadow on the one behind and the two wings of every fold take different light; a faint cool rim from behind; the table falls off into the dark.',
    materials: 'Thick uncoated card with visible fibre and a slight cockle, flat matt ink with a little grain, bare cream card on cut edges and as a thin margin around each shape, cloth-covered boards, dark oiled wood.',
    camera: 'A long lens looking down the gutter from about twenty-five degrees up, close enough that the spread fills the frame. One slow drift from left to right that breathes out a little for each page turn and ends in a gentle push; shallow focus on the middle layers.',
    post: 'Real depth of field, motion blur and area-light shadows from the accumulation renderer; neutral tone mapping so the inks stay true, a soft vignette, very fine grain.',
    topic: 'Noah’s ark for Aviva Kids: Noah builds the ark, the animals come two by two, rain for forty days, the dove and God’s rainbow promise',
    duration: DURATION,
    fonts: ['700 100px "Fraunces"'],
    render: { samples: 56, shutter: 0.5, tone: 'neutral', exposure: 0.9, saturation: 1.1, bloom: 0.12, bloomThreshold: 1.1, vignette: 0.42, grain: 0.014, fov: 26, background: '#050403' },

    build(S) {
      const { THREE, K, scene, camera } = S;
      S.renderer.localClippingEnabled = true;
      const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
      const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const unit = (a) => mul(a, 1 / Math.hypot(a[0], a[1], a[2])), rad = (d) => d * Math.PI / 180;

      // ------------------------------------------------------------ 1. paper
      const CARD_T = 0.03, LEAF_T = 0.045, PX = 150;
      const fibre = K.canvasTex(1024, 1024, (ctx, w, h) => {
        const n = K.noise(3), r = K.rng(8), im = ctx.createImageData(w, h);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = 128 + 70 * n.fbm(x * 0.006, y * 0.006, 0, 2) + 34 * n.fbm(x * 0.05, y * 0.05, 3, 3) + 14 * (K.hash(x, y) - 0.5); im.data.set([v, v, v, 255], (y * w + x) * 4); }
        ctx.putImageData(im, 0, 0); ctx.lineCap = 'round';
        for (let i = 0; i < 5200; i++) { const x = r.range(0, w), y = r.range(0, h), q = r.range(0, 6.3), len = r.range(8, 34); ctx.strokeStyle = `rgba(255,255,255,${r.range(0.05, 0.3)})`; ctx.lineWidth = r.range(0.8, 1.8); ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(q + 0.6) * len * 0.5, y + Math.sin(q + 0.6) * len * 0.5, x + Math.cos(q) * len, y + Math.sin(q) * len); ctx.stroke(); }
      }, { data: true });
      fibre.wrapS = fibre.wrapT = THREE.RepeatWrapping;
      const bumpFor = (w, h) => { const b = fibre.clone(); b.repeat.set(w / 3.2, h / 3.2); b.needsUpdate = true; return b; };
      const speck = document.createElement('canvas'); speck.width = speck.height = 256;
      { const x = speck.getContext('2d'), im = x.createImageData(256, 256), r = K.rng(2); for (let i = 0; i < 65536; i++) { const v = 255 - 30 * Math.pow(r(), 3) - (r.chance(0.012) ? 60 : 0); im.data.set([v, v, v * 0.985, 255], i * 4); } x.putImageData(im, 0, 0); }
      const grain = (ctx, w, h) => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = ctx.createPattern(speck, 'repeat'); ctx.fillRect(0, 0, w, h); ctx.globalCompositeOperation = 'source-over'; };
      const paper = (map, w, h) => new THREE.MeshStandardMaterial({ map, bumpMap: bumpFor(w, h), bumpScale: 0.45, roughness: 0.93, metalness: 0 });
      const core = new THREE.MeshStandardMaterial({ color: '#fbf5e6', roughness: 0.95 });

      const pen = (ctx, back) => {
        const a = {
          ctx, back,
          path(col, fn) { ctx.fillStyle = col; ctx.beginPath(); fn(ctx); ctx.fill(); return a; },
          disc(col, x, y, rx, ry = rx, rot = 0) { return a.path(col, (c) => c.ellipse(x, y, rx, ry, rot, 0, 7)); },
          box(col, x, y, w, h, r = 0) { return a.path(col, (c) => c.roundRect(x, y, w, h, r)); },
          line(col, w, fn, dash) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.setLineDash(dash || []); ctx.beginPath(); fn(ctx); ctx.stroke(); ctx.setLineDash([]); return a; },
          ridge(col, x0, x1, top, y0 = -0.1) { return a.path(col, (c) => { c.moveTo(x0, y0); for (let x = x0; x <= x1 + 1e-6; x += 0.1) c.lineTo(x, top(x)); c.lineTo(x1, y0); }); },
          clip(fn, inside) { ctx.save(); ctx.beginPath(); fn(ctx); ctx.clip(); inside(); ctx.restore(); return a; },
          text(str, x, y, size, col, align = 'center') { if (a.back) return a; ctx.save(); ctx.translate(x, y); ctx.scale(size / 100, -size / 100); ctx.font = '700 100px "Fraunces"'; ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = col; ctx.fillText(str, 0, 0); ctx.restore(); return a; },
        };
        return a;
      };
      const ruler = document.createElement('canvas').getContext('2d'); ruler.font = '700 100px "Fraunces"';
      const widthOf = (str, size) => ruler.measureText(str).width * size / 100;

      // ------------------------------------------------------------ 2. the die-cutter
      function trace(f, w, h, level, i0, i1) {
        const at = (i, j) => (i < i0 || i > i1 || j < 0 || j >= h ? 0 : f[j * w + i]), EW = w + 3;
        const id = (i, j, upright) => ((j + 1) * EW + i + 1) * 2 + upright, next = new Map(), where = new Map();
        const SEG = [[], [3, 2], [2, 1], [3, 1], [1, 0], [3, 2, 1, 0], [2, 0], [3, 0], [0, 3], [0, 2], [0, 3, 2, 1], [0, 1], [1, 3], [1, 2], [2, 3], []];
        for (let j = -1; j < h; j++) for (let i = Math.max(-1, i0 - 1); i <= Math.min(w - 1, i1); i++) {
          const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1), seg = SEG[(a >= level ? 8 : 0) | (b >= level ? 4 : 0) | (c >= level ? 2 : 0) | (d >= level ? 1 : 0)];
          if (!seg.length) continue;
          const ids = [id(i, j, 0), id(i + 1, j, 1), id(i, j + 1, 0), id(i, j, 1)];
          const pts = [[i + (level - a) / (b - a), j], [i + 1, j + (level - b) / (c - b)], [i + (level - d) / (c - d), j + 1], [i, j + (level - a) / (d - a)]];
          for (let k = 0; k < seg.length; k += 2) { next.set(ids[seg[k]], ids[seg[k + 1]]); where.set(ids[seg[k]], pts[seg[k]]); where.set(ids[seg[k + 1]], pts[seg[k + 1]]); }
        }
        const loops = [];
        while (next.size) { const start = next.keys().next().value, loop = []; let k = start; do { loop.push(where.get(k)); const n = next.get(k); next.delete(k); k = n; } while (k !== start && k !== undefined); loops.push(loop); }
        return loops;
      }
      function simplify(pts, tol) {
        const n = pts.length; if (n < 8) return pts;
        let far = 0, fd = 0; for (let i = 1; i < n; i++) { const d = (pts[i][0] - pts[0][0]) ** 2 + (pts[i][1] - pts[0][1]) ** 2; if (d > fd) { fd = d; far = i; } }
        const keep = new Uint8Array(n + 1), P = (i) => pts[i % n], stack = [[0, far], [far, n]]; keep[0] = keep[far] = 1;
        while (stack.length) {
          const [i0, i1] = stack.pop(), a = P(i0), b = P(i1), dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1e-9; let m = -1, md = tol;
          for (let i = i0 + 1; i < i1; i++) { const p = P(i), d = Math.abs((p[0] - a[0]) * dy - (p[1] - a[1]) * dx) / len; if (d > md) { md = d; m = i; } }
          if (m > 0) { keep[m] = 1; stack.push([i0, m], [m, i1]); }
        }
        return pts.filter((_, i) => keep[i]);
      }
      const areaOf = (l) => { let s = 0; for (let i = 0; i < l.length; i++) { const p = l[i], q = l[(i + 1) % l.length]; s += p[0] * q[1] - q[0] * p[1]; } return s / 2; };
      const inside = (p, l) => { let c = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) if ((l[i][1] > p[1]) !== (l[j][1] > p[1]) && p[0] < (l[j][0] - l[i][0]) * (p[1] - l[i][1]) / (l[j][1] - l[i][1]) + l[i][0]) c = !c; return c; };

      const MARGIN = 0.045;
      function dieCut(x0, y0, w, h, draw) {
        const cw = Math.ceil(w * PX / 4) * 4, ch = Math.ceil(h * PX / 2) * 2, mw = cw / 2, mh = ch / 2; w = cw / PX; h = ch / PX;
        const art = document.createElement('canvas'); art.width = cw; art.height = ch;
        const ctx = art.getContext('2d'); ctx.setTransform(PX, 0, 0, -PX, -x0 * PX, (y0 + h) * PX); draw(pen(ctx));
        const soft = document.createElement('canvas'); soft.width = mw; soft.height = mh;
        const sx = soft.getContext('2d', { willReadFrequently: true }); sx.filter = `blur(${(MARGIN * PX / 2 / 0.84).toFixed(2)}px)`; sx.drawImage(art, 0, 0, mw, mh);
        const px = sx.getImageData(0, 0, mw, mh).data, f = new Float32Array(mw * mh); for (let i = 0; i < f.length; i++) f[i] = px[i * 4 + 3] / 255;
        const print = (back) => K.canvasTex(cw, ch, (c) => { c.fillStyle = C.card; c.fillRect(0, 0, cw, ch); if (back) { c.setTransform(PX, 0, 0, -PX, -x0 * PX, (y0 + h) * PX); draw(pen(c, true)); } else c.drawImage(art, 0, 0); grain(c, cw, ch); });
        const tex = print(false), rear = print(true);
        const mid = Math.round(-x0 * PX / 2);
        const outline = (side) => {
          const loops = trace(f, mw, mh, 0.2, side > 0 ? mid : 0, side < 0 ? mid - 1 : mw - 1)
            .map((l) => simplify(l.map(([i, j]) => { const x = x0 + (2 * i + 1) / PX; return [side && Math.abs(x) < 2.4 / PX ? 0 : x, y0 + h - (2 * j + 1) / PX]; }), 0.004))
            .filter((l) => l.length > 2 && Math.abs(areaOf(l)) > 0.004);
          const sign = Math.sign(areaOf(loops.reduce((a, b) => (Math.abs(areaOf(b)) > Math.abs(areaOf(a)) ? b : a), loops[0])));
          const solid = loops.filter((l) => Math.sign(areaOf(l)) === sign).map((l) => ({ l, shape: new THREE.Shape(l.map((p) => new THREE.Vector2(p[0], p[1]))) }));
          loops.filter((l) => Math.sign(areaOf(l)) !== sign).forEach((hole) => { const o = solid.find((s) => inside(hole[0], s.l)); if (o) o.shape.holes.push(new THREE.Path(hole.map((p) => new THREE.Vector2(p[0], p[1])))); });
          return solid.map((s) => s.shape);
        };
        return { tex, rear, outline, x0, y0, w, h };
      }
      let cards = 1;
      function card(cut, side, parent) {
        const g = new THREE.ExtrudeGeometry(cut.outline(side), { depth: CARD_T, bevelEnabled: false }); g.translate(0, 0, -CARD_T / 2);
        const p = g.attributes.position, uv = g.attributes.uv, nm = g.attributes.normal, r = K.rng(cards++), bx = r.range(-0.05, 0.05), by = r.range(0.03, 0.08) * r.sign();
        for (let i = 0; i < p.count; i++) {
          const x = p.getX(i), y = p.getY(i), z = nm.getZ(i); uv.setXY(i, (x - cut.x0) / cut.w, (y - cut.y0) / cut.h);
          if (Math.abs(z) > 0.9) { const k = 1 / Math.hypot(1, bx * x, by * (y - 1)); nm.setXYZ(i, -bx * x * k * z, -by * (y - 1) * k * z, z * k); }
        }
        const all = g.groups.slice(); g.clearGroups();
        all.forEach((q) => { if (q.materialIndex) g.addGroup(q.start, q.count, 1); else { g.addGroup(q.start, q.count / 2, 2); g.addGroup(q.start + q.count / 2, q.count / 2, 0); } });
        const m = new THREE.Mesh(g, [paper(cut.tex, cut.w, cut.h), core, paper(cut.rear, cut.w, cut.h)]); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; m.frustumCulled = false; parent.add(m);
        return m;
      }
      const seat = (m, X, Y, O) => { const Z = cross(X, Y); m.matrix.set(X[0], Y[0], Z[0], O[0], X[1], Y[1], Z[1], O[1], X[2], Y[2], Z[2], O[2], 0, 0, 0, 1); m.matrixWorldNeedsUpdate = true; };

      // ------------------------------------------------------------ 3. the fold mechanisms
      function hinge(aL, aR) {
        const psi = (Math.PI - aL + aR) / 2, a = Math.min((aL + aR) / 2, Math.PI / 2 - 0.004), s = Math.sin(a), c = Math.cos(a);
        const b = [Math.cos(psi), Math.sin(psi), 0], x = [Math.sin(psi), -Math.cos(psi), 0];
        return { a, b, dL: add(mul(x, -c), b, s), dR: add(mul(x, c), b, s), nL: add(mul(x, s), b, c), nR: add(mul(x, -s), b, c) };
      }
      function solveV(h, alpha, beta, point) {
        const sa = Math.sin(alpha), ca = Math.cos(alpha), A = sa * Math.sin(h.a), g = Math.atan2(A, ca) + Math.acos(K.clamp(Math.cos(beta) / Math.hypot(A, ca), -1, 1));
        const c = [h.b[0] * Math.sin(g), h.b[1] * Math.sin(g), point * Math.cos(g)], out = (d) => { const gl = [d[0] * sa, d[1] * sa, point * ca]; return unit(add(gl, c, -dot(gl, c))); };
        return { c, uL: out(h.dL), uR: out(h.dR) };
      }
      const MAKE = {
        v(o, byId, group) {
          const cut = dieCut(-o.size[0] / 2, -0.1, o.size[0], o.size[1] + 0.25, o.art), L = card(cut, -1, group), R = card(cut, 1, group);
          const slit = o.slide ? [new THREE.Plane(), new THREE.Plane()] : null;
          if (slit) [L, R].forEach((m, i) => m.material.forEach((mt, k) => { if (k) m.material[k] = mt = mt.clone(); mt.clippingPlanes = [slit[i]]; mt.clipShadows = true; }));
          const part = { o, meshes: [L, R], pose(h, t) {
            const v = solveV(h, rad(o.alpha), rad(o.beta || 90), o.point === 'back' ? 1 : -1), up = o.slide ? o.slide(t) : 0, O = [v.c[0] * up, v.c[1] * up, o.z + v.c[2] * up];
            part.wing = { '-1': { X: mul(v.uL, -1), Y: v.c, O, n: h.nL }, 1: { X: v.uR, Y: v.c, O, n: h.nR } };
            seat(L, part.wing[-1].X, v.c, O); seat(R, v.uR, v.c, O);
            if (slit) { slit[0].normal.set(...h.nL); slit[1].normal.set(...h.nR); slit[0].constant = slit[1].constant = -LEAF_T / 2; }
          } };
          return part;
        },
        box(o, byId, group) {
          const side = o.span[0] < 0 ? -1 : 1, cut = dieCut(o.span[0], -0.1, o.span[1] - o.span[0], o.height + 0.25, o.art), front = card(cut, 0, group);
          const g = new THREE.BoxGeometry(0.5, o.depth, CARD_T); g.translate((o.span[0] + o.span[1]) / 2, o.depth / 2, 0);
          const strap = new THREE.Mesh(g, core); strap.castShadow = strap.receiveShadow = true; strap.matrixAutoUpdate = false; group.add(strap);
          return { o, meshes: [front, strap], pose() {
            const w = byId[o.on].wing[side], out = cross(w.X, w.n), O = add(w.O, out, o.depth);
            seat(front, w.X, w.Y, O); seat(strap, w.X, mul(out, -1), add(O, w.Y, o.strap));
          } };
        },
        float(o, byId, group, s) {
          const [x0, y0, x1, y1] = o.area, cut = dieCut(x0, y0, x1 - x0, y1 - y0, o.art), m = card(cut, 0, group);
          return { o, meshes: [m], pose(h, t) {
            const w = byId[o.on].wing[o.side], lift = o.gap * Math.max(0, dot(w.Y, w.n)) + CARD_T * K.clamp((Math.PI / 2 - h.a) * 8), dt = t - landed(s);
            const q = dt > 0 ? 0.085 * (o.sway || 0) * Math.sin(dt * 21) * Math.exp(-dt * 2.4) : 0, X = add(mul(w.X, Math.cos(q)), w.Y, Math.sin(q)), Y = add(mul(w.Y, Math.cos(q)), w.X, -Math.sin(q));
            let O = add(add(w.O, w.X, o.at[0]), w.Y, o.at[1]); O = add(add(O, X, -o.at[0]), Y, -o.at[1]);
            seat(m, X, Y, add(O, cross(w.X, w.Y), lift));
          } };
        },
      };
      const ribbon = ([left, right]) => {
        const em = Math.min(0.76, 0.76 * 3.5 / Math.max(widthOf(left, 0.76), widthOf(right, 0.76))), gap = 0.2, H = 1.0, xl = -(gap + widthOf(left, em) + 0.3), xr = gap + widthOf(right, em) + 0.3, tail = 0.42;
        return { fold: 'v', z: 1.95, alpha: 78, size: [2 * (Math.max(-xl, xr) + tail) + 0.1, H], art(a) {
          a.path(C.cream, (c) => { c.moveTo(xl - tail, -0.1); c.lineTo(xl - tail + 0.26, H / 2 - 0.05); c.lineTo(xl - tail, H); c.lineTo(xr + tail, H); c.lineTo(xr + tail - 0.26, H / 2 - 0.05); c.lineTo(xr + tail, -0.1); });
          a.box(C.coral, xl - tail + 0.32, H - 0.15, xr - xl + 2 * tail - 0.64, 0.055); a.box(C.coral, xl - tail + 0.32, 0.06, xr - xl + 2 * tail - 0.64, 0.055);
          a.text(left, -gap, 0.27, em, C.navy, 'right'); a.text(right, gap, 0.27, em, C.navy, 'left');
        } };
      };
      const spreads = SPREADS.map((sp, s) => {
        const group = new THREE.Group(), byId = {}; scene.add(group);
        const parts = [...sp.parts, ribbon(sp.words)].map((o) => { const p = MAKE[o.fold](o, byId, group, s); if (o.id) byId[o.id] = p; return p; });
        return { group, parts };
      });
      const corner = new THREE.Vector3();
      spreads.forEach((sp, s) => {
        const h = hinge(0, Math.PI - 0.02); sp.parts.forEach((p) => p.pose(h, 99));
        sp.parts.forEach((p, i) => { let over = 0; p.meshes.forEach((m) => { const q = m.geometry.attributes.position; for (let k = 0; k < q.count; k += 3) { corner.fromBufferAttribute(q, k).applyMatrix4(m.matrix); over = Math.max(over, -corner.x - PAGE_W, Math.abs(corner.z) - PAGE_D / 2); } }); if (over > 0.02 && !p.o.slide) console.error(`pop-up: piece ${i} of spread ${s + 1} (${p.o.id || p.o.fold}) sticks ${over.toFixed(2)} out of the closed book`); });
      });

      // ------------------------------------------------------------ 4. the book
      const FPX = 128, book = new THREE.Group(); scene.add(book);
      const printed = (side, draw) => K.canvasTex(Math.round(PAGE_W * FPX), Math.round(PAGE_D * FPX), (ctx, w, h) => {
        ctx.fillStyle = C.card; ctx.fillRect(0, 0, w, h); ctx.setTransform(FPX, 0, 0, -FPX, side < 0 ? PAGE_W * FPX : 0, PAGE_D / 2 * FPX); draw(pen(ctx));
        ctx.setTransform(1, 0, 0, 1, 0, 0); const g = ctx.createLinearGradient(side < 0 ? w : 0, 0, side < 0 ? w - 60 : 60, 0); g.addColorStop(0, 'rgba(70,50,30,0.3)'); g.addColorStop(1, 'rgba(70,50,30,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        grain(ctx, w, h);
      });
      const endpaper = (a) => { a.box(C.yellow, -5.7, -3.3, 11.4, 6.6); for (let i = -12; i <= 12; i++) for (let j = -6; j <= 6; j++) { const x = i * 0.5, y = j * 0.55 + (i & 1 ? 0.275 : 0); a.line('#fff1a0', 0.06, (c) => c.arc(x, y - 0.08, 0.16, 0, Math.PI)); } };
      const face = (side, draw, back) => { const t = printed(side, draw); if (back) { t.center.set(0.5, 0.5); t.rotation = Math.PI; } return paper(t, PAGE_W, PAGE_D); };
      const leaves = TURNS.map((_, j) => {
        const g = new THREE.BoxGeometry(PAGE_W, LEAF_T, PAGE_D); g.translate(PAGE_W / 2, 0, 0);
        const m = new THREE.Mesh(g, [core, core, face(1, j ? SPREADS[j - 1].floor : endpaper), face(-1, SPREADS[j].floor, true), core, core]);
        m.castShadow = m.receiveShadow = true; book.add(m); return m;
      });
      const BLOCK_H = 0.3, TABLE_Y = -BLOCK_H - 0.06;
      const edges = new THREE.MeshStandardMaterial({ roughness: 0.95, map: K.canvasTex(32, 256, (ctx, w, h) => { ctx.fillStyle = '#f4ecda'; ctx.fillRect(0, 0, w, h); for (let k = 0; k < 7; k++) { ctx.fillStyle = k % 2 ? 'rgba(120,96,60,0.5)' : 'rgba(150,126,90,0.35)'; ctx.fillRect(0, (k + 0.5) * h / 7, w, 2.5); } }) });
      const block = (side, top) => { const g = new THREE.BoxGeometry(PAGE_W, BLOCK_H, PAGE_D); g.translate(side * PAGE_W / 2, -BLOCK_H / 2, 0); const m = new THREE.Mesh(g, [edges, edges, top, edges, edges, edges]); m.castShadow = m.receiveShadow = true; book.add(m); return m; };
      const blockL = block(-1, face(-1, endpaper)), blockR = block(1, face(1, SPREADS[SPREADS.length - 1].floor));
      const cloth = new THREE.MeshStandardMaterial({ color: '#25336e', roughness: 0.82, bumpScale: 2.5, bumpMap: K.canvasTex(256, 256, (ctx) => { ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, 256, 256); for (let i = 0; i < 256; i += 4) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(i, 0, 2, 256); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(0, i, 256, 2); } }, { data: true, repeat: [14, 9] }) });
      for (const side of [-1, 1]) { const b = new THREE.Mesh(K.roundedBox(PAGE_W + 0.22, 0.07, PAGE_D + 0.44, 0.025, 3), cloth); b.position.set(side * (PAGE_W / 2 + 0.17), TABLE_Y + 0.035, 0); b.castShadow = b.receiveShadow = true; book.add(b); }
      const spine = new THREE.Mesh(K.roundedBox(0.5, 0.05, PAGE_D + 0.44, 0.02, 2), cloth); spine.position.set(0, TABLE_Y + 0.025, 0); spine.receiveShadow = true; book.add(spine);
      const TAB = { x: [1.4, 3.1], z: 2.62 }, grip = dieCut(-0.6, -0.32, 1.2, 0.64, (a) => { a.box(C.coral, -0.52, -0.25, 1.04, 0.5, 0.16); for (const x of [-0.24, 0.06]) a.line(C.cream, 0.09, (c) => { c.moveTo(x, 0.12); c.lineTo(x + 0.16, 0); c.lineTo(x, -0.12); }); });
      const tab = card(grip, 0, blockR); tab.rotation.x = -Math.PI / 2; tab.matrixAutoUpdate = true;

      // ------------------------------------------------------------ 5. the table and the lamp
      const wood = K.canvasTex(1024, 1024, (ctx, w, h) => {
        const n = K.noise(12), r = K.rng(6), im = ctx.createImageData(w, h);
        for (let y = 0; y < h; y++) { const plank = Math.floor(y / 128), tone = 0.82 + 0.3 * K.hash(plank, 3); for (let x = 0; x < w; x++) { const v = K.clamp(0.5 + 1.25 * n.fbm(x * 0.0016 + plank * 9, y * 0.035, plank, 4) + 0.12 * n.n2(x * 0.02, y * 0.7)) * tone; im.data.set([40 + 78 * v, 23 + 46 * v, 12 + 24 * v, 255], (y * w + x) * 4); } }
        ctx.putImageData(im, 0, 0);
        for (let i = 0; i < 2200; i++) { ctx.fillStyle = `rgba(12,6,2,${r.range(0.1, 0.4)})`; ctx.fillRect(r.range(0, w), r.range(0, h), r.range(6, 40), 1); }
        for (let p = 0; p < 8; p++) { ctx.fillStyle = 'rgba(8,4,2,0.75)'; ctx.fillRect(0, p * 128, w, 2); }
      }, { repeat: [5, 5] });
      const table = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ map: wood, bumpMap: wood, bumpScale: 1.2, roughness: 0.58 }));
      table.rotation.x = -Math.PI / 2; table.position.y = TABLE_Y; table.receiveShadow = true; scene.add(table);
      const bits = K.rng(31), inks = [C.coral, C.yellow, C.blue, C.cream, C.leaf];
      [[-7.2, 2.6], [-6.7, 3.6], [6.9, 3.1], [7.5, 1.6], [6.6, -3.6], [-7.0, -2.9], [-3.2, 4.4], [2.2, 4.3], [-6.5, -4.6], [4.2, -4.7]].forEach(([x, z], i) => {
        const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(bits.range(0.5, 1.3), bits.range(-0.1, 0.2)); sh.lineTo(bits.range(0.2, 0.9), bits.range(0.35, 0.8)); if (i % 2) sh.lineTo(bits.range(-0.2, 0.1), bits.range(0.4, 0.7));
        const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: CARD_T, bevelEnabled: false }), [new THREE.MeshStandardMaterial({ color: inks[i % inks.length], roughness: 0.93 }), core]);
        m.rotation.set(-Math.PI / 2, 0, bits.range(0, 6.3)); m.position.set(x, TABLE_Y + 0.002, z); m.castShadow = m.receiveShadow = true; scene.add(m);
      });
      const glaze = new THREE.MeshStandardMaterial({ color: '#c94f4f', roughness: 0.3 }), mug = new THREE.Group(); mug.position.set(-6.9, TABLE_Y, -6.2); scene.add(mug);
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.85, 2.0, 40), glaze); cup.position.y = 1.0; const ear = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.13, 12, 32), glaze); ear.position.set(1.05, 1.0, 0.3); ear.rotation.y = -0.3; mug.add(cup, ear); mug.traverse((m) => { m.castShadow = m.receiveShadow = true; });
      const pencil = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 5.2, 6), new THREE.MeshStandardMaterial({ color: '#e8b923', roughness: 0.45 })); pencil.rotation.set(Math.PI / 2, 0, 1.25); pencil.position.set(6.6, TABLE_Y + 0.1, -5.4); pencil.castShadow = pencil.receiveShadow = true; scene.add(pencil);

      K.env(S, { top: '#2a2119', horizon: '#3d3024', bottom: '#6b5740', intensity: 1.0, panels: [{ pos: [9, 11, 7], size: [7, 7], color: '#ffd9a6', power: 3 }, { pos: [-12, 6, -9], size: [6, 8], color: '#8fa8ff', power: 1.1 }] });
      K.spot(S, { pos: [4.5, 9.5, 11], target: [-0.2, 0.8, 0], color: '#ffe9d0', power: 1250, angle: 0.62, penumbra: 0.85, soft: 1.3, mapSize: 4096 });
      K.spot(S, { pos: [-8, 5.5, -10], target: [0, 1, 0], color: '#c2d0ff', power: 150, angle: 0.5, penumbra: 1, shadow: false });
      K.skyLight(S, { color: '#ffe8d2', power: 1.1, size: 9, center: [0, 0, 0] });

      // ------------------------------------------------------------ 6. camera: one slow drift across the four spreads
      const cam = {
        pos: K.path([[0, [-1.6, 6.0, 11.5]], [3.3, [-1.25, 5.85, 11.2]], [TURNS[1], [-0.95, 6.0, 11.4]], [TURNS[1] + 0.75, [-0.7, 6.4, 12.0]], [11.0, [-0.45, 5.9, 11.3]], [TURNS[2], [-0.2, 6.0, 11.4]], [TURNS[2] + 0.75, [0.1, 6.4, 12.0]], [18.8, [0.3, 5.9, 11.4]], [TURNS[3], [0.5, 6.0, 11.6]], [TURNS[3] + 0.8, [0.75, 6.35, 12.3]], [PULL[0], [0.85, 6.1, 12.1]], [PULL[1] + 0.4, [1.0, 6.0, 12.7]], [STORY_END, [1.15, 5.75, 12.15]]]),
        aim: K.path([[0, [-0.2, 1.05, 0.3]], [TURNS[1], [-0.1, 1.1, 0.3]], [TURNS[2], [0, 1.1, 0.3]], [TURNS[3], [0.05, 1.15, 0.25]], [PULL[0], [0.08, 1.22, 0.15]], [PULL[1] + 0.4, [0.1, 1.6, -0.1]], [STORY_END, [0.12, 1.62, -0.1]]]),
        // the sign-off: from rest at the end of the story, ease back and up so the logo fits over the book, then a slow push
        pos2: K.path([[STORY_END + 0.15, [1.15, 5.75, 12.15]], [LOGO + 0.9, [0.4, 8.9, 18.6]], [DURATION, [0.3, 8.75, 17.7]]]),
        aim2: K.path([[STORY_END + 0.15, [0.12, 1.62, -0.1]], [LOGO + 0.9, [0.2, 4.45, -2.6]], [DURATION, [0.2, 4.55, -2.8]]]),
      };

      // ------------------------------------------------------------ 7. the Aviva Kids sign-off: the ministry's logo, die-cut as one more paper card on a stick
      const LOGO_W = 7.0, img = window.AVIVA_LOGO, LOGO_H = img ? LOGO_W * img.height / img.width : 3.9, POLE = 4.7, LOGO_Z = -4.6;
      // a small stage light for the sign, dark (power 0) for the whole story so the story frames stay exactly as they were
      const signLamp = K.spot(S, { pos: [0.6, 8.2, 6.5], target: [0.2, 6.6, -4.6], color: '#fff1dc', power: 0, angle: 0.36, penumbra: 1, shadow: false });
      const sign = new THREE.Group(); sign.position.set(0.2, TABLE_Y, LOGO_Z); sign.visible = false; scene.add(sign);
      const logoCut = dieCut(-LOGO_W / 2 - 0.15, -0.15, LOGO_W + 0.3, LOGO_H + 0.3, (a) => {
        if (!img) { a.box(C.coral, -LOGO_W / 2, 0, LOGO_W, LOGO_H, 0.4); return; }
        if (a.back) return;
        a.ctx.save(); a.ctx.translate(-LOGO_W / 2, LOGO_H); a.ctx.scale(LOGO_W / img.width, -LOGO_H / img.height); a.ctx.drawImage(img, 0, 0); a.ctx.restore();
      });
      const logo = card(logoCut, 0, sign); seat(logo, [1, 0, 0], [0, 1, 0], [0, POLE, 0]);
      const stickG = new THREE.BoxGeometry(0.32, POLE + 0.6, CARD_T * 2); stickG.translate(0, (POLE + 0.6) / 2, -CARD_T * 1.6);
      const stick = new THREE.Mesh(stickG, new THREE.MeshStandardMaterial({ color: C.coral, roughness: 0.9 })); stick.castShadow = stick.receiveShadow = true; sign.add(stick);
      // paper confetti: small die-cut bits thrown up from behind the logo when it lands, fluttering down onto the table
      const conf = K.rng(77), confInk = [C.coral, C.yellow, C.blue, C.leaf, C.pink, C.violet, C.orange], bits2 = [];
      for (let i = 0; i < 46; i++) {
        const shape = new THREE.Shape(), sz = conf.range(0.12, 0.22);
        if (i % 3 === 0) { for (let k = 0; k < 10; k++) { const r = k % 2 ? sz * 0.45 : sz, q = k * Math.PI / 5; k ? shape.lineTo(Math.cos(q) * r, Math.sin(q) * r) : shape.moveTo(r, 0); } }
        else if (i % 3 === 1) { shape.absellipse(0, 0, sz * 0.7, sz * 0.7, 0, Math.PI * 2); }
        else { shape.moveTo(-sz, -sz * 0.45); shape.lineTo(sz, -sz * 0.45); shape.lineTo(sz, sz * 0.45); shape.lineTo(-sz, sz * 0.45); }
        const g = new THREE.ShapeGeometry(shape), m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: confInk[i % confInk.length], roughness: 0.9, side: THREE.DoubleSide }));
        m.castShadow = true; m.visible = false; scene.add(m);
        const ang = conf.range(-Math.PI, Math.PI), spd = conf.range(2.2, 5.2);
        bits2.push({ m, t0: LOGO + 0.32 + conf.range(0, 0.12), o: [0.2 + conf.range(-1.2, 1.2), TABLE_Y + POLE + LOGO_H * conf.range(0.3, 0.8), LOGO_Z + 0.2], v: [Math.cos(ang) * spd * 0.9, conf.range(2.4, 5.0), conf.range(1.5, 4.8)], spin: [conf.range(4, 11) * conf.sign(), conf.range(3, 9) * conf.sign(), conf.range(2, 6)], drag: conf.range(1.3, 2.1) });
      }
      const flyBit = (b, t) => {
        const dt = t - b.t0; if (dt <= 0) return false;
        // air drag: velocity decays to a slow flutter-fall; positions are closed-form so every frame stands alone
        const k = b.drag, e = (1 - Math.exp(-k * dt)) / k, fall = 4.2;
        const x = b.o[0] + b.v[0] * e + 0.25 * Math.sin(dt * 3.1 + b.spin[2]) * Math.min(1, dt); const z = b.o[2] + b.v[2] * e;
        let y = b.o[1] + (b.v[1] + fall / k) * e - fall / k * dt;
        const floor = (Math.abs(x - 0.2) < PAGE_W + 0.3 && Math.abs(z) < PAGE_D / 2 + 0.2) ? 0.05 : TABLE_Y + 0.01;
        const landed = y <= floor; if (landed) y = floor;
        b.m.position.set(x, y, z);
        if (landed) b.m.rotation.set(-Math.PI / 2, 0, b.spin[2]); else b.m.rotation.set(b.spin[0] * dt, b.spin[1] * dt, b.spin[2] * dt * 0.3);
        return true;
      };

      const riseOf = (j, t) => K.seg(t, TURNS[j], TURNS[j] + TURN * 0.5, K.ease.inOut), sinkOf = (j, t) => K.seg(t, TURNS[j] + TURN * 0.6, TURNS[j] + TURN, K.ease.inOut);
      return {
        update(t) {
          const phi = TURNS.map((t0) => flip(t, t0));
          let onRight = 0, onLeft = 0;
          leaves.forEach((m, j) => { let below = 0; for (let i = 0; i < j; i++) below += 1 - riseOf(i, t); for (let i = j + 1; i < leaves.length; i++) below += sinkOf(i, t); m.rotation.z = phi[j]; m.position.y = -LEAF_T * below; onRight += 1 - riseOf(j, t); onLeft += sinkOf(j, t); });
          blockR.position.y = LEAF_T / 2 - LEAF_T * onRight; blockL.position.y = LEAF_T / 2 - LEAF_T * onLeft;
          tab.position.set(K.lerp(TAB.x[0], TAB.x[1], pulled(t)), CARD_T / 2 + 0.004, TAB.z);
          spreads.forEach((sp, s) => {
            const aL = Math.PI - phi[s], aR = s + 1 < phi.length ? phi[s + 1] : 0;
            sp.group.visible = aL + aR < Math.PI - 0.02;
            if (sp.group.visible) { const h = hinge(aL, aR); sp.parts.forEach((p) => p.pose(h, t)); }
          });
          const late = t > STORY_END + 0.15, p = late ? cam.pos2(t) : cam.pos(t), a = late ? cam.aim2(t) : cam.aim(t);
          K.look(camera, p, a);
          if (!late) K.focus(camera, [0, 1.0, 1.35], 0.11);
          else { const f = K.seg(t, STORY_END + 0.15, LOGO + 0.9, K.ease.inOut); K.focus(camera, [0.1 * f, 1.0 + 3.4 * f, 1.35 - 4.6 * f], 0.11 - 0.075 * f); }
          // the sign: springs up from behind the book, twirls once on the way (showing its plain back), overshoots and wobbles on its stick
          const u = t - LOGO; sign.visible = u > 0;
          if (sign.visible) {
            sign.position.y = TABLE_Y - (POLE + LOGO_H + 0.8) * (1 - K.spring(u, 1.3, 0.58));
            sign.rotation.y = 2 * Math.PI * (1 - K.ease.outQuint(K.seg(u, 0, 1.15)));
            sign.rotation.z = u > 0.35 ? 0.09 * Math.sin((u - 0.35) * 9.5) * Math.exp(-(u - 0.35) * 2.2) + 0.012 * Math.sin(u * 1.7) : 0;
          }
          signLamp.intensity = 520 * K.seg(t, STORY_END + 0.2, LOGO + 0.6, K.ease.inOut);
          bits2.forEach((b) => { b.m.visible = flyBit(b, t); });
        },
      };
    },

    sound(k) {
      const D = DURATION;
      k.bed('room', 0, D, { gain: 1.0 });
      k.music('pad', 0, D, { bpm: 76, chords: [['F3', 'A3', 'C4', 'E4'], ['D3', 'F3', 'A3', 'C4'], ['Bb2', 'D3', 'F3', 'A3'], ['C3', 'E3', 'G3', 'Bb3']], gain: 0.45 });
      TURNS.forEach((t0, s) => {
        const hit = landed(s);
        if (t0 > 0) { k.play('paper', t0 + 0.02, { gain: 1.5, dur: 0.5, pan: 0.4 }); k.play('whoosh', t0 + 0.3, { gain: 0.6, dur: 0.8, top: 1500 }); k.play('paper', t0 + 0.5, { gain: 1.0, dur: 0.7 }); }
        k.withMinor(() => { for (let i = 0; i < 7; i++) if (hit - 0.62 + i * 0.085 > 0) k.play('tick', hit - 0.62 + i * 0.085, { gain: 0.45 + 0.06 * i, f: 1900 + i * 260, pan: -0.3 + i * 0.1 }); });   // card creaking upright
        k.play('slap', hit, { gain: 0.6, pan: -0.3 }); k.play('thud', hit, { gain: 0.55, f: 105, pan: -0.3 }); k.play('paper', hit + 0.04, { gain: 0.45, dur: 0.22 });
        k.play('ding', hit + 0.14, { gain: 0.3, f: ['C5', 'E5', 'G5', 'A5'][s] });
      });
      // 1. Noah's hammer on the ark's planks, in time with "Bang, bang, bang!"
      BANGS.forEach((d) => k.play('tock', VO[0] + d, { gain: 0.55, f: 620, pan: -0.35, minor: true }));
      // 2. two by two: soft paired footfalls before the line, and two birds after it
      [0, 0.32].forEach((d, i) => { k.play('thud', landed(1) + 0.1 + d, { gain: 0.3, f: 80, pan: -0.5 + i, minor: true }); k.play('thud', landed(1) + 0.22 + d, { gain: 0.24, f: 90, pan: -0.5 + i, minor: true }); });
      [0.0, 0.15].forEach((d, i) => k.tone(TURNS[2] - 0.35 + d, { f: [[0, 2600 + i * 300], [0.07, 3600 + i * 300]], dur: 0.09, gain: 0.05, pan: 0.45, minor: true }));
      // 3. the storm: rain on the paper (plain noise, so it stays under the narrator), a soft low rumble, water lapping
      k.withMinor(() => {
        const r0 = TURNS[2] + 0.6, r1 = TURNS[3] + 0.9;
        k.noise(r0, { dur: r1 - r0, color: 'pink', filter: 'bandpass', f: 2500, q: 0.4, gain: 0.05, a: 0.5, hold: r1 - r0 - 1.2, bus: 'amb' });
        for (let x = r0 + 0.3; x < r1 - 0.4; x += 0.09) k.noise(x, { dur: 0.01, filter: 'highpass', f: 4000, gain: 0.03 * (0.4 + K.hash(x) * 0.6), bus: 'amb', pan: K.hash(x, 2) * 1.6 - 0.8 });
        k.play('impact', landed(2) + 0.05, { gain: 0.28, f: 55 });
        k.noise(VO[2] + 6.2, { dur: 1.0, color: 'brown', filter: 'lowpass', f: 420, gain: 0.1, a: 0.3, bus: 'amb' });
      });
      // 4. the dove flutters in, the tab is pulled, the rainbow rises
      k.play('paper', landed(3) + 0.05, { gain: 0.5, dur: 0.3, pan: -0.4, minor: true });
      k.play('tape', PULL[0], { gain: 1.3, dur: PULL[1] - PULL[0], pan: 0.4, minor: true }); k.play('paper', PULL[0], { gain: 0.8, dur: 0.8, pan: 0.4, minor: true });
      k.tone(PULL[0] + 0.1, { f: [[0, 'F3'], [PULL[1] - PULL[0] - 0.1, 'F4']], type: 'triangle', dur: PULL[1] - PULL[0], gain: 0.1, a: 0.25, filter: 'lowpass', f2: 900, minor: true });
      k.play('tock', PULL[1], { gain: 0.6, f: 500, pan: 0.4 }); k.play('success', PULL[1] + 0.12, { gain: 0.5, f: 'C6' }); k.play('sparkle', PULL[1] + 0.2, { gain: 0.7, n: 8, minor: true });
      k.play('success', VO[4] + 5.9, { gain: 0.4, f: 'F5' });   // a last chime after the final word, then the picture holds
      // 5. the Aviva Kids sign-off: a whoosh up, a springy boing as the logo lands, a burst of paper confetti, a happy chord
      k.play('whoosh', LOGO - 0.1, { gain: 0.7, dur: 0.55, top: 2600 });
      k.play('jump', LOGO + 0.22, { gain: 0.55 });
      k.tone(LOGO + 0.3, { f: [[0, 'C4'], [0.1, 'G4'], [0.22, 'E4'], [0.34, 'G4'], [0.5, 'F4']], type: 'triangle', dur: 0.55, gain: 0.12 });
      k.play('pop', LOGO + 0.34, { gain: 0.8, f: 700 }); k.play('paper', LOGO + 0.36, { gain: 0.9, dur: 0.6 });
      k.play('sparkle', LOGO + 0.4, { gain: 0.8, n: 14 });
      ['C5', 'E5', 'G5', 'C6'].forEach((f, i) => k.play('ding', LOGO + 0.55 + i * 0.11, { gain: 0.32, f }));
      k.withMinor(() => { for (let i = 0; i < 14; i++) k.play('tick', LOGO + 1.5 + i * 0.13 + 0.05 * K.hash(i, 5), { gain: 0.25, f: 2600 + 900 * K.hash(i, 9), pan: K.hash(i, 3) * 1.4 - 0.7 }); });
      k.play('success', LOGO + 1.6, { gain: 0.45, f: 'C6' });
    },
  });
}
