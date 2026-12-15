/* 3D stage (test): open khalith.html?stage=3d.
   The normal 2D engine still runs the fight; this view reads its positions every frame.
   - The arena drawing and every effect lie flat on a 3D floor (CSS 3D), so all existing effects show up as they are.
   - Raiders and the two spiders are 3D models (three.js) that glide, leave short trails and cast shadows.
   - Labels, call-out bubbles and cast bars stand upright over the floor so they stay readable.
   - The camera eases to frame the action; in full screen you can drag to turn it and scroll to zoom.
   - "Find me" picks a role: those raiders get a gold ring and the camera leans toward them. */
(function () {
  if (!/[?&]stage=3d\b/i.test(location.search)) return;
  var S = window.DN_STAGE; if (!S || S.b.id !== 'khalith') return;
  var sc0 = document.createElement('script'); sc0.src = 'assets/vendor/three3d.min.js?v=1'; sc0.onload = init; document.head.appendChild(sc0);

  function init() {
    var T = window.T3; if (!T) return;
    var stage = S.stage, svg = S.svg, units = S.units, bs = S.bs, mobs = S.mobs;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var r;
    try { r = new T.WebGLRenderer({ antialias: true, alpha: true }); if (!r.getContext()) return; } catch (e) { return; }

    /* ---------- layers: flat floor (CSS 3D) under the 3D models (WebGL) under the upright labels ---------- */
    var box = document.createElement('div'); box.className = 's3d'; stage.insertBefore(box, stage.firstChild);
    document.body.classList.add('st3d');
    /* bottom layer: the cave itself (floor, web walls, braziers), drawn under the flat effects */
    var r0; try { r0 = new T.WebGLRenderer({ antialias: true }); } catch (e) { r0 = null; }
    if (r0) { r0.domElement.className = 's3denv'; box.appendChild(r0.domElement); r0.outputColorSpace = T.SRGBColorSpace; r0.setClearColor(0x0d0709, 1); }
    var css = new T.CSS3DRenderer(); css.domElement.className = 's3dcss'; box.appendChild(css.domElement);
    r.domElement.className = 's3dgl'; box.appendChild(r.domElement);
    var vig = document.createElement('div'); vig.className = 's3dvig'; box.appendChild(vig);
    var lab = document.createElement('div'); lab.className = 's3dlab'; box.appendChild(lab);
    r.setClearColor(0x000000, 0); r.outputColorSpace = T.SRGBColorSpace;
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    var sc = new T.Scene(), cssSc = new T.Scene(), cam = new T.PerspectiveCamera(34, 4 / 3, 5, 6000);

    /* the arena svg is drawn at twice its size and scaled back down so it stays sharp up close */
    var floor = new T.CSS3DObject(svg); floor.rotation.x = -Math.PI / 2; floor.scale.set(0.5, 0.5, 0.5); cssSc.add(floor);
    function W(x, y) { return [x - 300, y - 150]; }   /* svg point -> floor point (svg y runs toward the camera) */
    var env = r0 ? buildEnv() : null;
    if (env) for (var n0 = svg.firstElementChild; n0 && n0.id !== 'puddles'; n0 = n0.nextElementSibling) if (n0.tagName.toLowerCase() !== 'defs') n0.style.display = 'none';

    sc.add(new T.HemisphereLight(0xd8d0ff, 0x1a1420, 1.15));
    var key = new T.DirectionalLight(0xffe4c4, 2.3); key.position.set(-260, 460, 280); key.castShadow = true;
    var sh = key.shadow; sh.mapSize.set(1024, 1024); sh.camera.left = -360; sh.camera.right = 360; sh.camera.top = 300; sh.camera.bottom = -300; sh.camera.near = 50; sh.camera.far = 1400; sh.bias = -0.0008; sh.radius = 4;
    sc.add(key);
    var rim = new T.DirectionalLight(0xa07cff, 1.1); rim.position.set(320, 220, -320); sc.add(rim);
    var fireL = [];
    if (env) { key.intensity = 1.5; env.fires.forEach(function (f) { var l = new T.PointLight(0xffa055, f.I, 520, 2); l.position.copy(f.p); sc.add(l); fireL.push(l); }); }
    var catcher = new T.Mesh(new T.PlaneGeometry(760, 600), new T.ShadowMaterial({ opacity: 0.5 }));
    catcher.rotation.x = -Math.PI / 2; catcher.position.y = 0.2; catcher.receiveShadow = true; sc.add(catcher);

    /* ---------- raiders: a game-piece figure in the role colour with the role icon above ---------- */
    var SPH = new T.SphereGeometry(1, 22, 16), GOLD = 0xc9a227;
    var icons = {};
    function iconTex(u) {
      var k = u.k; if (icons[k]) return icons[k];
      var cv = document.createElement('canvas'); cv.width = cv.height = 128; var tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; icons[k] = tex;
      var im = new Image();
      im.onload = function () { cv.getContext('2d').drawImage(im, 0, 0, 128, 128); tex.needsUpdate = true; };
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-16 -16 32 32" width="128" height="128">' + u.g.innerHTML + '</svg>');
      return tex;
    }
    var pawns = units.map(function (u) {
      var c0 = u.g.querySelector('circle'), col = new T.Color(c0 ? c0.getAttribute('fill') : '#888');
      var g = new T.Group(), m = new T.MeshStandardMaterial({ color: col, roughness: 0.45, metalness: 0.15 });
      var mg = new T.MeshStandardMaterial({ color: GOLD, roughness: 0.35, metalness: 0.6, emissive: GOLD, emissiveIntensity: 0.15 });
      function add(geo, mat, y) { var o = new T.Mesh(geo, mat); o.position.y = y; o.castShadow = true; g.add(o); return o; }
      add(new T.CylinderGeometry(8.5, 9.5, 3, 28), m, 1.5);
      var rimO = add(new T.TorusGeometry(9.2, 1.1, 8, 32), mg, 3); rimO.rotation.x = Math.PI / 2;
      add(new T.CylinderGeometry(4.2, 7.2, 14, 22), m, 10);
      var hd = add(SPH, m, 21.5); hd.scale.setScalar(5.4);
      var spr = new T.Sprite(new T.SpriteMaterial({ map: iconTex(u), depthWrite: false })); spr.scale.set(19, 19, 1); spr.position.y = 37; g.add(spr);
      var ring = new T.Mesh(new T.RingGeometry(12.5, 16, 40), new T.MeshBasicMaterial({ color: 0xffd36a, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.5; g.add(ring);
      sc.add(g);
      return { u: u, g: g, spr: spr, ring: ring, col: col, trail: trail(col), lx: null, lz: null };
    });

    /* short fading ribbon behind anyone who moves */
    function trail(col) {
      var N = 40, pos = new Float32Array(N * 2 * 3), clr = new Float32Array(N * 2 * 4), idx = [];
      for (var i = 0; i < N - 1; i++) { var a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      var geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(clr, 4)); geo.setIndex(idx);
      var mesh = new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide }));
      mesh.frustumCulled = false; sc.add(mesh);
      return { pts: [], geo: geo, pos: pos, clr: clr, N: N, col: col };
    }
    function trailUpdate(tr, x, z, now) {
      var p = tr.pts, last = p[p.length - 1];
      if (!last || Math.hypot(x - last.x, z - last.z) > 2) p.push({ x: x, z: z, t: now });
      while (p.length && (now - p[0].t > 1400 || p.length > tr.N)) p.shift();
      var n = p.length;
      for (var i = 0; i < tr.N; i++) {
        var q = p[Math.min(i, n - 1)] || { x: x, z: z, t: now }, nb = p[Math.min(i + 1, n - 1)] || q, pb = p[Math.max(i - 1, 0)] || q;
        var dx = nb.x - pb.x, dz = nb.z - pb.z, L = Math.hypot(dx, dz) || 1, age = Math.min(1, (now - q.t) / 1400), w = 3.2 * (1 - age * 0.6);
        var nx = -dz / L * w, nz = dx / L * w, o = i * 6, a = i < n ? (1 - age) * 0.55 : 0;
        tr.pos[o] = q.x + nx; tr.pos[o + 1] = 0.6; tr.pos[o + 2] = q.z + nz; tr.pos[o + 3] = q.x - nx; tr.pos[o + 4] = 0.6; tr.pos[o + 5] = q.z - nz;
        for (var s = 0; s < 2; s++) { var c = (i * 2 + s) * 4; tr.clr[c] = tr.col.r; tr.clr[c + 1] = tr.col.g; tr.clr[c + 2] = tr.col.b; tr.clr[c + 3] = a; }
      }
      tr.geo.attributes.position.needsUpdate = true; tr.geo.attributes.color.needsUpdate = true;
    }

    /* ---------- the two spiders: simple generic models built here (no game art) ---------- */
    function seg(len, r0, r1, mat) { var g = new T.CylinderGeometry(r1, r0, len, 8); g.rotateZ(-Math.PI / 2); g.translate(len / 2, 0, 0); var o = new T.Mesh(g, mat); o.castShadow = true; return o; }
    function spider(sz, cBody, cMark, cEye) {
      var g = new T.Group(), body = new T.Group(); g.add(body);
      var mb = new T.MeshStandardMaterial({ color: cBody, roughness: 0.5, metalness: 0.15 });
      var mm = new T.MeshStandardMaterial({ color: cMark, emissive: cMark, emissiveIntensity: 0.55, roughness: 0.4 });
      var me = new T.MeshStandardMaterial({ color: cEye, emissive: cEye, emissiveIntensity: 1.3 });
      function blob(sx, sy, sz2, x, y, z, m) { var o = new T.Mesh(SPH, m); o.scale.set(sx * sz, sy * sz, sz2 * sz); o.position.set(x * sz, y * sz, z * sz); o.castShadow = true; body.add(o); return o; }
      blob(0.95, 0.78, 1.2, 0, 0.95, -1.05, mb);         /* abdomen */
      blob(0.55, 0.2, 0.78, 0, 1.6, -1.1, mm);           /* marking on its back */
      blob(0.62, 0.46, 0.7, 0, 0.8, 0.2, mb);            /* thorax */
      blob(0.4, 0.34, 0.4, 0, 0.78, 0.85, mb);           /* head */
      [[-0.14, 0.95, 1.17], [0.14, 0.95, 1.17], [-0.27, 0.87, 1.07], [0.27, 0.87, 1.07]].forEach(function (e) { blob(0.075, 0.075, 0.075, e[0], e[1], e[2], me); });
      [-0.1, 0.1].forEach(function (x) { var f = new T.Mesh(new T.ConeGeometry(0.06 * sz, 0.32 * sz, 8), mb); f.position.set(x * sz, 0.5 * sz, 1.13 * sz); f.rotation.x = Math.PI; body.add(f); });
      var legs = [], YAW = [0.75, 0.25, -0.2, -0.65];
      [1, -1].forEach(function (side) {
        for (var i = 0; i < 4; i++) {
          var hip = new T.Group(); hip.position.set(side * 0.45 * sz, 0.85 * sz, (0.5 - i * 0.32) * sz);
          var base = side > 0 ? -YAW[i] : Math.PI + YAW[i]; hip.rotation.y = base;
          var up = new T.Group(); up.rotation.z = 0.75; up.add(seg(1.05 * sz, 0.09 * sz, 0.07 * sz, mb)); hip.add(up);
          var kn = new T.Group(); kn.position.x = 1.05 * sz; kn.rotation.z = -1.95; kn.add(seg(1.6 * sz, 0.07 * sz, 0.025 * sz, mb)); up.add(kn);
          body.add(hip); legs.push({ hip: hip, up: up, base: base, off: ((i + (side > 0 ? 0 : 1)) % 2) * Math.PI, side: side });
        }
      });
      sc.add(g);
      return { g: g, body: body, legs: legs, ph: 0, yaw: 0, lx: null, lz: null, spd: 0 };
    }
    var arrax = spider(24, 0x55426a, 0xb06bff, 0xff3b30);
    var khal = spider(17, 0x6a3a18, 0xff9a40, 0xffd060);
    /* a soft coloured ring under each spider, like the boss circle in 2D, so they read at a glance */
    function halo(s, col, rad) { var m = new T.Mesh(new T.RingGeometry(rad * 0.8, rad, 48), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.55, depthWrite: false, side: T.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.y = 0.4; s.g.add(m); }
    halo(arrax, 0xb06bff, 62); halo(khal, 0xff9a40, 44);
    function angTo(a, b, k) { var d = Math.atan2(Math.sin(b - a), Math.cos(b - a)); return a + d * k; }
    function spiderTick(s, x, z, faceYaw, dt, t) {
      if (s.lx === null) { s.lx = x; s.lz = z; }
      var v = Math.hypot(x - s.lx, z - s.lz) / Math.max(dt, 1e-3); s.lx = x; s.lz = z;
      s.spd += (v - s.spd) * Math.min(1, dt * 8);
      s.g.position.set(x, 0, z);
      if (faceYaw != null) s.yaw = angTo(s.yaw, faceYaw, Math.min(1, dt * 6));
      s.g.rotation.y = s.yaw;
      var a = reduce ? 0 : Math.min(1, s.spd / 55);
      s.ph += dt * (4 + s.spd * 0.18);
      s.legs.forEach(function (l) {
        var w = s.ph + l.off;
        l.hip.rotation.y = l.base + Math.sin(w) * 0.32 * a + (reduce ? 0 : Math.sin(t * 1.7 + l.off) * 0.03);
        l.up.rotation.z = 0.75 + Math.max(0, Math.cos(w)) * 0.35 * a;
      });
      s.body.position.y = reduce ? 0 : Math.sin(t * 2.2) * 0.6 + Math.abs(Math.sin(s.ph)) * 1.2 * a;
    }

    /* ---------- upright labels: copies of the floor's text, bubbles and cast bars ---------- */
    var LM = new Map(), CB = new Map();
    function effOpacity(el) { var o = 1, n = el; while (n && n !== svg && o > 0.01) { o *= parseFloat(getComputedStyle(n).opacity); n = n.parentNode; } return o; }
    function syncLabels() {
      var br = box.getBoundingClientRect(), seen = new Set();
      svg.querySelectorAll('#fx text, #pers text').forEach(function (t) {
        var o = effOpacity(t), d = LM.get(t);
        if (!d) {
          var p = t.parentNode, bub = p && p !== svg && p.id !== 'fx' && p.id !== 'pers' && p.querySelector('rect[rx="7.5"]');
          d = { el: document.createElement('div'), bub: !!bub, len: 0, txt: '' };
          d.el.className = bub ? 'b' : 't';
          if (bub) { p.classList.add('m3b'); d.el.style.borderColor = bub.getAttribute('stroke'); }
          else d.el.style.color = t.getAttribute('fill') || '#fff';
          lab.appendChild(d.el); LM.set(t, d);
        }
        seen.add(t);
        if (o < 0.02) { d.el.style.opacity = 0; return; }
        if (d.txt !== t.textContent) { d.txt = t.textContent; d.el.textContent = d.txt; try { d.len = t.getComputedTextLength(); } catch (e) { d.len = 0; } }
        var rc = t.getBoundingClientRect(), k = d.len ? rc.width / d.len : 1, fs = parseFloat(t.getAttribute('font-size')) || 12;
        var px = Math.max(d.bub ? 10 : 11, Math.min(26, fs * k * (d.bub ? 1.35 : 1.2)));
        d.el.style.fontSize = px.toFixed(1) + 'px'; d.el.style.opacity = o.toFixed(2);
        d.el.style.transform = 'translate(' + (rc.left + rc.width / 2 - br.left).toFixed(1) + 'px,' + (rc.bottom - br.top).toFixed(1) + 'px) translate(-50%,-100%)';
      });
      LM.forEach(function (d, t) { if (!seen.has(t)) { d.el.remove(); LM.delete(t); } });
      /* cast bars: a dark 110 x 9 rect with the coloured fill rect right after it */
      var seenB = new Set();
      svg.querySelectorAll('#fx > rect[width="110"][height="9"]').forEach(function (bg) {
        if (bg.getAttribute('fill') !== '#10161e') return;
        var f = bg.nextElementSibling, d = CB.get(bg);
        bg.classList.add('m3h'); if (f) f.classList.add('m3h');
        if (!d) { d = document.createElement('div'); d.className = 'cb'; d.innerHTML = '<i></i>'; lab.appendChild(d); CB.set(bg, d); if (f) d.firstChild.style.background = f.getAttribute('fill'); }
        seenB.add(bg);
        var m = f ? getComputedStyle(f).transform : 'none', sx = 1; if (m && m !== 'none') sx = parseFloat(m.split('(')[1]) || 0;
        var rc = bg.getBoundingClientRect();
        d.firstChild.style.transform = 'scaleX(' + Math.max(0, Math.min(1, sx)).toFixed(3) + ')';
        d.style.opacity = effOpacity(bg).toFixed(2);
        d.style.transform = 'translate(' + (rc.left + rc.width / 2 - br.left).toFixed(1) + 'px,' + (rc.top + rc.height / 2 - br.top).toFixed(1) + 'px) translate(-50%,-50%)';
      });
      CB.forEach(function (d, bg) { if (!seenB.has(bg)) { d.remove(); CB.delete(bg); } });
    }

    /* ---------- "Find me": highlight one role ---------- */
    var me = ''; try { me = localStorage.getItem('dn3dMe') || ''; } catch (e) {}
    var ctl = stage.querySelector('.stctl');
    if (ctl) {
      var sel = document.createElement('select'); sel.className = 'stb s3me'; sel.title = 'Find me: highlight your role'; sel.setAttribute('aria-label', 'Find me: highlight your role');
      sel.innerHTML = '<option value="">Find me</option><option value="tank">Tank</option><option value="heal">Healer</option><option value="melee">Melee</option><option value="range">Ranged</option>';
      sel.value = me; ctl.insertBefore(sel, ctl.firstChild);
      sel.addEventListener('change', function () { me = sel.value; try { localStorage.setItem('dn3dMe', me); } catch (e) {} refit = 0; });
    }

    /* ---------- camera: frames the action, eases between steps, drifts a little for depth ---------- */
    var ctr = new T.OrbitControls(cam, r.domElement); ctr.enablePan = false; ctr.enableDamping = true; ctr.dampingFactor = 0.08;
    ctr.minDistance = 260; ctr.maxDistance = 1100; ctr.maxPolarAngle = 1.35; ctr.enabled = false;
    var manual = false; ctr.addEventListener('start', function () { manual = true; });
    document.addEventListener('dn:step', function () { manual = false; refit = 0; });
    var goal = { x: 0, z: 0, d: 700 }, cur = { x: 0, z: 0, d: 700 }, refit = 0, POL = 0.93;
    function fit() {
      var pts = [[bs.x, bs.y]]; if (mobs.khalith && mobs.khalith.vis) pts.push([mobs.khalith.x, mobs.khalith.y]);
      units.forEach(function (u) { pts.push([u.x, u.y]); });
      var x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
      pts.forEach(function (p) { var w = W(p[0], p[1]); x0 = Math.min(x0, w[0]); x1 = Math.max(x1, w[0]); z0 = Math.min(z0, w[1]); z1 = Math.max(z1, w[1]); });
      var cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, ex = (x1 - x0) / 2 + 60, ez = (z1 - z0) / 2 + 60;
      if (me) { var mm = units.filter(function (u) { return u.k === me; }); if (mm.length) { var mx = 0, mz = 0; mm.forEach(function (u) { var w = W(u.x, u.y); mx += w[0]; mz += w[1]; }); cx += (mx / mm.length - cx) * 0.3; cz += (mz / mm.length - cz) * 0.3; } }
      var tv = Math.tan(cam.fov * Math.PI / 360), th = tv * cam.aspect;
      goal.d = Math.max(360, Math.min(860, Math.max(ex / th, ez * 1.25 / tv) * 0.9));
      goal.x = cx; goal.z = cz + goal.d * 0.1;   /* aim a little nearer so the arena sits higher, clear of the tip text */
    }
    function camTick(dt, t) {
      if (stage.ownerDocument.body.classList.contains('stfull')) { ctr.enabled = true; r.domElement.style.pointerEvents = 'auto'; }
      else { ctr.enabled = false; manual = false; r.domElement.style.pointerEvents = 'none'; }
      if (manual) { ctr.update(); return; }
      refit -= dt; if (refit <= 0) { fit(); refit = 0.6; }
      var k = 1 - Math.exp(-dt * 1.4); cur.x += (goal.x - cur.x) * k; cur.z += (goal.z - cur.z) * k; cur.d += (goal.d - cur.d) * k;
      var az = reduce ? 0 : Math.sin(t * 0.09) * 0.13;
      cam.position.set(cur.x + Math.sin(az) * Math.sin(POL) * cur.d, Math.cos(POL) * cur.d, cur.z + Math.cos(az) * Math.sin(POL) * cur.d);
      ctr.target.set(cur.x, 0, cur.z); cam.lookAt(cur.x, 0, cur.z);
    }

    function size() {
      var w = box.clientWidth || 640, h = box.clientHeight || 480;
      r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); r.setSize(w, h, false); css.setSize(w, h);
      if (r0) { r0.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); r0.setSize(w, h, false); }
      cam.aspect = w / h; cam.updateProjectionMatrix(); refit = 0;
    }
    if (window.ResizeObserver) new ResizeObserver(size).observe(box); else window.addEventListener('resize', size);
    size();

    /* ---------- the cave: all made here in code (no game art) ----------
       Warm dirt floor with lumpy cells and pits, a raised rim of pale web over the cave wall,
       pale silk patches on the floor, and braziers whose flickering light makes warm pools. */
    function buildEnv() {
      var E = new T.Scene(); E.fog = new T.Fog(0x0d0709, 950, 1900);
      E.add(new T.HemisphereLight(0x9a8cb8, 0x2e2012, 0.9));
      var dk = new T.DirectionalLight(0xffd8b0, 0.85); dk.position.set(-200, 520, 300); E.add(dk);
      var dp = new T.DirectionalLight(0x7d6cff, 0.75); dp.position.set(380, 160, -420); E.add(dp);
      function hash(x, y) { var h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
      function vn(x, y) { var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
        var a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
      function fbm(x, y) { var s = 0, a = 0.5, f = 1; for (var o = 0; o < 5; o++) { s += vn(x * f, y * f) * a; f *= 2.03; a *= 0.5; } return s / 0.97; }
      var seed = 7; function rnd() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t2 = Math.imul(seed ^ seed >>> 15, 1 | seed); t2 = t2 + Math.imul(t2 ^ t2 >>> 7, 61 | t2) ^ t2; return ((t2 ^ t2 >>> 14) >>> 0) / 4294967296; }

      /* floor: 900 x 900 units; lumpy cells (creases between them), mottled dirt and small pits */
      var FS = 900, M = 512, G = 24, cs = M / G, pts = [];
      for (var gy = 0; gy < G; gy++) for (var gx = 0; gx < G; gx++) pts.push([(gx + 0.15 + rnd() * 0.7) * cs, (gy + 0.15 + rnd() * 0.7) * cs]);
      var cA = document.createElement('canvas'); cA.width = cA.height = M; var xA = cA.getContext('2d'), iA = xA.createImageData(M, M), dA = iA.data;
      var cB = document.createElement('canvas'); cB.width = cB.height = M; var xB = cB.getContext('2d'), iB = xB.createImageData(M, M), dB = iB.data;
      for (var py = 0; py < M; py++) for (var px = 0; px < M; px++) {
        var wx = px + 9 * (fbm(px * 0.02, py * 0.02) - 0.5) * 2, wy = py + 9 * (fbm(px * 0.02 + 17, py * 0.02 + 5) - 0.5) * 2;   /* warp: irregular, organic cells */
        var cx0 = Math.floor(wx / cs), cy0 = Math.floor(wy / cs), f1 = 1e9, f2 = 1e9;
        for (var oy = -1; oy <= 1; oy++) for (var ox = -1; ox <= 1; ox++) { var gx2 = cx0 + ox, gy2 = cy0 + oy; if (gx2 < 0 || gy2 < 0 || gx2 >= G || gy2 >= G) continue;
          var q = pts[gy2 * G + gx2], dd = (q[0] - wx) * (q[0] - wx) + (q[1] - wy) * (q[1] - wy); if (dd < f1) { f2 = f1; f1 = dd; } else if (dd < f2) f2 = dd; }
        f1 = Math.sqrt(f1); f2 = Math.sqrt(f2);
        var edge = Math.min(1, (f2 - f1) / 2.2), edge2 = 0.55 + 0.45 * edge, dome = Math.max(0, 1 - Math.pow(f1 / (cs * 0.85), 2));
        var n = fbm(px * 0.035, py * 0.035), big = fbm(px * 0.007 + 40, py * 0.007 + 11), h = (0.5 * n + 0.28 * dome + 0.22) * edge2;
        var k = (py * M + px) * 4, t0 = Math.max(0, Math.min(1, h)), tint = 0.78 + 0.4 * big;
        var R = (52 + 112 * t0) * tint, Gc = (35 + 84 * t0) * tint, B = (22 + 52 * t0) * tint;
        dA[k] = R; dA[k + 1] = Gc; dA[k + 2] = B; dA[k + 3] = 255;
        var hv = Math.round(255 * t0); dB[k] = dB[k + 1] = dB[k + 2] = hv; dB[k + 3] = 255;
      }
      xA.putImageData(iA, 0, 0); xB.putImageData(iB, 0, 0);
      var N = 1024, cC = document.createElement('canvas'); cC.width = cC.height = N; var xC = cC.getContext('2d'); xC.imageSmoothingEnabled = true; xC.drawImage(cA, 0, 0, N, N);
      for (var pi = 0; pi < 1400; pi++) {   /* pits and pebbles */
        var ppx = rnd() * N, ppy = rnd() * N, pr = 0.8 + rnd() * 2.4;
        xC.fillStyle = 'rgba(150,110,80,' + (0.25 + rnd() * 0.2) + ')'; xC.beginPath(); xC.arc(ppx + 0.6, ppy + 0.8, pr * 1.3, 0, 6.283); xC.fill();
        xC.fillStyle = 'rgba(20,11,7,' + (0.45 + rnd() * 0.3) + ')'; xC.beginPath(); xC.arc(ppx, ppy, pr, 0, 6.283); xC.fill();
      }
      for (var gi = 0; gi < 9000; gi++) { xC.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,.10)' : 'rgba(255,220,180,.06)'; xC.fillRect(rnd() * N, rnd() * N, 1.5, 1.5); }   /* fine grain */
      var fT = new T.CanvasTexture(cC); fT.colorSpace = T.SRGBColorSpace; fT.anisotropy = 4;
      var bT = new T.CanvasTexture(cB);
      var floorM = new T.Mesh(new T.PlaneGeometry(FS, FS), new T.MeshStandardMaterial({ map: fT, bumpMap: bT, bumpScale: 2.2, roughness: 0.92, metalness: 0 }));
      floorM.rotation.x = -Math.PI / 2; floorM.position.set(2, 0, 0); E.add(floorM);

      /* web texture for the walls: dark mauve with pale cells and strands, tiles side to side */
      var WW = 1024, WH = 256, cw = document.createElement('canvas'); cw.width = WW; cw.height = WH; var xw = cw.getContext('2d');
      var gr = xw.createLinearGradient(0, 0, 0, WH); gr.addColorStop(0, '#6e5058'); gr.addColorStop(0.5, '#4f3644'); gr.addColorStop(1, '#2e1e28'); xw.fillStyle = gr; xw.fillRect(0, 0, WW, WH);
      function wrap(fn) { fn(0); fn(-WW); fn(WW); }
      for (var li = 0; li < 150; li++) { var lx = rnd() * WW, ly = rnd() * WH, lr = 14 + rnd() * 34;   /* big lumps, lit from above */
        wrap(function (o) { var lg = xw.createRadialGradient(lx + o - lr * 0.25, ly - lr * 0.3, lr * 0.1, lx + o, ly, lr); lg.addColorStop(0, 'rgba(200,165,170,.38)'); lg.addColorStop(0.7, 'rgba(110,75,90,.18)'); lg.addColorStop(1, 'rgba(30,15,25,.35)');
          xw.fillStyle = lg; xw.beginPath(); xw.ellipse(lx + o, ly, lr, lr * 0.7, 0, 0, 6.283); xw.fill(); }); }
      for (var ci = 0; ci < 340; ci++) { var ex = rnd() * WW, ey = rnd() * WH, erx = 6 + rnd() * 20, ery = 4 + rnd() * 13, ea = rnd() * 3.14;
        wrap(function (o) { xw.beginPath(); xw.ellipse(ex + o, ey, erx, ery, ea, 0, 6.283); xw.fillStyle = 'rgba(120,80,105,.28)'; xw.fill(); xw.strokeStyle = 'rgba(235,205,225,.30)'; xw.lineWidth = 1; xw.stroke(); }); }
      for (var si = 0; si < 1100; si++) { var sx = rnd() * WW, sy = rnd() * WH, L = 20 + rnd() * 110, an = rnd() * 6.283, bend = (rnd() - 0.5) * 40, al = 0.08 + rnd() * 0.3, lw = 0.5 + rnd() * 1.1;
        wrap(function (o) { xw.beginPath(); xw.moveTo(sx + o, sy); xw.quadraticCurveTo(sx + o + Math.cos(an) * L / 2 - Math.sin(an) * bend, sy + Math.sin(an) * L / 2 + Math.cos(an) * bend, sx + o + Math.cos(an) * L, sy + Math.sin(an) * L);
          xw.strokeStyle = 'rgba(240,222,235,' + al + ')'; xw.lineWidth = lw; xw.stroke(); }); }
      var wT = new T.CanvasTexture(cw); wT.colorSpace = T.SRGBColorSpace; wT.wrapS = T.RepeatWrapping; wT.anisotropy = 4;

      /* the cave wall: a lumpy raised band around the cave's edge, from the floor up and back */
      var CX = 2.5, CZ = 0, RX = 254, RZ = 202, A = 220, RS = 22;
      function wallH(th, d, Wd, Hm) { var q = Math.max(0, d) / Wd; var y = Hm * (q >= 1 ? 1 : q * q * (3 - 2 * q)); return y + 9 * vn(th * 10 + 3, d * 0.05) * Math.min(1, Math.max(0, d) / 25); }
      function prm(th) { return { Wd: 70 + 34 * fbm(th * 1.3 + 2, 1.7), Hm: 44 + 30 * fbm(th * 1.7 + 9, 4.1) }; }
      var pos = [], uv = [], idx = [];
      for (var i = 0; i <= A; i++) {
        var th = i / A * Math.PI * 2, c = Math.cos(th), sn = Math.sin(th), nx = c / RX, nz = sn / RZ, nl = Math.hypot(nx, nz); nx /= nl; nz /= nl;
        var P = prm(th);
        for (var j = 0; j <= RS; j++) { var qq = j / RS, d = -8 + qq * qq * P.Wd * 3.2;
          pos.push(CX + RX * c + nx * d, wallH(th, d, P.Wd, P.Hm) - (d < 0 ? 1 : 0), CZ + RZ * sn + nz * d); uv.push(i / A * 7, Math.min(1, qq * 1.6)); }
      }
      for (i = 0; i < A; i++) for (var j2 = 0; j2 < RS; j2++) { var a0 = i * (RS + 1) + j2, b0 = a0 + RS + 1; idx.push(a0, b0, a0 + 1, b0, b0 + 1, a0 + 1); }
      var wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); wg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); wg.setIndex(idx); wg.computeVertexNormals();
      E.add(new T.Mesh(wg, new T.MeshStandardMaterial({ map: wT, roughness: 0.85, metalness: 0, side: T.DoubleSide })));

      /* pale silk patches on the floor (where the 2D map has its pale stones) */
      [[95, 120], [110, 200], [505, 110], [495, 205], [220, 315], [385, 318]].forEach(function (q2, k2) {
        var g = new T.Group(), rr = 17 + (k2 % 3) * 3;
        var disc = new T.Mesh(new T.CircleGeometry(rr, 40), new T.MeshStandardMaterial({ color: 0xb4a69c, roughness: 0.35, metalness: 0.05, transparent: true, opacity: 0.72 }));
        var ring = new T.Mesh(new T.RingGeometry(rr - 1.6, rr + 0.6, 48), new T.MeshBasicMaterial({ color: 0xf4efe9, transparent: true, opacity: 0.9 }));
        disc.rotation.x = ring.rotation.x = -Math.PI / 2; disc.position.y = 0.5; ring.position.y = 0.7; g.add(disc); g.add(ring);
        g.scale.set(1, 1, 1.25); g.position.set(q2[0] - 300, 0, q2[1] - 150); E.add(g);
      });

      /* braziers on the wall, mostly along the back */
      function flameTex(c1, c2) { var cv = document.createElement('canvas'); cv.width = 64; cv.height = 128; var x = cv.getContext('2d'); var g2 = x.createRadialGradient(32, 92, 2, 32, 80, 60);
        g2.addColorStop(0, c1); g2.addColorStop(0.35, c2); g2.addColorStop(1, 'rgba(255,90,0,0)'); x.fillStyle = g2; x.beginPath(); x.ellipse(32, 72, 26, 56, 0, 0, 6.283); x.fill(); var t3 = new T.CanvasTexture(cv); t3.colorSpace = T.SRGBColorSpace; return t3; }
      var fOut = flameTex('rgba(255,230,160,1)', 'rgba(255,120,30,.85)'), fIn = flameTex('rgba(255,255,235,1)', 'rgba(255,200,90,.9)');
      var glowC = document.createElement('canvas'); glowC.width = glowC.height = 64; var gx3 = glowC.getContext('2d'), gg = gx3.createRadialGradient(32, 32, 0, 32, 32, 32);
      gg.addColorStop(0, 'rgba(255,150,60,.55)'); gg.addColorStop(1, 'rgba(255,120,40,0)'); gx3.fillStyle = gg; gx3.fillRect(0, 0, 64, 64); var glowT = new T.CanvasTexture(glowC);
      var iron = new T.MeshStandardMaterial({ color: 0x2b2420, roughness: 0.6, metalness: 0.7 });
      var fires = [];
      [-150, -114, -66, -30, 22, 158].forEach(function (deg, k3) {
        var th2 = deg * Math.PI / 180, c2 = Math.cos(th2), s2 = Math.sin(th2), nx2 = c2 / RX, nz2 = s2 / RZ, nl2 = Math.hypot(nx2, nz2); nx2 /= nl2; nz2 /= nl2;
        var P2 = prm(th2), d2 = P2.Wd * 0.62, y2 = wallH(th2, d2, P2.Wd, P2.Hm);
        var bx = CX + RX * c2 + nx2 * d2, bz = CZ + RZ * s2 + nz2 * d2, g3 = new T.Group(); g3.position.set(bx, y2, bz);
        var post = new T.Mesh(new T.CylinderGeometry(2.2, 3.4, 16, 10), iron); post.position.y = 8; g3.add(post);
        var bowl = new T.Mesh(new T.CylinderGeometry(8, 4, 6, 16), iron); bowl.position.y = 18; g3.add(bowl);
        var coal = new T.Mesh(new T.CircleGeometry(7, 16), new T.MeshBasicMaterial({ color: 0xff7a2a })); coal.rotation.x = -Math.PI / 2; coal.position.y = 21.2; g3.add(coal);
        var mk2 = function (tex, sx, sy, op) { var sp = new T.Sprite(new T.SpriteMaterial({ map: tex, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: op })); sp.scale.set(sx, sy, 1); sp.position.y = 21 + sy * 0.4; g3.add(sp); return sp; };
        var so = mk2(fOut, 20, 38, 0.95), si2 = mk2(fIn, 11, 22, 0.95), gl = mk2(glowT, 110, 110, 0.55); gl.position.y = 30;
        E.add(g3);
        var lp = new T.Vector3(bx, y2 + 34, bz), I = 24000, l = new T.PointLight(0xffa055, I, 520, 2); l.position.copy(lp); E.add(l);
        fires.push({ p: lp, I: I, l: l, so: so, si: si2, gl: gl, ph: k3 * 1.7 });
      });
      return {
        sc: E, fires: fires,
        tick: function (dt, tt) {
          fires.forEach(function (f) {
            var fl = reduce ? 1 : 0.82 + 0.18 * (0.6 * Math.sin(tt * 9.1 + f.ph) * 0.5 + 0.5) + 0.12 * (vn(tt * 6 + f.ph * 10, f.ph) - 0.5);
            f.l.intensity = f.I * fl; f.so.scale.set(20 * (0.9 + 0.1 * fl), 38 * fl, 1); f.si.scale.set(11, 22 * (0.85 + 0.2 * fl), 1); f.gl.material.opacity = 0.45 * fl;
          });
        }
      };
    }

    /* ---------- per frame ---------- */
    var last = performance.now(), t = 0;
    function frame(now) {
      requestAnimationFrame(frame);
      if (document.hidden) { last = now; return; }
      var dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
      pawns.forEach(function (p) {
        var w = W(p.u.x, p.u.y); p.g.position.set(w[0], 0, w[1]);
        p.g.visible = p.u.g.style.opacity !== '0';
        var on = me && p.u.k === me; p.ring.material.opacity = on ? 0.55 + 0.35 * Math.sin(t * 4) : 0;
        p.spr.scale.setScalar(on ? 23 : 19);
        trailUpdate(p.trail, w[0], w[1], now);
      });
      var a = W(bs.x, bs.y), tk = S.tank(), tw = tk ? W(tk.x, tk.y) : null;
      spiderTick(arrax, a[0], a[1], tw ? Math.atan2(tw[0] - a[0], tw[1] - a[1]) : null, dt, t);
      var km = mobs.khalith;
      khal.g.visible = !!(km && km.vis);
      if (km && km.vis) {
        var kw = W(km.x, km.y), kv = khal.lx === null ? null : Math.atan2(kw[0] - khal.lx, kw[1] - khal.lz);
        spiderTick(khal, kw[0], kw[1], kv != null && Math.hypot(kw[0] - khal.lx, kw[1] - khal.lz) > 0.05 ? kv : null, dt, t);
      }
      camTick(dt, t);
      if (env) { env.tick(dt, t); fireL.forEach(function (l, i) { l.intensity = env.fires[i].l.intensity; }); r0.render(env.sc, cam); }
      r.render(sc, cam); css.render(cssSc, cam);
      syncLabels();
    }
    requestAnimationFrame(frame);
  }
})();
