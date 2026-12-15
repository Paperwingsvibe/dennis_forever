/* 3D stage (test): open khalith.html?stage=3d.
   The normal 2D engine still runs the fight; this view reads its positions every frame.
   - The arena drawing and every effect lie flat on a 3D floor (CSS 3D), so all existing effects show up as they are.
   - Raiders and the two spiders are 3D models (three.js) that glide, leave short trails and cast shadows.
   - Labels, call-out bubbles and cast bars stand upright over the floor so they stay readable.
   - The camera eases to frame the action; drag to turn, scroll to zoom, right-drag to pan (phones: full screen). */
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
      var bd = add(new T.CylinderGeometry(4.2, 7.2, 14, 22), m, 10);
      var hd = add(SPH, m, 21.5); hd.scale.setScalar(5.4);
      var spr = new T.Sprite(new T.SpriteMaterial({ map: iconTex(u), depthWrite: false })); spr.scale.set(19, 19, 1); spr.position.y = 37; g.add(spr);
      sc.add(g);
      return { u: u, g: g, spr: spr, col: col, parts: [bd, hd], stand: null, trail: trail(col), lx: null, lz: null, mat: m, spd: 0, kick: 0, kx: 0, kz: 0, jab: null, next: 0.5 + Math.random() * 2, poison: 0, bub: 0, coc: null };
    });

    /* ---------- real characters (test): a guild member's armory render from Blizzard, standing on their spot ----------
       The PNG is kept exactly as Blizzard serves it (assets/renders); only the area with the character is shown, by
       texture coordinates. It turns to face the camera like a cut-out, and the role icon floats above it. */
    var STANDTINT = 0xfff1e4, STAND = { tank: { src: 'assets/renders/shaysdead-main-raw.png?v=1', h: 60, glow: 0x8fbaff, who: 'Shaysdead' } };
    var standDone = {};
    pawns.forEach(function (p) {
      var cfg = STAND[p.u.k]; if (!cfg || standDone[p.u.k]) return; standDone[p.u.k] = 1;
      var im = new Image();
      im.onload = function () {
        var w = im.naturalWidth, h = im.naturalHeight, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
        var cx2 = cv.getContext('2d'); cx2.drawImage(im, 0, 0);
        var px = cx2.getImageData(0, 0, w, h).data, x0 = w, x1 = 0, y0 = h, y1 = 0;
        for (var yy = 0; yy < h; yy += 2) for (var xx = 0; xx < w; xx += 2) if (px[(yy * w + xx) * 4 + 3] > 8) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; }
        x0 = Math.max(0, x0 - 4); y0 = Math.max(0, y0 - 4); x1 = Math.min(w, x1 + 4); y1 = Math.min(h, y1 + 4);
        var tex = new T.CanvasTexture(im); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
        tex.repeat.set((x1 - x0) / w, (y1 - y0) / h); tex.offset.set(x0 / w, 1 - y1 / h);
        var H = cfg.h, Wd = H * (x1 - x0) / (y1 - y0), geo = new T.PlaneGeometry(Wd, H); geo.translate(0, H / 2, 0);
        var m = new T.Mesh(geo, new T.MeshBasicMaterial({ map: tex, color: STANDTINT, transparent: true, alphaTest: 0.04, side: T.DoubleSide }));
        m.position.y = 2.2; p.g.add(m); p.stand = m;
        /* readability on the dark floor: a faint additive copy brightens her a little, and a soft glow sits behind her */
        var lift = new T.Mesh(geo, new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.35, blending: T.AdditiveBlending, depthWrite: false, alphaTest: 0.04 }));
        lift.position.z = 0.05; m.add(lift);
        var gc = document.createElement('canvas'); gc.width = 64; gc.height = 128; var gx = gc.getContext('2d'), gg = gx.createRadialGradient(32, 64, 2, 32, 64, 60);
        gg.addColorStop(0, 'rgba(255,255,255,.9)'); gg.addColorStop(0.5, 'rgba(255,255,255,.35)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); gx.fillStyle = gg; gx.fillRect(0, 0, 64, 128);
        var glow = new T.Mesh(new T.PlaneGeometry(Wd * 1.5, H * 1.15), new T.MeshBasicMaterial({ map: new T.CanvasTexture(gc), color: cfg.glow || 0xffffff, transparent: true, opacity: 0.45, blending: T.AdditiveBlending, depthWrite: false }));
        glow.position.set(0, H * 0.5, -1.5); m.add(glow);
        p.parts.forEach(function (o) { o.visible = false; });
        p.spr.position.y = H + 12;
        var cr = document.createElement('div'); cr.className = 's3dcred'; cr.textContent = cfg.who + ': character render © Blizzard Entertainment'; box.appendChild(cr);
      };
      im.src = cfg.src;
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

    /* ---------- little effects: sparks, bolts, heals, poison, the cure swirl, the cocoon ---------- */
    function glowTex(star) {
      var cv = document.createElement('canvas'); cv.width = cv.height = 64; var x = cv.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
      if (star) { x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 3; x.beginPath(); x.moveTo(32, 2); x.lineTo(32, 62); x.moveTo(2, 32); x.lineTo(62, 32); x.stroke(); }
      var tx2 = new T.CanvasTexture(cv); return tx2;
    }
    var dotT = glowTex(false), starT = glowTex(true), LIVE = [];
    function spr(tex, col, size, op) { var o = new T.Sprite(new T.SpriteMaterial({ map: tex, color: col, blending: T.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false, opacity: op == null ? 1 : op })); o.scale.setScalar(size); o.renderOrder = 5; sc.add(o); return o; }
    function kill(o) { sc.remove(o); o.material.dispose(); }
    function burst(x, y, z, col, n, spd, size, life) {
      for (var i = 0; i < n; i++) (function () {
        var o = spr(dotT, col, size), a = Math.random() * 6.283, v = spd * (0.5 + Math.random() * 0.7), vx = Math.cos(a) * v, vz = Math.sin(a) * v, vy = spd * (0.2 + Math.random() * 0.7), L = life * (0.7 + Math.random() * 0.5), age = 0;
        o.position.set(x, y, z);
        LIVE.push(function (dt) { age += dt; if (age >= L) { kill(o); return false; } o.position.x += vx * dt; o.position.y += vy * dt; o.position.z += vz * dt; vy -= 90 * dt; o.material.opacity = 1 - age / L; return true; });
      })();
      var f = spr(dotT, col, size * 4, 0.9), fa = 0; f.position.set(x, y, z);
      LIVE.push(function (dt) { fa += dt; if (fa > 0.2) { kill(f); return false; } f.material.opacity = 0.9 * (1 - fa / 0.2); f.scale.setScalar(size * (4 + fa * 24)); return true; });
    }
    function shock(x, z, col, r1, life) {
      var m = new T.Mesh(new T.RingGeometry(0.7, 1, 48), new T.MeshBasicMaterial({ color: col, transparent: true, depthWrite: false, depthTest: false, side: T.DoubleSide, blending: T.AdditiveBlending })); m.renderOrder = 4;
      m.rotation.x = -Math.PI / 2; m.position.set(x, 1, z); sc.add(m); var age = 0;
      LIVE.push(function (dt) { age += dt; var q = age / life; if (q >= 1) { sc.remove(m); m.geometry.dispose(); m.material.dispose(); return false; } m.scale.setScalar(4 + r1 * q); m.material.opacity = 0.9 * (1 - q); return true; });
    }
    function pawnOf(u) { for (var i = 0; i < pawns.length; i++) if (pawns[i].u === u) return pawns[i]; return null; }
    var V1 = new T.Vector3(), V2 = new T.Vector3();

    /* Arrax: a stab with the front legs at the tank every couple of seconds; Dreadful Pierce is a big lunge */
    var atk = null, nextAtk = 1.5;
    function strike(big) { atk = { t: big ? 0.15 : 0, dur: big ? 0.75 : 0.55, big: big, hit: false }; }
    function atkTick(dt) {
      if (!atk) return;
      atk.t += dt; var q = atk.t / atk.dur, L = atk.big ? 1 : 0.55;
      if (q >= 1) { atk = null; arrax.body.position.z = 0; arrax.body.rotation.x = 0; return; }
      var wind = q < 0.45 ? Math.sin(q / 0.45 * Math.PI / 2) : 0, stab = q >= 0.45 ? 1 - (q - 0.45) / 0.55 : 0;
      arrax.body.rotation.x = (-0.24 * wind + 0.08 * stab) * L;
      arrax.body.position.z = (-3 * wind + 9 * stab) * L;
      [0, 4].forEach(function (i) { arrax.legs[i].up.rotation.z += (q < 0.45 ? 1.15 * wind : 1.15 * Math.max(0, stab * 2 - 1) - 0.3 * stab) * L; });
      if (!atk.hit && q >= 0.5) { atk.hit = true; impact(atk.big); }
    }
    function impact(big) {
      var p = pawnOf(S.tank()); if (!p) return;
      V1.copy(p.g.position); V2.copy(arrax.g.position).sub(V1).setY(0).normalize();
      burst(V1.x - V2.x * 4, 22, V1.z - V2.z * 4, big ? 0xff4a3a : 0xfff0c0, big ? 22 : 8, big ? 100 : 55, big ? 5.5 : 3.4, big ? 0.55 : 0.4);   /* on the tank's near side, so Arrax doesn't hide it */
      if (big) shock(V1.x, V1.z, 0xff4a3a, 30, 0.7);
      p.kick = big ? 7 : 2.5; p.kx = -V2.x; p.kz = -V2.z;
    }

    /* raiders: a small attack wiggle only (no projectiles): melee and ranged toward the nearest spider, healers toward the tank */
    function raiders(dt) {
      var tk = pawnOf(S.tank());
      pawns.forEach(function (p) {
        if (p.jab) { p.jab.t += dt; if (p.jab.t > p.jab.d) p.jab = null; }
        if (p.coc || p.u.k === 'tank' || !p.g.visible) return;
        p.next -= dt; if (p.next > 0 || p.spd > 12) return;
        var me2 = p.g.position, tg = arrax.g.position;
        if (p.u.k === 'heal' && tk) tg = tk.g.position;
        else if (khal.g.visible && khal.g.position.distanceTo(me2) < tg.distanceTo(me2)) tg = khal.g.position;
        V1.copy(tg).sub(me2).setY(0).normalize();
        var melee = p.u.k === 'melee';
        p.jab = { t: 0, d: melee ? 0.32 : 0.4, a: melee ? 5 : 3, x: V1.x, z: V1.z };
        p.next = melee ? 0.9 + Math.random() * 0.6 : p.u.k === 'range' ? 1.4 + Math.random() * 1.4 : 2.4 + Math.random() * 1.8;
      });
    }

    /* poison: a green glow and rising bubbles until cured or worn off */
    var GREEN = new T.Color(0x5cff6a), BLACK = new T.Color(0x000000);
    function poisonTick(p, dt) {
      if (p.poison <= 0) return;
      p.poison -= dt; var on = p.poison > 0;
      p.mat.emissive.copy(on ? GREEN : BLACK); p.mat.emissiveIntensity = on ? 0.35 + 0.1 * Math.sin(t * 8) : 1;
      if (p.stand) p.stand.material.color.set(on ? 0xa8ff9e : STANDTINT);
      if (!on || reduce) return;
      p.bub -= dt; if (p.bub > 0) return; p.bub = 0.16;
      var o = spr(dotT, 0x7dff6a, 2.6 + Math.random() * 1.6, 0.9), a = Math.random() * 6.283, age = 0, L = 0.7 + Math.random() * 0.3, x0 = p.g.position.x + Math.cos(a) * 7, z0 = p.g.position.z + Math.sin(a) * 7;
      o.position.set(x0, 8 + Math.random() * 10, z0);
      LIVE.push(function (dt2) { age += dt2; if (age >= L) { kill(o); return false; } o.position.y += 24 * dt2; o.position.x = x0 + Math.sin(age * 12 + a) * 1.5; o.material.opacity = 0.9 * (1 - age / L); return true; });
    }
    /* the cure: sparkles spin up around the player and a ring flashes at their feet */
    function cure(p) {
      p.poison = 0; p.mat.emissive.copy(BLACK); p.mat.emissiveIntensity = 1; if (p.stand) p.stand.material.color.set(STANDTINT);
      var px = p.g.position.x, pz = p.g.position.z, N = 10, parts = [], age = 0, L = 1.25;
      for (var i = 0; i < N; i++) parts.push(spr(starT, i % 2 ? 0xffffff : 0x9dffc4, 9));
      shock(px, pz, 0x9dffc4, 26, 0.8); burst(px, 30, pz, 0xc8ffe0, 8, 30, 3, 0.7);
      LIVE.push(function (dt) {
        age += dt; var q = age / L;
        if (q >= 1) { parts.forEach(kill); return false; }
        var cx = p.g.position.x, cz = p.g.position.z;
        parts.forEach(function (o, i) {
          var ang = age * 8 + i / N * 6.283, rad = 17 - 7 * q, y = 4 + q * 46 + (i % 2) * 5;
          o.position.set(cx + Math.cos(ang) * rad, y, cz + Math.sin(ang) * rad);
          o.material.opacity = q < 0.12 ? q / 0.12 : 1 - Math.max(0, (q - 0.65) / 0.35); o.scale.setScalar(9 * (1 - q * 0.35));
        });
        return true;
      });
    }
    /* Coiled Gallows: silk wraps the player from the feet up; it bursts apart when the raid frees them */
    var silkM = new T.MeshStandardMaterial({ color: 0xf2ede4, roughness: 0.8, metalness: 0, emissive: 0x3a3530, emissiveIntensity: 0.5 });
    var strandM = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, metalness: 0 });
    function cocoon(p) {
      if (p.coc) return;
      var g = new T.Group(), body = new T.Mesh(SPH, silkM); body.scale.set(14, 24, 14); body.position.y = 23; body.castShadow = true; g.add(body);
      for (var i = 0; i < 7; i++) { var rg = new T.Mesh(new T.TorusGeometry(1, 0.05, 6, 32), strandM); rg.position.y = 6 + i * 5.6; rg.scale.setScalar(14.4 * Math.max(0.3, Math.sqrt(Math.max(0, 1 - Math.pow((rg.position.y - 23) / 24, 2))))); rg.rotation.x = Math.PI / 2 + (i % 2 ? 0.25 : -0.25); g.add(rg); }
      g.scale.set(1, 0.01, 1); p.g.add(g); p.coc = { g: g, age: 0 }; p.spr.position.y = 56;
    }
    function free(p) {
      if (!p.coc) return;
      var wp = p.g.position; burst(wp.x, 20, wp.z, 0xf4efe9, 18, 70, 3.6, 0.6); shock(wp.x, wp.z, 0xffffff, 24, 0.6);
      p.g.remove(p.coc.g); p.coc = null; p.spr.position.y = 37;
    }
    function cocTick(p, dt) {
      if (!p.coc) return; var c = p.coc; c.age += dt;
      var grow = Math.min(1, c.age / 0.7), e = 1 - Math.pow(1 - grow, 3);
      c.g.scale.set(1 + (reduce ? 0 : Math.sin(c.age * 7) * 0.03), Math.max(0.01, e), 1);
      c.g.rotation.y = reduce ? 0 : Math.sin(c.age * 3.1) * 0.12 + (1 - e) * 3;   /* wrapping in, then a struggle */
    }
    S.dbg3d = function () { return { atk: atk && { t: atk.t, big: atk.big, hit: atk.hit }, live: LIVE.length, next: nextAtk, t: t }; };   /* testing */
    document.addEventListener('dn:fx', function (ev) {
      var d = ev.detail || {}, p = d.i >= 0 ? pawns[d.i] : null;
      if (d.k === 'pierce') { strike(true); nextAtk = t + 2.4; }
      else if (d.k === 'blight') pawns.forEach(function (q) { q.poison = 3.2; q.bub = Math.random() * 0.2; });
      else if (d.k === 'cleanse' && p) cure(p);
      else if (d.k === 'cocoon' && p) cocoon(p);
      else if (d.k === 'free' && p) free(p);
    });
    document.addEventListener('dn:step', function () {   /* a new step clears anything still running */
      pawns.forEach(function (p) { if (p.coc) { p.g.remove(p.coc.g); p.coc = null; p.spr.position.y = 37; } p.poison = 0; p.mat.emissive.copy(BLACK); p.mat.emissiveIntensity = 1; if (p.stand) p.stand.material.color.set(STANDTINT); });
    });

    /* ---------- upright labels: copies of the floor's text, bubbles and cast bars ---------- */
    var LM = new Map(), CB = new Map(), PV = new T.Vector3();
    /* screen point over Khalith's head, for the Fixate bar and its label */
    function overKhalith(y, br) { if (!khal.g.visible) return null; PV.set(khal.g.position.x, y, khal.g.position.z).project(cam); return [(PV.x + 1) / 2 * br.width, (1 - PV.y) / 2 * br.height]; }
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
        var hk = t.getAttribute('data-at') === 'khalith' ? overKhalith(58, br) : null;
        if (hk) d.el.style.fontSize = '13px';
        d.el.style.transform = 'translate(' + (hk ? hk[0] : rc.left + rc.width / 2 - br.left).toFixed(1) + 'px,' + (hk ? hk[1] - 12 : rc.bottom - br.top).toFixed(1) + 'px) translate(-50%,-100%)';
      });
      LM.forEach(function (d, t) { if (!seen.has(t)) { d.el.remove(); LM.delete(t); } });
      /* cast bars: a dark 110 x 9 rect with the coloured fill rect right after it */
      var seenB = new Set();
      svg.querySelectorAll('#fx rect[width="110"][height="9"]').forEach(function (bg) {
        if (bg.getAttribute('fill') !== '#10161e') return;
        var f = bg.nextElementSibling, d = CB.get(bg);
        bg.classList.add('m3h'); if (f) f.classList.add('m3h');
        if (!d) { d = document.createElement('div'); d.className = 'cb'; d.innerHTML = '<i></i>'; lab.appendChild(d); CB.set(bg, d); }
        if (f && d.firstChild.style.background !== f.getAttribute('fill')) d.firstChild.style.background = f.getAttribute('fill');
        seenB.add(bg);
        var m = f ? getComputedStyle(f).transform : 'none', sx = 1; if (m && m !== 'none') sx = parseFloat(m.split('(')[1]) || 0;
        var rc = bg.getBoundingClientRect();
        d.firstChild.style.transform = 'scaleX(' + Math.max(0, Math.min(1, sx)).toFixed(3) + ')';
        d.style.opacity = effOpacity(bg).toFixed(2);
        var hk = bg.getAttribute('data-at') === 'khalith' ? overKhalith(58, br) : null;
        d.style.transform = 'translate(' + (hk ? hk[0] : rc.left + rc.width / 2 - br.left).toFixed(1) + 'px,' + (hk ? hk[1] : rc.top + rc.height / 2 - br.top).toFixed(1) + 'px) translate(-50%,-50%)';
      });
      CB.forEach(function (d, bg) { if (!seenB.has(bg)) { d.remove(); CB.delete(bg); } });
    }

    var ctl = stage.querySelector('.stctl');

    /* ---------- camera: frames the action and eases between steps, until the viewer takes over ----------
       Drag to turn, scroll to zoom, right-drag (or shift-drag) to pan. It can't go under the floor or too flat,
       and panning stays over the arena. On phones the controls work in full screen, so the page still scrolls. */
    var fine = !!(window.matchMedia && matchMedia('(pointer: fine)').matches);
    var ctr = new T.OrbitControls(cam, r.domElement);
    ctr.enableDamping = true; ctr.dampingFactor = 0.08; ctr.screenSpacePanning = false; ctr.panSpeed = 0.9; ctr.zoomSpeed = 0.9; ctr.rotateSpeed = 0.6;
    ctr.minDistance = 200; ctr.maxDistance = 1000; ctr.minPolarAngle = 0.12; ctr.maxPolarAngle = 1.2;
    var manual = false, rbtn = null;
    ctr.addEventListener('start', function () { if (!manual) { manual = true; if (rbtn) rbtn.hidden = false; } });
    if (ctl) {
      rbtn = document.createElement('button'); rbtn.type = 'button'; rbtn.className = 'stb s3rs'; rbtn.textContent = 'Reset view'; rbtn.title = 'Back to the automatic camera'; rbtn.hidden = true;
      ctl.insertBefore(rbtn, ctl.firstChild);
      rbtn.addEventListener('click', function () { resetView(); });
    }
    var goal = { x: 0, z: 0, d: 700 }, cur = { x: 0, z: 0, d: 700, pol: 0.93, az: 0 }, refit = 0, POL = 0.93;
    function resetView() {   /* ease back from wherever the viewer left the camera */
      var o = V1.copy(cam.position).sub(ctr.target), d = o.length();
      cur.x = ctr.target.x; cur.z = ctr.target.z; cur.d = d; cur.pol = Math.acos(Math.max(-1, Math.min(1, o.y / d))); cur.az = Math.atan2(o.x, o.z);
      manual = false; refit = 0; if (rbtn) rbtn.hidden = true;
    }
    function fit() {
      var pts = [[bs.x, bs.y]]; if (mobs.khalith && mobs.khalith.vis) pts.push([mobs.khalith.x, mobs.khalith.y]);
      units.forEach(function (u) { pts.push([u.x, u.y]); });
      var x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
      pts.forEach(function (p) { var w = W(p[0], p[1]); x0 = Math.min(x0, w[0]); x1 = Math.max(x1, w[0]); z0 = Math.min(z0, w[1]); z1 = Math.max(z1, w[1]); });
      var cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, ex = (x1 - x0) / 2 + 60, ez = (z1 - z0) / 2 + 60;
      var tv = Math.tan(cam.fov * Math.PI / 360), th = tv * cam.aspect;
      goal.d = Math.max(360, Math.min(860, Math.max(ex / th, ez * 1.25 / tv) * 0.9));
      goal.x = cx; goal.z = cz + goal.d * 0.1;   /* aim a little nearer so the arena sits higher, clear of the tip text */
    }
    function camTick(dt, t) {
      var on = fine || document.body.classList.contains('stfull');
      ctr.enabled = on; r.domElement.style.pointerEvents = on ? 'auto' : 'none';
      if (!on && manual) resetView();
      if (manual) {
        ctr.update();
        var tg = ctr.target, ox = tg.x, oz = tg.z;   /* keep the view over the arena */
        tg.x = Math.max(-230, Math.min(230, tg.x)); tg.z = Math.max(-185, Math.min(185, tg.z)); tg.y = 0;
        cam.position.x += tg.x - ox; cam.position.z += tg.z - oz; cam.position.y = Math.max(cam.position.y, 40);
        return;
      }
      refit -= dt; if (refit <= 0) { fit(); refit = 0.6; }
      var k = 1 - Math.exp(-dt * 1.4), azg = reduce ? 0 : Math.sin(t * 0.09) * 0.13;
      cur.x += (goal.x - cur.x) * k; cur.z += (goal.z - cur.z) * k; cur.d += (goal.d - cur.d) * k; cur.pol += (POL - cur.pol) * k;
      cur.az += Math.atan2(Math.sin(azg - cur.az), Math.cos(azg - cur.az)) * k;
      cam.position.set(cur.x + Math.sin(cur.az) * Math.sin(cur.pol) * cur.d, Math.cos(cur.pol) * cur.d, cur.z + Math.cos(cur.az) * Math.sin(cur.pol) * cur.d);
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
       and braziers whose flickering light makes warm pools. */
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
        var w = W(p.u.x, p.u.y);
        if (p.lx !== null) p.spd += (Math.hypot(w[0] - p.lx, w[1] - p.lz) / Math.max(dt, 1e-3) - p.spd) * Math.min(1, dt * 6);
        p.lx = w[0]; p.lz = w[1];
        p.kick = Math.max(0, p.kick - dt * 22);
        var jb = p.jab ? Math.sin(Math.PI * Math.min(1, p.jab.t / p.jab.d)) * p.jab.a : 0;
        p.g.position.set(w[0] + p.kx * p.kick + (p.jab ? p.jab.x * jb : 0), 0, w[1] + p.kz * p.kick + (p.jab ? p.jab.z * jb : 0));
        poisonTick(p, dt); cocTick(p, dt);
        if (p.stand) p.stand.rotation.y = Math.atan2(cam.position.x - p.g.position.x, cam.position.z - p.g.position.z);
        p.g.visible = p.u.g.style.opacity !== '0';
        trailUpdate(p.trail, w[0], w[1], now);
      });
      var a = W(bs.x, bs.y), tk = S.tank(), tw = tk ? W(tk.x, tk.y) : null;
      spiderTick(arrax, a[0], a[1], tw ? Math.atan2(tw[0] - a[0], tw[1] - a[1]) : null, dt, t);
      if (!reduce && !atk && t > nextAtk) { strike(false); nextAtk = t + 1.9 + Math.random() * 0.9; }
      atkTick(dt);
      if (!reduce) raiders(dt);
      LIVE = LIVE.filter(function (f) { return f(dt); });
      var km = mobs.khalith;
      khal.g.visible = !!(km && km.vis);
      if (km && km.vis) {
        var kw = W(km.x, km.y), vic = null;
        pawns.forEach(function (p) { if (p.coc) vic = p; });
        /* once she has wrapped someone she steps back a few yards and faces them, so the cocoon is in view */
        var bx = 0, bz = 0, faceV = null;
        if (vic) { var vx = kw[0] - vic.g.position.x, vz = kw[1] - vic.g.position.z, vd = Math.hypot(vx, vz) || 1; if (vd < 46) { bx = vx / vd * (46 - vd); bz = vz / vd * (46 - vd); } faceV = Math.atan2(-vx, -vz); }
        khal.bx = (khal.bx || 0) + (bx - (khal.bx || 0)) * Math.min(1, dt * 4); khal.bz = (khal.bz || 0) + (bz - (khal.bz || 0)) * Math.min(1, dt * 4);
        var kx2 = kw[0] + khal.bx, kz2 = kw[1] + khal.bz, kv = khal.lx === null ? null : Math.atan2(kx2 - khal.lx, kz2 - khal.lz);
        spiderTick(khal, kx2, kz2, faceV != null ? faceV : (kv != null && Math.hypot(kx2 - khal.lx, kz2 - khal.lz) > 0.05 ? kv : null), dt, t);
      }
      camTick(dt, t);
      if (env) { env.tick(dt, t); fireL.forEach(function (l, i) { l.intensity = env.fires[i].l.intensity; }); r0.render(env.sc, cam); }
      r.render(sc, cam); css.render(cssSc, cam);
      syncLabels();
    }
    requestAnimationFrame(frame);
  }
})();
