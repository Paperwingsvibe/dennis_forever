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

    sc.add(new T.HemisphereLight(0xd8d0ff, 0x1a1420, 1.15));
    var key = new T.DirectionalLight(0xffe4c4, 2.3); key.position.set(-260, 460, 280); key.castShadow = true;
    var sh = key.shadow; sh.mapSize.set(1024, 1024); sh.camera.left = -360; sh.camera.right = 360; sh.camera.top = 300; sh.camera.bottom = -300; sh.camera.near = 50; sh.camera.far = 1400; sh.bias = -0.0008; sh.radius = 4;
    sc.add(key);
    var rim = new T.DirectionalLight(0xa07cff, 1.1); rim.position.set(320, 220, -320); sc.add(rim);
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
      cam.aspect = w / h; cam.updateProjectionMatrix(); refit = 0;
    }
    if (window.ResizeObserver) new ResizeObserver(size).observe(box); else window.addEventListener('resize', size);
    size();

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
      r.render(sc, cam); css.render(cssSc, cam);
      syncLabels();
    }
    requestAnimationFrame(frame);
  }
})();
