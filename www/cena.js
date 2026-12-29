// Uma cena 3D por tela: estrada, globo, acampamento, comboio, malas, pote e recibo.
const cv = document.getElementById('cv'), T = THREE;
let R; try { R = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true }); } catch { cv.style.display = 'none'; }
if (R) {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, sc = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 80), world = new T.Group(); sc.add(world);
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.outputEncoding = T.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  sc.add(new T.HemisphereLight(0xe9e2ff, 0x2a1a4a, .75));
  const sun = new T.DirectionalLight(0xffffff, .95); sun.position.set(3, 7, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sc.add(sun);
  const rim = new T.DirectionalLight(0x8b5cf6, 1.3); rim.position.set(-5, 3, -5); sc.add(rim);

  const ROXO = 0x8b5cf6, FORTE = 0x6d28d9, LILAS = 0xc4b5fd, BRANCO = 0xf1eff7, CINZA = 0x8a8a96, GRAFITE = 0x3f3f49, CHAO = 0x2b2b33, PRETO = 0x131317;
  const lin = c => new T.Color(c).convertSRGBToLinear();
  const add = (p, g, c, x = 0, y = 0, z = 0, o = {}) => { const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: lin(c), flatShading: true, roughness: .75, ...o })); m.position.set(x, y, z); m.castShadow = m.receiveShadow = !o.transparent; p.add(m); return m; };
  const box = (w, h, d) => new T.BoxGeometry(w, h, d), cyl = (a, b, h, n = 12) => new T.CylinderGeometry(a, b, h, n), cone = (r, h, n = 7) => new T.ConeGeometry(r, h, n), ball = (r, d = 1) => new T.IcosahedronGeometry(r, d);
  const glow = (c, i = 1) => ({ emissive: lin(c), emissiveIntensity: i }), group = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };

  const tree = (p, x, z, s = 1, y = 0) => { const g = group(p, x, y, z); g.scale.setScalar(s); add(g, cyl(.06, .08, .3, 6), GRAFITE, 0, .15); add(g, cone(.36, .65), FORTE, 0, .55); add(g, cone(.26, .5), ROXO, 0, .88); return g; };
  function car(p, x, z, color, bags, ghost) {
    const g = group(p, x, .06, z), o = ghost ? { transparent: true, opacity: .3 } : {}, wheels = [];
    add(g, box(1.5, .34, .72), color, 0, .34, 0, o); add(g, box(.86, .32, .64), color, -.1, .66, 0, o); add(g, box(.88, .22, .56), PRETO, -.1, .66, 0, o);
    add(g, box(.66, .2, .66), PRETO, -.1, .66, 0, o); add(g, box(.05, .1, .56), BRANCO, .76, .38, 0, { ...glow(0xffffff, .8), ...o }); add(g, box(.04, .08, .56), LILAS, -.76, .4, 0, { ...glow(ROXO, .8), ...o });
    for (const [a, b] of [[-.46, .36], [.46, .36], [-.46, -.36], [.46, -.36]]) { const w = add(g, cyl(.17, .17, .12, 10), PRETO, a, .17, b, o); w.rotation.x = Math.PI / 2; add(w, box(.2, .13, .05), CINZA, 0, 0, 0, o); wheels.push(w); }
    if (bags) { add(g, box(.42, .2, .5), CINZA, -.3, .93, 0); add(g, box(.32, .27, .44), LILAS, .1, .96, 0); add(g, box(.34, .13, .3), FORTE, -.28, 1.09, 0); }
    // o carro anda para +x; 153 = raio da roda (.17) x 900, a velocidade da estrada
    return t => { for (const w of wheels) w.rotation.y = -t / 153; g.position.y = .06 + Math.sin(t / 110 + x) * .012; };
  }
  // easter egg: outdoors da galera na beira da estrada, um por vez
  const ADS = [['Pampersbank', '#f1eff7', '#6d28d9'], ['Coelho Design', '#6d28d9', '#ffffff'], ['Lua Postes', '#131317', '#c4b5fd'], ['Colunas Ribeiro', '#c4b5fd', '#131317'], ["Bela's Trip", '#8b5cf6', '#131317']].map(([name, bg, ink]) => {
    const c = document.createElement('canvas'), x = c.getContext('2d'), map = new T.CanvasTexture(c); c.width = 512; c.height = 232; map.encoding = T.sRGBEncoding; map.anisotropy = 4;
    const draw = () => {
      const lines = name.split(' '); x.fillStyle = bg; x.fillRect(0, 0, 512, 232); x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle';
      let size = lines.length > 1 ? 108 : 130; do x.font = `${size -= 2}px "Bagel Fat One", sans-serif`; while (lines.some(l => x.measureText(l).width > 460));
      lines.forEach((l, i) => x.fillText(l, 256, 120 + (i - (lines.length - 1) / 2) * size * .95)); map.needsUpdate = true;
    };
    draw(); document.fonts.load('40px "Bagel Fat One"').then(draw); return map;
  });
  function billboard(p, W) {
    const g = group(p, 0, 0, -.75), gap = W + 2.5; for (const x of [-.65, .65]) add(g, cyl(.045, .045, 1.35, 6), CINZA, x, .67, -.06); add(g, box(2.2, 1.03, .08), CINZA, 0, 1.74, -.05);
    const face = new T.Mesh(new T.PlaneGeometry(2.08, .94), new T.MeshBasicMaterial({ map: ADS[0] })); face.position.set(0, 1.74, .001); g.add(face);
    return t => { const d = t / 900 + 1.5, k = W - d % gap, e = Math.min(1, Math.min(k, W - k) / .8); g.visible = e > 0; g.position.x = k - W / 2; g.scale.setScalar(Math.max(.001, e)); face.material.map = ADS[Math.floor(d / gap) % ADS.length]; };
  }
  function road(p, W) { // a paisagem anda e some nas bordas
    add(p, box(W, .3, 3.4), CHAO, 0, -.15); add(p, box(W, .04, 1.5), PRETO, 0, .02, .35);
    const things = [], n = 5, step = W / n, ad = billboard(p, W);
    for (let i = 0; i < n; i++) { things.push([add(p, box(.5, .02, .07), LILAS, 0, .05, .35), i * step, 0]); things.push([tree(p, 0, -1, .8 + i % 3 * .18), i * step + .4, 1]); if (i % 2) things.push([tree(p, 0, 1.45, .34), i * step, 1]); }
    return t => { ad(t); for (const [m, x, fade] of things) { const k = (((x - t / 900) % W) + W) % W; m.position.x = k - W / 2; const e = Math.min(1, Math.min(k, W - k) / .5); fade ? m.scale.setScalar(Math.max(.001, e * (m.userData.s ??= m.scale.x || 1))) : m.scale.set(Math.max(.001, e), 1, 1); } };
  }
  const coin = (p, x, y, z, i) => { const c = add(p, cyl(.3, .3, .09, 14), [LILAS, ROXO, BRANCO][i % 3], x, y, z, { metalness: .15, roughness: .4 }); return c; };

  // cada cena devolve [largura, altura, centro em y, animação, giro inicial]
  const S = {
    entrar(g) {
      const go = road(g, 6), c = car(g, 0, .35, ROXO, true);
      for (const [x, h, r] of [[-2, 1.7, 1], [-.7, 2.4, 1.25], [.9, 1.9, 1.1], [2.1, 1.4, .85]]) { add(g, cone(r, h, 5), GRAFITE, x, h / 2, -1.9); add(g, cone(r * .32, h * .32, 5), BRANCO, x, h * .845, -1.9); }
      add(g, ball(.55, 2), LILAS, 1.75, 2.9, -2.6, glow(ROXO, .7));
      return [6.6, 4.1, 1.35, t => { go(t); c(t); }, -.3];
    },
    inicio(g) {
      const e = group(g), geo = new T.IcosahedronGeometry(1.5, 4), p = geo.attributes.position, col = [], v = new T.Vector3();
      for (let i = 0; i < p.count; i += 3) { v.set(0, 0, 0); for (let k = 0; k < 3; k++) v.add(new T.Vector3().fromBufferAttribute(p, i + k)); v.normalize(); const land = Math.sin(v.x * 3.1 + 1) + Math.sin(v.y * 3.7 + v.z * 2) + Math.sin(v.z * 4.1 - v.x * 2.2) > .1, c = lin(land ? ROXO : CHAO); for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b); }
      geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); add(e, geo, 0xffffff, 0, 0, 0, { vertexColors: true });
      for (const [a, b] of [[.3, .5], [1.5, .1], [2.7, .7], [3.9, -.2], [5.1, .4], [.9, -.5]]) { const h = group(e); h.position.setFromSphericalCoords(1.5, Math.PI / 2 - b, a); h.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), h.position.clone().normalize()); add(h, cone(.1, .34, 8), BRANCO, 0, .17).rotation.x = Math.PI; add(h, ball(.14, 1), BRANCO, 0, .4); }
      const o = group(g); o.rotation.set(.45, 0, .25); const a = group(o, 2.05); add(a, cyl(.09, .07, .62, 8), BRANCO).rotation.x = Math.PI / 2; add(a, cone(.09, .2, 8), LILAS, 0, 0, -.4).rotation.x = -Math.PI / 2; add(a, box(.95, .03, .2), LILAS, 0, .02, -.02); add(a, box(.36, .03, .12), LILAS, 0, .02, .27); add(a, box(.03, .2, .13), ROXO, 0, .12, .27);
      return [4.7, 3.7, 0, t => { e.rotation.y = t / 6000; o.rotation.y = t / 1900; }, 0];
    },
    resumo(g) {
      add(g, cyl(2.7, 2.9, .3, 12), CHAO, 0, -.15);
      const tent = group(g, -.75, 0, -.35), s = new T.Shape([[-.95, 0], [0, 1.45], [.95, 0]].map(a => new T.Vector2(...a))); tent.rotation.y = .45; add(tent, new T.ExtrudeGeometry(s, { depth: 1.6, bevelEnabled: false }), ROXO, 0, 0, -.8);
      const d = new T.Shape([[-.36, 0], [0, .95], [.36, 0]].map(a => new T.Vector2(...a))); add(tent, new T.ExtrudeGeometry(d, { depth: .02, bevelEnabled: false }), LILAS, 0, 0, .8, glow(LILAS, .75));
      const f = group(g, .85, 0, .75); for (let i = 0; i < 3; i++) { const l = add(f, cyl(.06, .06, .62, 6), GRAFITE, 0, .07); l.rotation.set(Math.PI / 2, 0, i * Math.PI / 3); }
      const flames = [[.19, .62, FORTE, 0], [.13, .46, ROXO, .03], [.08, .3, BRANCO, .06]].map(([r, h, c, z]) => add(f, cone(r, h, 6), c, 0, h / 2 + .06, z, glow(c, 1))), light = new T.PointLight(0xa78bfa, 2, 4); light.position.set(0, .7, .1); f.add(light);
      for (const a of [.2, 1.5, 3.4]) { const st = add(f, cyl(.17, .17, .22, 8), CINZA, Math.cos(a) * .85, .11, Math.sin(a) * .8); st.rotation.y = a; }
      tree(g, -2.05, -.9, 1.25); tree(g, -1.35, -1.75, 1.5); tree(g, 1.95, -.85, 1.3); tree(g, 2.2, .35, .85); tree(g, -2.2, .6, .8);
      for (const x of [.1, 1.75]) add(g, cyl(.03, .03, 1.75, 6), CINZA, x, .87, -1.25); const bulbs = []; for (let i = 0; i < 7; i++) { const k = i / 6; bulbs.push(add(g, ball(.065, 1), BRANCO, .1 + k * 1.65, 1.7 - Math.sin(k * Math.PI) * .3, -1.25, glow(LILAS, 1))); }
      return [6.2, 3.3, .55, t => { flames.forEach((m, i) => { m.scale.set(1, 1 + Math.sin(t / 95 + i * 2) * .16, 1); m.rotation.y = t / 500 + i; }); light.intensity = 2 + Math.sin(t / 80) * .35; bulbs.forEach((b, i) => b.material.emissiveIntensity = .75 + Math.sin(t / 420 + i) * .35); }, -.15];
    },
    galera(g, { cars }) { // um carro na cena para cada carro do rolê, até três
      const n = Math.min(3, cars), go = road(g, 7.2), list = n ? [...Array(n)].map((_, i) => car(g, (n - 1) * 1.05 - i * 2.1, .35, [ROXO, BRANCO, CINZA][i], i === 0)) : [car(g, 0, .35, CINZA, false, true)];
      return [7.4, 1.9, .5, t => { go(t); list.forEach(f => f(t)); }, -.22];
    },
    listas(g) {
      add(g, cyl(2.6, 2.7, .16, 12), CHAO, 0, -.08);
      const c = group(g, -.7, 0, 0); c.rotation.y = .25; add(c, box(1.7, .85, 1), ROXO, 0, .43); add(c, box(1.5, .06, .8), PRETO, 0, .85); const lid = group(c, 0, .88, -.5); lid.rotation.x = -1.15; add(lid, box(1.78, .13, 1.06), BRANCO, 0, .06, .53); add(c, box(.5, .12, .04), BRANCO, 0, .55, .52);
      const up = [[-.5, .1, LILAS], [-.16, -.12, CINZA], [.18, .12, BRANCO], [.52, -.05, LILAS]].map(([x, z, k]) => { const b = group(c, x, .95, z); add(b, cyl(.12, .12, .4, 10), k); add(b, cyl(.05, .11, .16, 10), k, 0, .28); add(b, cyl(.055, .055, .05, 8), PRETO, 0, .38); return b; });
      const s = group(g, 1.05, 0, -.45); s.rotation.y = -.3; add(s, box(.72, 1.15, .55), GRAFITE, 0, .58); const cones = [[.36, .17], [.8, .25]].reverse().map(([y, r]) => { const m = add(s, cyl(r, r, .06, 16), LILAS, 0, y === .8 ? .4 : .88, .29, glow(ROXO, .4)); m.rotation.x = Math.PI / 2; return m; });
      const m = group(g, 1.35, 0, .85); m.rotation.y = -.35; add(m, box(.72, .62, .42), FORTE, 0, .33); add(m, box(.5, .3, .1), ROXO, 0, .26, .25); add(m, new T.TorusGeometry(.14, .035, 6, 12), CINZA, 0, .68);
      return [5.6, 3, .55, t => { up.forEach((b, i) => b.position.y = .95 + Math.sin(t / 600 + i * 1.4) * .05); cones.forEach(k => k.scale.setScalar(1 + Math.max(0, Math.sin(t / 190)) * .07)); }, -.1];
    },
    radar(g) { // pinos na direção real de cada um; quem se perdeu pula
      add(g, cyl(2.5, 2.6, .16, 32), CHAO, 0, -.08); for (const r of [.8, 1.55, 2.3]) add(g, new T.TorusGeometry(r, .02, 6, 48), ROXO, 0, .02, 0, glow(ROXO, .5)).rotation.x = Math.PI / 2;
      const beam = add(g, new T.CircleGeometry(2.3, 12, 0, .7), LILAS, 0, .03, 0, { transparent: true, opacity: .3, side: T.DoubleSide, depthWrite: false, ...glow(ROXO, .8) }); beam.rotation.x = -Math.PI / 2;
      const pin = c => { const p = group(g); add(p, cone(.17, .5, 8), c, 0, .27).rotation.x = Math.PI; add(p, ball(.24, 1), c, 0, .62); return p; }, eu = pin(BRANCO), all = [LILAS, ROXO, LILAS, ROXO, LILAS, ROXO, LILAS, ROXO].map(pin);
      return [5.4, 2.6, .35, (t, s) => { beam.rotation.z = -t / 900; eu.position.y = Math.sin(t / 500) * .04; all.forEach((p, i) => { const f = s.friends[i]; p.visible = !!f; if (!f) return; const a = (f.b - s.heading) * Math.PI / 180, r = .5 + 1.75 * Math.min(1, Math.log10(1 + f.d) / 3.5); p.position.set(Math.sin(a) * r, f.lost ? Math.abs(Math.sin(t / 220)) * .45 : 0, -Math.cos(a) * r); }); }, 0];
    },
    eventos(g) { // palco
      add(g, box(4.4, .4, 2.2), CHAO, 0, -.2); add(g, box(3.4, .3, 1.5), GRAFITE, 0, .15, -.2); for (const x of [-1.75, 1.75]) add(g, box(.1, 2.6, .1), CINZA, x, 1.3, -.9); add(g, box(3.6, .1, .1), CINZA, 0, 2.6, -.9);
      add(g, box(2.3, 1.2, .06), FORTE, 0, 1.35, -.92, glow(FORTE, .5)); const bars = [...Array(7)].map((_, i) => add(g, box(.18, 1, .04), LILAS, -.84 + i * .28, 1, -.86, glow(LILAS, .7)));
      const cones = [-1.3, 1.3].flatMap(x => [.5, 1.15].map(y => { const c = add(g, cyl(.24, .24, .06, 16), LILAS, x, y + .3, .12, glow(ROXO, .4)); c.rotation.x = Math.PI / 2; return c; })); for (const x of [-1.3, 1.3]) add(g, box(.72, 1.45, .5), PRETO, x, 1.02, -.15);
      const beams = [-1, 0, 1].map(x => { const b = group(g, x, 2.55, -.8); add(b, new T.ConeGeometry(.45, 2.2, 16, 1, true), LILAS, 0, -1.1, 0, { transparent: true, opacity: .16, side: T.DoubleSide, depthWrite: false, ...glow(LILAS, .8) }); return b; });
      const crowd = [...Array(9)].map((_, i) => { const p = group(g, -1.8 + i * .45, 0, .72 + i % 2 * .2); add(p, ball(.15, 1), i % 3 ? CINZA : LILAS, 0, .42); add(p, cyl(.12, .17, .32, 8), GRAFITE, 0, .16); return p; });
      return [5, 3, 1.15, t => { bars.forEach((b, i) => { const h = .25 + Math.abs(Math.sin(t / 260 + i * 1.3)) * .8; b.scale.y = h; b.position.y = .85 + h / 2; }); cones.forEach(c => c.scale.setScalar(1 + Math.max(0, Math.sin(t / 190)) * .08)); beams.forEach((b, i) => { b.rotation.z = Math.sin(t / 900 + i * 2) * .4; b.rotation.x = -.35; }); crowd.forEach((p, i) => p.position.y = Math.max(0, Math.sin(t / 190 + i)) * .1); }, -.2];
    },
    vaquinha(g) { // o pote enche conforme a vaquinha
      const N = 63, coins = []; let pos = 0;
      for (let i = 0; i < N; i++) { const l = Math.floor(i / 7), k = i % 7, a = k * Math.PI / 3 + l * .5; const c = coin(g, k ? Math.cos(a) * .64 : 0, 0, k ? Math.sin(a) * .64 : 0, i * 5 + l); c.userData.y = .1 + l * .185; c.rotation.set(Math.sin(i * 7) * .12, 0, Math.cos(i * 5) * .12); coins.push(c); }
      add(g, cyl(1.7, 1.8, .16, 12), CHAO, 0, -.09); const glass = { transparent: true, opacity: .16, depthWrite: false, side: T.DoubleSide, flatShading: false, roughness: .1 };
      add(g, new T.CylinderGeometry(1.06, 1.06, 1.95, 28, 1, true), LILAS, 0, .98, 0, glass); for (const [y, r] of [[1.98, 1.06], [.03, 1.06]]) add(g, new T.TorusGeometry(r, .045, 8, 32), LILAS, 0, y, 0, { transparent: true, opacity: .75 }).rotation.x = Math.PI / 2;
      for (const [x, z, n] of [[-1.4, .55, 0], [1.42, .4, 1]]) coin(g, x, .05, z, n);
      return [4.4, 3.1, .8, (t, s) => { pos = calm ? s.progress : pos + (s.progress - pos) * .03; coins.forEach((c, i) => { const f = pos * N - i, in_ = Math.min(1, Math.max(0, f)); c.visible = f > .02 || s.progress === 1 && pos > .99; c.position.y = c.userData.y + (1 - in_) * 1.7; }); }, .2];
    },
    contas(g) {
      add(g, cyl(2.4, 2.5, .16, 12), CHAO, 0, -.08);
      const r = group(g, -.45, 0, 0), bend = y => Math.sin(y * 1.5) * .2; r.rotation.y = .22; const paper = new T.PlaneGeometry(1.35, 2.2, 1, 14); for (let i = 0, p = paper.attributes.position; i < p.count; i++) { const y = p.getY(i) + 1.1; p.setXYZ(i, p.getX(i), y, bend(y)); } paper.computeVertexNormals(); add(r, paper, BRANCO, 0, 0, 0, { side: T.DoubleSide, flatShading: false });
      const line = (x, y, w, c, h = .07) => { const m = add(r, box(w, h, .02), c, x, y, bend(y) + .02); m.rotation.x = -Math.atan(Math.cos(y * 1.5) * .3); }; line(0, 1.98, .62, PRETO, .11); [1.7, 1.48, 1.26, 1.04].forEach((y, i) => { line(-.24, y, .5 + i % 2 * .14, CINZA); line(.42, y, .24, GRAFITE); }); line(-.3, .66, .42, PRETO, .13); line(.34, .66, .42, FORTE, .17);
      const piles = [[.85, .45, 7], [1.55, .1, 4], [1.2, 1, 2]].map(([x, z, n], j) => [...Array(n)].map((_, i) => coin(g, x, .05 + i * .1, z, i + j)));
      return [5, 3.1, .8, t => { r.rotation.z = Math.sin(t / 1300) * .025; piles.forEach((p, j) => p[p.length - 1].position.y = .05 + (p.length - 1) * .1 + Math.max(0, Math.sin(t / 700 + j * 2)) * .16); }, -.1];
    }
  };
  S.carregando = S.entrar;

  let now = null, key = '', born = 0, spin = 0, drag = null, queued = false;
  const free = o => o.traverse(m => { m.geometry?.dispose(); m.material?.dispose(); });
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  function frame(t) {
    queued = false; const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h || document.hidden) return;
    const s = getScene(), k = (s.view === 'carregando' ? 'entrar' : s.view) + (s.view === 'galera' ? Math.min(3, s.cars) : '');
    if (k !== key) { if (now) { world.remove(now.g); free(now.g); } const g = new T.Group(), [W, H, cy, move, turn] = S[s.view](g, s); world.add(g); now = { g, W, H, cy, move, turn }; key = k; born = t; spin = 0; }
    const tan = Math.tan(cam.fov * Math.PI / 360), a = w / h, d = Math.max(now.H / 2 / tan, now.W / 2 / tan / a) + 1.6;
    R.setSize(w, h, false); cam.aspect = a; cam.position.set(0, now.cy + d * .3, d * .954); cam.lookAt(0, now.cy, 0); cam.updateProjectionMatrix();
    now.move(calm ? 0 : t, s); world.scale.setScalar(calm ? 1 : 1 - .18 * (1 - Math.min(1, (t - born) / 350)) ** 3);
    if (drag === null && !calm) spin *= .96; world.rotation.y = now.turn + spin + (calm ? 0 : Math.sin(t / 3800) * .1);
    R.render(sc, cam); if (!calm) ask();
  }
  cv.addEventListener('pointerdown', e => { drag = e.clientX; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (drag !== null) { spin += (e.clientX - drag) * .01; drag = e.clientX; ask(); } });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => drag = null);
  document.addEventListener('visibilitychange', ask); addEventListener('resize', ask); setScene(ask);
}
