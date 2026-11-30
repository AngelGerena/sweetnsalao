{
  // ---------------------------------------------------------------- content (Aviva Kids: David and Goliath, 1 Samuel 17)
  // A pop-up book is a list of spreads. Each spread has a printed floor (both pages, seen from above), a few words on
  // a paper ribbon, and paper pieces that stand on real fold mechanisms:
  //   fold 'v'      a V-fold glued across the gutter; z = where its crease meets the gutter, alpha = gutter-to-glue angle
  //                 (alpha may be a function of time: the card leans back as its glue line is pulled flat)
  //   fold 'box'    a cut-out standing `depth` in front of one wing of a V-fold, held by a paper strap
  //   fold 'float'  a piece glued to a wing on a small tab, floating `gap` in front of it; `sway` = tremble on landing,
  //                 `spin(t)` = turns on its tab, `rise(t)` = slides up and down behind a cut-out
  //   slide         (on a 'v') the card comes up through a slit in the page
  //   props         loose paper pieces (armour, stones, the sling stone) placed on a wing, the page or in the air
  // Every piece is drawn flat in world units, y up, x = 0 on the crease, y = 0 on the page.
  // Inks: the Aviva Kids palette (sun yellow #FCE557, cream #FFF6D6, coral #FF6B6B, navy #1B2452) plus story colours.
  const C = {
    card: '#f5ecd9', cream: '#fff6d6', white: '#fffaf0', navy: '#1b2452', coral: '#ff6b6b', coralDk: '#e2504f', pink: '#ffb3a7',
    yellow: '#fce557', gold: '#f3b63a', orange: '#f28a36', wood: '#b9773d', woodDk: '#7c4822', woodLt: '#deaa6e',
    leaf: '#6fae5a', sage: '#a9d08e', deep: '#2f6e55', sky: '#bfe4f2', sea: '#3d95cf', seaDk: '#22608f', seaLt: '#93d2ef',
    storm: '#6b7499', stormDk: '#454e74', grey: '#a6aec0', greyDk: '#7e869b', skin: '#c98a5b', skinDk: '#a86c42',
    blue: '#4b8fe0', green: '#58b85f', indigo: '#5a5fc8', violet: '#9a6fd6', rock: '#a99fb8', rockDk: '#857b97',
    bronze: '#c8913a', bronzeDk: '#8f6224', bronzeLt: '#e6b765', hair: '#5a321a', sand: '#e9d29a', sandDk: '#cfb070', red: '#d9473f',
  };
  const PAGE_W = 5.6, PAGE_D = 6.4;
  // Two languages share one book. window.STORY_LANG = 'en' | 'es' picks the ribbon words and the narration clock.
  const LANG = (typeof window !== 'undefined' && window.STORY_LANG === 'es') ? 'es' : 'en';
  const WORDS = {
    en: [['David the', 'shepherd.'], ['A giant named', 'Goliath.'], ['God will', 'help me!'], ['Five smooth', 'stones.'], ['Down goes', 'the giant!'], ['God is', 'bigger!']],
    es: [['David,', 'el pastor.'], ['Un gigante', 'llamado Goliat.'], ['¡Dios me', 'ayudará!'], ['Cinco piedras', 'lisas.'], ['¡Cayó el', 'gigante!'], ['¡Dios es', 'más grande!']],
  }[LANG];
  const TURN = 1.25, TURNS = [-1.03, 12.1, 26.4, 37.75, 46.7, 59.6];   // the first turn is under way on frame one
  const STORY_END = 71.8;                              // the story itself; everything after it is the Aviva Kids sign-off
  const LOGO = STORY_END + 0.9;                        // the logo springs up from behind the book
  const DURATION = STORY_END + 6.4;
  // the narrator: one line per page, each starting as its page settles
  const VO = [0.45, 13.6, 27.9, 39.25, 48.2, 61.1];
  // moments inside the lines (seconds after the line starts), measured on each language's recording
  const EV = {
    en: { sing: 4.66, lions: 9.7, grow: 3.51, shout: 7.43, afraid: 9.03, armor: 5.23, big: 7.13, stones: 2.24, sling: 3.96, swing: 4.83, whoosh: 6.2, flew: 6.82, fell: 8.02, thud: 9.77, bigger: 3.16 },
    es: { sing: 4.69, lions: 9.0, grow: 3.97, shout: 7.7, afraid: 9.71, armor: 5.49, big: 7.47, stones: 3.03, sling: 4.15, swing: 4.99, whoosh: 6.13, flew: 6.88, fell: 8.13, thud: 9.69, bigger: 2.8 },
  }[LANG];
  const at = (s, k) => VO[s] + EV[k];
  // the giant on page 2 grows out of the page; on page 5 he topples back flat with a bounce
  const grown = (t) => K.seg(t, at(1, 'grow') - 0.15, at(1, 'grow') + 0.9, (u) => K.ease.outBack(u, 1.4));
  const HIT = at(4, 'flew') + 0.45;
  const fallen = (t) => { const f = K.seg(t, at(4, 'fell') + 0.2, at(4, 'thud'), K.ease.in); const d = t - at(4, 'thud'); return f - (d > 0 ? 0.07 * Math.abs(Math.sin(d * 9)) * Math.exp(-d * 4.5) : 0); };
  const lifted = (t) => K.seg(t, VO[5] + 0.15, VO[5] + 1.35, (u) => K.ease.outBack(u, 1.2));

  // ---- small printed motifs
  const flower = (a, x, y, r, n, col, mid) => { for (let k = 0; k < n; k++) { const q = (k + 0.25) / n * 6.2832; a.disc(col, x + Math.cos(q) * r * 0.58, y + Math.sin(q) * r * 0.58, r * 0.45, r * 0.25, q); } a.disc(mid, x, y, r * 0.36); };
  const leaf = (a, x, y, len, q, col = C.leaf) => a.path(col, (c) => { const ex = x + Math.cos(q) * len, ey = y + Math.sin(q) * len; c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(q + 0.7) * len * 0.62, y + Math.sin(q + 0.7) * len * 0.62, ex, ey); c.quadraticCurveTo(x + Math.cos(q - 0.7) * len * 0.62, y + Math.sin(q - 0.7) * len * 0.62, x, y); });
  const grass = (a, x0, x1, h, col, seed) => a.path(col, (c) => { const r = K.rng(seed); c.moveTo(x0, -0.1); for (let x = x0; x < x1 - 0.05;) { const w = r.range(0.13, 0.24); c.lineTo(x + w * r.range(0.2, 0.8), h * r.range(0.75, 1.5)); x += w; c.lineTo(Math.min(x, x1), h * 0.5); } c.lineTo(x1, -0.1); });
  const cloud = (a, col, x, y, s) => { a.box(col, x - 0.95 * s, y - 0.3 * s, 1.9 * s, 0.5 * s, 0.25 * s); a.disc(col, x - 0.52 * s, y + 0.05 * s, 0.4 * s); a.disc(col, x + 0.05 * s, y + 0.25 * s, 0.52 * s); a.disc(col, x + 0.6 * s, y + 0.02 * s, 0.38 * s); };
  const cypress = (a, x, y, h, col = C.deep) => { a.box(C.woodDk, x - 0.05, y - 0.05, 0.1, h * 0.35); a.disc(col, x, y + h * 0.58, h * 0.16, h * 0.42); };
  const tree = (a, x, y, h, col = C.leaf) => { a.box(C.woodDk, x - 0.06, y - 0.05, 0.12, h * 0.5); a.disc(col, x, y + h * 0.66, h * 0.3, h * 0.32); };
  const sun = (a, x, y, r) => { for (let k = 0; k < 12; k++) { const q = k / 12 * 6.2832; a.path(C.gold, (c) => { c.moveTo(x + Math.cos(q - 0.12) * r * 1.05, y + Math.sin(q - 0.12) * r * 1.05); c.lineTo(x + Math.cos(q) * r * 1.42, y + Math.sin(q) * r * 1.42); c.lineTo(x + Math.cos(q + 0.12) * r * 1.05, y + Math.sin(q + 0.12) * r * 1.05); }); } a.disc(C.yellow, x, y, r); a.disc('#fff1a0', x, y, r * 0.68); };
  const arm = (a, pts) => { a.line(C.cream, 0.13, (c) => { c.moveTo(pts[0], pts[1]); c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); }); a.line(C.navy, 0.045, (c) => { c.moveTo(pts[0], pts[1]); c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); }, [0.1, 0.12]); };
  const star = (a, x, y, r, col, q0 = 0) => a.path(col, (c) => { for (let k = 0; k < 10; k++) { const rr = k % 2 ? r * 0.45 : r, q = q0 + k * Math.PI / 5 + Math.PI / 2; k ? c.lineTo(x + Math.cos(q) * rr, y + Math.sin(q) * rr) : c.moveTo(x + Math.cos(q) * rr, y + Math.sin(q) * rr); } c.closePath(); });
  const pebbles = (a, seed, n, x0, x1, y0, y1) => { const r = K.rng(seed); for (let i = 0; i < n; i++) a.disc(r.pick([C.sandDk, '#d8c08a', C.rock]), r.range(x0, x1), r.range(y0, y1), r.range(0.05, 0.11), r.range(0.04, 0.08), r.range(0, 3)); };
  const DIGIT = {   // lining numerals drawn as strokes in a 1 x 1.4 box (Fraunces only prints old-style figures)
    1: (c) => { c.moveTo(-0.22, 0.45); c.lineTo(0.05, 0.7); c.lineTo(0.05, -0.7); c.moveTo(-0.25, -0.7); c.lineTo(0.35, -0.7); },
    2: (c) => { c.moveTo(-0.38, 0.38); c.bezierCurveTo(-0.3, 0.8, 0.4, 0.8, 0.38, 0.32); c.bezierCurveTo(0.36, 0.0, -0.1, -0.25, -0.4, -0.7); c.lineTo(0.42, -0.7); },
    3: (c) => { c.moveTo(-0.36, 0.5); c.bezierCurveTo(-0.2, 0.8, 0.38, 0.78, 0.36, 0.38); c.bezierCurveTo(0.34, 0.08, 0.05, 0.02, -0.08, 0.02); c.moveTo(-0.08, 0.02); c.bezierCurveTo(0.5, 0.02, 0.48, -0.75, 0.0, -0.72); c.bezierCurveTo(-0.22, -0.72, -0.36, -0.6, -0.42, -0.48); },
    4: (c) => { c.moveTo(0.2, -0.7); c.lineTo(0.2, 0.7); c.lineTo(-0.42, -0.28); c.lineTo(0.45, -0.28); },
    5: (c) => { c.moveTo(0.36, 0.7); c.lineTo(-0.28, 0.7); c.lineTo(-0.34, 0.06); c.bezierCurveTo(-0.05, 0.26, 0.46, 0.18, 0.42, -0.26); c.bezierCurveTo(0.38, -0.78, -0.26, -0.8, -0.42, -0.5); },
    6: (c) => { c.moveTo(0.3, 0.68); c.bezierCurveTo(-0.22, 0.62, -0.42, 0.2, -0.4, -0.25); c.bezierCurveTo(-0.38, -0.8, 0.42, -0.8, 0.4, -0.28); c.bezierCurveTo(0.38, 0.16, -0.3, 0.16, -0.4, -0.2); },
  };
  const xform = (a, x, y, sx, sy, fn) => { const c = a.ctx; c.save(); c.translate(x, y); c.scale(sx, sy); fn(); c.restore(); };
  const stepNo = (a, n) => { a.disc(C.coral, -3.5, -2.45, 0.46); a.disc(C.cream, -3.5, -2.45, 0.37); xform(a, -3.5, -2.45, 0.32, 0.32, () => a.line(C.navy, 0.24, DIGIT[n])); };

  // ---- people (feet at x, y; about 1.75 * s tall; face = 1 looks right, -1 left)
  //   o.arms: 'harp' | 'sling' | 'up' | 'wave' | 'offer' | 'scared' | 'spear' | down;  o.mouth: 'o' | 'grin' | smile
  const lyre = (a, x, y, s) => xform(a, x, y, s, s, () => {
    a.line(C.gold, 0.08, (c) => { c.moveTo(-0.22, 0.62); c.quadraticCurveTo(-0.3, 0.1, 0, 0); c.quadraticCurveTo(0.3, 0.1, 0.22, 0.62); });
    a.line(C.woodDk, 0.07, (c) => { c.moveTo(-0.28, 0.6); c.lineTo(0.28, 0.6); });
    for (const sx of [-0.1, 0, 0.1]) a.line(C.cream, 0.02, (c) => { c.moveTo(sx, 0.06); c.lineTo(sx, 0.6); });
  });
  const person = (a, x, y, s, o) => xform(a, x, y, s * (o.face || 1), s, () => {
    const sleeve = o.sleeve || o.robe, hand = (hx, hy) => a.disc(C.skin, hx, hy, 0.075);
    const limb = (pts) => a.line(sleeve, 0.14, (c) => { c.moveTo(pts[0], pts[1]); c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); });
    a.disc(C.woodDk, -0.15, 0.03, 0.13, 0.065); a.disc(C.woodDk, 0.15, 0.03, 0.13, 0.065);                                  // sandals
    if (o.short) { for (const lx of [-0.13, 0.13]) a.box(C.skin, lx - 0.06, 0.03, 0.12, 0.4, 0.04); }
    a.path(o.robe, (c) => { const y0 = o.short ? 0.36 : 0.02; c.moveTo(-0.34, y0); c.lineTo(0.34, y0); c.quadraticCurveTo(0.31, 0.6, 0.21, 1.02); c.lineTo(-0.21, 1.02); c.quadraticCurveTo(-0.31, 0.6, -0.34, y0); });
    if (o.trim) a.box(o.trim, -0.06, o.short ? 0.36 : 0.02, 0.12, o.short ? 0.64 : 0.98);
    a.box(o.belt || C.navy, -0.28, 0.55, 0.56, 0.09, 0.04);
    if (o.arms === 'harp') {
      lyre(a, 0.3, 0.5, 0.75);
      limb([-0.18, 0.92, -0.05, 0.66, 0.22, 0.7]); hand(0.24, 0.7); limb([0.18, 0.92, 0.38, 0.8, 0.38, 0.72]); hand(0.4, 0.74);
    } else if (o.arms === 'sling') {
      limb([-0.18, 0.92, -0.42, 0.78, -0.48, 0.6]); hand(-0.48, 0.58);
      limb([0.18, 0.92, 0.38, 1.18, 0.4, 1.58]); hand(0.4, 1.6);
    } else if (o.arms === 'up') {
      limb([-0.18, 0.92, -0.42, 1.2, -0.5, 1.6]); hand(-0.5, 1.62); limb([0.18, 0.92, 0.42, 1.2, 0.5, 1.6]); hand(0.5, 1.62);
    } else if (o.arms === 'wave') {
      limb([-0.18, 0.92, -0.36, 0.72, -0.3, 0.55]); hand(-0.3, 0.54); limb([0.18, 0.92, 0.44, 1.12, 0.48, 1.5]); hand(0.48, 1.52);
    } else if (o.arms === 'offer') {
      limb([-0.18, 0.92, -0.36, 0.72, -0.3, 0.55]); hand(-0.3, 0.54); limb([0.18, 0.92, 0.45, 0.9, 0.62, 0.92]); hand(0.64, 0.92);
    } else if (o.arms === 'scared') {
      limb([-0.18, 0.92, -0.3, 1.0, -0.17, 1.24]); hand(-0.16, 1.24); limb([0.18, 0.92, 0.3, 1.0, 0.17, 1.24]); hand(0.16, 1.24);
    } else if (o.arms === 'spear') {
      a.line(C.woodDk, 0.05, (c) => { c.moveTo(0.42, 0.05); c.lineTo(0.42, 2.0); }); a.path(C.grey, (c) => { c.moveTo(0.34, 1.95); c.lineTo(0.42, 2.22); c.lineTo(0.5, 1.95); });
      limb([-0.18, 0.92, -0.36, 0.72, -0.3, 0.55]); hand(-0.3, 0.54); limb([0.18, 0.92, 0.36, 0.86, 0.42, 1.06]); hand(0.42, 1.06);
    } else { limb([-0.18, 0.92, -0.34, 0.72, -0.3, 0.55]); hand(-0.3, 0.54); limb([0.18, 0.92, 0.34, 0.72, 0.3, 0.55]); hand(0.3, 0.54); }
    if (o.hood) a.path(o.hood, (c) => { c.moveTo(-0.31, 0.98); c.lineTo(-0.31, 1.33); c.quadraticCurveTo(-0.31, 1.68, 0, 1.68); c.quadraticCurveTo(0.31, 1.68, 0.31, 1.33); c.lineTo(0.31, 0.98); });
    if (o.hair) a.path(o.hair, (c) => { c.moveTo(-0.25, 1.16); c.lineTo(-0.27, 1.42); c.quadraticCurveTo(-0.27, 1.69, 0, 1.69); c.quadraticCurveTo(0.27, 1.69, 0.27, 1.42); c.lineTo(0.25, 1.16); });
    a.disc(C.skin, 0, 1.3, 0.2, 0.23);
    if (o.hair) a.path(o.hair, (c) => { c.moveTo(-0.21, 1.4); c.quadraticCurveTo(-0.12, 1.5, -0.02, 1.44); c.quadraticCurveTo(0.08, 1.52, 0.21, 1.42); c.lineTo(0.22, 1.56); c.quadraticCurveTo(0, 1.64, -0.22, 1.56); });
    if (o.band) a.box(o.band, -0.24, 1.45, 0.48, 0.075, 0.03);
    if (o.helmet) { a.path(o.helmet, (c) => { c.moveTo(-0.25, 1.42); c.quadraticCurveTo(-0.26, 1.72, 0, 1.73); c.quadraticCurveTo(0.26, 1.72, 0.25, 1.42); }); a.box(o.helmet, -0.27, 1.39, 0.54, 0.07, 0.03); a.line(C.coral, 0.06, (c) => { c.moveTo(0, 1.72); c.lineTo(0, 1.86); }); }
    if (o.crown) { a.path(C.gold, (c) => { c.moveTo(-0.24, 1.48); c.lineTo(-0.24, 1.7); c.lineTo(-0.13, 1.6); c.lineTo(0, 1.76); c.lineTo(0.13, 1.6); c.lineTo(0.24, 1.7); c.lineTo(0.24, 1.48); }); a.disc(C.coral, 0, 1.56, 0.035); }
    if (o.beard) {
      a.path(o.beard, (c) => { c.moveTo(-0.2, 1.3); c.quadraticCurveTo(-0.22, 0.88, 0, 0.84); c.quadraticCurveTo(0.22, 0.88, 0.2, 1.3); c.quadraticCurveTo(0.1, 1.17, 0, 1.2); c.quadraticCurveTo(-0.1, 1.17, -0.2, 1.3); });
      a.line(C.navy, 0.025, (c) => c.arc(0, 1.17, 0.06, 3.5, 5.9));
    } else if (o.mouth === 'o') { a.disc(C.navy, 0, 1.2, 0.045, 0.055); a.disc(C.pink, -0.12, 1.24, 0.045); a.disc(C.pink, 0.12, 1.24, 0.045); }
    else { a.line(C.navy, 0.025, (c) => c.arc(0, 1.25, o.mouth === 'grin' ? 0.09 : 0.07, 3.5, 5.9)); a.disc(C.pink, -0.12, 1.24, 0.045); a.disc(C.pink, 0.12, 1.24, 0.045); }
    a.disc(C.navy, -0.075, 1.33, 0.027); a.disc(C.navy, 0.075, 1.33, 0.027);
    if (o.arms === 'scared') { a.line(C.navy, 0.02, (c) => { c.moveTo(-0.12, 1.4); c.lineTo(-0.04, 1.38); c.moveTo(0.12, 1.4); c.lineTo(0.04, 1.38); }); }
  });
  const DAVID = { robe: C.leaf, trim: C.yellow, hair: C.hair, belt: C.woodDk, short: true };
  const soldier = (a, x, y, s, face, arms, col = C.blue) => person(a, x, y, s, { robe: col, trim: C.cream, helmet: C.grey, belt: C.woodDk, short: true, arms, face, mouth: arms === 'scared' ? 'o' : (arms === 'up' ? 'grin' : '') });
  const enemy = (a, x, y, s, face, arms) => person(a, x, y, s, { robe: C.red, trim: C.gold, helmet: C.bronze, belt: C.navy, short: true, arms, face });

  // ---- Goliath (feet at x, y; about 4.3 * s tall). mood: 'shout' | 'laugh'
  const giant = (a, x, y, s, mood) => xform(a, x, y, s, s, () => {
    const B = C.bronze, BD = C.bronzeDk;
    // spear behind him
    a.line(C.woodDk, 0.12, (c) => { c.moveTo(1.15, 0.0); c.lineTo(1.15, 4.0); }); a.path(C.grey, (c) => { c.moveTo(0.98, 3.9); c.lineTo(1.15, 4.45); c.lineTo(1.32, 3.9); });
    // legs and greaves, sandals
    for (const lx of [-0.42, 0.42]) { a.box(C.skin, lx - 0.17, 0.08, 0.34, 1.35, 0.08); a.box(B, lx - 0.2, 0.1, 0.4, 0.8, 0.1); a.line(BD, 0.04, (c) => { c.moveTo(lx - 0.14, 0.5); c.lineTo(lx + 0.14, 0.5); }); a.disc(C.woodDk, lx, 0.07, 0.3, 0.1); }
    // kilt and scale armour
    a.path(C.red, (c) => { c.moveTo(-0.85, 1.25); c.lineTo(0.85, 1.25); c.lineTo(0.95, 1.85); c.lineTo(-0.95, 1.85); });
    for (let k = -4; k <= 4; k++) a.line(C.coralDk, 0.035, (c) => { c.moveTo(k * 0.2, 1.27); c.lineTo(k * 0.21, 1.83); });
    a.path(B, (c) => { c.moveTo(-0.95, 1.8); c.lineTo(0.95, 1.8); c.quadraticCurveTo(1.15, 2.6, 0.95, 3.15); c.lineTo(-0.95, 3.15); c.quadraticCurveTo(-1.15, 2.6, -0.95, 1.8); });
    a.clip((c) => c.rect(-1.1, 1.8, 2.2, 1.35), () => { for (let j = 0; j < 7; j++) for (let k = -6; k <= 6; k++) a.line(BD, 0.03, (c) => c.arc(k * 0.18 + (j % 2) * 0.09, 1.88 + j * 0.19, 0.09, 3.3, 6.1)); });
    a.box(C.woodDk, -1.0, 1.8, 2.0, 0.14, 0.05); a.disc(C.gold, 0, 1.87, 0.1);
    // arms: one on his hip, one holding the spear
    a.line(C.skin, 0.3, (c) => { c.moveTo(-0.95, 2.95); c.quadraticCurveTo(-1.45, 2.5, -1.0, 2.05); }); a.disc(C.skin, -0.98, 2.05, 0.16);
    a.line(C.skin, 0.3, (c) => { c.moveTo(0.95, 2.95); c.quadraticCurveTo(1.25, 2.6, 1.15, 2.35); }); a.disc(C.skin, 1.15, 2.33, 0.17);
    for (const sx of [-1, 1]) a.disc(B, sx * 0.95, 3.0, 0.3, 0.22);   // shoulder plates
    // head: beard, face, helmet with a crest
    a.disc(C.skin, 0, 3.55, 0.46, 0.5);
    a.path(C.hair, (c) => { c.moveTo(-0.46, 3.6); c.quadraticCurveTo(-0.5, 2.85, 0, 2.8); c.quadraticCurveTo(0.5, 2.85, 0.46, 3.6); c.quadraticCurveTo(0.25, 3.38, 0, 3.42); c.quadraticCurveTo(-0.25, 3.38, -0.46, 3.6); });
    if (mood === 'laugh') { a.path(C.navy, (c) => { c.moveTo(-0.2, 3.36); c.quadraticCurveTo(0, 3.1, 0.2, 3.36); c.closePath(); }); a.path(C.coral, (c) => { c.moveTo(-0.12, 3.24); c.quadraticCurveTo(0, 3.15, 0.12, 3.24); c.quadraticCurveTo(0, 3.3, -0.12, 3.24); }); }
    else a.disc(C.navy, 0, 3.28, 0.13, 0.11);
    a.disc(C.navy, -0.16, 3.62, 0.05); a.disc(C.navy, 0.16, 3.62, 0.05);
    a.line(C.navy, 0.06, (c) => { c.moveTo(-0.3, 3.78); c.lineTo(-0.07, 3.7); c.moveTo(0.3, 3.78); c.lineTo(0.07, 3.7); });   // cross brows
    a.path(B, (c) => { c.moveTo(-0.52, 3.8); c.quadraticCurveTo(-0.55, 4.32, 0, 4.34); c.quadraticCurveTo(0.55, 4.32, 0.52, 3.8); });
    a.box(BD, -0.56, 3.75, 1.12, 0.12, 0.05); a.box(BD, -0.05, 3.42, 0.1, 0.38, 0.03);
    a.path(C.coral, (c) => { c.moveTo(-0.35, 4.28); c.quadraticCurveTo(0, 4.75, 0.42, 4.25); c.lineTo(0.2, 4.3); c.quadraticCurveTo(0, 4.5, -0.2, 4.32); });
  });

  // ---- animals (feet on x, y; facing +x when face = 1)
  const sheep = (a, x, y, s, face) => xform(a, x, y, s * face, s, () => {
    [-0.25, -0.12, 0.14, 0.27].forEach((lx) => a.box(C.navy, lx - 0.04, 0, 0.08, 0.38, 0.03));
    [[-0.3, 0.52], [-0.16, 0.66], [0.02, 0.7], [0.2, 0.65], [0.32, 0.52], [0.18, 0.4], [-0.02, 0.38], [-0.2, 0.4]].forEach(([px, py]) => a.disc(C.white, px, py, 0.17));
    a.disc(C.white, 0, 0.54, 0.32, 0.18);
    a.disc(C.navy, 0.46, 0.64, 0.13, 0.17, -0.4); a.disc(C.navy, 0.36, 0.74, 0.09, 0.045, 0.4);
    a.disc(C.white, 0.4, 0.79, 0.08); a.disc(C.white, 0.5, 0.68, 0.028);
  });
  const lionHead = (a, x, y, s) => xform(a, x, y, s, s, () => {
    for (let k = 0; k < 12; k++) { const q = k / 12 * 6.283; a.disc(C.orange, Math.cos(q) * 0.36, Math.sin(q) * 0.36, 0.17); }
    a.disc(C.orange, 0, 0, 0.38); a.disc(C.gold, 0, -0.02, 0.29, 0.27);
    a.disc(C.gold, -0.22, 0.24, 0.08); a.disc(C.gold, 0.22, 0.24, 0.08);
    a.disc(C.cream, 0, -0.12, 0.14, 0.1); a.disc(C.navy, 0, -0.06, 0.05, 0.035);
    a.disc(C.navy, -0.1, 0.06, 0.035); a.disc(C.navy, 0.1, 0.06, 0.035);
  });
  const bearHead = (a, x, y, s) => xform(a, x, y, s, s, () => {
    a.disc(C.woodDk, -0.25, 0.24, 0.12); a.disc(C.woodDk, 0.25, 0.24, 0.12); a.disc(C.wood, -0.25, 0.24, 0.06); a.disc(C.wood, 0.25, 0.24, 0.06);
    a.disc(C.woodDk, 0, 0, 0.34, 0.31); a.disc(C.woodLt, 0, -0.1, 0.15, 0.11); a.disc(C.navy, 0, -0.05, 0.05, 0.035);
    a.disc(C.navy, -0.11, 0.07, 0.035); a.disc(C.navy, 0.11, 0.07, 0.035);
  });
  const bush = (a, x0, x1, h, seed) => { const r = K.rng(seed); for (let i = 0; i < 9; i++) { const x = K.lerp(x0 + 0.3, x1 - 0.3, i / 8); a.disc(i % 2 ? C.deep : '#3f8a5f', x, r.range(h * 0.45, h * 0.7), r.range(0.32, 0.45)); } a.box(C.deep, x0 + 0.1, -0.1, x1 - x0 - 0.2, h * 0.55, 0.2); for (let i = 0; i < 7; i++) a.disc(C.coral, r.range(x0 + 0.3, x1 - 0.3), r.range(0.3, h * 0.85), 0.05); };
  const tent = (a, x, y, w, h, col, stripe) => { a.path(col, (c) => { c.moveTo(x - w / 2, y); c.lineTo(x, y + h); c.lineTo(x + w / 2, y); }); a.clip((c) => { c.moveTo(x - w / 2, y); c.lineTo(x, y + h); c.lineTo(x + w / 2, y); }, () => { for (let k = -3; k <= 3; k += 2) a.path(stripe, (c) => { c.moveTo(x + k * w / 8, y); c.lineTo(x, y + h); c.lineTo(x + (k + 1) * w / 8, y); }); }); a.path(C.navy, (c) => { c.moveTo(x - w * 0.12, y); c.lineTo(x, y + h * 0.45); c.lineTo(x + w * 0.12, y); }); a.line(C.woodDk, 0.04, (c) => { c.moveTo(x, y + h); c.lineTo(x, y + h + 0.25); }); a.path(C.coral, (c) => { c.moveTo(x, y + h + 0.25); c.lineTo(x + 0.25, y + h + 0.17); c.lineTo(x, y + h + 0.1); }); };
  const house = (a, x, y, s) => xform(a, x, y, s, s, () => { a.box(C.cream, -0.5, 0, 1.0, 0.75, 0.03); a.path(C.coral, (c) => { c.moveTo(-0.62, 0.72); c.lineTo(0, 1.15); c.lineTo(0.62, 0.72); }); a.box(C.woodDk, -0.12, 0, 0.24, 0.42, 0.04); a.box(C.sky, 0.2, 0.36, 0.2, 0.2, 0.03); a.box(C.sky, -0.4, 0.36, 0.2, 0.2, 0.03); });
  const pennants = (a, x0, x1, y, sag, cols) => { a.line(C.navy, 0.03, (c) => { c.moveTo(x0, y); c.quadraticCurveTo((x0 + x1) / 2, y - sag * 2, x1, y); }); const n = Math.round((x1 - x0) / 0.42); for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, px = K.lerp(x0, x1, u), py = y - sag * 4 * u * (1 - u); a.path(cols[k % cols.length], (c) => { c.moveTo(px - 0.16, py); c.lineTo(px + 0.16, py); c.lineTo(px, py - 0.34); }); } };
  const stone = (a, x, y, r, n) => { a.disc(C.greyDk, x, y, r, r * 0.8); a.disc(C.grey, x - r * 0.08, y + r * 0.08, r * 0.86, r * 0.66); a.disc('#cfd4e0', x - r * 0.35, y + r * 0.32, r * 0.25, r * 0.15, 0.4); if (n) xform(a, x, y - r * 0.05, r * 0.5, r * 0.5, () => a.line(C.navy, 0.22, DIGIT[n])); };

  const SPREADS = [
    { // ------------------------------------------------------------ 1. David the shepherd
      words: WORDS[0],
      floor(a) {
        a.box('#d6ebb2', -5.42, -3.02, 10.84, 6.04, 0.45);
        a.disc('#c5e19c', -3.0, 0.8, 2.3, 1.2, 0.2); a.disc('#c5e19c', 3.2, -0.6, 2.2, 1.1, -0.15); a.disc('#c5e19c', 0.5, 2.3, 2.6, 0.6);
        const r = K.rng(4); for (let i = 0; i < 44; i++) { const x = r.range(-5, 5), y = r.range(-2.7, 2.7), k = r.pick([C.cream, C.yellow, C.pink]); for (let q = 0; q < 5; q++) a.disc(k, x + 0.075 * Math.cos(q * 1.257), y + 0.075 * Math.sin(q * 1.257), 0.055); a.disc(C.orange, x, y, 0.035); }
        stepNo(a, 1);
      },
      parts: [
        { id: 'hills', fold: 'v', z: -1.0, alpha: 76, size: [9.8, 3.2], art(a) {
          const far = (x) => 1.35 + 0.42 * Math.cos((x + 1.4) * 0.62), near = (x) => 0.75 + 0.26 * Math.cos((x - 2.2) * 0.7);
          sun(a, 2.4, 2.0, 0.62);
          cloud(a, C.white, -1.0, 2.45, 0.6); cloud(a, C.white, 4.0, 2.55, 0.45);
          [[-1.9, 1.0], [-1.45, 0.8], [3.4, 1.0], [3.9, 0.85]].forEach(([x, h]) => cypress(a, x, far(x) - 0.1, h));
          a.ridge(C.sage, -4.9, 4.9, far); a.ridge(C.leaf, -4.9, 4.9, near);
          const r = K.rng(9); for (let i = 0; i < 24; i++) { const x = r.range(-4.6, 4.6); a.disc(r.pick([C.cream, C.yellow, C.pink]), x, r.range(0.1, near(x) - 0.12), 0.06); }
        } },
        { fold: 'float', on: 'hills', side: -1, at: [-3.45, 0.2], gap: 0.25, rise: (t) => -1.25 + 1.25 * K.seg(t, at(0, 'lions') - 0.35, at(0, 'lions'), K.ease.outBack) * (1 - K.seg(t, at(0, 'lions') + 1.5, at(0, 'lions') + 1.9, K.ease.in)), area: [-4.4, 0.2, -2.5, 2.1], art(a) {   // a lion and a bear peek over the bush
          lionHead(a, -3.9, 1.6, 0.85); bearHead(a, -2.95, 1.55, 0.9);
        } },
        { fold: 'box', on: 'hills', span: [-4.6, -2.3], depth: 1.35, strap: 0.75, height: 1.55, art(a) { bush(a, -4.6, -2.3, 1.45, 3); } },
        { fold: 'box', on: 'hills', span: [2.35, 4.65], depth: 1.2, strap: 0.7, height: 1.3, art(a) {
          grass(a, 2.4, 4.6, 0.3, C.deep, 5);
          sheep(a, 2.95, 0.14, 0.82, -1); sheep(a, 3.85, 0.14, 0.9, -1); sheep(a, 3.4, 0.5, 0.6, -1);
        } },
        { id: 'david', fold: 'v', z: 0.6, alpha: 58, size: [5.4, 2.5], art(a) {
          grass(a, -2.6, 2.6, 0.3, C.deep, 7);
          a.disc('#9d8f7e', -1.1, 0.25, 0.55, 0.28); a.disc('#b9ab98', -1.1, 0.32, 0.46, 0.2);           // the rock David sits by
          person(a, -1.15, 0.14, 1.25, { ...DAVID, arms: 'harp', mouth: 'grin' });
          a.line(C.woodDk, 0.07, (c) => { c.moveTo(-2.15, 0.1); c.lineTo(-2.15, 1.95); c.quadraticCurveTo(-2.15, 2.25, -1.9, 2.22); });   // his shepherd's crook
          sheep(a, 0.6, 0.14, 0.95, -1); sheep(a, 1.6, 0.14, 0.85, -1); sheep(a, 2.15, 0.14, 0.55, -1);
          flower(a, -0.3, 0.38, 0.16, 6, C.yellow, C.orange); flower(a, 2.4, 0.36, 0.15, 6, C.pink, C.yellow);
        } },
        { fold: 'float', on: 'david', side: 1, at: [0.1, 1.3], gap: 0.3, sway: 1, spin: (t) => t > at(0, 'sing') ? 0.12 * Math.sin((t - at(0, 'sing')) * 4.5) : 0, area: [0.0, 1.2, 1.0, 2.7], art(a) {   // his song floats up
          arm(a, [0.1, 1.3, 0.05, 1.8, 0.15, 2.0]);
          const note = (x, y, s, two) => { a.disc(C.navy, x, y, 0.11 * s, 0.085 * s, -0.4); a.line(C.navy, 0.04 * s, (c) => { c.moveTo(x + 0.1 * s, y + 0.02 * s); c.lineTo(x + 0.1 * s, y + 0.45 * s); if (two) c.lineTo(x + 0.42 * s, y + 0.55 * s); }); if (two) { a.disc(C.navy, x + 0.32 * s, y + 0.1 * s, 0.11 * s, 0.085 * s, -0.4); a.line(C.navy, 0.04 * s, (c) => { c.moveTo(x + 0.42 * s, y + 0.12 * s); c.lineTo(x + 0.42 * s, y + 0.55 * s); }); } };
          note(0.15, 1.95, 0.9, true); note(0.75, 2.15, 0.7, false); star(a, 0.85, 1.75, 0.1, C.gold); star(a, 0.3, 2.55, 0.08, C.gold);
        } },
      ],
    },
    { // ------------------------------------------------------------ 2. a giant named Goliath
      words: WORDS[1],
      floor(a) {
        a.box('#ecdcaa', -5.42, -3.02, 10.84, 6.04, 0.45);
        a.disc('#e0c98e', -3.4, 1.2, 2.0, 1.0, 0.2); a.disc('#e0c98e', 3.6, 0.8, 1.8, 1.1, -0.1); a.disc('#d6e6a8', 0, -2.4, 3.4, 0.5);
        pebbles(a, 12, 60, -5.1, 5.1, -2.8, 2.8);
        stepNo(a, 2);
      },
      parts: [
        { id: 'valley', fold: 'v', z: -1.3, alpha: 76, size: [9.8, 3.0], art(a) {
          cloud(a, C.white, -3.2, 2.35, 0.55); cloud(a, C.white, 2.6, 2.5, 0.6);
          const L = (x) => 1.55 - 0.32 * (x + 4.9) * 0.25 + 0.5 * Math.max(0, -x - 2) * 0.3, R = (x) => 1.0 + 0.55 * Math.max(0, x - 1.4) * 0.3;
          a.ridge(C.sage, -4.9, 4.9, (x) => (x < 0 ? Math.max(0.5, 1.6 + x * 0.32) : Math.max(0.5, 0.2 + x * 0.32)));
          for (const [x, y] of [[-4.3, 1.5], [-3.7, 1.32], [-3.15, 1.14]]) tent(a, x, y - 0.05, 0.45, 0.36, C.blue, C.cream);
          for (const [x, y] of [[3.3, 1.2], [3.9, 1.38], [4.45, 1.56]]) tent(a, x, y - 0.05, 0.45, 0.36, C.red, C.gold);
          a.ridge(C.leaf, -4.9, 4.9, (x) => 0.45 + 0.12 * Math.cos(x * 1.4));
          void L; void R;
        } },
        { fold: 'box', on: 'valley', span: [-4.6, -2.3], depth: 1.4, strap: 0.75, height: 2.2, art(a) {   // Israel's soldiers, frightened
          grass(a, -4.55, -2.35, 0.28, C.deep, 13);
          soldier(a, -4.05, 0.12, 0.72, 1, 'scared'); soldier(a, -3.35, 0.12, 0.78, 1, 'scared'); soldier(a, -2.75, 0.12, 0.66, 1, 'spear');
        } },
        { fold: 'box', on: 'valley', span: [2.35, 4.65], depth: 1.15, strap: 0.7, height: 1.6, art(a) {   // a house, for size
          grass(a, 2.4, 4.6, 0.28, C.deep, 15);
          house(a, 3.55, 0.12, 1.05); tree(a, 4.35, 0.12, 0.95, C.leaf); tree(a, 2.7, 0.12, 0.8, C.deep);
        } },
        { id: 'goliath', fold: 'v', z: 0.25, alpha: 66, size: [3.6, 5.0], slide: (t) => -2.6 * (1 - grown(t)), art(a) {
          giant(a, 0.05, 0.12, 1.05, 'shout');
        } },
      ],
    },
    { // ------------------------------------------------------------ 3. "God will help me!" and Saul's armour
      words: WORDS[2],
      floor(a) {
        a.box('#ecc995', -5.42, -3.02, 10.84, 6.04, 0.45);
        a.box(C.red, -4.4, -2.2, 8.8, 4.4, 0.3); a.box('#e8685f', -4.15, -1.95, 8.3, 3.9, 0.22);          // the king's rug
        for (let k = -3; k <= 3; k++) for (let j = -1; j <= 1; j++) { const x = k * 1.15, y = j * 1.2; a.path(C.gold, (c) => { c.moveTo(x, y - 0.3); c.lineTo(x + 0.3, y); c.lineTo(x, y + 0.3); c.lineTo(x - 0.3, y); }); a.disc(C.cream, x, y, 0.08); }
        stepNo(a, 3);
      },
      parts: [
        { id: 'tent', fold: 'v', z: -1.0, alpha: 76, size: [9.8, 3.0], art(a) {
          a.box(C.cream, -4.8, -0.1, 9.6, 2.75, 0.05);
          for (let k = -6; k < 6; k++) a.box(k % 2 ? '#f6d9b8' : C.cream, k * 0.8, -0.1, 0.8, 2.75);
          a.path(C.coral, (c) => { c.moveTo(-4.8, 2.65); for (let k = 0; k <= 12; k++) { const x = -4.8 + k * 0.8; c.quadraticCurveTo(x + 0.4, 2.25, x + 0.8, 2.65); } c.lineTo(4.8, 2.8); c.lineTo(-4.8, 2.8); });
          for (const x of [-3.0, 3.0]) { a.box(C.indigo, x - 0.4, 1.1, 0.8, 1.2); a.path(C.indigo, (c) => { c.moveTo(x - 0.4, 1.1); c.lineTo(x, 0.8); c.lineTo(x + 0.4, 1.1); }); star(a, x, 1.7, 0.25, C.gold); }
          a.box(C.woodDk, -4.8, -0.1, 9.6, 0.25);
        } },
        { fold: 'box', on: 'tent', span: [-4.6, -2.3], depth: 1.4, strap: 0.75, height: 2.35, art(a) {   // King Saul holds out his armour
          a.box(C.gold, -4.5, -0.1, 0.9, 0.95, 0.08); a.box(C.coral, -4.45, 0.8, 0.8, 0.25, 0.08);      // his throne
          person(a, -3.25, 0.12, 1.1, { robe: C.violet, trim: C.gold, crown: true, beard: C.greyDk, hair: C.greyDk, sleeve: C.violet, arms: 'offer', face: 1 });
        } },
        { fold: 'box', on: 'tent', span: [2.35, 4.65], depth: 1.2, strap: 0.7, height: 2.0, art(a) {   // a rack of spears and a shield
          for (const x of [2.7, 2.95, 3.2]) { a.line(C.woodDk, 0.06, (c) => { c.moveTo(x, 0.05); c.lineTo(x, 1.8); }); a.path(C.grey, (c) => { c.moveTo(x - 0.08, 1.75); c.lineTo(x, 2.0); c.lineTo(x + 0.08, 1.75); }); }
          a.box(C.woodDk, 2.5, 0.85, 0.95, 0.1, 0.04);
          a.disc(C.bronzeDk, 4.0, 0.75, 0.6); a.disc(C.bronze, 4.0, 0.75, 0.5); a.disc(C.bronzeLt, 4.0, 0.75, 0.15);
        } },
        { id: 'david', fold: 'v', z: 0.55, alpha: 60, size: [4.6, 2.6], art(a) {
          person(a, -0.1, 0.14, 1.15, { ...DAVID, arms: 'wave', mouth: 'grin' });
          a.line(C.grey, 0.12, (c) => { c.moveTo(0.55, 0.1); c.lineTo(1.6, 0.55); }); a.box(C.bronzeDk, 0.42, 0.0, 0.3, 0.14, 0.04);   // a sword much too long, dragging
          for (const [x, y] of [[-1.5, 1.6], [1.4, 1.8], [-1.2, 2.25]]) star(a, x, y, 0.13, C.gold);
          grass(a, -2.2, -0.85, 0.22, C.deep, 21); grass(a, 1.7, 2.2, 0.22, C.deep, 22);
        } },
      ],
      props: [   // Saul's armour lands on David: a breastplate down to his knees and a helmet over his eyes
        { on: 'david', side: -1, area: [-0.75, -0.2, 0.55, 1.15], art(a) {
          a.path(C.bronze, (c) => { c.moveTo(-0.6, 0.02); c.lineTo(0.45, 0.02); c.quadraticCurveTo(0.6, 0.6, 0.45, 1.05); c.lineTo(-0.6, 1.05); c.quadraticCurveTo(-0.75, 0.6, -0.6, 0.02); });
          for (let j = 0; j < 5; j++) a.line(C.bronzeDk, 0.03, (c) => { c.moveTo(-0.6, 0.15 + j * 0.2); c.lineTo(0.48, 0.15 + j * 0.2); });
        }, place(t) { const d = t - at(2, 'armor'); const u = K.seg(d, 0, 0.45, K.ease.outBounce); return { x: -0.05, y: 0.14 + 2.4 * (1 - u), lift: 0.06, show: d > 0 }; } },
        { on: 'david', side: -1, area: [-0.55, -0.05, 0.4, 0.75], art(a) {
          a.path(C.bronze, (c) => { c.moveTo(-0.45, 0.05); c.quadraticCurveTo(-0.47, 0.62, 0, 0.64); c.quadraticCurveTo(0.47, 0.62, 0.45, 0.05); });
          a.box(C.bronzeDk, -0.5, 0.0, 1.0, 0.12, 0.04); a.line(C.coral, 0.1, (c) => { c.moveTo(0, 0.6); c.quadraticCurveTo(0.1, 0.78, -0.05, 0.75); });
        }, place(t) { const d = t - (at(2, 'armor') + 0.7); const u = K.seg(d, 0, 0.5, K.ease.outBounce), slip = K.seg(t, at(2, 'big') - 0.2, at(2, 'big') + 0.35, K.ease.outBack); const w = t > at(2, 'big') ? 0.1 * Math.sin((t - at(2, 'big')) * 7) * Math.exp(-(t - at(2, 'big')) * 1.2) : 0; return { x: -0.1, y: 1.62 + 2.4 * (1 - u) - 0.3 * slip, lift: 0.1, rot: w, show: d > 0 }; } },
      ],
    },
    { // ------------------------------------------------------------ 4. five smooth stones
      words: WORDS[3],
      floor(a) {
        a.box('#d3ebaf', -5.42, -3.02, 10.84, 6.04, 0.45);
        a.clip((c) => c.roundRect(-5.42, -3.02, 10.84, 6.04, 0.45), () => {
          a.path(C.sea, (c) => { c.moveTo(-5.6, 0.9); c.bezierCurveTo(-2, 0.2, 1, 1.6, 5.6, 0.6); c.lineTo(5.6, -0.4); c.bezierCurveTo(1, 0.6, -2, -0.8, -5.6, -0.1); });
          for (let k = 0; k < 9; k++) a.line(C.seaLt, 0.05, (c) => { const x = -5 + k * 1.2; c.moveTo(x, 0.35 + 0.2 * Math.sin(k)); c.quadraticCurveTo(x + 0.3, 0.45 + 0.2 * Math.sin(k), x + 0.6, 0.35 + 0.2 * Math.sin(k)); });
        });
        pebbles(a, 41, 50, -5.0, 5.0, -2.8, -0.6);
        stepNo(a, 4);
      },
      parts: [
        { id: 'brook', fold: 'v', z: -1.0, alpha: 76, size: [9.8, 3.1], art(a) {
          sun(a, -2.6, 2.05, 0.55); cloud(a, C.white, 1.6, 2.45, 0.6);
          a.ridge(C.sage, -4.9, 4.9, (x) => 1.3 + 0.35 * Math.cos((x - 1) * 0.7));
          [[-4.2, 1.2], [-0.4, 1.1], [3.2, 1.3], [4.1, 1.0]].forEach(([x, h]) => tree(a, x, 0.9 + 0.2 * Math.cos(x), h, x > 0 ? C.leaf : C.deep));
          a.ridge(C.leaf, -4.9, 4.9, (x) => 0.65 + 0.2 * Math.cos(x * 0.9));
        } },
        { fold: 'box', on: 'brook', span: [-4.6, -2.3], depth: 1.35, strap: 0.7, height: 1.6, art(a) {   // reeds and rocks
          for (let k = 0; k < 9; k++) { const x = -4.4 + k * 0.24; a.line(C.deep, 0.06, (c) => { c.moveTo(x, 0); c.quadraticCurveTo(x + 0.05, 0.8, x + 0.12 * Math.sin(k), 1.2 + 0.2 * Math.sin(k * 2)); }); if (k % 3 === 1) a.disc(C.woodDk, x + 0.1 * Math.sin(k), 1.15 + 0.2 * Math.sin(k * 2), 0.06, 0.16); }
          a.disc(C.rockDk, -3.0, 0.3, 0.55, 0.36); a.disc(C.rock, -3.0, 0.36, 0.45, 0.28);
        } },
        { fold: 'box', on: 'brook', span: [2.35, 4.65], depth: 1.2, strap: 0.7, height: 1.3, art(a) {
          grass(a, 2.4, 4.6, 0.3, C.deep, 25);
          sheep(a, 3.0, 0.14, 0.85, -1); sheep(a, 3.95, 0.14, 0.75, -1);
          flower(a, 2.6, 0.35, 0.16, 6, C.yellow, C.orange); flower(a, 4.45, 0.33, 0.15, 6, C.pink, C.yellow);
        } },
        { id: 'stream', fold: 'v', z: 0.55, alpha: 58, size: [5.6, 2.3], art(a) {
          person(a, -1.0, 0.32, 1.05, { ...DAVID, arms: 'offer', mouth: 'grin' });
          a.disc(C.woodDk, -1.4, 0.95, 0.2, 0.25); a.line(C.woodDk, 0.04, (c) => { c.moveTo(-1.25, 1.75); c.lineTo(-1.42, 1.15); });   // his shepherd's bag
          a.ridge(C.sea, -2.8, 2.8, (x) => 0.45 + 0.08 * Math.sin(x * 4));
          a.line(C.seaLt, 0.06, (c) => { for (let x = -2.7; x <= 2.7; x += 0.08) c.lineTo(x, 0.38 + 0.08 * Math.sin(x * 4)); }, [0.25, 0.15]);
        } },
      ],
      props: [0, 1, 2, 3, 4].map((i) => ({   // five smooth stones pop up on the page, one by one, numbered
        on: 'stream', side: 1, area: [-0.34, -0.06, 0.34, 0.56], art(a) { stone(a, 0, 0.24, 0.29, i + 1); },
        place(t) { const t0 = at(3, 'stones') + i * 0.28, u = K.seg(t, t0, t0 + 0.45, K.ease.outBack); return { x: 0.35 + i * 0.52, y: 0.62 + 0.06 * (i % 2), lift: 0.12, s: u, show: t > t0 }; },
      })),
    },
    { // ------------------------------------------------------------ 5. down goes the giant
      words: WORDS[4],
      floor(a) {
        a.box('#e3d6a0', -5.42, -3.02, 10.84, 6.04, 0.45);
        a.disc('#d6e6a8', -3.6, 1.6, 2.0, 1.0, 0.2); a.disc('#d6e6a8', 3.8, 1.4, 1.8, 1.1, -0.1);
        pebbles(a, 51, 55, -5.1, 5.1, -2.8, 2.8);
        stepNo(a, 5);
      },
      parts: [
        { id: 'field', fold: 'v', z: -1.35, alpha: 76, size: [9.8, 2.7], art(a) {
          cloud(a, C.white, -2.4, 2.2, 0.55); cloud(a, C.white, 3.4, 2.3, 0.5);
          a.ridge(C.sage, -4.9, 4.9, (x) => 1.15 + 0.4 * Math.cos(x * 0.75));
          for (let k = 0; k < 9; k++) { const x = -4.6 + k * 0.26, y = 1.15 + 0.4 * Math.cos(x * 0.75) - 0.05; a.disc(C.blue, x, y, 0.08, 0.12); a.disc(C.grey, x, y + 0.14, 0.06); }
          for (let k = 0; k < 9; k++) { const x = 2.5 + k * 0.26, y = 1.15 + 0.4 * Math.cos(x * 0.75) - 0.05; a.disc(C.red, x, y, 0.08, 0.12); a.disc(C.bronze, x, y + 0.14, 0.06); }
          a.ridge(C.leaf, -4.9, 4.9, (x) => 0.5 + 0.1 * Math.cos(x * 1.3));
        } },
        { fold: 'box', on: 'field', span: [-4.6, -2.4], depth: 1.4, strap: 0.75, height: 1.9, art(a) {
          grass(a, -4.55, -2.45, 0.28, C.deep, 33);
          soldier(a, -4.05, 0.12, 0.72, 1, 'spear'); soldier(a, -3.3, 0.12, 0.76, 1, 'wave'); soldier(a, -2.75, 0.12, 0.62, 1, 'scared');
        } },
        { fold: 'box', on: 'field', span: [2.4, 4.65], depth: 0.45, strap: 0.3, height: 1.9, art(a) {
          grass(a, 2.45, 4.6, 0.28, C.deep, 35);
          enemy(a, 3.0, 0.12, 0.7, -1, 'spear'); enemy(a, 3.7, 0.12, 0.76, -1, 'scared'); enemy(a, 4.3, 0.12, 0.64, -1, '');
        } },
        { id: 'goliath', fold: 'v', z: -0.25, alpha: 66, size: [3.2, 3.95], topple: { pivot: [0.76, 0, -0.25], angle: (t) => -1.5 * fallen(t) * (1 - K.seg(t, TURNS[5], TURNS[5] + 0.35)) }, art(a) {
          giant(a, 0.05, 0.12, 0.8, 'laugh');
        } },
        { id: 'david', fold: 'v', z: 1.05, alpha: 60, size: [5.2, 2.2], art(a) {
          grass(a, -2.6, 2.6, 0.24, C.deep, 37);
          person(a, -1.75, 0.14, 0.95, { ...DAVID, arms: 'sling', mouth: 'grin' });
          flower(a, 1.6, 0.34, 0.16, 6, C.yellow, C.orange); flower(a, 2.2, 0.32, 0.14, 6, C.pink, C.yellow); flower(a, -0.6, 0.34, 0.15, 6, C.cream, C.yellow);
        } },
        { fold: 'float', on: 'david', side: -1, at: [-1.37, 1.66], gap: 0.12, spin: (t) => { const a0 = at(4, 'swing'), a1 = at(4, 'whoosh') + 0.15; if (t < a0) return 0.35; if (t < a1) return 0.35 + (t - a0) * (6 + 9 * (t - a0)); return 0.35 + (a1 - a0) * (6 + 9 * (a1 - a0)) + 2.2 * K.seg(t, a1, a1 + 0.5, K.ease.out); }, area: [-1.5, 1.5, -0.6, 2.6], art(a) {   // the sling, whirling
          a.line(C.woodDk, 0.035, (c) => { c.moveTo(-1.37, 1.66); c.quadraticCurveTo(-1.1, 2.2, -0.85, 2.35); }); a.line(C.woodDk, 0.035, (c) => { c.moveTo(-1.37, 1.66); c.quadraticCurveTo(-0.95, 1.95, -0.78, 2.28); });
          a.disc(C.woodLt, -0.8, 2.33, 0.1, 0.07, 0.6);
        } },
      ],
      props: [
        { on: 'air', area: [-0.16, -0.16, 0.16, 0.16], art(a) { stone(a, 0, 0, 0.13); },   // the stone flies from the sling to the giant's forehead
          place(t, P) { const t0 = at(4, 'whoosh') + 0.1, u = K.seg(t, t0, HIT); const p0 = P('david', -1, -0.8, 2.33, 0.2), p1 = P('goliath', 0, 0.05, 3.15, 0.15); return { world: [K.lerp(p0[0], p1[0], u), K.lerp(p0[1], p1[1], u) + 1.4 * Math.sin(Math.PI * u), K.lerp(p0[2], p1[2], u)], s: 1, rot: t * 12, show: t > t0 && t < HIT + 0.02 }; } },
        { on: 'goliath', side: 1, area: [-0.42, -0.42, 0.42, 0.42], art(a) { star(a, 0, 0, 0.4, C.yellow); star(a, 0, 0, 0.22, C.cream); },   // bonk!
          place(t) { const d = t - HIT; return { x: 0.05, y: 3.15, lift: 0.14, s: K.ease.outBack(K.seg(d, 0, 0.25)) * (1 - K.seg(d, 1.0, 1.3)), rot: d * 2, show: d > 0 && d < 1.3 }; } },
        ...[0, 1, 2].map((k) => ({ on: 'goliath', side: 1, area: [-0.15, -0.15, 0.15, 0.15], art(a) { star(a, 0, 0, 0.14, C.gold); },   // dizzy stars circle his helmet before he falls
          place(t) { const d = t - HIT - 0.25, q = d * 4 + k * 2.09; return { x: 0.05 + 0.6 * Math.cos(q), y: 3.65 + 0.16 * Math.sin(q), lift: 0.2 + 0.1 * Math.sin(q), s: K.seg(d, 0, 0.2) * (1 - K.seg(t, at(4, 'fell'), at(4, 'fell') + 0.3)), show: d > 0 && t < at(4, 'fell') + 0.3 }; } })),
      ],
    },
    { // ------------------------------------------------------------ 6. God is bigger!
      words: WORDS[5],
      floor(a) {
        a.box('#fbe9a0', -5.42, -3.02, 10.84, 6.04, 0.45);
        const r = K.rng(61); for (let i = 0; i < 70; i++) { const x = r.range(-5, 5), y = r.range(-2.7, 2.7), k = r.pick([C.coral, C.blue, C.leaf, C.violet, C.orange]); if (i % 3) a.box(k, x, y, 0.2, 0.08, 0.02); else star(a, x, y, 0.1, k, r.range(0, 3)); }
        stepNo(a, 6);
      },
      parts: [
        { id: 'camp', fold: 'v', z: -1.0, alpha: 76, size: [9.8, 3.3], art(a) {
          sun(a, 0, 2.2, 0.62);
          pennants(a, -4.7, -0.9, 2.75, 0.35, [C.coral, C.yellow, C.blue, C.leaf]); pennants(a, 0.9, 4.7, 2.75, 0.35, [C.violet, C.yellow, C.coral, C.blue]);
          a.ridge(C.sage, -4.9, 4.9, (x) => 1.0 + 0.3 * Math.cos(x * 0.8));
          for (const x of [-3.9, -2.8, 2.8, 3.9]) tent(a, x, 0.85 + 0.3 * Math.cos(x * 0.8) - 0.1, 0.7, 0.55, C.blue, C.cream);
          a.ridge(C.leaf, -4.9, 4.9, (x) => 0.55 + 0.1 * Math.cos(x * 1.5));
        } },
        { fold: 'box', on: 'camp', span: [-4.6, -2.3], depth: 1.35, strap: 0.75, height: 2.3, art(a) {
          grass(a, -4.55, -2.35, 0.28, C.deep, 63);
          soldier(a, -4.0, 0.12, 0.75, 1, 'up'); soldier(a, -3.25, 0.12, 0.82, 1, 'up'); soldier(a, -2.65, 0.12, 0.64, 1, 'wave');
        } },
        { fold: 'box', on: 'camp', span: [2.3, 4.6], depth: 1.2, strap: 0.7, height: 2.3, art(a) {
          grass(a, 2.35, 4.55, 0.28, C.deep, 65);
          soldier(a, 2.7, 0.12, 0.66, -1, 'wave'); soldier(a, 3.35, 0.12, 0.8, -1, 'up'); soldier(a, 4.05, 0.12, 0.74, -1, 'up');
          a.line(C.woodDk, 0.05, (c) => { c.moveTo(4.45, 0.1); c.lineTo(4.45, 2.15); }); a.path(C.coral, (c) => { c.moveTo(4.45, 2.15); c.lineTo(3.75, 1.95); c.lineTo(4.45, 1.7); });
        } },
        { id: 'hero', fold: 'v', z: 0.55, alpha: 60, size: [4.4, 3.8], slide: (t) => -1.5 * (1 - lifted(t)), art(a) {   // David held up high by two soldiers
          soldier(a, -0.55, 0.14, 1.0, 1, 'up'); soldier(a, 0.55, 0.14, 1.0, -1, 'up');
          a.box(C.woodLt, -1.1, 1.72, 2.2, 0.16, 0.06);
          person(a, 0, 1.82, 1.08, { ...DAVID, arms: 'up', mouth: 'grin' });
        } },
        { fold: 'float', on: 'hero', side: 1, at: [0.55, 3.0], gap: 0.3, sway: 1, spin: (t) => 0.08 * Math.sin(t * 3), area: [0.5, 2.4, 2.1, 3.6], art(a) {
          arm(a, [0.55, 3.0, 1.2, 3.2, 1.4, 2.9]); star(a, 1.45, 2.9, 0.3, C.gold); star(a, 1.85, 3.35, 0.17, C.coral); star(a, 1.0, 3.4, 0.14, C.yellow);
        } },
        { fold: 'float', on: 'hero', side: -1, at: [-0.55, 3.0], gap: 0.3, sway: 1, spin: (t) => -0.08 * Math.sin(t * 3 + 1), area: [-2.1, 2.4, -0.5, 3.6], art(a) {
          arm(a, [-0.55, 3.0, -1.2, 3.2, -1.4, 2.9]); star(a, -1.45, 2.9, 0.3, C.gold); star(a, -1.85, 3.35, 0.17, C.blue); star(a, -1.0, 3.4, 0.14, C.yellow);
        } },
      ],
    },
  ];

  // ---------------------------------------------------------------- the book's clock (picture and sound both read it)
  const flip = (t, t0) => { const u = (t - t0) / TURN; if (u <= 0) return 0; if (u < 1) return Math.PI * u * u * (2.2 - 1.2 * u); const v = t - t0 - TURN; return Math.PI - 0.034 * Math.abs(Math.sin(v * 11)) * Math.exp(-v * 6); };
  const landed = (s) => TURNS[s] + TURN;

  window.STORY = { TURNS, TURN, DURATION, VO, EV, LANG, landed };
  window.STORY_STYLE = registerStyle({
    id: 'paper-pop-up-david',
    name: 'Paper Pop-Up',
    family: 'Material worlds',
    look: 'A pop-up book open on a wooden table in lamplight. Every scene is built from flat die-cut card: printed in a few flat colours, creased down the middle, standing in layers on real fold mechanisms, with a pale core showing on every cut edge.',
    motion: 'As a page turns, the scene on the old spread is pressed flat under it and the next one is pulled up out of the gutter by its own folds, layer after layer; pieces on paper arms tremble when the page lands. A few paper mechanisms play the story: a giant rises through a slit, armour drops on, stones pop up, a sling whirls, the giant topples flat.',
    light: 'One warm desk lamp from the upper left with soft-edged shadows, so each layer throws a shadow on the one behind and the two wings of every fold take different light; a faint cool rim from behind; the table falls off into the dark.',
    materials: 'Thick uncoated card with visible fibre and a slight cockle, flat matt ink with a little grain, bare cream card on cut edges and as a thin margin around each shape, cloth-covered boards, dark oiled wood.',
    camera: 'A long lens looking down the gutter from about twenty-five degrees up, close enough that the spread fills the frame. One slow drift from left to right that breathes out a little for each page turn and ends in a gentle push; shallow focus on the middle layers.',
    post: 'Real depth of field, motion blur and area-light shadows from the accumulation renderer; neutral tone mapping so the inks stay true, a soft vignette, very fine grain.',
    topic: 'David and Goliath for Aviva Kids: the shepherd boy, the giant, Saul’s armour, five smooth stones, the giant falls, God is bigger',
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
            const v = solveV(h, rad(typeof o.alpha === 'function' ? o.alpha(t) : o.alpha), rad(o.beta || 90), o.point === 'back' ? 1 : -1), up = o.slide ? o.slide(t) : 0, O = [v.c[0] * up, v.c[1] * up, o.z + v.c[2] * up];
            part.wing = { '-1': { X: mul(v.uL, -1), Y: v.c, O, n: h.nL }, 1: { X: v.uR, Y: v.c, O, n: h.nR } };
            seat(L, part.wing[-1].X, v.c, O); seat(R, v.uR, v.c, O);
            if (o.topple) { const q = o.topple.angle(t); if (q) { const P = o.topple.pivot, M = new THREE.Matrix4().makeTranslation(P[0], P[1], P[2]).multiply(new THREE.Matrix4().makeRotationZ(q)).multiply(new THREE.Matrix4().makeTranslation(-P[0], -P[1], -P[2])); L.matrix.premultiply(M); R.matrix.premultiply(M); } }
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
            const q = (dt > 0 ? 0.085 * (o.sway || 0) * Math.sin(dt * 21) * Math.exp(-dt * 2.4) : 0) + (o.spin ? o.spin(t) : 0), X = add(mul(w.X, Math.cos(q)), w.Y, Math.sin(q)), Y = add(mul(w.Y, Math.cos(q)), w.X, -Math.sin(q));
            let O = add(add(w.O, w.X, o.at[0]), w.Y, o.at[1] + (o.rise ? o.rise(t) : 0)); O = add(add(O, X, -o.at[0]), Y, -o.at[1]);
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
        const props = (sp.props || []).map((o) => { const [x0, y0, x1, y1] = o.area, m = card(dieCut(x0, y0, x1 - x0, y1 - y0, o.art), 0, group); m.visible = false; return { o, m }; });
        return { group, parts, byId, props };
      });
      // a point drawn at (x, y) on a V-fold's card, lifted off it by `lift`; side 0 picks the wing from the sign of x
      const pointOn = (sp, id, side, x, y, lift = 0) => { const w = sp.byId[id].wing[side || (x < 0 ? -1 : 1)]; return add(add(add(w.O, w.X, x), w.Y, y), cross(w.X, w.Y), lift); };
      const placeProps = (sp, t) => sp.props.forEach(({ o, m }) => {
        const p = o.place(t, (id, side, x, y, lift) => pointOn(sp, id, side, x, y, lift)); m.visible = !!p.show && (p.s == null || p.s > 0.001);
        if (!m.visible) return;
        const s = p.s == null ? 1 : Math.max(p.s, 0.001), q = p.rot || 0;
        let X = [1, 0, 0], Y = [0, 1, 0], O;
        if (o.on === 'air') O = p.world;
        else if (o.on === 'page') O = [p.x, p.y, p.z];
        else { const w = sp.byId[o.on].wing[o.side]; X = w.X; Y = w.Y; O = add(add(add(w.O, w.X, p.x), w.Y, p.y), cross(w.X, w.Y), p.lift || 0); }
        const Xr = add(mul(X, Math.cos(q)), Y, Math.sin(q)), Yr = add(mul(Y, Math.cos(q)), X, -Math.sin(q)), Z = cross(Xr, Yr);
        m.matrix.set(Xr[0] * s, Yr[0] * s, Z[0] * s, O[0], Xr[1] * s, Yr[1] * s, Z[1] * s, O[1], Xr[2] * s, Yr[2] * s, Z[2] * s, O[2], 0, 0, 0, 1); m.matrixWorldNeedsUpdate = true;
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
      const TALL = [0, 1, 0, 0, 1, 0], xs = TURNS.map((_, j) => K.lerp(-1.5, 1.1, j / (TURNS.length - 1)));
      const POS = [], AIM = [];
      TURNS.forEach((t0, j) => {
        const k = TALL[j], x = xs[j], tEnd = j + 1 < TURNS.length ? TURNS[j + 1] : STORY_END;
        POS.push([Math.max(0, t0), [x, 6.0 + 1.0 * k, 11.5 + 1.9 * k]]); if (t0 > 0) POS.push([t0 + 0.8, [x + 0.25, 6.4 + 1.0 * k, 12.1 + 1.9 * k]]); POS.push([K.lerp(Math.max(0.8, t0 + 0.8), tEnd, 0.6), [x + 0.35, 5.9 + 1.0 * k, 11.3 + 1.9 * k]]);
        AIM.push([Math.max(0, t0) + 0.01, [x * 0.12, 1.1 + 0.95 * k, 0.3 - 0.3 * k]]);
      });
      POS.push([STORY_END, [1.15, 5.75, 12.15]]); AIM.push([STORY_END, [0.12, 1.62, -0.1]]);
      POS[0][0] = 0; AIM[0][0] = 0;
      const cam = {
        pos: K.path(POS),
        aim: K.path(AIM),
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
          spreads.forEach((sp, s) => {
            const aL = Math.PI - phi[s], aR = s + 1 < phi.length ? phi[s + 1] : 0;
            sp.group.visible = aL + aR < Math.PI - 0.02;
            if (sp.group.visible) { const h = hinge(aL, aR); sp.parts.forEach((p) => p.pose(h, t)); placeProps(sp, t); } else sp.props.forEach(({ m }) => { m.visible = false; });
            if (sp.group.visible && Math.abs(aL + aR - Math.PI) > 0.03 && t < landed(s) - 0.05) sp.props.forEach(({ m }) => { m.visible = false; });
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
      const D = DURATION;   // the turn and landing sounds below use the book's clock
      k.bed('room', 0, D, { gain: 1.0 });
      k.music('pad', 0, D, { bpm: 76, chords: [['F3', 'A3', 'C4', 'E4'], ['D3', 'F3', 'A3', 'C4'], ['Bb2', 'D3', 'F3', 'A3'], ['C3', 'E3', 'G3', 'Bb3']], gain: 0.45 });
      TURNS.forEach((t0, s) => {
        const hit = landed(s);
        if (t0 > 0) { k.play('paper', t0 + 0.02, { gain: 1.5, dur: 0.5, pan: 0.4 }); k.play('whoosh', t0 + 0.3, { gain: 0.6, dur: 0.8, top: 1500 }); k.play('paper', t0 + 0.5, { gain: 1.0, dur: 0.7 }); }
        k.withMinor(() => { for (let i = 0; i < 7; i++) if (hit - 0.62 + i * 0.085 > 0) k.play('tick', hit - 0.62 + i * 0.085, { gain: 0.45 + 0.06 * i, f: 1900 + i * 260, pan: -0.3 + i * 0.1 }); });   // card creaking upright
        k.play('slap', hit, { gain: 0.6, pan: -0.3 }); k.play('thud', hit, { gain: 0.55, f: 105, pan: -0.3 }); k.play('paper', hit + 0.04, { gain: 0.45, dur: 0.22 });
        k.play('ding', hit + 0.14, { gain: 0.3, f: ['C5', 'D5', 'E5', 'G5', 'A5', 'C6'][s] });
      });
      // 1. David's harp as he sings; a growl from the bush, then the lion and the bear duck away
      ['C5', 'E5', 'G5', 'C6', 'G5', 'E5', 'F5', 'A5', 'C6'].forEach((f, i) => k.tone(at(0, 'sing') - 0.2 + i * 0.24, { f, type: 'triangle', dur: 0.7, gain: 0.07, a: 0.004, pan: -0.25, minor: true }));
      k.withMinor(() => { k.noise(at(0, 'lions') - 0.1, { dur: 0.7, color: 'brown', filter: 'lowpass', f: 300, gain: 0.16, a: 0.08, pan: -0.6 }); k.play('swish', at(0, 'lions') + 1.5, { gain: 0.5, pan: -0.6 }); });
      // 2. the giant rises with a rumble and a creak of card; his shout booms; the soldiers tremble
      k.tone(at(1, 'grow') - 0.2, { f: [[0, 'C2'], [1.0, 'G2']], type: 'sawtooth', dur: 1.1, gain: 0.08, a: 0.2, filter: 'lowpass', f2: 500 });
      k.play('riser', at(1, 'grow') - 0.2, { gain: 0.35, dur: 1.0, minor: true }); k.play('thud', at(1, 'grow') + 0.75, { gain: 0.7, f: 70 }); k.play('impact', at(1, 'grow') + 0.75, { gain: 0.35, f: 50 });
      [0, 0.45].forEach((d) => k.play('thud', at(1, 'shout') + d, { gain: 0.45, f: 60, minor: true }));
      k.withMinor(() => { for (let i = 0; i < 10; i++) k.play('tick', at(1, 'afraid') + i * 0.07, { gain: 0.3, f: 3000 + 200 * (i % 3), pan: -0.6 }); });
      // 3. clank: the breastplate lands, then the helmet; a boing as it slips over his eyes
      k.play('stamp', at(2, 'armor') + 0.3, { gain: 0.6, pan: -0.1 }); k.play('tock', at(2, 'armor') + 0.32, { gain: 0.5, f: 1300 }); k.play('tock', at(2, 'armor') + 0.5, { gain: 0.3, f: 1500, minor: true });
      k.play('tock', at(2, 'armor') + 1.05, { gain: 0.5, f: 1700 }); k.play('tock', at(2, 'armor') + 1.2, { gain: 0.3, f: 1900, minor: true });
      k.play('jump', at(2, 'big') - 0.1, { gain: 0.45 });
      // 4. the stream babbles; five stones pop up, each a note higher
      k.withMinor(() => k.noise(landed(3), { dur: TURNS[4] - landed(3), color: 'pink', filter: 'bandpass', f: 1800, q: 0.6, gain: 0.035, a: 0.6, hold: TURNS[4] - landed(3) - 1.2, bus: 'amb' }));
      ['C5', 'D5', 'E5', 'G5', 'A5'].forEach((f, i) => { k.play('pop', at(3, 'stones') + i * 0.28 + 0.05, { gain: 0.6, f: 500 + 90 * i }); k.play('ding', at(3, 'stones') + i * 0.28 + 0.08, { gain: 0.18, f, minor: true }); });
      // 5. the giant laughs; the sling whirls faster, the stone whooshes, bonk, dizzy stars, the long fall and THUD
      [0, 0.22, 0.44].forEach((d, i) => k.tone(VO[4] + 0.1 + d, { f: [[0, 160 - i * 12], [0.15, 120 - i * 12]], type: 'sawtooth', dur: 0.18, gain: 0.05, filter: 'lowpass', f2: 700, minor: true }));
      for (let x = at(4, 'swing'); x < at(4, 'whoosh'); x += Math.max(0.12, 0.42 - (x - at(4, 'swing')) * 0.2)) k.play('swish', x, { gain: 0.3 + 0.25 * K.seg(x, at(4, 'swing'), at(4, 'whoosh')), pan: -0.4 });
      k.play('whoosh', at(4, 'whoosh') + 0.05, { gain: 0.9, dur: HIT - at(4, 'whoosh'), top: 3500 });
      k.play('tock', HIT, { gain: 0.8, f: 900 }); k.play('pop', HIT + 0.02, { gain: 0.6, f: 900 }); k.play('sparkle', HIT + 0.3, { gain: 0.5, n: 6, minor: true });
      k.tone(at(4, 'fell') + 0.2, { f: [[0, 'A4'], [at(4, 'thud') - at(4, 'fell') - 0.2, 'A2']], type: 'triangle', dur: at(4, 'thud') - at(4, 'fell') - 0.2, gain: 0.08, minor: true });
      k.play('impact', at(4, 'thud') + 0.02, { gain: 0.9, f: 45 }); k.play('thud', at(4, 'thud') + 0.02, { gain: 0.9, f: 60 }); k.play('slap', at(4, 'thud') + 0.03, { gain: 0.6 });
      // 6. cheering: a swell of voices, a fanfare and sparkles
      k.withMinor(() => { k.noise(VO[5] - 0.2, { dur: 4.2, color: 'pink', filter: 'bandpass', f: 1100, q: 0.5, gain: 0.07, a: 0.5, hold: 2.4, bus: 'amb' }); for (let i = 0; i < 12; i++) k.tone(VO[5] + 0.1 * i, { f: [[0, 300 + 40 * (i % 5)], [0.25, 420 + 50 * (i % 4)]], type: 'triangle', dur: 0.28, gain: 0.025, pan: K.hash(i, 7) * 1.4 - 0.7 }); });
      ['C5', 'E5', 'G5', 'C6'].forEach((f, i) => k.tone(VO[5] + 0.25 + i * 0.14, { f, type: 'square', dur: i === 3 ? 0.7 : 0.16, gain: 0.05, filter: 'lowpass', f2: 2500 }));
      k.play('success', VO[5] + 1.2, { gain: 0.5, f: 'C6' }); k.play('sparkle', VO[5] + 1.3, { gain: 0.7, n: 10, minor: true });
      k.play('success', at(5, 'bigger') + 0.4, { gain: 0.3, f: 'G5', minor: true });
      k.play('success', STORY_END - 1.3, { gain: 0.4, f: 'F5' });   // a last chime after the final word, then the picture holds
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
