/* 3D stage: the default view on every open Barrow Deeps boss page.
   If the browser can't run WebGL the page simply stays on the 2D diagram (and ?stage=2d forces 2D, for troubleshooting).
   The normal 2D engine still runs the fight; this view reads its positions every frame.
   - Each boss has its own room, built here in code (no game art): Khalith's web cave, Chillhowl's ice cavern,
     Tangleclaw's furbolg hall, the Well of Sorrow's stone chamber, Amethrax's crystal room,
     and the prison wing: Del'lynar's arcane chamber, Ravus and Darlissa's long hall and Sonya's pillared room.
   - The arena markings and every effect lie flat on the floor (CSS 3D), so all existing effects show up as they are.
   - Raiders, bosses and adds are 3D models (three.js) that move, attack and cast shadows.
   - Labels, call-out bubbles and cast bars stand upright over the floor so they stay readable.
   - The camera eases to frame the action; drag to turn, scroll to zoom, right-drag to pan (phones: full screen). */
(function () {
  if (/[?&]stage=2d\b/i.test(location.search)) return;
  var S = window.DN_STAGE, ID = S && S.b && S.b.id;
  var HYJ = ['bandalar', 'gloomlurker', 'gharalis', 'kathris', 'decay', 'battalion', 'sylvestris', 'anara', 'minderel', 'stillwind', 'council', 'nythus', 'wildking'];
  if (!S || ['khalith', 'chillhowl', 'tangleclaw', 'well', 'amethrax', 'dellynar', 'ravus', 'sonya', 'umbrinoth'].concat(HYJ).indexOf(ID) < 0) return;
  var sc0 = document.createElement('script'); sc0.src = 'assets/vendor/three3d.min.js?v=5'; sc0.onload = init; document.head.appendChild(sc0);

  function init() {
    var T = window.T3; if (!T) return;
    var stage = S.stage, svg = S.svg, units = S.units, bs = S.bs, mobs = S.mobs;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var r;
    try { r = new T.WebGLRenderer({ antialias: true, alpha: true }); if (!r.getContext()) return; } catch (e) { return; }

    /* per room: background, light colours, the boss ring and hit colours */
    var TH = {
      khalith: { clear: 0x0d0709, hemi: [0xd8d0ff, 0x1a1420, 1.15], key: 0xffe4c4, rim: 0xa07cff, ring: 0xb06bff, hit: 0xff4a3a },
      chillhowl: { clear: 0x060d14, hemi: [0xd4e8ff, 0x10202c, 1.2], key: 0xe8f4ff, rim: 0x7fc8ff, ring: 0x8fd8ff, hit: 0x9fe4ff },
      tangleclaw: { clear: 0x0c0805, hemi: [0xffe4c8, 0x1c140c, 1.1], key: 0xffe0b8, rim: 0xffa860, ring: 0xd9a35a, hit: 0xffc070 },
      well: { clear: 0x050b0f, hemi: [0xcfe6ff, 0x0e1a20, 1.15], key: 0xd8ecff, rim: 0x5fc0e0, ring: 0x5fd0ff, hit: 0x7fdcff },
      amethrax: { clear: 0x09060e, hemi: [0xdccdff, 0x140e1c, 1.1], key: 0xeadcff, rim: 0xb07cff, ring: 0xc78bff, hit: 0xff8a7a },
      dellynar: { clear: 0x06081a, hemi: [0xc8d4ff, 0x10142a, 1.15], key: 0xdfe6ff, rim: 0x8ab4ff, ring: 0x8ab4ff, hit: 0x9fc4ff },
      ravus: { clear: 0x0e0610, hemi: [0xffd4ec, 0x1e0e1a, 1.1], key: 0xffe4f2, rim: 0xff6fb5, ring: 0xff6fb5, hit: 0xff5a8a },
      umbrinoth: { clear: 0x120604, hemi: [0xffc8a0, 0x2a1008, 1.3], key: 0xffd2b0, rim: 0xff6a28, ring: 0xff6a28, hit: 0xff9a50 },
      sonya: { clear: 0x07050e, hemi: [0xddd2ff, 0x1a1428, 1.3], key: 0xe4dcff, rim: 0x9b7bff, ring: 0x9b7bff, hit: 0xb48cff }
    }[ID];
    /* Hyjal Summit rooms: each boss gets its own themed room, built from the same pieces as the Barrow rooms */
    var HYT = {
      bandalar: { clear: 0x07110a, hemi: [0xdff5c8, 0x12200e, 1.15], key: 0xfff0c0, rim: 0xa8e060, ring: 0x9be05a, hit: 0xffd060, fog: 0x07110a, lt: [[0xb8d89a, 0x1c2a10, 0.95], [0xffeeb8, 0.85], [0x7fd060, 0.6]],
        pal: [34, 40, 22, 120, 128, 70], spot: 'rgba(70,120,40,', ox: 250, oz: 205, wall: ['#4a5a30', '#33441f', '#1c2a12'], wh: [54, 34], out: 2.4,
        props: [['tree', 22, 0x5a4026, 0x4f8f34], ['stone', 8, 0x77806a]], cring: [150, 0xc9d88a], motes: 0xd8ff90, fires: ['warm', 4] },
      gloomlurker: { clear: 0x050c0b, hemi: [0xb8d8cc, 0x0c1816, 1.0], key: 0xcfe8dc, rim: 0x5fb89c, ring: 0x6fc9a8, hit: 0x9fe8c8, fog: 0x07120f, lt: [[0x8fb8a8, 0x0c1a16, 0.8], [0xcfe8dc, 0.6], [0x4fb89a, 0.55]],
        pal: [18, 30, 26, 70, 98, 80], spot: 'rgba(40,90,70,', ox: 255, oz: 205, wall: ['#2b4038', '#1d2e28', '#101b17'], wh: [48, 30], out: 2.4,
        props: [['tree', 16, 0x2f2a1e, 0x3a5a3a], ['mush', 10, 0x6fc9a8], ['stone', 6, 0x4a5a52]], pools: 7, motes: 0x9fffd0, fires: ['teal', 3] },
      gharalis: { clear: 0x03060f, hemi: [0xa8c4ff, 0x0a1230, 0.95], key: 0xc8dcff, rim: 0x4f8fff, ring: 0x5fa8ff, hit: 0x8fc8ff, fog: 0x040818, lt: [[0x7894d8, 0x080e28, 0.85], [0xbcd0ff, 0.7], [0x3f78ff, 0.65]],
        pal: [14, 22, 46, 64, 92, 150], spot: 'rgba(60,110,200,', ox: 235, oz: 205, wall: ['#1d2c58', '#131d3d', '#0a1126'], wh: [60, 40], out: 2.0,
        props: [['pearl', 7, 0xcfe4ff], ['pillar', 8, 0x41507a], ['crystal', 8, 0x5fa8ff]], cring: [120, 0x6fa8ff], motes: 0x8fc8ff, fires: ['teal', 3] },
      kathris: { clear: 0x08050e, hemi: [0xd4c4ec, 0x160e22, 0.95], key: 0xe6dcff, rim: 0x9a78d8, ring: 0xa985e8, hit: 0xc8a8ff, fog: 0x0a0612, lt: [[0x9c8cb8, 0x140c20, 0.8], [0xdccdff, 0.65], [0x8a6adf, 0.6]],
        pal: [26, 22, 34, 96, 86, 120], spot: 'rgba(110,80,170,', ox: 245, oz: 205, wall: ['#3a3050', '#271f38', '#150f20'], wh: [58, 40], out: 2.1,
        props: [['tomb', 16, 0x6a6482], ['pillar', 6, 0x544e6c], ['lantern', 4, 0xb890ff]], motes: 0xc8a8ff, fires: ['teal', 4] },
      decay: { clear: 0x0b0c04, hemi: [0xe0e0a8, 0x1c1c08, 1.0], key: 0xf0e8b0, rim: 0xb8c840, ring: 0xaac43c, hit: 0xd4e060, fog: 0x0c0d05, lt: [[0xb8b878, 0x1c1c0a, 0.85], [0xf0e8b0, 0.7], [0x9fb830, 0.6]],
        pal: [32, 30, 14, 118, 112, 50], spot: 'rgba(110,120,30,', ox: 250, oz: 205, wall: ['#4a4a22', '#33331a', '#1c1c0e'], wh: [56, 36], out: 2.3,
        props: [['mush', 18, 0xb8d040], ['tree', 10, 0x4a3a22, 0x6a7a2a], ['stone', 6, 0x6a684a]], motes: 0xd8f060, fires: ['warm', 2] },
      battalion: { clear: 0x0e0904, hemi: [0xffe0b0, 0x241808, 1.05], key: 0xffe8c0, rim: 0xe8a840, ring: 0xf0b848, hit: 0xffd070, fog: 0x100a05, lt: [[0xc8a878, 0x241808, 0.9], [0xffe4b8, 0.8], [0xe09a30, 0.6]],
        pal: [44, 34, 20, 150, 120, 72], spot: 'rgba(160,120,50,', ox: 250, oz: 205, wall: ['#5e4a2a', '#41321c', '#251c10'], wh: [52, 34], out: 2.2,
        props: [['pillar', 12, 0x8a7550], ['shard', 8, 0xf0b848], ['stone', 6, 0x7a6a4a]], cring: [140, 0xf0b848], motes: 0xffd890, fires: ['warm', 5] },
      sylvestris: { clear: 0x050c10, hemi: [0xc8e4f0, 0x0e1c26, 1.1], key: 0xe0f0ff, rim: 0x78c8e8, ring: 0x88d4f0, hit: 0xb8ecff, fog: 0x060e14, lt: [[0x94b8cc, 0x0c1822, 0.9], [0xd8ecff, 0.8], [0x5fb4e0, 0.6]],
        pal: [22, 34, 30, 92, 124, 104], spot: 'rgba(60,130,110,', ox: 250, oz: 205, wall: ['#2e4a4a', '#203434', '#101e20'], wh: [58, 38], out: 2.3,
        props: [['tree', 22, 0x34302a, 0x2f6a58], ['stone', 6, 0x6a7a80], ['lantern', 3, 0x88d4f0]], motes: 0xc8f0ff, fires: ['teal', 3] },
      anara: { clear: 0x060c14, hemi: [0xe0f0ff, 0x142030, 1.2], key: 0xf0f8ff, rim: 0x9fd8f0, ring: 0xa8e0f8, hit: 0xd0f4ff, fog: 0x08101a, lt: [[0xbcd4ec, 0x101c2c, 1.0], [0xf0f8ff, 0.9], [0x78c4f0, 0.6]],
        pal: [52, 68, 84, 196, 222, 240], spot: 'rgba(150,200,240,', ox: 245, oz: 205, wall: ['#56708a', '#3a5068', '#223244'], wh: [60, 40], out: 2.2,
        props: [['tree', 14, 0x6a7280, 0xdcecf8], ['crystal', 10, 0x9fd8f0], ['stone', 6, 0x8aa0b8]], cring: [130, 0xcfeaff], motes: 0xeaf8ff, fires: ['teal', 3] },
      minderel: { clear: 0x0c0804, hemi: [0xf0d4b0, 0x201408, 1.0], key: 0xffe0b8, rim: 0xe89850, ring: 0xe8a458, hit: 0xffc078, fog: 0x0e0905, lt: [[0xc8a47c, 0x20140a, 0.85], [0xffe0b8, 0.75], [0xe08a3c, 0.6]],
        pal: [38, 26, 16, 128, 96, 62], spot: 'rgba(130,90,50,', ox: 250, oz: 205, wall: ['#5a4228', '#3e2c1a', '#241a10'], wh: [56, 36], out: 2.4,
        props: [['stone', 16, 0x7a6850], ['tree', 6, 0x4a3420, 0x5a6a2a], ['lantern', 4, 0xffa858]], motes: 0xffd8a0, fires: ['warm', 4] },
      stillwind: { clear: 0x0a0a12, hemi: [0xffd8c0, 0x1c1620, 1.1], key: 0xffe0c8, rim: 0xf08c5a, ring: 0xf09860, hit: 0xffc090, fog: 0x14101a, lt: [[0xd0a890, 0x1c1620, 0.9], [0xffe0c8, 0.9], [0xf07c48, 0.65]],
        pal: [44, 34, 36, 144, 116, 108], spot: 'rgba(150,100,80,', ox: 215, oz: 190, wall: ['#5e4640', '#42302c', '#261a1c'], wh: [70, 48], out: 2.0,
        props: [['stone', 16, 0x80645c], ['pillar', 5, 0x6a5048]], motes: 0xffc8a0, fires: ['warm', 3] },
      council: { clear: 0x0a0610, hemi: [0xe8d0f0, 0x1a1020, 1.0], key: 0xffe0f4, rim: 0xe068b8, ring: 0xe878c4, hit: 0xffa0e0, fog: 0x0c0712, lt: [[0xb89cc4, 0x180e20, 0.85], [0xf0d8f8, 0.7], [0xd458a8, 0.6]],
        pal: [28, 24, 22, 100, 84, 78], spot: 'rgba(90,120,50,', ox: 240, oz: 205, wall: ['#42304a', '#2c2034', '#18101e'], wh: [58, 38], out: 2.2,
        props: [['thorn', 14, 0xd458a8], ['tree', 8, 0x2c2a20, 0x4a5a2a], ['stone', 4, 0x6a5a6a]], cring: [140, 0xe878c4], motes: 0xff9ad8, fires: ['warm', 4] },
      nythus: { clear: 0x04080f, hemi: [0xb8f0e0, 0x0c1a2a, 1.1], key: 0xd8fff4, rim: 0x58e0c8, ring: 0x68ecd0, hit: 0xa0fff0, fog: 0x050a14, lt: [[0x88d0c4, 0x0c182a, 0.95], [0xd0fff0, 0.75], [0x48d8c0, 0.7]],
        pal: [16, 30, 44, 78, 128, 140], spot: 'rgba(90,220,200,', ox: 240, oz: 205, wall: ['#1e4a58', '#143240', '#0a1c28'], wh: [60, 40], out: 2.0,
        props: [['shard', 14, 0x68ecd0], ['crystal', 10, 0x88f0e0], ['tree', 6, 0x2a3a48, 0x58d8c0]], cring: [130, 0x68ecd0], motes: 0xb8fff0, fires: ['teal', 3] },
      wildking: { clear: 0x0a0a04, hemi: [0xfff0c0, 0x1e1a08, 1.15], key: 0xfff4d0, rim: 0xf0c84a, ring: 0xf4d058, hit: 0xffe080, fog: 0x0e0d05, lt: [[0xd8c890, 0x1e1a0a, 0.95], [0xfff0c8, 0.85], [0xe8b838, 0.65]],
        pal: [32, 34, 16, 126, 122, 64], spot: 'rgba(120,130,40,', ox: 255, oz: 210, wall: ['#585a2a', '#3e4020', '#222412'], wh: [58, 38], out: 2.4,
        props: [['antler', 12, 0xd8cfae], ['tree', 14, 0x4a3a22, 0x5a8a30], ['stone', 6, 0x7a7a5a]], cring: [150, 0xf4d058], motes: 0xffe890, fires: ['warm', 4] }
    };
    if (!TH) TH = HYT[ID];
    function css3(c) { return '#' + ('00000' + c.toString(16)).slice(-6); }

    /* ---------- layers: the room (WebGL) under the flat floor effects (CSS 3D) under the 3D models (WebGL) under the upright labels ---------- */
    var box = document.createElement('div'), box3d = box; box.className = 's3d'; box.style.background = css3(TH.clear); stage.insertBefore(box, stage.firstChild);
    document.body.classList.add('st3d');
    var r0; try { r0 = new T.WebGLRenderer({ antialias: true }); } catch (e) { r0 = null; }
    if (r0) { r0.domElement.className = 's3denv'; box.appendChild(r0.domElement); r0.outputColorSpace = T.SRGBColorSpace; r0.setClearColor(TH.clear, 1); }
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
    var MPz = S.b.map || { ox: 300, oy: 150, k: 1 }, MV = function (q) { return [300 + (q[0] - MPz.ox) * MPz.k, 150 + (q[1] - MPz.oy) * MPz.k]; };
    var SPH = new T.SphereGeometry(1, 22, 16), GOLD = 0xc9a227;
    var ICO = new T.IcosahedronGeometry(1, 1), DOD = new T.DodecahedronGeometry(1, 0), OCT = new T.OctahedronGeometry(1, 0);
    var env = r0 ? buildEnv() : null;
    if (env) document.body.classList.add('st3denv');   /* the room hides the 2D backdrop, so big effects can spill past the arena box */
    if (env) for (var n0 = svg.firstElementChild; n0 && n0.id !== 'puddles'; n0 = n0.nextElementSibling) if (n0.tagName.toLowerCase() !== 'defs') n0.style.display = 'none';

    sc.add(new T.HemisphereLight(TH.hemi[0], TH.hemi[1], TH.hemi[2]));
    var key = new T.DirectionalLight(TH.key, 2.3); key.position.set(-260, 460, 280); key.castShadow = true;
    var sh = key.shadow; sh.mapSize.set(1024, 1024); sh.camera.left = -360; sh.camera.right = 360; sh.camera.top = 300; sh.camera.bottom = -300; sh.camera.near = 50; sh.camera.far = 1400; sh.bias = -0.0008; sh.radius = 4;
    sc.add(key);
    var rim = new T.DirectionalLight(TH.rim, 1.1); rim.position.set(320, 220, -320); sc.add(rim);
    var fireL = [];
    if (env) { key.intensity = 1.5; env.fires.forEach(function (f) { var l = new T.PointLight(f.col, f.I, f.dist, 2); l.position.copy(f.p); sc.add(l); fireL.push(l); }); }
    var STATIC = [];
    sc.children.forEach(function (o) { if (o.isLight && fireL.indexOf(o) < 0) STATIC.push({ l: o, b: o.intensity }); });
    if (env) env.sc.traverse(function (o) { if (o.isLight && !env.fires.some(function (f) { return f.l === o; })) STATIC.push({ l: o, b: o.intensity }); });
    var catcher = new T.Mesh(new T.PlaneGeometry(760, 600), new T.ShadowMaterial({ opacity: 0.5 }));
    catcher.rotation.x = -Math.PI / 2; catcher.position.y = 0.2; catcher.receiveShadow = true; sc.add(catcher);

    /* ---------- raiders: a game-piece figure in the role colour with the role icon above ---------- */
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
      var baseO = add(new T.CylinderGeometry(8.5, 9.5, 3, 28), m, 1.5);
      var rimO = add(new T.TorusGeometry(9.2, 1.1, 8, 32), mg, 3); rimO.rotation.x = Math.PI / 2;
      var bd = add(new T.CylinderGeometry(4.2, 7.2, 14, 22), m, 10);
      var hd = add(SPH, m, 21.5); hd.scale.setScalar(5.4);
      var spr = new T.Sprite(new T.SpriteMaterial({ map: iconTex(u), depthWrite: false })); spr.scale.set(19, 19, 1); spr.position.y = 37; g.add(spr);
      sc.add(g);
      return { u: u, g: g, spr: spr, col: col, parts: [bd, hd], base: [baseO, rimO], stand: null, trail: trail(col), lx: null, lz: null, mat: m, spd: 0, kick: 0, kx: 0, kz: 0, jab: null, next: 0.5 + Math.random() * 2, poison: 0, bub: 0, coc: null };
    });

    var STANDTINT = 0xfff1e4;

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

    /* ---------- the spiders (Khalith): simple generic models built here (no game art) ---------- */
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
      return { kind: 'spider', g: g, body: body, legs: legs, ph: 0, yaw: 0, lx: null, lz: null, spd: 0 };
    }
    /* the real giant spider from the game, dropped into a spider object in place of the shape-built body; skin is an optional texture file */
    var GSP = { gl: null, q: [], busy: false };
    function loadSpider(cb) {
      if (GSP.gl) return cb(GSP.gl); GSP.q.push(cb); if (GSP.busy) return; GSP.busy = true;
      new T.GLTFLoader().load('assets/models/giantspider.glb?v=1', function (gl) { GSP.gl = gl; GSP.q.splice(0).forEach(function (f) { try { f(gl); } catch (er) { console.error('giantspider', er && er.message); } }); }, undefined, function (er) { GSP.busy = false; console.error('giantspider load', er && er.message); });
    }
    function spiderModel(s, sz, skin) {
      loadSpider(function (gl) {
        var m = T.cloneSkinned(gl.scene), inner = new T.Group(); inner.add(m); inner.rotation.y = -Math.PI / 2; s.g.add(inner);   /* the game's models face +x */
        var box = new T.Box3().setFromObject(m), k = (3.4 * sz) / Math.max(1e-3, Math.max(box.max.x - box.min.x, box.max.z - box.min.z));
        inner.scale.setScalar(k); inner.position.y = -box.min.y * k;
        var tx = null;
        if (skin) { var im = new Image(), cvs = document.createElement('canvas'); cvs.width = cvs.height = 1024; tx = new T.CanvasTexture(cvs); tx.flipY = false; tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; im.onload = function () { cvs.getContext('2d').drawImage(im, 0, 0, 1024, 1024); tx.needsUpdate = true; }; im.src = skin; }
        m.traverse(function (o) { if (!o.isMesh) return; o.castShadow = true; o.frustumCulled = false; o.material = o.material.clone(); o.material.metalness = 0; o.material.roughness = 0.8; if (tx) { o.material.map = tx; o.material.needsUpdate = true; } });
        var mixer = new T.AnimationMixer(m), A = {}; gl.animations.forEach(function (c) { A[c.name] = mixer.clipAction(c); });
        s.gm = { mixer: mixer, A: A, cur: null, next: 2 + Math.random() * 3, busy: 0 }; s.body.visible = false;
        if (A.Stand) { A.Stand.play(); s.gm.cur = 'Stand'; }
        if (!document.querySelector('.s3dcred')) { var cr = document.createElement('div'); cr.className = 's3dcred'; cr.textContent = 'Character models from World of Warcraft \u00a9 Blizzard Entertainment'; box3d.appendChild(cr); }
      });
    }
    function gmTick(s, dt) {
      var g = s.gm, A = g.A, want = s.spd > 6 ? 'Walk' : 'Stand';
      if (g.busy > 0) { g.busy -= dt; if (g.busy <= 0) g.cur = null; }
      else {
        g.next -= dt;
        if (want === 'Stand' && g.next <= 0 && A.AttackUnarmed) { want = Math.random() < 0.5 ? 'AttackUnarmed' : (A.AttackUnarmed1 ? 'AttackUnarmed1' : 'AttackUnarmed'); g.busy = A[want].getClip().duration; g.next = 3 + Math.random() * 3; }
        if (want !== g.cur && A[want]) { var o = g.cur && A[g.cur]; A[want].reset().play(); if (o) o.crossFadeTo(A[want], 0.2, false); g.cur = want; }
      }
      if (!reduce) g.mixer.update(dt);
    }
    /* the real Pit Lord from the game (static pose, no animations), standing in for the shape-built body */
    var PIT = { gl: null, q: [], busy: false };
    function pitModel(s, hgt) {
      var go = function (gl) {
        var m = T.cloneSkinned ? T.cloneSkinned(gl.scene) : gl.scene.clone(), inner = new T.Group(); inner.add(m); inner.rotation.y = -Math.PI / 2; s.g.add(inner);   /* the game's models face +x */
        var box = new T.Box3().setFromObject(m), k = hgt / Math.max(1e-3, box.max.y - box.min.y);
        inner.scale.setScalar(k); inner.position.y = -box.min.y * k;
        m.traverse(function (o) { if (!o.isMesh) return; o.castShadow = true; o.frustumCulled = false; o.material = o.material.clone(); o.material.metalness = 0; o.material.roughness = 0.85; if (o.material.map) { o.material.emissiveMap = o.material.map; o.material.emissive = new T.Color(0x7a7a7a); } });   /* lift the dark back and tail so they read in the dim arena */
        s.body.visible = false; s.pit = inner;
        if (!document.querySelector('.s3dcred')) { var cr = document.createElement('div'); cr.className = 's3dcred'; cr.textContent = 'Character models from World of Warcraft \u00a9 Blizzard Entertainment'; box3d.appendChild(cr); }
      };
      if (PIT.gl) return go(PIT.gl); PIT.q.push(go); if (PIT.busy) return; PIT.busy = true;
      new T.GLTFLoader().load('assets/models/pitlord.glb?v=3', function (gl) { PIT.gl = gl; PIT.q.splice(0).forEach(function (f) { try { f(gl); } catch (er) { console.error('pitlord', er && er.message); } }); }, undefined, function (er) { PIT.busy = false; console.error('pitlord load', er && er.message); });
    }
    /* a soft coloured ring under each boss, like the boss circle in 2D, so they read at a glance */
    function halo(s, col, rad) { var m = new T.Mesh(new T.RingGeometry(rad * 0.8, rad, 48), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.55, depthWrite: false, side: T.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.y = 0.4; m.scale.setScalar(1 / s.g.scale.x); s.g.add(m); }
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
      if (s.gm) gmTick(s, dt);
    }

    /* ---------- the other bosses: generic creatures built from simple shapes (no game art) ----------
       All four share one skeleton: hips with two legs, a torso with two arms (shoulder and elbow) and a head.
       They face the tank, walk when the boss moves, swing at the tank and wind up big for the tank busters. */
    function M(c, o) {
      o = o || {}; var m = new T.MeshStandardMaterial({ color: c, roughness: o.r == null ? 0.85 : o.r, metalness: o.m || 0, flatShading: !!o.f });
      if (o.e != null) { m.emissive = new T.Color(o.e); m.emissiveIntensity = o.ei == null ? 1 : o.ei; }
      if (o.op) { m.transparent = true; m.opacity = o.op; }
      return m;
    }
    function add3(par, geo, m, s, p, rr) { var o = new T.Mesh(geo, m); o.scale.set(s[0], s[1], s[2]); o.position.set(p[0], p[1], p[2]); if (rr) o.rotation.set(rr[0], rr[1], rr[2]); o.castShadow = true; par.add(o); return o; }
    function limb(par, len, rTop, rBot, m, segs) { var g = new T.CylinderGeometry(rTop, rBot, len, segs || 9); g.translate(0, -len / 2, 0); var o = new T.Mesh(g, m); o.castShadow = true; par.add(o); return o; }
    function cone(par, r0, h, m, p, rr, segs) { var o = new T.Mesh(new T.ConeGeometry(r0, h, segs || 7), m); o.position.set(p[0], p[1], p[2]); if (rr) o.rotation.set(rr[0], rr[1], rr[2]); o.castShadow = true; par.add(o); return o; }
    function rig(o) {
      var g = new T.Group(), body = new T.Group(); g.add(body);
      var hips = new T.Group(); hips.position.y = o.hipY; body.add(hips);
      var torso = new T.Group(); hips.add(torso);
      var legs = o.noLegs ? [] : [-1, 1].map(function (s) {
        var hip = new T.Group(); hip.position.set(s * o.hipW, 0, 0); hips.add(hip);
        var knee = new T.Group(); knee.position.y = -o.thigh; hip.add(knee);
        return { hip: hip, knee: knee, s: s };
      });
      var arms = [-1, 1].map(function (s) {
        var sh2 = new T.Group(); sh2.position.set(s * o.shW, o.shY, o.shZ || 0); torso.add(sh2);
        var el = new T.Group(); el.position.y = -o.upper; sh2.add(el);
        return { sh: sh2, el: el, s: s };
      });
      var head = new T.Group(); head.position.set(0, o.headY, o.headZ || 0); torso.add(head);
      g.scale.setScalar(o.scale || 1); sc.add(g);
      return { kind: 'rig', o: o, g: g, body: body, hips: hips, torso: torso, legs: legs, arms: arms, head: head, yaw: 0, lx: null, lz: null, spd: 0, ph: 0, cast: 0, jump: null, flare: 0 };
    }

    /* Chillhowl: a hulking white-furred yeti with an icy blue face, curled horns and long arms */
    function yeti() {
      var R = rig({ hipY: 19, hipW: 8.5, thigh: 10, shW: 19, shY: 29, shZ: 1, upper: 18, headY: 32, headZ: 11, armA: -0.12, armOut: 0.22, lean: 0.22, scale: 1.12 });
      var fur = M(0xe9eff3, { f: 1, r: 0.95 }), fur2 = M(0xc5d3dc, { f: 1, r: 0.95 }), skin = M(0x6f93a8, { f: 1, r: 0.7 }), horn = M(0xd8d2c0, { f: 1, r: 0.6 });
      var eye = M(0x9fefff, { e: 0x7fe6ff, ei: 1.6 }), dark = M(0x1d2a33, { r: 0.6 });
      R.legs.forEach(function (l) {
        limb(l.hip, 10.5, 7.6, 6.6, fur); add3(l.hip, ICO, fur, [8.4, 7, 8.4], [0, -3, 0]);
        limb(l.knee, 7, 6.4, 5.8, fur); add3(l.knee, ICO, skin, [6.6, 3.2, 9], [0, -7.2, 2.5]);
      });
      add3(R.torso, ICO, fur, [14, 9, 12], [0, 2, 0]);
      add3(R.torso, ICO, fur, [20, 18, 16], [0, 15, 0]);
      add3(R.torso, ICO, fur, [17, 11, 13], [0, 29, -4]);
      add3(R.torso, ICO, fur2, [12, 12, 6], [0, 13, 11]);
      [[-12, 35, -9, 0.5], [12, 35, -9, -0.5], [0, 38, -11, 0], [-18, 24, -7, 0.9], [18, 24, -7, -0.9], [0, 20, -15, 0]].forEach(function (q) { cone(R.torso, 3.4, 9, fur, [q[0], q[1], q[2]], [-0.7, 0, q[3]], 5); });
      var h = R.head;
      add3(h, ICO, fur, [10, 9, 9.5], [0, 0, 0]);
      add3(h, ICO, skin, [7.4, 6.2, 3.4], [0, -1.6, 7]);
      add3(h, ICO, fur, [9, 2.6, 4.2], [0, 3.6, 7.2]);
      [-3, 3].forEach(function (x) { add3(h, SPH, eye, [1.3, 1.3, 1.3], [x, 1.4, 10]); });
      add3(h, ICO, dark, [4.2, 1.4, 1.2], [0, -4.2, 10]);
      [-2.6, 2.6].forEach(function (x) { cone(h, 0.8, 3, horn, [x, -3.4, 10.4]); });
      [-1, 1].forEach(function (s) { cone(h, 2.6, 11, horn, [s * 7.6, 5, -1], [-0.5, 0, -s * 0.9]); cone(h, 1.4, 7, horn, [s * 12.4, 8.2, -4.6], [-1.4, 0, -s * 0.3]); });
      R.arms.forEach(function (a) {
        limb(a.sh, 18, 6.8, 6, fur); add3(a.sh, ICO, fur, [8, 7, 8], [0, -1, 0]);
        limb(a.el, 17, 6.2, 7.4, fur); add3(a.el, ICO, fur, [8.4, 4.6, 8.4], [0, -14, 0]); add3(a.el, ICO, skin, [7.4, 7.2, 7.8], [0, -19.5, 0.8]);
      });
      return R;
    }
    /* Elder Tangleclaw: an old bear-folk shaman, grey around the muzzle, with a bead necklace and a glowing staff */
    function furbolg() {
      var R = rig({ hipY: 17, hipW: 7.5, thigh: 9, shW: 16, shY: 27, shZ: 1, upper: 13.5, headY: 33, headZ: 5, armA: -0.25, armOut: 0.18, lean: 0.12, scale: 1.15 });
      var fur = M(0x6e4a2c, { f: 1, r: 0.95 }), fur2 = M(0x4c321e, { f: 1, r: 0.95 }), muz = M(0xb88e5e, { f: 1, r: 0.9 }), nose = M(0x1b1410, { r: 0.4 });
      var eye = M(0xffc65a, { e: 0xffa020, ei: 1.2 }), grey = M(0xd9d2c4, { f: 1, r: 0.95 }), wood = M(0x4a3320, { f: 1, r: 0.8 }), bead = M(0xd8c8a0, { r: 0.5 }), claw = M(0xece4d4, { r: 0.5 });
      var red = M(0xa8322a, { f: 1, r: 0.8 }), orb = M(0xb8ffd0, { e: 0x5cff8e, ei: 1.2 });
      R.legs.forEach(function (l) {
        limb(l.hip, 9.5, 6.6, 5.8, fur); add3(l.hip, ICO, fur, [7.6, 7, 7.6], [0, -2.5, 0]);
        limb(l.knee, 7, 5.6, 5, fur2); add3(l.knee, ICO, fur2, [6, 2.8, 8.4], [0, -7.4, 2.2]);
        [-2.4, 0, 2.4].forEach(function (x) { cone(l.knee, 0.7, 2.6, claw, [x, -8.4, 9.6], [1.4, 0, 0], 5); });
      });
      add3(R.torso, ICO, fur, [15, 16, 13], [0, 13, 1]);
      add3(R.torso, ICO, fur, [16, 11, 12], [0, 25, 0]);
      add3(R.torso, ICO, muz, [10, 11, 5], [0, 13, 9.5]);
      [-1, 1].forEach(function (s) { add3(R.torso, ICO, fur2, [7, 5, 7], [s * 15, 29, 0]); });
      var nk = new T.Mesh(new T.TorusGeometry(10.5, 0.6, 6, 28), fur2); nk.position.set(0, 30, 1.5); nk.rotation.x = Math.PI / 2 - 0.35; R.torso.add(nk);
      for (var bi = 0; bi < 9; bi++) { var ba = -0.95 + bi * 0.2375; add3(R.torso, SPH, bi % 3 ? bead : red, [1.4, 1.4, 1.4], [Math.sin(ba) * 10.5, 30 - Math.cos(ba) * 3.2, 1.5 + Math.cos(ba) * 9.8]); }
      cone(R.torso, 1, 4.5, claw, [0, 24.8, 12.4], [Math.PI, 0, 0], 5);
      var h = R.head;
      add3(h, ICO, fur, [9.5, 8.6, 9], [0, 0, 0]);
      add3(h, ICO, muz, [5.2, 4.2, 6.2], [0, -2.4, 8]);
      add3(h, ICO, nose, [2.3, 1.6, 1.7], [0, -1, 14]);
      [-1, 1].forEach(function (s) {
        add3(h, ICO, fur2, [3.2, 3.2, 1.8], [s * 6.8, 7, -1]); add3(h, ICO, muz, [1.8, 1.8, 1], [s * 6.8, 7, -0.1]);
        add3(h, SPH, eye, [1.15, 1.15, 1.15], [s * 3.6, 1.8, 7.6]);
        add3(h, ICO, grey, [3.4, 1.4, 2.2], [s * 3.8, 3.8, 7.2]);
        add3(h, ICO, grey, [3, 3.4, 2.4], [s * 6.4, -3.8, 4]);
      });
      add3(h, ICO, grey, [6.2, 5.2, 3.6], [0, -6.6, 5.6]);
      R.arms.forEach(function (a) {
        limb(a.sh, 13.5, 5.8, 5.2, fur); add3(a.sh, ICO, fur, [6.8, 6, 6.8], [0, -1, 0]);
        limb(a.el, 12, 5.2, 5.6, fur); add3(a.el, ICO, fur2, [5.8, 5.4, 6], [0, -14.5, 0.6]);
      });
      [-2, 0, 2].forEach(function (x) { cone(R.arms[0].el, 0.7, 3.4, claw, [x, -19, 3.2], [2.4, 0, 0], 5); });
      /* the staff, held upright in the left paw */
      var st = new T.Group(); st.position.set(0, -14.5, 1.5); R.arms[1].el.add(st);
      var shaft = new T.Mesh(new T.CylinderGeometry(1.4, 1.8, 80, 7), wood); shaft.position.y = 18; shaft.castShadow = true; st.add(shaft);
      var crook = new T.Mesh(new T.TorusGeometry(4.6, 1.3, 6, 14, Math.PI * 1.25), wood); crook.position.set(-3.6, 58, 0); crook.rotation.z = -0.3; st.add(crook);
      var ob = new T.Mesh(SPH, orb); ob.scale.setScalar(3.4); ob.position.set(-3.6, 58.5, 0); st.add(ob);
      [[1.2, 50, 1.6, red], [-1.6, 49, 1.2, claw], [0.4, 48, -1.8, red]].forEach(function (q) { add3(st, ICO, q[3], [0.8, 5, 1.8], [q[0], q[1], q[2]], [0.2, 0, q[0] * 0.1]); });
      var og = new T.Sprite(new T.SpriteMaterial({ map: dotT, color: 0x6dff9a, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.55 })); og.scale.setScalar(26); og.position.set(-3.6, 58.5, 0); st.add(og);
      R.staff = st; R.orb = orb; R.orbG = og; R.orbP = ob;
      return R;
    }
    /* Amethrax: a crystal golem of dark stone, amethyst shards growing from its shoulders and back, a glowing core */
    function golem() {
      var R = rig({ hipY: 19, hipW: 10, thigh: 9.5, shW: 24, shY: 30, shZ: 0, upper: 15, headY: 38, headZ: 8, armA: -0.2, armOut: 0.2, lean: 0.18, scale: 1.12, punch: 1 });
      var rock = M(0x7a6c90, { f: 1, r: 0.8, e: 0x24143a, ei: 1 }), rock2 = M(0x5a4d6e, { f: 1, r: 0.85, e: 0x1a0e2c, ei: 1 });
      var cry = M(0xb57bff, { f: 1, r: 0.25, m: 0.1, e: 0x8a3cff, ei: 0.85 }), core = M(0xf0d8ff, { e: 0xc890ff, ei: 1.6 }), eye = M(0xe6c8ff, { e: 0xd29bff, ei: 2 });
      R.legs.forEach(function (l) {
        limb(l.hip, 10, 7.6, 6.8, rock, 6); add3(l.hip, DOD, rock, [8, 7, 8], [0, -2, 0]);
        limb(l.knee, 7, 7, 8, rock2, 6); add3(l.knee, DOD, rock2, [8.5, 4, 10], [0, -8.5, 2]);
      });
      add3(R.torso, DOD, rock2, [13, 8, 10], [0, 2, 0]);
      add3(R.torso, DOD, rock, [16, 12, 13], [0, 12, 0]);
      add3(R.torso, DOD, rock, [25, 17, 17], [0, 27, 0], [0.1, 0.3, 0]);
      add3(R.torso, OCT, core, [4.2, 6.4, 3], [0, 26, 15.5]);
      var cg = new T.Sprite(new T.SpriteMaterial({ map: dotT, color: 0xc890ff, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.6 })); cg.scale.setScalar(34); cg.position.set(0, 26, 17); R.torso.add(cg);
      [[-19, 40, -2, 0, 0.5, 3.6, 13], [19, 40, -2, 0, -0.5, 3.6, 13], [0, 42, -9, -0.5, 0, 4.5, 16], [-9, 39, -11, -0.7, 0.35, 3.4, 12], [10, 38, -11, -0.7, -0.4, 3, 10], [-3, 33, -15, -1, 0.1, 2.6, 8], [15, 31, -8, -0.4, -0.9, 2.4, 8]].forEach(function (q) {
        add3(R.torso, OCT, cry, [q[5], q[6], q[5]], [q[0], q[1], q[2]], [q[3], 0, q[4]]);
      });
      var h = R.head;
      add3(h, DOD, rock, [8.5, 7, 8], [0, 0, 0]);
      add3(h, DOD, rock2, [9, 2.6, 5], [0, 3, 3]);
      [-1, 1].forEach(function (s) { add3(h, OCT, eye, [2.2, 0.8, 0.8], [s * 3.2, 0.6, 7]); });
      R.arms.forEach(function (a) {
        limb(a.sh, 15, 7.6, 7, rock, 6); add3(a.sh, DOD, rock, [11, 10, 11], [0, 1, 0]);
        limb(a.el, 15, 7.4, 8.6, rock2, 6); add3(a.el, DOD, rock, [10.5, 9.5, 10.5], [0, -19, 1]);
        add3(a.el, OCT, cry, [2.4, 8, 2.4], [a.s * 5, -7, -5], [-0.6, 0, a.s * 0.5]);
        add3(a.el, OCT, cry, [1.8, 4.5, 1.8], [0, -21, 9], [1.2, 0, 0]);
      });
      R.cry = cry; R.core = core; R.coreG = cg;
      return R;
    }
    /* Well of Sorrow: a water spirit rising from the well, a churning column with long flowing arms */
    function waterLord() {
      var R = rig({ noLegs: 1, hipY: 30, shW: 17, shY: 18, shZ: 0, upper: 16, headY: 32, headZ: 3, armA: -0.35, armOut: 0.38, lean: 0.06, scale: 1.08 });
      var fc = document.createElement('canvas'); fc.width = 128; fc.height = 256; var fx = fc.getContext('2d');
      fx.fillStyle = '#4fb6e2'; fx.fillRect(0, 0, 128, 256);
      for (var k = 0; k < 70; k++) { var x0 = Math.random() * 128, w0 = 2 + Math.random() * 7, y0 = Math.random() * 256, L0 = 40 + Math.random() * 120, gr = fx.createLinearGradient(0, y0, 0, y0 + L0);
        gr.addColorStop(0, 'rgba(230,250,255,0)'); gr.addColorStop(0.5, 'rgba(230,250,255,' + (0.15 + Math.random() * 0.35) + ')'); gr.addColorStop(1, 'rgba(230,250,255,0)');
        fx.fillStyle = gr; [0, -256, 256].forEach(function (o) { fx.fillRect(x0, y0 + o, w0, L0); fx.fillRect(x0 - 128, y0 + o, w0, L0); }); }
      var flow = new T.CanvasTexture(fc); flow.colorSpace = T.SRGBColorSpace; flow.wrapS = flow.wrapT = T.RepeatWrapping; flow.repeat.set(2, 1);
      var wat = new T.MeshStandardMaterial({ color: 0x8fd6f4, map: flow, emissive: 0x0f5a80, emissiveIntensity: 0.75, roughness: 0.12, metalness: 0.15, transparent: true, opacity: 0.86 });
      var foam = M(0xdff6ff, { r: 0.3, e: 0x6fc6e6, ei: 0.4, op: 0.75 }), eye = M(0xe8ffff, { e: 0xaff4ff, ei: 2.2 });
      R.col = [[22, 6, 22, 9], [17, 7, 17, 15], [13.5, 7, 13.5, 22], [12, 7, 12, 28]].map(function (q) { return add3(R.g, SPH, wat, [q[0], q[1], q[2]], [0, q[3], 0]); });
      var fm = new T.Mesh(new T.TorusGeometry(20, 2.2, 8, 32), foam); fm.rotation.x = Math.PI / 2; fm.position.y = 9.5; R.g.add(fm); R.foam = fm;
      add3(R.torso, SPH, wat, [15, 14, 12.5], [0, 12, 0]);
      add3(R.torso, SPH, wat, [13, 9, 11], [0, 20, 1]);
      [-1, 1].forEach(function (s) { add3(R.torso, SPH, wat, [7, 6.5, 7], [s * 15, 18, 0]); });
      var h = R.head;
      add3(h, SPH, wat, [8.4, 9.6, 8.4], [0, 0, 0]);
      [-1, 1].forEach(function (s) { add3(h, SPH, eye, [1.7, 1, 1], [s * 3.2, 1, 7.4]); });
      [[0, 9, -2, -0.5], [-4, 7.5, -3, -0.7], [4, 7.5, -3, -0.7]].forEach(function (q) { cone(h, 2.2, 9, wat, [q[0], q[1], q[2]], [q[3], 0, -q[0] * 0.08], 8); });
      R.arms.forEach(function (a) {
        [[6.2, -3], [5.8, -8.5], [5.4, -14]].forEach(function (q) { add3(a.sh, SPH, wat, [q[0], q[0], q[0]], [0, q[1], 0]); });
        [[5.6, -3.5], [6.6, -10], [7.8, -17]].forEach(function (q) { add3(a.el, SPH, wat, [q[0], q[0], q[0]], [0, q[1], 0]); });
        add3(a.el, SPH, wat, [9, 8.6, 9], [0, -22.5, 0.5]);
      });
      R.flow = flow;
      return R;
    }

    /* ---------- the prison wing (bosses 6-8): generic figures built here from simple shapes (no game art) ---------- */
    var BOXG = new T.BoxGeometry(1, 1, 1);
    function lathe(par, pts, m, y, segs) { var o = new T.Mesh(new T.LatheGeometry(pts.map(function (q) { return new T.Vector2(q[0], q[1]); }), segs || 18), m); o.position.y = y || 0; o.castShadow = true; par.add(o); return o; }
    function rod(par, x1, y1, x2, y2, r, m, z) { var L = Math.hypot(x2 - x1, y2 - y1), o = new T.Mesh(new T.CylinderGeometry(r, r * 0.7, L, 6), m); o.position.set((x1 + x2) / 2, (y1 + y2) / 2, z || 0); o.rotation.z = Math.atan2(y2 - y1, x2 - x1) - Math.PI / 2; o.castShadow = true; par.add(o); return o; }
    function glowAt(par, col, size, p, op) { var g = new T.Sprite(new T.SpriteMaterial({ map: dotT, color: col, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: op == null ? 0.55 : op })); g.scale.setScalar(size); g.position.set(p[0], p[1], p[2]); par.add(g); return g; }
    /* a bat wing on the back: a scalloped membrane and its bones; flaps a little in rigPost */
    function batWing(R, s, pos, span, hh, memb, bone) {
      var g = new T.Group(); g.position.set(pos[0], pos[1], pos[2]); R.torso.add(g);
      var inner = new T.Group(); inner.scale.x = s; g.add(inner);
      var sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(span * 0.45, hh * 0.78); sh.lineTo(span, hh);
      sh.quadraticCurveTo(span * 0.9, hh * 0.42, span * 0.8, hh * 0.1); sh.quadraticCurveTo(span * 0.66, hh * 0.3, span * 0.54, -hh * 0.1);
      sh.quadraticCurveTo(span * 0.4, hh * 0.14, span * 0.26, -hh * 0.24); sh.quadraticCurveTo(span * 0.12, -hh * 0.02, 0, -hh * 0.3); sh.lineTo(0, 0);
      var mb = new T.Mesh(new T.ShapeGeometry(sh, 8), memb); mb.castShadow = true; inner.add(mb);
      rod(inner, 0, 0, span * 0.45, hh * 0.78, 0.75, bone, 0.2); rod(inner, span * 0.45, hh * 0.78, span, hh, 0.5, bone, 0.2);
      [[0.8, 0.1], [0.54, -0.1], [0.26, -0.24]].forEach(function (q) { rod(inner, span * 0.45, hh * 0.78, span * q[0], hh * q[1], 0.32, bone, 0.2); });
      var w = { g: g, s: s, base: s * 0.62 }; g.rotation.set(0.12, w.base, 0); (R.wings = R.wings || []).push(w); return w;
    }
    function tail(R, m, tip, n, len, r0) {   /* a whip-thin demon tail with a spade tip, swaying from the hips */
      var root = new T.Group(); root.position.set(0, 0.5, -4.2); R.hips.add(root); var par = root, segs = [];
      for (var i = 0; i < n; i++) { var j = new T.Group(); j.position.y = i ? -len : 0; j.rotation.x = i ? -0.28 : 2.2; par.add(j); limb(j, len, r0 * (1 - i / n), r0 * (1 - (i + 1) / n) + 0.15, m, 6); segs.push(j); par = j; }
      var sp = new T.Mesh(OCT, tip); sp.scale.set(2.2, 3, 0.6); sp.position.y = -len - 2; par.add(sp);
      R.tail = segs;
    }
    function ghostMat(c, e, op) { return new T.MeshStandardMaterial({ color: c, emissive: e, emissiveIntensity: 0.9, roughness: 0.35, transparent: true, opacity: op || 0.42, depthWrite: false }); }
    function noShadow(o) { o.traverse(function (q) { q.castShadow = false; }); }

    /* Del'lynar Songwood: a tall elven arcanist in a long robe, silver hair, glowing eyes, arcane light in both hands.
       ghost: the same figure as a see-through blue image (Arcane Cascade) */
    function caster(ghost) {
      var R = rig({ noLegs: 1, hipY: 25, shW: 8.6, shY: 20.5, upper: 11, headY: 29, headZ: 0.6, armA: -0.14, armOut: 0.12, lean: 0.03, scale: 1.12, caster: 1 });
      var G = ghost ? ghostMat(0x9fc0ff, 0x3d6cff, 0.4) : null;
      function mm(c, o) { return G || M(c, o); }
      var robe = mm(0x3c48a8, { r: 0.75 }), robe2 = mm(0x232a66, { r: 0.85 }), trim = mm(0xd9b866, { r: 0.35, m: 0.65 }), skin = mm(0xa596d6, { r: 0.65 }), hair = mm(0xe4e8f6, { r: 0.55 });
      var eye = G || M(0xf0f6ff, { e: 0xbcd4ff, ei: 2.4 }), glow = G || M(0xbcd8ff, { e: 0x6a9cff, ei: 1.8 });
      lathe(R.body, [[0, 0], [13.5, 0], [13, 2], [11.4, 8], [9.4, 15], [7.6, 21], [6.4, 25.5], [0, 26]], robe);
      var hem = new T.Mesh(new T.TorusGeometry(13.3, 0.9, 6, 30), trim); hem.rotation.x = Math.PI / 2; hem.position.y = 1.2; R.body.add(hem);
      add3(R.body, BOXG, robe2, [4.6, 23, 1.2], [0, 12, 10], [-0.26, 0, 0]);
      [-1, 1].forEach(function (s) { add3(R.body, BOXG, trim, [0.8, 23, 1.3], [s * 2.6, 12, 10.1], [-0.26, 0, 0]); });
      add3(R.torso, SPH, robe, [7.6, 9, 5.6], [0, 9, 0]);
      add3(R.torso, SPH, robe2, [6.9, 4, 5.2], [0, 1.5, 0]);
      var belt = new T.Mesh(new T.TorusGeometry(6.6, 0.7, 6, 24), trim); belt.rotation.x = Math.PI / 2; belt.scale.set(1, 0.8, 1); belt.position.y = 2.3; R.torso.add(belt);
      add3(R.torso, OCT, glow, [1.2, 1.7, 0.8], [0, 2.3, 5.4]);
      add3(R.torso, SPH, robe2, [10.5, 3.4, 7], [0, 18, -0.5]);
      add3(R.torso, SPH, trim, [5.6, 4, 2], [0, 22, -3.6]);
      [-1, 1].forEach(function (s) { add3(R.torso, SPH, trim, [4.2, 2.4, 4.2], [s * 8.6, 19.6, 0]); cone(R.torso, 1, 4, trim, [s * 9.6, 22.4, 0], [0, 0, -s * 0.5], 5); });
      var h = R.head;
      add3(h, SPH, skin, [3.7, 4.6, 4], [0, 0, 0.4]);
      [-1, 1].forEach(function (s) { cone(h, 0.9, 7.5, skin, [s * 4.8, 1.8, -0.6], [0, 0, -s * 1.15], 5); add3(h, SPH, eye, [0.95, 0.55, 0.5], [s * 1.55, 0.5, 3.95]); });
      add3(h, SPH, hair, [4.1, 4.3, 4.4], [0, 1.5, -0.7]);
      add3(h, SPH, hair, [3.6, 9, 2.2], [0, -5, -3.4]);
      var ci = new T.Mesh(new T.TorusGeometry(4.15, 0.35, 5, 24), trim); ci.rotation.x = Math.PI / 2 - 0.15; ci.position.y = 2.5; h.add(ci);
      add3(h, OCT, glow, [0.7, 1.1, 0.5], [0, 2.9, 4.2]);
      R.hg = [];
      R.arms.forEach(function (a) {
        limb(a.sh, 11, 2.4, 3, robe); add3(a.sh, SPH, robe, [3.4, 3.4, 3.4], [0, -0.5, 0]);
        limb(a.el, 10, 3, 4.6, robe); var cf = new T.Mesh(new T.TorusGeometry(4.5, 0.5, 5, 18), trim); cf.rotation.x = Math.PI / 2; cf.position.y = -10; a.el.add(cf);
        add3(a.el, SPH, skin, [1.7, 2.2, 1.5], [0, -11.6, 0.6]);
        R.hg.push(glowAt(a.el, 0x8ab4ff, 12, [0, -12.6, 1.2], 0.5));
      });
      var ring = new T.Mesh(new T.TorusGeometry(17, 0.45, 6, 56), glow); ring.rotation.x = Math.PI / 2; ring.position.y = 27; R.body.add(ring);
      R.ring = ring; R.motes = [0, 1, 2].map(function (i) { return add3(R.body, OCT, glow, [1.3, 2.2, 1.3], [0, 27, 0]); });
      if (ghost) noShadow(R.g);
      return R;
    }
    /* Ravus: a horned incubus, crimson skin, leather harness, bat wings, hooves and a spade tail */
    function incubus() {
      var R = rig({ hipY: 22, hipW: 4.6, thigh: 10.5, shW: 12.5, shY: 23.5, upper: 11.5, headY: 31, headZ: 1.5, armA: -0.16, armOut: 0.22, lean: 0.1, scale: 1.15 });
      var skin = M(0xa33f5c, { r: 0.6 }), skin2 = M(0x7e2d46, { r: 0.65 }), lea = M(0x1f1522, { r: 0.55, m: 0.1 }), gold = M(0xd8b04a, { r: 0.35, m: 0.7 }), horn = M(0x2c2329, { r: 0.45, f: 1 });
      var hoof = M(0x141014, { r: 0.4 }), eye = M(0xfff0a0, { e: 0xffd24a, ei: 2.2 }), hairM = M(0x140c16, { r: 0.6 });
      var memb = new T.MeshStandardMaterial({ color: 0x5e1a3c, emissive: 0x2a0818, emissiveIntensity: 0.6, roughness: 0.7, side: T.DoubleSide, transparent: true, opacity: 0.93 });
      R.legs.forEach(function (l) {
        limb(l.hip, 10.5, 3.6, 2.8, skin); add3(l.hip, SPH, skin, [4, 5, 4], [0, -3, 0.4]);
        limb(l.knee, 10, 2.6, 1.8, skin2); var kw = new T.Mesh(new T.TorusGeometry(2.7, 0.6, 5, 12), lea); kw.rotation.x = Math.PI / 2; kw.position.y = -1; l.knee.add(kw);
        add3(l.knee, SPH, hoof, [2.4, 1.8, 3.2], [0, -10.5, 0.8]);
      });
      add3(R.torso, SPH, lea, [6.8, 4.2, 5], [0, 0.5, 0]);
      [1, -1].forEach(function (s) { add3(R.torso, BOXG, lea, [5, 10, 0.8], [0, -4, s * 4.6], [s * 0.12, 0, 0]); });
      var bl = new T.Mesh(new T.TorusGeometry(6.9, 0.8, 6, 24), gold); bl.rotation.x = Math.PI / 2; bl.scale.set(1, 0.78, 1); bl.position.y = 2.6; R.torso.add(bl);
      add3(R.torso, SPH, gold, [1.6, 1.6, 1], [0, 2.6, 5.4]);
      add3(R.torso, SPH, skin, [6.4, 6.5, 4.6], [0, 8, 0.6]);
      add3(R.torso, SPH, skin, [9.8, 7, 6], [0, 16.5, 0.3]);
      [-1, 1].forEach(function (s) { add3(R.torso, SPH, skin, [4.6, 3.4, 2.4], [s * 3.6, 17.5, 3.8]); add3(R.torso, BOXG, lea, [1.2, 17, 0.7], [0, 14.5, 5.4], [0.1, 0, s * 0.72]); });
      add3(R.torso, SPH, gold, [1.5, 1.5, 0.8], [0, 15, 6.2]);
      add3(R.torso, SPH, skin, [5, 4, 4], [0, 23.5, -0.8]);
      [-1, 1].forEach(function (s) { add3(R.torso, SPH, skin, [4.4, 4, 4.4], [s * 12.5, 23.5, 0]); });
      add3(R.torso, SPH, lea, [5.2, 2.6, 5.2], [-13, 26.4, 0]);
      [-0.4, 0.4].forEach(function (z) { cone(R.torso, 0.9, 5, gold, [-14.5, 28.5, z * 6], [0, 0, 0.7], 5); });
      var h = R.head;
      add3(h, SPH, skin, [3.9, 4.8, 4.2], [0, 0, 0.4]); add3(h, SPH, skin2, [3.2, 2, 3], [0, -3.2, 1.4]);
      cone(h, 1, 3.4, hairM, [0, -5.6, 3], [Math.PI, 0, 0], 5);
      add3(h, SPH, skin2, [3.6, 0.9, 1.5], [0, 1.7, 3.4]);
      [-1, 1].forEach(function (s) {
        add3(h, SPH, eye, [1, 0.6, 0.5], [s * 1.55, 0.6, 3.95]);
        cone(h, 0.8, 4, skin, [s * 4.2, 0.6, -0.6], [0, 0, -s * 1.25], 5);
        cone(h, 1.6, 7.5, horn, [s * 2.9, 4.6, -0.4], [-0.55, 0, -s * 0.45], 6);
        cone(h, 1.0, 6, horn, [s * 4.9, 8.2, -3.4], [-1.55, 0, -s * 0.25], 6);
        cone(h, 0.6, 4, horn, [s * 5.2, 8, -7.4], [-2.6, 0, -s * 0.1], 5);
      });
      add3(h, SPH, hairM, [4, 3.4, 4.4], [0, 2.4, -0.8]); cone(h, 1.6, 9, hairM, [0, -2, -5.4], [-2.6, 0, 0], 6);
      R.arms.forEach(function (a) {
        limb(a.sh, 11.5, 3.3, 2.8, skin); add3(a.sh, SPH, skin, [3.4, 4.6, 3.4], [0, -4, 0.4]);
        limb(a.el, 11, 2.7, 2.2, skin2); limb(a.el, 6, 2.9, 2.6, lea).position.y = -4;
        add3(a.el, SPH, skin, [2, 2.4, 1.8], [0, -12, 0.4]);
        [-0.9, 0, 0.9].forEach(function (x) { cone(a.el, 0.4, 2.4, horn, [x, -14.2, 1.2], [Math.PI - 0.3, 0, 0], 4); });
      });
      [-1, 1].forEach(function (s) { batWing(R, s, [s * 3.4, 19, -4.6], 27, 22, memb, horn); });
      tail(R, skin2, horn, 5, 5, 1.3);
      return R;
    }
    /* Darlissa: a succubus in dark armour, long hair, swept-back horns, small wings and a coiled whip */
    function succubus() {
      var R = rig({ hipY: 21, hipW: 3.6, thigh: 10, shW: 8, shY: 19.5, upper: 10, headY: 26.5, headZ: 0.8, armA: -0.14, armOut: 0.16, lean: 0.05, scale: 1.1 });
      var skin = M(0xc77aaa, { r: 0.55 }), suit = M(0x2a1830, { r: 0.45, m: 0.25 }), suit2 = M(0x8a2a66, { r: 0.5, m: 0.15 }), gold = M(0xe0b85a, { r: 0.35, m: 0.7 }), horn = M(0x2a1e2a, { r: 0.4, f: 1 });
      var eye = M(0xffe6ff, { e: 0xff7ad6, ei: 2.4 }), hairM = M(0x2b0f33, { r: 0.55 }), lip = M(0x5a1440, { r: 0.4 });
      var memb = new T.MeshStandardMaterial({ color: 0x7a2058, emissive: 0x3a0a28, emissiveIntensity: 0.6, roughness: 0.6, side: T.DoubleSide, transparent: true, opacity: 0.92 });
      R.legs.forEach(function (l) {
        limb(l.hip, 10, 2.9, 2.3, suit); limb(l.knee, 9.5, 2.2, 1.6, suit2);
        add3(l.knee, SPH, suit, [2.4, 2, 2.6], [0, -1, 0.5]); add3(l.knee, SPH, horn, [1.9, 1.5, 2.8], [0, -10, 0.9]);
      });
      add3(R.torso, SPH, suit, [5.4, 3.8, 4.2], [0, 0.5, 0]);
      [1, -1].forEach(function (s) { add3(R.torso, BOXG, suit2, [4.2, 9, 0.6], [0, -3.6, s * 4], [s * 0.18, 0, 0]); });
      add3(R.torso, SPH, suit, [4.3, 5, 3.4], [0, 6.5, 0]);
      var co = new T.Mesh(new T.TorusGeometry(4.3, 0.5, 5, 20), gold); co.rotation.x = Math.PI / 2; co.scale.set(1, 0.8, 1); co.position.y = 4; R.torso.add(co);
      add3(R.torso, SPH, suit, [6.4, 5, 4.4], [0, 13.5, 0.2]);
      add3(R.torso, SPH, gold, [1.2, 1.2, 0.7], [0, 13.5, 4.5]);
      [-1, 1].forEach(function (s) { add3(R.torso, SPH, suit2, [3.1, 2.4, 3.1], [s * 8, 19.4, 0]); });
      add3(R.torso, SPH, skin, [1.8, 2.6, 1.8], [0, 20.5, 0]);
      var h = R.head;
      add3(h, SPH, skin, [3.4, 4.2, 3.6], [0, 0, 0.3]); add3(h, SPH, lip, [1, 0.4, 0.4], [0, -2.4, 3.3]);
      [-1, 1].forEach(function (s) {
        add3(h, SPH, eye, [0.85, 0.5, 0.4], [s * 1.35, 0.5, 3.3]);
        cone(h, 1.2, 6, horn, [s * 2.2, 3.8, -0.6], [-1.05, 0, -s * 0.28], 6); cone(h, 0.7, 5, horn, [s * 2.8, 5.4, -5], [-1.9, 0, -s * 0.12], 5);
        add3(h, SPH, hairM, [1.3, 6, 1.4], [s * 3.2, -3.6, -0.6]);
      });
      add3(h, SPH, hairM, [3.8, 3.8, 4], [0, 1.2, -0.6]); add3(h, SPH, hairM, [3.4, 10, 2.4], [0, -6, -2.9]);
      R.arms.forEach(function (a) {
        limb(a.sh, 10, 2.1, 1.8, skin); add3(a.sh, SPH, suit2, [2.4, 2.4, 2.4], [0, -0.5, 0]);
        limb(a.el, 9.5, 1.9, 1.7, suit); add3(a.el, SPH, skin, [1.5, 1.9, 1.4], [0, -10.5, 0.4]);
      });
      var wh = new T.Group(); wh.position.set(0, -11, 1); R.arms[0].el.add(wh);
      var hd = new T.Mesh(new T.CylinderGeometry(0.6, 0.6, 6, 6), gold); hd.rotation.x = Math.PI / 2; hd.position.z = 2; wh.add(hd);
      var co2 = new T.Mesh(new T.TorusGeometry(3.4, 0.45, 5, 20), suit); co2.position.set(0, -3, 4); co2.rotation.y = Math.PI / 2; wh.add(co2);
      [-1, 1].forEach(function (s) { batWing(R, s, [s * 2.6, 16.5, -3.6], 20, 16, memb, horn); });
      tail(R, suit2, horn, 5, 4.4, 1);
      return R;
    }
    /* Sonya Darkhallow: a fallen warden in dark violet plate, hooded masked helm, bladed pauldrons, a long cape and a moon glaive.
       ghost: the same figure in shadow (the Shadow Barrage ambushes) */
    function warden(ghost) {
      var R = rig({ hipY: 21, hipW: 4, thigh: 10.5, shW: 9.2, shY: 21.5, upper: 11, headY: 28.5, headZ: 1, armA: -0.18, armOut: 0.16, lean: 0.12, scale: 1.12 });
      var G = ghost ? ghostMat(0x2a1440, 0x5a1cb0, 0.62) : null;
      function mm(c, o) { return G || M(c, o); }
      var plate = mm(0x5e5288, { r: 0.4, m: 0.55 }), dark = mm(0x2a2238, { r: 0.6, m: 0.2 }), cloth = mm(0x3a2a5e, { r: 0.85 }), vio = G || M(0xa98aff, { e: 0x6a3cff, ei: 0.7, r: 0.3, m: 0.5 });
      var silver = mm(0xbfbad0, { r: 0.28, m: 0.85 }), skin = mm(0x7c6aa8, { r: 0.6 }), eye = G || M(0xeee4ff, { e: 0xb48cff, ei: 2.8 });
      R.legs.forEach(function (l) {
        limb(l.hip, 10.5, 3.2, 2.6, dark); add3(l.hip, SPH, plate, [3.4, 5, 3.4], [0, -4, 0.6]);
        add3(l.knee, SPH, plate, [2.6, 2.2, 2.6], [0, -0.3, 0.9]); limb(l.knee, 10, 2.5, 2.1, plate);
        add3(l.knee, SPH, plate, [2.6, 1.8, 3.8], [0, -10.4, 1.2]);
      });
      add3(R.torso, SPH, dark, [5.6, 3.6, 4.4], [0, 0.5, 0]);
      [[0, 4.4, 0], [4.2, 0.2, 1.3], [-4.2, 0.2, -1.3]].forEach(function (q) { add3(R.torso, BOXG, plate, [4.6, 7, 0.8], [q[1], -3.4, q[0] === 0 ? 4.4 : q[2]], [0.15, q[1] ? Math.sign(q[1]) * 1.2 : 0, 0]); });
      add3(R.torso, SPH, plate, [6.6, 5.6, 4.6], [0, 8, 0]);
      add3(R.torso, SPH, plate, [8, 6, 5.2], [0, 15.5, 0]);
      var em = new T.Mesh(new T.TorusGeometry(2.6, 0.55, 5, 16, Math.PI * 1.3), vio); em.position.set(0, 16, 5.3); em.rotation.z = -0.6; R.torso.add(em);
      [-1, 1].forEach(function (s) {
        add3(R.torso, SPH, plate, [5.2, 3.6, 5.2], [s * 9.6, 21.5, 0]);
        cone(R.torso, 1.2, 10, silver, [s * 13, 25, 0], [0, 0, -s * 0.95], 4); cone(R.torso, 0.8, 6, silver, [s * 12, 23.6, -2.6], [-0.5, 0, -s * 1.2], 4);
      });
      var cape = new T.Group(); cape.position.set(0, 21, -0.6); R.torso.add(cape);   /* a long cape: a curved shell round her back */
      var capeM = G || new T.MeshStandardMaterial({ color: 0x3a2a5e, roughness: 0.85, side: T.DoubleSide });
      var cs7 = new T.Mesh(new T.CylinderGeometry(8.6, 12.5, 34, 14, 1, true, Math.PI / 2 + 0.25, Math.PI - 0.5), capeM); cs7.position.y = -17; cs7.castShadow = !ghost; cape.add(cs7);
      var ch7 = new T.Mesh(new T.TorusGeometry(12.4, 0.5, 4, 16, Math.PI - 0.5), vio); ch7.rotation.set(Math.PI / 2, 0, Math.PI + 0.25); ch7.position.y = -33.6; cape.add(ch7); R.cape = cape;
      var h = R.head;
      add3(h, SPH, cloth, [4.3, 4.9, 4.7], [0, 0.6, -0.2]); cone(h, 2.2, 6, cloth, [0, 4.6, -2.2], [-0.6, 0, 0], 6);
      add3(h, SPH, silver, [3.2, 3.6, 2], [0, -0.5, 2.7]);
      add3(h, BOXG, eye, [3.6, 0.5, 0.4], [0, 0.6, 4.6]);
      [-1, 1].forEach(function (s) { cone(h, 0.8, 7, skin, [s * 4.8, 1.2, -0.4], [0, 0, -s * 1.2], 5); });
      R.arms.forEach(function (a) {
        limb(a.sh, 11, 2.8, 2.4, dark); add3(a.sh, SPH, plate, [3, 3, 3], [0, -10.6, 0.3]);
        limb(a.el, 10, 2.4, 2.7, plate); add3(a.el, SPH, dark, [1.8, 2.2, 1.8], [0, -11.4, 0.5]);
      });
      /* the moon glaive, held in the right hand: a ring with three curved blades */
      var gl = new T.Group(); gl.position.set(0, -12, 1.4); gl.rotation.y = Math.PI / 2; R.arms[0].el.add(gl);
      var rg = new T.Mesh(new T.TorusGeometry(5, 0.6, 5, 24), silver); gl.add(rg);
      for (var k = 0; k < 3; k++) { var bl = new T.Group(); bl.rotation.z = k * 2.094; gl.add(bl);
        var cr = new T.Mesh(new T.TorusGeometry(7.5, 0.7, 4, 14, 1.5), k ? silver : vio); cr.position.set(1.5, 3.2, 0); cr.scale.set(1, 1, 0.5); bl.add(cr);
        cone(bl, 0.9, 6, silver, [0, 11.4, 0], [0, 0, -0.35], 4); }
      R.glaive = gl;
      if (ghost) noShadow(R.g);
      return R;
    }
    /* Avatar of Vengeance: a hulking spectre of shadow with horns, glowing eyes and torn wings */
    function avatarM() {
      var R = rig({ hipY: 23, hipW: 6.5, thigh: 11.5, shW: 15, shY: 25, upper: 14, headY: 33, headZ: 3, armA: -0.25, armOut: 0.28, lean: 0.22, scale: 1.42 });
      var sh2 = new T.MeshStandardMaterial({ color: 0x3a1f5c, emissive: 0x4a1a8c, emissiveIntensity: 0.65, roughness: 0.5, transparent: true, opacity: 0.86 });
      var dk = M(0x160b24, { r: 0.7, e: 0x2a0a4a, ei: 0.5 }), eye = M(0xf6e0ff, { e: 0xd070ff, ei: 3 }), horn = M(0x0c0612, { r: 0.4, f: 1 });
      var memb = new T.MeshStandardMaterial({ color: 0x2a1240, emissive: 0x3a0a70, emissiveIntensity: 0.6, roughness: 0.6, side: T.DoubleSide, transparent: true, opacity: 0.7 });
      R.legs.forEach(function (l) { limb(l.hip, 11.5, 5, 4, sh2); add3(l.hip, ICO, sh2, [5.4, 6, 5.4], [0, -3, 0]); limb(l.knee, 11, 4, 3.2, dk); add3(l.knee, ICO, dk, [4, 2.4, 5.4], [0, -11, 1.6]); });
      add3(R.torso, ICO, dk, [10, 6, 8], [0, 1, 0]);
      add3(R.torso, ICO, sh2, [13, 11, 10], [0, 12, 0]);
      add3(R.torso, ICO, sh2, [17, 10, 12], [0, 23, -1]);
      [-1, 1].forEach(function (s) { add3(R.torso, ICO, dk, [6.4, 5, 6.4], [s * 15, 26, 0]); cone(R.torso, 1.6, 9, horn, [s * 17, 31, -2], [-0.3, 0, -s * 0.6], 5); });
      glowAt(R.torso, 0xb050ff, 36, [0, 14, 9], 0.55);
      var h = R.head;
      add3(h, ICO, sh2, [7, 7.5, 7.5], [0, 0, 0]); add3(h, ICO, dk, [6, 2.4, 4], [0, -4.6, 3]);
      [-1, 1].forEach(function (s) { add3(h, SPH, eye, [1.6, 0.8, 0.8], [s * 2.6, 0.8, 6.6]); cone(h, 1.8, 10, horn, [s * 5, 6, -1], [-0.4, 0, -s * 0.5], 6); cone(h, 1.1, 7, horn, [s * 8, 12.4, -4.2], [-1.2, 0, -s * 0.2], 5); });
      R.arms.forEach(function (a) {
        limb(a.sh, 14, 4.6, 3.8, sh2); add3(a.sh, ICO, sh2, [5, 5, 5], [0, -1, 0]);
        limb(a.el, 13, 3.8, 4.4, dk); add3(a.el, ICO, sh2, [4.6, 4, 5], [0, -15, 0.6]);
        [-1.4, 0, 1.4].forEach(function (x) { cone(a.el, 0.6, 4, horn, [x, -18.6, 2.2], [Math.PI - 0.4, 0, 0], 4); });
      });
      [-1, 1].forEach(function (s) { batWing(R, s, [s * 5, 22, -6.5], 34, 26, memb, horn); });
      return R;
    }
    /* Guardian Effigy: a raven of carved stone on a plinth, eyes lit violet (Mark of the Raven beams come from them) */
    function effigy(d) {
      var g = new T.Group(), stone = M(0x625e74, { f: 1, r: 0.85 }), stone2 = M(0x403c4e, { f: 1, r: 0.9 }), eye = M(0xf6dcff, { e: 0xd65cff, ei: 2.6 });
      var pd = new T.Mesh(new T.CylinderGeometry(10, 12, 10, 8), stone2); pd.position.y = 5; pd.castShadow = true; g.add(pd);
      var pt = new T.Mesh(new T.CylinderGeometry(9, 9.6, 3, 8), stone); pt.position.y = 11.5; g.add(pt);
      add3(g, SPH, stone, [6, 8.4, 8.6], [0, 21.5, -1], [-0.35, 0, 0]);
      [-1, 1].forEach(function (s) { add3(g, SPH, stone2, [2.4, 7.4, 9.6], [s * 5, 21.5, -2], [-0.3, 0, s * 0.1]); cone(g, 1.2, 5, stone2, [s * 2.6, 13.6, 3], [0.6, 0, 0], 4); });
      cone(g, 3.6, 10, stone2, [0, 15, -9.4], [-2.2, 0, 0], 5);
      add3(g, SPH, stone, [4, 4.2, 4.4], [0, 32.4, 2.6]);
      cone(g, 1.5, 7, stone2, [0, 31.8, 7.8], [Math.PI / 2, 0, 0], 5);
      [-1, 1].forEach(function (s) { add3(g, SPH, eye, [1.1, 1.1, 0.7], [s * 2.4, 33.6, 5.2]); });
      var gl = glowAt(g, 0xd65cff, 20, [0, 33.6, 6], 0.55);
      sc.add(g);
      return { kind: 'statue', g: g, top: 44, col: new T.Color(d.col), ignore: true, still: true, tick: function (dt, t) { gl.material.opacity = 0.45 + (reduce ? 0 : 0.15 * Math.sin(t * 3)); } };
    }
    /* Spirit of Vengeance: a hooded ghost that drifts and can't be hurt */
    function spirit(d) {
      var g = new T.Group(), inner = new T.Group(); g.add(inner);
      var gm = ghostMat(0xb8c8e8, 0x5a7ab0, 0.5), eye = M(0xe0f6ff, { e: 0x9fe8ff, ei: 2.6 });
      var rb = new T.Mesh(new T.LatheGeometry([[0, 2], [1.5, 3], [6, 10], [7.4, 18], [6.6, 26], [4, 30], [0, 31]].map(function (q) { return new T.Vector2(q[0], q[1]); }), 14), gm); inner.add(rb);
      add3(inner, SPH, gm, [4, 4.6, 4.2], [0, 33, 0]); cone(inner, 4.6, 6, gm, [0, 36, -0.8], [-0.2, 0, 0], 8);
      [-1, 1].forEach(function (s) { add3(inner, SPH, eye, [0.8, 0.5, 0.4], [s * 1.4, 33.4, 3.9]); limb(inner, 12, 1.6, 0.6, gm).position.set(s * 6.6, 26, 1); });
      glowAt(inner, 0x9fc8ff, 34, [0, 22, 0], 0.35); noShadow(g); sc.add(g);
      return { kind: 'spirit', g: g, top: 42, col: new T.Color(d.col), ignore: true, tick: function (dt, t) { inner.position.y = 4 + (reduce ? 0 : Math.sin(t * 1.6 + g.position.x) * 2.4); inner.rotation.y = reduce ? 0 : Math.sin(t * 0.7) * 0.4; } };
    }

    /* the rig's pose every frame: walk, breathe, then any cast or jump on top */
    function rigTick(R, x, z, face, dt, t) {
      if (R.lx === null) { R.lx = x; R.lz = z; }
      var v = Math.hypot(x - R.lx, z - R.lz) / Math.max(dt, 1e-3); R.lx = x; R.lz = z;
      R.spd += (v - R.spd) * Math.min(1, dt * 8);
      R.g.position.set(x, 0, z);
      if (face != null) R.yaw = angTo(R.yaw, face, Math.min(1, dt * 5));
      R.g.rotation.y = R.yaw;
      var o = R.o, a = reduce ? 0 : Math.min(1, R.spd / 35); R.ph += dt * (2.5 + R.spd * 0.1);
      var br = reduce ? 0 : Math.sin(t * 1.7);
      R.legs.forEach(function (l) { var w = R.ph + (l.s > 0 ? 0 : Math.PI); l.hip.rotation.x = Math.sin(w) * 0.55 * a; l.knee.rotation.x = Math.max(0, -Math.cos(w)) * 0.8 * a; });
      R.arms.forEach(function (m) {
        var staff = R.staff && m === R.arms[1];
        m.sh.rotation.x = staff ? -0.35 : o.armA - Math.sin(R.ph + (m.s > 0 ? Math.PI : 0)) * 0.35 * a + br * 0.03;
        m.sh.rotation.z = m.s * o.armOut * (1 + br * 0.06); m.sh.rotation.y = 0;
        m.el.rotation.x = staff ? -1.0 : -0.25;
      });
      R.torso.rotation.set(o.lean + br * 0.015, 0, o.noLegs && !reduce ? Math.sin(t * 0.9) * 0.05 : 0);
      R.body.position.set(0, Math.abs(Math.sin(R.ph)) * 1.4 * a + br * 0.35, 0);
      R.head.rotation.y = reduce ? 0 : Math.sin(t * 0.6) * 0.12;
      if (R.cast > 0) {   /* Tangleclaw lifts his staff while Chain Lightning charges */
        R.cast = Math.max(0, R.cast - dt); var e = Math.min(1, (3 - R.cast) / 0.4, R.cast / 0.3), sa = R.arms[1];
        sa.sh.rotation.x = -0.35 + (-1.35 + 0.35) * e; sa.el.rotation.x = -1.0 + 0.35 * e;
        R.torso.rotation.x -= 0.05 * e;
        R.orb.emissiveIntensity = 1.2 + 2.6 * e * (reduce ? 1 : 0.8 + 0.2 * Math.sin(t * 31));
        R.orbG.material.opacity = 0.55 + 0.45 * e; R.orbG.scale.setScalar(26 + 34 * e);
        if (!reduce && e > 0.6 && Math.random() < dt * 14) { R.orbP.getWorldPosition(V1); burst(V1.x, V1.y, V1.z, 0xbfe6ff, 2, 40, 2.4, 0.3); }
      } else if (R.orb) { R.orb.emissiveIntensity = 1.2; R.orbG.material.opacity = 0.55; R.orbG.scale.setScalar(26); }
      if (R.chan > 0) {   /* a spell charging: both hands up and glowing */
        R.chan = Math.max(0, R.chan - dt); var ce = Math.max(0, Math.min(1, (R.chanT - R.chan) / 0.35, R.chan / 0.3));
        R.arms.forEach(function (m) { m.sh.rotation.x = o.armA + (-1.75 - o.armA) * ce; m.sh.rotation.z = m.s * (o.armOut + 0.45 * ce); m.el.rotation.x = -0.25 - 0.35 * ce; });
        R.torso.rotation.x -= 0.08 * ce;
        if (R.hg) R.hg.forEach(function (sp) { sp.scale.setScalar(12 + 30 * ce * (reduce ? 1 : 0.9 + 0.1 * Math.sin(t * 25))); sp.material.opacity = 0.5 + 0.5 * ce; });
      } else if (R.hg) R.hg.forEach(function (sp) { sp.scale.setScalar(12); sp.material.opacity = 0.5; });
      if (R.stun > 0) { R.stun -= dt; R.head.rotation.x = 0.4; R.torso.rotation.x = o.lean + 0.2; R.arms.forEach(function (m) { m.sh.rotation.x = 0.1; m.sh.rotation.z = m.s * 0.1; }); }
      else R.head.rotation.x = 0;
      if (R.spin > 0) { R.spin = Math.max(0, R.spin - dt); R.g.rotation.y = R.yaw + (1 - R.spin / 0.8) * Math.PI * 2; R.arms.forEach(function (m) { m.sh.rotation.z = m.s * 1.35; m.sh.rotation.x = -0.2; }); }
      if (R.jump) jumpTick(R, dt);
    }
    /* Chillhowl's Furious Smash: crouch, leap, arms overhead, crash down as the cast ends */
    function jumpTick(R, dt) {
      var J = R.jump, q = (J.t += dt), o = R.o, y = 0, arm = null, tuck = 0;
      if (q < 0.25) { var c = Math.sin(q / 0.25 * Math.PI / 2); y = -7 * c; arm = o.armA + 0.8 * c; R.torso.rotation.x = o.lean + 0.35 * c; }
      else if (q < 0.95) { var s = (q - 0.25) / 0.7; y = -7 * Math.pow(1 - s, 4) + 58 * Math.sin(s * Math.PI); arm = s < 0.6 ? -2.9 : -2.9 + 1.9 * (s - 0.6) / 0.4; tuck = Math.sin(s * Math.PI); R.torso.rotation.x = o.lean + 0.1 - 0.2 * tuck; }
      else if (q < 1.35) { var rr = (q - 0.95) / 0.4; y = -6 * Math.sin(Math.PI * rr); arm = -1.0 + (o.armA + 1.0) * rr; R.torso.rotation.x = o.lean + 0.3 * (1 - rr); }
      else { R.jump = null; return; }
      if (q >= 0.95 && !J.land) {
        J.land = true; var p = R.g.position;
        shock(p.x, p.z, TH.hit, 120, 0.9); shock(p.x, p.z, 0xffffff, 60, 0.55); burst(p.x, 8, p.z, 0xeaf8ff, 26, 95, 4.5, 0.8);
      }
      R.body.position.y = y;
      R.arms.forEach(function (m) { m.sh.rotation.x = arm; m.el.rotation.x = -0.2; });
      R.legs.forEach(function (l) { l.hip.rotation.x = -0.7 * tuck; l.knee.rotation.x = 1.1 * tuck; });
    }
    /* after the attack pose: keep the staff upright, let the golem's crystals breathe, keep the water flowing */
    function rigPost(R, dt, t) {
      if (R.staff) { var sa = R.arms[1]; R.staff.rotation.x = -(sa.sh.rotation.x + sa.el.rotation.x) - R.torso.rotation.x; R.staff.rotation.z = -sa.sh.rotation.z; }
      if (R.cry) {
        R.flare = Math.max(0, R.flare - dt / 1.3); var f = R.flare * R.flare, idle = reduce ? 0 : 0.2 * Math.sin(t * 2.1);
        R.cry.emissiveIntensity = 0.85 + idle + 2.4 * f; R.core.emissiveIntensity = 1.6 + idle * 2 + 3 * f; R.coreG.scale.setScalar(34 + 70 * f); R.coreG.material.opacity = 0.6 + 0.4 * f;
      }
      if (R.ring) {
        R.ring.rotation.z += dt * 0.6; R.ring.position.y = 27 + (reduce ? 0 : Math.sin(t * 1.3) * 1.2);
        R.motes.forEach(function (m, i) { var a = t * 1.1 + i * 2.094; m.position.set(Math.cos(a) * 17, 27 + (reduce ? 0 : Math.sin(t * 2 + i) * 2), Math.sin(a) * 17); m.rotation.y += dt * 2; });
      }
      if (R.wings) R.wings.forEach(function (w) { w.g.rotation.y = w.base + (reduce ? 0 : w.s * Math.sin(t * 2.2 + R.g.position.x * 0.01) * 0.14); });
      if (R.tail) R.tail.forEach(function (j, i) { j.rotation.z = reduce ? 0 : Math.sin(t * 1.8 - i * 0.6) * 0.18; });
      if (R.cape) R.cape.rotation.x = -R.torso.rotation.x + 0.1 + Math.min(0.5, R.spd * 0.008) + (reduce ? 0 : Math.sin(t * 1.5) * 0.03);
      if (R.flow) {
        if (!reduce) { R.flow.offset.y -= dt * 0.35; R.flow.offset.x += dt * 0.05; }
        R.col.forEach(function (b, i) { b.position.x = reduce ? 0 : Math.sin(t * 2.1 + i * 1.3) * 1.6; b.position.z = reduce ? 0 : Math.cos(t * 1.7 + i) * 1.2; b.rotation.y += dt * (0.6 + i * 0.2); });
        R.foam.scale.setScalar(1 + (reduce ? 0 : Math.sin(t * 3) * 0.04));
      }
    }

    /* ---------- the adds: Khalith (a smaller spider) and Tangleclaw's carved totems ---------- */
    var TOTEM = { fire: 1, wind: 1, water: 1, earth: 1 };
    function totem(d) {
      var g = new T.Group(), col = new T.Color(d.col), wd1 = M(0x6b4526, { f: 1, r: 0.85 }), wd2 = M(0x8a5c34, { f: 1, r: 0.85 }), paint = M(col, { e: col, ei: 0.35, r: 0.6 }), stn = M(0x5d564e, { f: 1, r: 0.9 }), dk = M(0x1a120c, { r: 0.7 });
      for (var k = 0; k < 6; k++) { var a = k / 6 * 6.283 + 0.4; add3(g, DOD, stn, [3.6 + (k % 3), 2.6 + (k % 2), 3.6], [Math.cos(a) * 7.5, 1.4, Math.sin(a) * 7.5]); }
      var y = 1.5;
      [[5.6, 10, wd1], [4.8, 9, wd2], [5.2, 9, wd1]].forEach(function (q, i) {
        var c = new T.Mesh(new T.CylinderGeometry(q[0] * 0.95, q[0], q[1], 6), q[2]); c.position.y = y + q[1] / 2; c.castShadow = true; g.add(c);
        var bd = new T.Mesh(new T.TorusGeometry(q[0] + 0.3, 0.9, 5, 6), paint); bd.rotation.x = Math.PI / 2; bd.position.y = y + q[1] - 0.6; g.add(bd);
        [-1, 1].forEach(function (s) { add3(g, ICO, i === 1 ? paint : dk, [1.3, 1, 0.6], [s * 2, y + q[1] * 0.58, q[0] * 0.86]); });
        add3(g, ICO, dk, [2.4, 0.8, 0.6], [0, y + q[1] * 0.28, q[0] * 0.86]);
        y += q[1];
      });
      var em = new T.Group(); em.position.y = y + 6; g.add(em);
      var emm = M(col, { e: col, ei: 1.1, r: 0.3, f: 1 });
      if (d.id === 'fire') { cone(em, 4.6, 12, emm, [0, 1, 0]); cone(em, 2.4, 7, M(0xffe08a, { e: 0xffc040, ei: 1.4 }), [0, 0, 0]); }
      else if (d.id === 'water') add3(em, SPH, M(col, { e: col, ei: 0.9, r: 0.1, op: 0.85 }), [4.8, 5.6, 4.8], [0, 0, 0]);
      else if (d.id === 'earth') add3(em, DOD, emm, [5, 5, 5], [0, 0, 0]);
      else { add3(em, OCT, emm, [4.4, 6.6, 4.4], [0, 0, 0]); [-1, 1].forEach(function (s) { add3(em, OCT, emm, [1.2, 3, 5], [s * 6.5, 1, 0], [0, 0, s * 0.6]); }); }
      var gl = new T.Sprite(new T.SpriteMaterial({ map: dotT, color: col, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.6 })); gl.scale.setScalar(34); gl.position.y = y + 6; g.add(gl);
      sc.add(g);
      return { kind: 'totem', g: g, top: y + 14, col: col, tick: function (dt, t) { em.rotation.y += dt * 1.2; em.position.y = y + 6 + (reduce ? 0 : Math.sin(t * 2 + col.r * 9) * 1.2); gl.material.opacity = 0.5 + (reduce ? 0 : 0.15 * Math.sin(t * 3 + col.g * 7)); } };
    }
    function orb(d) {
      var g = new T.Group(), col = new T.Color(d.col || '#ffffff');
      var o = add3(g, SPH, M(col, { e: col, ei: 0.9, r: 0.3 }), [8, 8, 8], [0, 14, 0]);
      var gl = new T.Sprite(new T.SpriteMaterial({ map: dotT, color: col, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.55 })); gl.scale.setScalar(40); gl.position.y = 14; g.add(gl);
      sc.add(g);
      return { kind: 'orb', g: g, top: 26, col: col, tick: function (dt, t) { o.position.y = 14 + (reduce ? 0 : Math.sin(t * 2) * 1.5); } };
    }

    /* ---------- little effects: sparks, rings, poison, the cure swirl, the cocoon ---------- */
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

    /* ---------- real WoW characters standing in for the chess pieces ----------
       Models exported from Corey's own WoW Forever install with wow.export, trimmed to the animations each role needs (assets/models).
       Fights without swapRoles: every tank marker is the Tauren all fight.
       Fights with swapRoles: pieces stay pieces, and while a step has a role doing something (the engine sends dn:fx 'role') that
       piece turns into the role's character until the next step: tank = Tauren, healer = undead priest, melee = Skyborne rogue,
       ranged = troll hunter or orc mage (alternating each time). */
    var SWAP = !!(S.b && S.b.swapRoles), RMS = [], GLC = {}, rangeN = 0, rolesDone = false;
    var ROLE = {
      tank:   { f: 'tauren-warrior.glb', h: 54, idle: 'Ready1H', run: 'Run', act: ['Attack1H', 'Attack1H_1', 'ShieldBash', 'Special1H'], block: 'ShieldBlock', off: 12 },
      bear:   { f: 'tank-bear-druid.glb', h: 34, idle: 'ReadyUnarmed', run: 'Run', act: ['AttackUnarmed', 'DruidBearSwipe', 'DruidBearBite', 'DruidBearMaul', 'DruidBearBash'], block: 'Dodge', off: 8 },   /* the second tank */
      heal:   { f: 'healer-priest.glb', h: 40, idle: 'ReadySpellOmni', run: 'Run', act: ['SpellCastOmni', 'ChannelCastOmni', 'CastTwistUpBoth'] },   /* support cast: both hands raised */
      melee:  { f: 'rogue-melee.glb', h: 40, idle: 'Ready1H', run: 'Run', act: ['Attack1H', 'AttackOff', 'Attack1HPierce', 'AttackOffPierce', 'SpecialDual'] },
      hunter: { f: 'troll-hunter.glb', h: 48, idle: 'ReadyBow', run: 'Run', act: ['AttackBow', 'AttackBow', 'LoadBow'] },
      mage:   { f: 'range-mage.glb', h: 44, idle: 'ReadySpellDirected', run: 'Run', act: ['SpellCastDirected', 'ChannelCastDirected', 'CastTwistUpBoth'] }
    };
    function loadRole(key, cb) {   /* each file is fetched and parsed once; every marker gets its own clone */
      var c = GLC[key] = GLC[key] || { q: [], gl: null, busy: false };
      if (c.gl) return cb(c.gl);
      c.q.push(cb); if (c.busy) return; c.busy = true;
      new T.GLTFLoader().load('assets/models/' + ROLE[key].f + '?v=3', function (gl) { c.gl = gl; c.q.splice(0).forEach(function (f) { f(gl); }); }, undefined, function () { c.busy = false; });
    }
    function rmFor(p, key) { for (var i = 0; i < RMS.length; i++) if (RMS[i].p === p && RMS[i].key === key) return RMS[i]; return null; }
    function rmOn(p) { for (var i = 0; i < RMS.length; i++) if (RMS[i].p === p && RMS[i].hold.visible) return RMS[i]; return null; }
    function makeRM(p, key, done) { loadRole(key, function (gl) {
      if (rmFor(p, key)) return done && done(rmFor(p, key));
      var R = ROLE[key], m = T.cloneSkinned(gl.scene), hold = new T.Group(), inner = new T.Group(); inner.add(m); hold.add(inner); p.g.add(hold);
      inner.rotation.y = -Math.PI / 2;   /* the game's models face +x; turn them to face +z like the other models */
      var box = new T.Box3().setFromObject(m), k = R.h / Math.max(1e-3, box.max.y - box.min.y);
      inner.scale.setScalar(k); inner.position.y = -box.min.y * k;
      var mats = [];
      m.traverse(function (o) { if (!o.isMesh) return; o.castShadow = true; o.frustumCulled = false;
        o.material = Array.isArray(o.material) ? o.material.map(function (q) { return q.clone(); }) : o.material.clone();
        (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (mt) { mt.metalness = 0; mt.roughness = 0.75; if (mt.emissive) mats.push(mt); }); });
      m.traverse(function (o) { if (key === 'hunter' && o.name.indexOf('Main-hand') === 0) o.rotation.y = Math.PI / 2; });   /* the bow's long side stands upright in the hand */
      var mixer = new T.AnimationMixer(m), A = {};
      gl.animations.forEach(function (c) { A[c.name] = mixer.clipAction(c); });
      var rm = { p: p, key: key, R: R, hold: hold, mixer: mixer, A: A, mats: mats, cur: null, yaw: 0, busy: 0, swing: 1.2 + Math.random(), lx: null, lz: null, dx: 0, dz: 1, mode: '' };
      /* stand on the floor in the ready pose: lowest skinned vertex of the body (not the weapon), then sunk a hair so the boots plant */
      function lowest() {
        var lo = 1e9, v = new T.Vector3(); m.updateMatrixWorld(true);
        m.traverse(function (o) { if (!o.isSkinnedMesh) return; o.skeleton.update(); var ps = o.geometry.attributes.position;
          for (var i = 0; i < ps.count; i++) { v.fromBufferAttribute(ps, i); o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld); if (v.y < lo) lo = v.y; } });
        return lo;
      }
      if (A[R.idle]) { A[R.idle].reset().play(); mixer.update(0.3); }
      hold.visible = true; var gy = lowest(), gwy = p.g.getWorldPosition(new T.Vector3()).y; inner.position.y -= (gy - gwy) + 1.2;
      hold.visible = false; rm.cur = null; RMS.push(rm);
      if (!document.querySelector('.s3dcred')) { var cr = document.createElement('div'); cr.className = 's3dcred'; cr.textContent = 'Character models from World of Warcraft \u00a9 Blizzard Entertainment'; box3d.appendChild(cr); }
      done && done(rm);
    }); }
    function rmShow(rm, mode) {
      var p = rm.p; RMS.forEach(function (o) { if (o.p === p && o !== rm) rmHide(o); });
      if (p.sprY0 === undefined) p.sprY0 = p.sprY || 37;
      rm.hold.visible = true; rm.mode = mode || ''; rm.cur = null; rm.busy = 0; rm.swing = 0.5 + Math.random() * 0.6;
      p.parts.forEach(function (o) { o.visible = false; }); p.base.forEach(function (o) { o.visible = false; });
      p.sprY = rm.R.h + 16; p.spr.position.y = p.sprY; p.mats3 = rm.mats; tkPlay(rm, rm.R.idle);
    }
    function rmHide(rm) {
      var p = rm.p; if (!rm.hold.visible) return; rm.hold.visible = false; rm.mode = '';
      p.parts.forEach(function (o) { o.visible = true; }); p.base.forEach(function (o) { o.visible = true; });
      p.sprY = p.sprY0; p.spr.position.set(0, p.sprY0, 0); p.mats3 = null;
    }
    function roleKey(u) { return u.k === 'tank' ? (units.filter(function (q) { return q.k === 'tank'; }).indexOf(u) > 0 ? 'bear' : 'tank') : u.k === 'heal' ? 'heal' : u.k === 'melee' ? 'melee' : (rangeN++ % 2 ? 'mage' : 'hunter'); }
    function roleOnU(u, mode) {
      var p = pawnOf(u); if (!p || !T.GLTFLoader || rolesDone) return; var cur = rmOn(p);
      if (cur && (cur.mode === mode || cur.mode === 'block' || (cur.mode === 'run' && mode !== 'block'))) return;   /* already swapped in for this */
      var key = cur ? cur.key : roleKey(u); p.wantKey = key;
      makeRM(p, key, function (rm) { if (p.wantKey === key) rmShow(rm, mode); });
    }
    function roleOffU(u) { var p = pawnOf(u); if (!p) return; p.wantKey = null; RMS.forEach(function (o) { if (o.p === p) rmHide(o); }); }
    function rolesClear() { RMS.forEach(rmHide); pawns.forEach(function (p) { p.wantKey = null; }); }
    var ROLE_MODELS = false;   /* off: the raid roles stay as the little pawns (no character models swapped in). Set true to bring the swaps back. */
    if (ROLE_MODELS && T.GLTFLoader) {
      if (SWAP) {
        document.addEventListener('dn:fx', function (ev) { var d = ev.detail || {}; if (d.k === 'bighit' && d.i >= 0 && units[d.i] && units[d.i].k === 'tank') return roleOnU(units[d.i], 'attack');
          if (d.k !== 'role' || d.i < 0) return; var u = units[d.i]; if (d.on) roleOnU(u, d.mode); else roleOffU(u); });
        document.addEventListener('dn:step', function () { rolesDone = false; rolesClear(); }); document.addEventListener('dn:end', function () { rolesDone = true; rolesClear(); });
        setTimeout(function () { ['tank', 'bear', 'heal', 'melee', 'hunter', 'mage'].forEach(function (k) { loadRole(k, function () {}); }); }, 600);   /* warm the cache so a swap is instant */
      } else units.forEach(function (u) { if (u.k === 'tank') { var p = pawnOf(u); makeRM(p, 'tank', function (rm) { rmShow(rm, 'always'); }); } });
    }
    function tkPlay(tk, n, once) {
      var a = tk.A[n]; if (!a) return;
      if (!once && tk.cur === a) return;
      a.reset(); a.setLoop(once ? T.LoopOnce : T.LoopRepeat, Infinity); a.clampWhenFinished = !!once; a.setEffectiveWeight(1); a.play();
      if (tk.cur && tk.cur !== a) tk.cur.crossFadeTo(a, 0.18, false);
      tk.cur = a; tk.busy = once ? Math.max(0.2, a.getClip().duration - 0.12) : 0;
    }
    window.DN_RMS = RMS;
    function tankTick(dt) { RMS.forEach(function (rm) { if (rm.hold.visible) tankOne(rm, dt); }); }
    function tankOne(TK3, dt) {
      var P = TK3.p, gp = P.g.position, R = TK3.R;
      TK3.mixer.update(reduce ? 0 : dt);
      if (TK3.lx !== null) { var mx = gp.x - TK3.lx, mz = gp.z - TK3.lz, ml = Math.hypot(mx, mz); if (ml > 0.05) { TK3.dx = mx / ml; TK3.dz = mz / ml; } }
      TK3.lx = gp.x; TK3.lz = gp.z;
      var moving = P.spd > 18, bp = BOSS.g.position;
      var face = moving ? Math.atan2(TK3.dx, TK3.dz) : Math.atan2(bp.x - gp.x, bp.z - gp.z);
      TK3.yaw = angTo(TK3.yaw, face, Math.min(1, dt * 7)); TK3.hold.rotation.y = TK3.yaw;
      if (R.off) {   /* the big Tauren stands about 2 yds (12 units) farther from the boss than his marker, so he clears the boss */
        var bdx = gp.x - bp.x, bdz = gp.z - bp.z, bl = Math.hypot(bdx, bdz) || 1, ox = bdx / bl * R.off, oz = bdz / bl * R.off;
        TK3.ox = TK3.ox === undefined ? ox : TK3.ox + (ox - TK3.ox) * Math.min(1, dt * 6); TK3.oz = TK3.oz === undefined ? oz : TK3.oz + (oz - TK3.oz) * Math.min(1, dt * 6);
        TK3.hold.position.x = TK3.ox; TK3.hold.position.z = TK3.oz; P.spr.position.x = TK3.ox; P.spr.position.z = TK3.oz;
      }
      if (TK3.busy > 0) { TK3.busy -= dt; if (!moving) return; }
      if (moving) { tkPlay(TK3, R.run); return; }
      tkPlay(TK3, R.idle);
      TK3.swing -= dt;
      if (TK3.swing <= 0 && !reduce) {
        var m3 = TK3.mode, ac = R.act;
        if (m3 !== 'block') { tkPlay(TK3, ac[Math.floor(Math.random() * ac.length)], true); TK3.swing = (m3 === 'always' ? 1.5 : 0.9) + Math.random() * 1.1; }
        else TK3.swing = 1.5;   /* block mode: stand ready, he reacts when the hit lands */
      }
    }

    /* ---------- the boss and the adds ---------- */
    var BOSS = ID === 'khalith' ? spider(24, 0x55426a, 0xb06bff, 0xff3b30) : ID === 'chillhowl' ? yeti() : ID === 'tangleclaw' ? furbolg() : ID === 'well' ? waterLord()
      : ID === 'dellynar' ? caster(false) : ID === 'ravus' ? incubus() : ID === 'sonya' ? warden(false) : ID === 'umbrinoth' ? golem()
      : { bandalar: golem, gloomlurker: waterLord, gharalis: waterLord, kathris: function () { return caster(false); }, decay: golem, battalion: function () { return warden(false); }, sylvestris: function () { return warden(false); }, anara: function () { return caster(false); }, minderel: furbolg, stillwind: function () { return warden(false); }, council: function () { return caster(false); }, nythus: incubus, wildking: furbolg }[ID] ? { bandalar: golem, gloomlurker: waterLord, gharalis: waterLord, kathris: function () { return caster(false); }, decay: golem, battalion: function () { return warden(false); }, sylvestris: function () { return warden(false); }, anara: function () { return caster(false); }, minderel: furbolg, stillwind: function () { return warden(false); }, council: function () { return caster(false); }, nythus: incubus, wildking: furbolg }[ID]() : golem();
    if (ID === 'khalith') spiderModel(BOSS, 40, 'assets/tex/giantspider.jpg?v=1');
    if (ID === 'umbrinoth') pitModel(BOSS, 66);
    window.DN_BOSS = BOSS;
    halo(BOSS, TH.ring, ID === 'khalith' ? 100 : ID === 'well' ? 58 : 52);
    BOSS.top = { khalith: 46, chillhowl: 70, tangleclaw: 72, well: 80, amethrax: 76, dellynar: 70, ravus: 82, sonya: 68, umbrinoth: 90 }[ID] || ({ bandalar: 76, gloomlurker: 80, gharalis: 80, minderel: 72, wildking: 72, nythus: 82 }[ID] || 70);   /* top of the head, for cast bars */
    var MOB = {};
    /* prison-wing adds: images of Del'lynar, Darlissa, the effigies, the Avatar and its spirits (foe: the player each one fights) */
    var MAKE = { img1: function () { return caster(true); }, darlissa: succubus, avatar: avatarM, eff1: effigy, eff2: effigy, sp1: spirit, sp2: spirit };
    MAKE.img2 = MAKE.img3 = MAKE.img4 = MAKE.img1;
    var MTOP = { img1: 70, img2: 70, img3: 70, img4: 70, darlissa: 70, avatar: 104 };
    (S.b.mobs || []).forEach(function (d) {
      var mm = d.id === 'khalith' ? spider(17, 0x6a3a18, 0xff9a40, 0xffd060) : TOTEM[d.id] ? totem(d) : MAKE[d.id] ? MAKE[d.id](d) : orb(d);
      if (d.id === 'khalith') { halo(mm, 0xff9a40, 58); mm.top = 46; spiderModel(mm, 24, 'assets/tex/arrax.jpg?v=1'); }
      if (mm.kind === 'rig') { mm.top = MTOP[d.id] || 70; mm.col = new T.Color(d.col); mm.nextAtk = 2 + Math.random(); if (d.id === 'darlissa' || d.id === 'avatar') { mm.foe = 1; halo(mm, d.col === '#ff6fb5' ? 0xff6fb5 : 0xb84dff, 44); } else mm.ignore = true; }
      mm.id = d.id; mm.def = d; mm.on = false; mm.rise = 1; mm.g.visible = false; MOB[d.id] = mm;
    });
    var SHADE = ID === 'sonya' ? warden(true) : null; if (SHADE) { SHADE.g.visible = false; SHADE.life = 0; SHADE.gm = null; SHADE.g.traverse(function (o) { if (o.material && o.material.transparent && !SHADE.gm) SHADE.gm = o.material; }); }
    function mdl(id) { return id === 'boss' || !id ? BOSS : MOB[id]; }
    function hitPawn(p, big, from) {
      if (!p) return; V1.copy(p.g.position); V2.copy(from).sub(V1).setY(0).normalize();
      burst(V1.x - V2.x * 4, 22, V1.z - V2.z * 4, big ? TH.hit : 0xfff0c0, big ? 22 : 8, big ? 100 : 55, big ? 5.5 : 3.4, big ? 0.55 : 0.4);
      if (big) shock(V1.x, V1.z, TH.hit, 30, 0.7);
      p.kick = big ? 7 : 2.5; p.kx = -V2.x; p.kz = -V2.z;
    }
    function mobAtk(mm, dt) { var a = mm.atk; if (!a) return; a.t += dt; var q = a.t / a.dur; if (q >= 1) { mm.atk = null; return; } rigAttack(mm, q, a.big); if (!a.hit && q >= 0.6) { a.hit = true; hitPawn(a.p, a.big, mm.g.position); } }
    var khal = MOB.khalith || null;

    /* boss attacks: a swing at the tank every couple of seconds; tank busters are a big wind-up */
    var atk = null, nextAtk = 1.5;
    function strike(big) { atk = { t: big ? (BOSS.kind === 'spider' ? 0.15 : 0.3) : 0, dur: big ? 0.75 : 0.55, big: big, hit: false }; }
    function atkTick(dt) {
      if (!atk) return;
      atk.t += dt; var q = atk.t / atk.dur, L = atk.big ? 1 : 0.55;
      if (BOSS.kind === 'spider') {
        if (q >= 1) { atk = null; BOSS.body.position.z = 0; BOSS.body.rotation.x = 0; return; }
        var wind = q < 0.45 ? Math.sin(q / 0.45 * Math.PI / 2) : 0, stab = q >= 0.45 ? 1 - (q - 0.45) / 0.55 : 0;
        BOSS.body.rotation.x = (-0.24 * wind + 0.08 * stab) * L;
        BOSS.body.position.z = (-3 * wind + 9 * stab) * L;
        [0, 4].forEach(function (i) { BOSS.legs[i].up.rotation.z += (q < 0.45 ? 1.15 * wind : 1.15 * Math.max(0, stab * 2 - 1) - 0.3 * stab) * L; });
        if (!atk.hit && q >= 0.5) { atk.hit = true; impact(atk.big); }
        return;
      }
      if (q >= 1) { atk = null; return; }
      rigAttack(BOSS, q, atk.big);
      if (!atk.hit && q >= 0.6) { atk.hit = true; impact(atk.big); }
    }
    function rigAttack(R, q, big) {
      var o = R.o, A0 = o.armA;
      if (o.punch && big) {   /* Amethrax's Crystal Breaker: pull back, then a straight punch with a lunge */
        var p1, e1, tw, lz;
        if (q < 0.45) { var e = Math.sin(q / 0.45 * Math.PI / 2); p1 = A0 + (0.5 - A0) * e; e1 = -1.7 * e; tw = 0.35 * e; lz = -3 * e; }
        else if (q < 0.6) { var s = Math.pow((q - 0.45) / 0.15, 2); p1 = 0.5 - 2.1 * s; e1 = -1.7 * (1 - s); tw = 0.35 - 0.7 * s; lz = -3 + 11 * s; }
        else { var rr = 1 - Math.pow(1 - (q - 0.6) / 0.4, 2); p1 = -1.6 + (A0 + 1.6) * rr; e1 = -0.25 * rr; tw = -0.35 * (1 - rr); lz = 8 * (1 - rr); }
        R.arms[0].sh.rotation.x = p1; R.arms[0].el.rotation.x = e1; R.torso.rotation.y = tw; R.body.position.z = lz;
        return;
      }
      var up = big ? -2.9 : -2.3, hit = big ? -1.05 : -1.3, a, k;
      if (q < 0.45) { var e2 = Math.sin(q / 0.45 * Math.PI / 2); a = A0 + (up - A0) * e2; k = -e2; }
      else if (q < 0.6) { var s2 = (q - 0.45) / 0.15; a = up + (hit - up) * s2 * s2; k = -1 + 2 * s2; }
      else { var r2 = (q - 0.6) / 0.4; a = hit + (A0 - hit) * (1 - Math.pow(1 - r2, 2)); k = 1 - r2; }
      var arms = big && !R.staff ? R.arms : [R.arms[0]];
      arms.forEach(function (m) { m.sh.rotation.x = a; m.el.rotation.x = q < 0.45 ? -0.25 - 0.7 * Math.sin(q / 0.45 * Math.PI / 2) : -0.2; });
      R.torso.rotation.x = o.lean + k * (big ? 0.28 : 0.16);
      R.body.position.z = Math.max(0, k) * (big ? 6 : 3);
    }
    function impact(big) {
      var p = pawnOf(S.tank()); if (!p) return;
      V1.copy(p.g.position); V2.copy(BOSS.g.position).sub(V1).setY(0).normalize();
      burst(V1.x - V2.x * 4, 22, V1.z - V2.z * 4, big ? TH.hit : 0xfff0c0, big ? 22 : 8, big ? 100 : 55, big ? 5.5 : 3.4, big ? 0.55 : 0.4);   /* on the tank's near side, so the boss doesn't hide it */
      if (big) shock(V1.x, V1.z, TH.hit, 30, 0.7);
      p.kick = big ? 7 : 2.5; p.kx = -V2.x; p.kz = -V2.z;
      var tkh = rmOn(p); if (tkh) { if (big) tkPlay(tkh, tkh.R.hurt || 'CombatWound', true); else if (tkh.R.block && !tkh.busy && Math.random() < 0.35) tkPlay(tkh, tkh.R.block, true); }
    }

    /* raiders: a small attack wiggle only (no projectiles): melee and ranged toward the nearest enemy, healers toward the tank */
    function raiders(dt) {
      var tk = pawnOf(S.tank());
      pawns.forEach(function (p) {
        if (p.jab) { p.jab.t += dt; if (p.jab.t > p.jab.d) p.jab = null; }
        if (p.coc || p.frz > 0 || p.u.k === 'tank' || !p.g.visible) return;
        p.next -= dt; if (p.next > 0 || p.spd > 12) return;
        var me2 = p.g.position, tg = BOSS.g.position;
        if (p.u.k === 'heal' && tk) tg = tk.g.position;
        else for (var id in MOB) { var mm = MOB[id]; if (!mm.ignore && mm.g.visible && mm.g.position.distanceTo(me2) < tg.distanceTo(me2)) tg = mm.g.position; }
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
      if (p.mats3) p.mats3.forEach(function (m) { m.emissive.copy(on ? GREEN : BLACK); m.emissiveIntensity = on ? 0.3 : 1; });
      if (!on || reduce) return;
      p.bub -= dt; if (p.bub > 0) return; p.bub = 0.16;
      var o = spr(dotT, 0x7dff6a, 2.6 + Math.random() * 1.6, 0.9), a = Math.random() * 6.283, age = 0, L = 0.7 + Math.random() * 0.3, x0 = p.g.position.x + Math.cos(a) * 7, z0 = p.g.position.z + Math.sin(a) * 7;
      o.position.set(x0, 8 + Math.random() * 10, z0);
      LIVE.push(function (dt2) { age += dt2; if (age >= L) { kill(o); return false; } o.position.y += 24 * dt2; o.position.x = x0 + Math.sin(age * 12 + a) * 1.5; o.material.opacity = 0.9 * (1 - age / L); return true; });
    }
    /* the cure: sparkles spin up around the player and a ring flashes at their feet */
    function cure(p) {
      p.poison = 0; p.mat.emissive.copy(BLACK); p.mat.emissiveIntensity = 1; if (p.stand) p.stand.material.color.set(STANDTINT);
      if (p.mats3) p.mats3.forEach(function (m) { m.emissive.copy(BLACK); });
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

    /* Amethrax: each Unstable Amethyst on the floor becomes a giant crystal that rises out of the ground and stays */
    var cryM = M(0xb57bff, { f: 1, r: 0.2, m: 0.1, e: 0x8a3cff, ei: 0.9, op: 0.92 }), cryD = M(0x2e2538, { f: 1, r: 0.9 }), GIANT = [], scanT = 0;
    function giant(x, z) {
      var g = new T.Group(), c = new T.Group(); g.add(c); g.position.set(x, 0, z);
      add3(c, OCT, cryM, [9, 34, 9], [0, 26, 0], [0.05, 0.3, 0.06]);
      [[8, 0, 0.42, 5, 20], [-7, 4, -0.38, 4.6, 18], [2, -8, 0.3, 4, 15], [-3, 8, -0.25, 3.4, 13]].forEach(function (q) { add3(c, OCT, cryM, [q[3], q[4], q[3]], [q[0], q[4] * 0.55, q[1]], [q[1] * 0.04, 0, q[2]]); });
      for (var k = 0; k < 5; k++) { var a = k / 5 * 6.283; add3(c, DOD, cryD, [4 + k % 2 * 2, 3, 4], [Math.cos(a) * 11, 1, Math.sin(a) * 11]); }
      var gl = new T.Sprite(new T.SpriteMaterial({ map: dotT, color: 0xb070ff, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.4 })); gl.scale.setScalar(52); gl.position.y = 30; c.add(gl);
      var gp = new T.Mesh(new T.PlaneGeometry(120, 120), new T.MeshBasicMaterial({ map: dotT, color: 0x9a50ff, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.5 })); gp.rotation.x = -Math.PI / 2; gp.position.y = 0.7; g.add(gp);
      c.position.y = -60; sc.add(g);
      var o = { g: g, c: c, gl: gl, x: x, z: z, age: 0 }; GIANT.push(o); burst(x, 6, z, 0xd6a8ff, 18, 70, 4, 0.7); shock(x, z, 0xc78bff, 34, 0.7);
      return o;
    }
    function crystalScan() {
      var seen = [];
      svg.querySelectorAll('#crys [data-crys]').forEach(function (el) {
        var q = el.getAttribute('data-crys').split(','), w = W(+q[0], +q[1]), hit = null;
        var pg = el.querySelector('.crysp'); if (pg) pg.style.display = 'none';
        GIANT.forEach(function (o) { if (!hit && seen.indexOf(o) < 0 && Math.hypot(o.x - w[0], o.z - w[1]) < 6) hit = o; });
        seen.push(hit || giant(w[0], w[1]));
      });
      GIANT = GIANT.filter(function (o) { if (seen.indexOf(o) >= 0) return true; sc.remove(o.g); return false; });
      if (env) svg.querySelectorAll('[data-geo]').forEach(function (el) { el.style.display = 'none'; });
    }
    function giantTick(dt, t) {
      GIANT.forEach(function (o) { o.age += dt; var e = Math.min(1, o.age / 0.9); o.c.position.y = -60 * Math.pow(1 - e, 3); o.gl.material.opacity = 0.4 + (reduce ? 0 : 0.1 * Math.sin(t * 2.4 + o.x)); });
      cryM.emissiveIntensity = 0.9 + (reduce ? 0 : 0.25 * Math.sin(t * 2.1));
    }

    S.dbg3d = function () { return { atk: atk && { t: atk.t, big: atk.big, hit: atk.hit }, live: LIVE.length, next: nextAtk, t: t, boss: BOSS.kind, jump: !!BOSS.jump, cast: BOSS.cast || 0, flare: BOSS.flare || 0, giants: GIANT.length, mobs: Object.keys(MOB).filter(function (k) { return MOB[k].g.visible; }) }; };   /* testing */
    document.addEventListener('dn:fx', function (ev) {
      var d = ev.detail || {}, p = d.i >= 0 ? pawns[d.i] : null;
      if (d.k === 'pierce' || d.k === 'bighit') { strike(true); nextAtk = t + 2.4; }
      else if (d.k === 'slam' && BOSS.kind === 'rig') { BOSS.jump = { t: 0, land: false }; atk = null; nextAtk = t + 2.8; }
      else if (d.k === 'cast' && BOSS.staff) BOSS.cast = 3;
      else if (d.k === 'pulse' && BOSS.cry) { BOSS.flare = 1; var bp = BOSS.g.position; shock(bp.x, bp.z, 0xc78bff, 240, 1.1); burst(bp.x, 36, bp.z, 0xe0c0ff, 14, 60, 4, 0.7); }
      else if (d.k === 'blight') pawns.forEach(function (q) { q.poison = 3.2; q.bub = Math.random() * 0.2; });
      else if (d.k === 'cleanse' && p) cure(p);
      else if (d.k === 'cocoon' && p) cocoon(p);
      else if (d.k === 'free' && p) free(p);
      /* prison wing */
      else if (d.k === 'chan') { var cm = mdl(d.who); if (cm && cm.kind === 'rig') { cm.chan = cm.chanT = d.dur || 2; if (cm === BOSS) atk = null; } }
      else if (d.k === 'mobhit' && MOB[d.id] && MOB[d.id].kind === 'rig') MOB[d.id].atk = { t: 0.3, dur: 0.75, big: true, hit: false, p: p };
      else if (d.k === 'blink') (d.ids || ['boss']).forEach(function (id) { var bm2 = mdl(id); if (!bm2) return; var gp2 = bm2.g.position; if (bm2.g.visible) burst(gp2.x, 30, gp2.z, TH.ring, 14, 60, 4, 0.5); bm2.blinkT = d.dur || 0.8; });
      else if (d.k === 'shock') { var sw = W(d.x, d.y), scol = new T.Color(d.col || '#ffffff'); shock(sw[0], sw[1], scol, d.r || 60, 0.9); burst(sw[0], 10, sw[1], scol, 10, 70, 3.6, 0.55); }
      else if (d.k === 'aura' && p) aura(p, new T.Color(d.col || '#ffffff'), d.dur || 3);
      else if (d.k === 'tint' && p) p.tint = d.dur > 0 ? { c: new T.Color(d.col), t: d.dur } : null;
      else if (d.k === 'freeze') { pawns.forEach(function (q) { q.frz = d.dur || 6; }); shock(0, 0, 0xbcd4ff, 300, 1.2); }
      else if (d.k === 'portal') portal(d.x, d.y, d.dur || 5);
      else if (d.k === 'spin') { BOSS.spin = 0.8; var bp3 = BOSS.g.position; burst(bp3.x, 30, bp3.z, 0xf0f0ff, 20, 110, 3, 0.5); }
      else if (d.k === 'dark') darkT = d.dur || 6;
      else if (d.k === 'stun') { BOSS.stun = d.dur || 3; atk = null; stars(BOSS, d.dur || 3); }
      else if (d.k === 'ambush' && SHADE && p) {
        var aw = W(d.x, d.y), al = Math.hypot(aw[0], aw[1]) || 1, ox2 = -aw[1] / al * 20, oz2 = aw[0] / al * 20;
        SHADE.sx = aw[0] + ox2; SHADE.sz = aw[1] + oz2; SHADE.face = Math.atan2(-ox2, -oz2); SHADE.yaw = SHADE.face; SHADE.lx = null; SHADE.life = 1.25; SHADE.g.visible = true;
        SHADE.atk = { t: 0.1, dur: 0.75, big: true, hit: false, p: p }; burst(SHADE.sx, 24, SHADE.sz, 0x9b7bff, 16, 70, 4, 0.6);
      }
    });
    document.addEventListener('dn:step', function () {   /* a new step clears anything still running */
      [BOSS].concat(Object.keys(MOB).map(function (k) { return MOB[k]; })).forEach(function (m) { m.chan = 0; m.stun = 0; m.spin = 0; m.blinkT = 0; if (m !== BOSS) m.atk = null; if (m === BOSS) m.g.visible = true; });
      darkT = 0; PORT.forEach(function (g) { sc.remove(g); }); PORT = []; if (SHADE) { SHADE.life = 0; SHADE.g.visible = false; }
      pawns.forEach(function (p) { p.frz = 0; p.tint = null; if (p.aura) p.aura.t = 0; if (p.coc) { p.g.remove(p.coc.g); p.coc = null; p.spr.position.y = p.sprY || 37; } p.poison = 0; p.mat.emissive.copy(BLACK); p.mat.emissiveIntensity = 1; if (p.mats3) p.mats3.forEach(function (m) { m.emissive.copy(BLACK); }); });
      scanT = 0;
    });

    /* ---------- prison-wing effects: sparkles circling a player, a frozen or charmed tint, a portal, stun stars,
       3D beams and flying orbs copied from the floor's [data-beam] lines and [data-ball] shapes, the boss's shield dome ---------- */
    var darkT = 0, darkK = 1, PORT = [], ICE = new T.Color(0x7fb4ff);
    function aura(p, col, dur) {
      if (p.aura) p.aura.t = 0;
      var parts = [], a = { t: dur, age: 0 }; for (var i = 0; i < 6; i++) parts.push(spr(starT, col, 6)); p.aura = a;
      LIVE.push(function (dt) {
        a.age += dt; a.t -= dt; if (a.t <= 0) { parts.forEach(kill); if (p.aura === a) p.aura = null; return false; }
        var cx = p.g.position.x, cz = p.g.position.z;
        parts.forEach(function (o, i) { var an = a.age * 2.6 + i / 6 * 6.283, y = 6 + ((a.age * 14 + i * 6) % 36); o.position.set(cx + Math.cos(an) * 13, y, cz + Math.sin(an) * 13); o.material.opacity = 0.85 * Math.min(1, a.t / 0.4, a.age / 0.3); });
        return true;
      });
    }
    function tintTick(p, dt) {
      var on = null;
      if (p.frz > 0) { p.frz -= dt; on = ICE; } else if (p.tint) { p.tint.t -= dt; if (p.tint.t <= 0) p.tint = null; else on = p.tint.c; }
      if (on) { p.mat.emissive.copy(on); p.mat.emissiveIntensity = 0.45 + (reduce ? 0 : 0.12 * Math.sin(t * 6)); p.tinted = true; }
      else if (p.tinted && !(p.poison > 0)) { p.mat.emissive.copy(BLACK); p.mat.emissiveIntensity = 1; p.tinted = false; }
    }
    function portal(x, y, dur) {
      var w = W(x, y), g = new T.Group(); g.position.set(w[0], 34, w[1]); sc.add(g); PORT.push(g);
      var rg = new T.Mesh(new T.TorusGeometry(18, 2, 8, 40), new T.MeshStandardMaterial({ color: 0x9fc4ff, emissive: 0x4a7aff, emissiveIntensity: 1.6 })); g.add(rg);
      var dc = new T.Mesh(new T.CircleGeometry(17, 32), new T.MeshBasicMaterial({ map: dotT, color: 0x6a8cff, blending: T.AdditiveBlending, transparent: true, depthWrite: false, side: T.DoubleSide, opacity: 0.85 })); g.add(dc);
      var age = 0;
      LIVE.push(function (dt) {
        age += dt; var q = age / dur; if (q >= 1 || PORT.indexOf(g) < 0) { sc.remove(g); return false; }
        g.scale.setScalar(Math.max(0.01, q < 0.15 ? q / 0.15 : q > 0.85 ? (1 - q) / 0.15 : 1)); dc.rotation.z += dt * 3;
        g.rotation.y = Math.atan2(cam.position.x - g.position.x, cam.position.z - g.position.z); return true;
      });
    }
    function stars(m, dur) {
      var ss = [0, 1, 2].map(function () { return spr(starT, 0xfff0a0, 7); }), age = 0;
      LIVE.push(function (dt) {
        age += dt; if (age >= dur || !(m.stun > 0)) { ss.forEach(kill); return false; }
        var gp = m.g.position; ss.forEach(function (o, i) { var an = age * 4 + i * 2.094; o.position.set(gp.x + Math.cos(an) * 10, m.top - 2, gp.z + Math.sin(an) * 10); });
        return true;
      });
    }
    var BEAM = new Map(), BEAMG = new T.CylinderGeometry(1, 1, 1, 6, 1, true); BEAMG.translate(0, 0.5, 0); BEAMG.rotateX(Math.PI / 2);
    function syncBeams() {
      var seen = new Set();
      svg.querySelectorAll('#fx [data-beam]').forEach(function (el) {
        var b = BEAM.get(el);
        if (!b) { b = { m: new T.Mesh(BEAMG, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: T.AdditiveBlending, depthWrite: false })) }; b.m.renderOrder = 3; sc.add(b.m); BEAM.set(el, b); }
        seen.add(el);
        var hh = el.getAttribute('data-beam').split(','), p1 = W(+el.getAttribute('x1'), +el.getAttribute('y1')), p2 = W(+el.getAttribute('x2'), +el.getAttribute('y2'));
        V1.set(p1[0], +hh[0], p1[1]); V2.set(p2[0], +hh[1], p2[1]);
        var L = V1.distanceTo(V2), wd = Math.max(0.6, (parseFloat(el.getAttribute('stroke-width')) || 2) * 0.45);
        b.m.position.copy(V1); b.m.lookAt(V2); b.m.scale.set(wd, wd, Math.max(0.1, L));
        b.m.material.color.set(el.getAttribute('stroke') || '#ffffff'); b.m.material.opacity = Math.min(1, effOpacity(el)) * 0.9;
      });
      BEAM.forEach(function (b, el) { if (!seen.has(el)) { sc.remove(b.m); b.m.material.dispose(); BEAM.delete(el); } });
    }
    var BALL = new Map();
    function syncBalls() {
      var seen = new Set();
      svg.querySelectorAll('#fx [data-ball]').forEach(function (el) {
        var q = el.getAttribute('data-ball').split(','), b = BALL.get(el);
        if (!b) {
          var col = new T.Color(q[4] || '#ffffff'), g = new T.Group(), core = new T.Mesh(SPH, new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.4, roughness: 0.2 }));
          core.scale.setScalar(+q[3]); g.add(core);
          var gl = new T.Sprite(new T.SpriteMaterial({ map: dotT, color: col, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.7 })); gl.scale.setScalar(+q[3] * 5); g.add(gl);
          sc.add(g); b = { g: g, gl: gl }; BALL.set(el, b);
        }
        seen.add(el);
        var mt = getComputedStyle(el).transform, tx3 = 0, ty3 = 0;
        if (mt && mt !== 'none') { var a = mt.slice(mt.indexOf('(') + 1, -1).split(','); tx3 = +a[4] || 0; ty3 = +a[5] || 0; }
        var w = W(+q[0] + tx3, +q[1] + ty3), o = effOpacity(el); b.g.position.set(w[0], +q[2] + (reduce ? 0 : Math.sin(t * 6 + w[0]) * 0.8), w[1]); b.g.visible = o > 0.05; b.gl.material.opacity = 0.7 * Math.min(1, o);
      });
      BALL.forEach(function (b, el) { if (!seen.has(el)) { sc.remove(b.g); BALL.delete(el); } });
    }
    var dome = new T.Mesh(new T.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshStandardMaterial({ color: 0x8fd3ff, emissive: 0x3a7aff, emissiveIntensity: 0.7, roughness: 0.2, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide }));
    dome.scale.set(44, 62, 44); dome.visible = false; sc.add(dome);
    function domeTick() {
      var v = S.sh ? parseFloat(getComputedStyle(S.sh).opacity) || 0 : 0;
      dome.visible = v > 0.02; if (!dome.visible) return;
      dome.position.set(BOSS.g.position.x, 0, BOSS.g.position.z); dome.material.opacity = 0.2 * v; dome.rotation.y += 0.01;
    }

    /* ---------- upright labels: copies of the floor's text, bubbles and cast bars ---------- */
    var LM = new Map(), CB = new Map(), PV = new T.Vector3(), TAGS = {};
    /* screen point over an add's head (Khalith's Fixate bar and its label use this) */
    function overMob(id, y, br) {   /* a screen point just above a boss's or an add's head */
      if (/^u\d+$/.test(id)) { var pp = pawns[+id.slice(1)]; if (!pp || !pp.g.visible) return null; PV.set(pp.g.position.x, (pp.sprY || 37) + 16, pp.g.position.z).project(cam); return [(PV.x + 1) / 2 * br.width, (1 - PV.y) / 2 * br.height]; }
      var mm = id === 'boss' ? BOSS : MOB[id]; if (!mm || !mm.g.visible) return null;
      var top = mm.top + (mm.jump ? mm.body.position.y * mm.g.scale.y : 0);
      PV.set(mm.g.position.x, y == null ? top + 14 : y, mm.g.position.z).project(cam); return [(PV.x + 1) / 2 * br.width, (1 - PV.y) / 2 * br.height]; }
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
        var at = t.getAttribute('data-at'), hk = at ? overMob(at, null, br) : null;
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
        var at = bg.getAttribute('data-at'), hk = at ? overMob(at, null, br) : null;
        d.style.transform = 'translate(' + (hk ? hk[0] : rc.left + rc.width / 2 - br.left).toFixed(1) + 'px,' + (hk ? hk[1] : rc.top + rc.height / 2 - br.top).toFixed(1) + 'px) translate(-50%,-50%)';
      });
      CB.forEach(function (d, bg) { if (!seenB.has(bg)) { d.remove(); CB.delete(bg); } });
      /* kill-order numbers over the totems (the 2D badges are hidden with the 2D adds) */
      Object.keys(MOB).forEach(function (id) {
        var mm = MOB[id]; if (!mm.def.tag) return;
        var d = TAGS[id]; if (!d) { d = TAGS[id] = document.createElement('div'); d.className = 'tg'; d.textContent = mm.def.tag; d.style.borderColor = mm.def.col; lab.appendChild(d); }
        var hk = mm.g.visible && mm.rise > 0.7 ? overMob(id, null, br) : null;
        d.style.opacity = hk ? 1 : 0; if (hk) d.style.transform = 'translate(' + hk[0].toFixed(1) + 'px,' + hk[1].toFixed(1) + 'px) translate(-50%,-100%)';
      });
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
      var pts = [[bs.x, bs.y]];
      Object.keys(MOB).forEach(function (id) { var m = mobs[id]; if (m && m.vis) pts.push([m.x, m.y]); });
      units.forEach(function (u) { pts.push([u.x, u.y]); });
      var x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
      pts.forEach(function (p) { var w = W(p[0], p[1]); x0 = Math.min(x0, w[0]); x1 = Math.max(x1, w[0]); z0 = Math.min(z0, w[1]); z1 = Math.max(z1, w[1]); });
      var cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, ex = (x1 - x0) / 2 + 60, ez = (z1 - z0) / 2 + 60;
      var tv = Math.tan(cam.fov * Math.PI / 360), th = tv * cam.aspect;
      goal.d = Math.max(360, Math.min(860, Math.max(ex / th, ez * 1.25 / tv) * 0.9));
      goal.x = cx; goal.z = cz + goal.d * 0.1;   /* aim a little nearer so the arena sits higher, clear of the tip text */
    }
    S.view3d = function (x, z, d, pol, az) {   /* testing: put the camera somewhere fixed */
      manual = true; if (rbtn) rbtn.hidden = false; pol = pol == null ? 0.93 : pol; az = az || 0;
      ctr.target.set(x, 0, z); cam.position.set(x + Math.sin(az) * Math.sin(pol) * d, Math.cos(pol) * d, z + Math.cos(az) * Math.sin(pol) * d); cam.lookAt(x, 0, z); ctr.update();
    };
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

    /* ---------- the rooms: all made here in code (no game art) ----------
       Each has a textured floor, a raised wall band around the 2D arena's outline, lights and a few props:
       Khalith: dirt floor, pale web over the cave wall, braziers.
       Chillhowl: packed snow and ice, frosted rock walls, ice spikes round the rim, glowing ice crystals.
       Tangleclaw: a plank floor in a log hall, torches, the north doorway, rubble piles.
       Well of Sorrow: flagstones in a round stone chamber, pillars (broken on the near side), spirit flames, the well.
       Amethrax: dark rock with glowing amethyst veins, crystal-studded walls, the geodes. */
    function buildEnv() {
      var E = new T.Scene(), FIRES = [], TK = [];
      function hash(x, y) { var h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
      function vn(x, y) { var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
        var a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
      function fbm(x, y) { var s = 0, a = 0.5, f = 1; for (var o = 0; o < 5; o++) { s += vn(x * f, y * f) * a; f *= 2.03; a *= 0.5; } return s / 0.97; }
      var seed = 7; function rnd() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t2 = Math.imul(seed ^ seed >>> 15, 1 | seed); t2 = t2 + Math.imul(t2 ^ t2 >>> 7, 61 | t2) ^ t2; return ((t2 ^ t2 >>> 14) >>> 0) / 4294967296; }
      function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; }
      function ctex(c, srgb, rep) { var x = new T.CanvasTexture(c); if (srgb !== false) x.colorSpace = T.SRGBColorSpace; if (rep) x.wrapS = T.RepeatWrapping; x.anisotropy = 4; return x; }
      function lights(h, k, f, fog) {
        E.fog = new T.Fog(fog, 950, 1900); E.add(new T.HemisphereLight(h[0], h[1], h[2]));
        var dk = new T.DirectionalLight(k[0], k[1]); dk.position.set(-200, 520, 300); E.add(dk);
        var dp = new T.DirectionalLight(f[0], f[1]); dp.position.set(380, 160, -420); E.add(dp);
      }
      var FS = 900, N = 1024;
      function U(x) { return (x + FS / 2) / FS * N; }   /* floor point -> floor texture pixel */

      /* lumpy cells, like dried mud, packed snow or broken rock; pal(t, big) gives the colour */
      /* paint a real game texture over a floor or wall canvas once it loads, tiled nx by ny, then refresh any material that uses that canvas */
      function paintTex(c, name, nx, ny, shade) {
        var im = new Image();
        im.onload = function () {
          var x = c.getContext('2d'), tw = c.width / nx, th = c.height / ny;
          for (var i = 0; i < nx; i++) for (var j = 0; j < ny; j++) x.drawImage(im, i * tw, j * th, tw, th);
          if (shade) { x.fillStyle = shade; x.fillRect(0, 0, c.width, c.height); }
          E.traverse(function (o) { var m = o.material; if (m && m.map && m.map.image === c) m.map.needsUpdate = true; });
        };
        im.src = 'assets/tex/' + name + '.jpg?v=1';
      }
      function cells(pal, G) {
        var M2 = 512; G = G || 24; var cs = M2 / G, pts = [];
        for (var gy = 0; gy < G; gy++) for (var gx = 0; gx < G; gx++) pts.push([(gx + 0.15 + rnd() * 0.7) * cs, (gy + 0.15 + rnd() * 0.7) * cs]);
        var cA = cv(M2), xA = cA.getContext('2d'), iA = xA.createImageData(M2, M2), dA = iA.data;
        var cB = cv(M2), xB = cB.getContext('2d'), iB = xB.createImageData(M2, M2), dB = iB.data;
        for (var py = 0; py < M2; py++) for (var px = 0; px < M2; px++) {
          var wx = px + 9 * (fbm(px * 0.02, py * 0.02) - 0.5) * 2, wy = py + 9 * (fbm(px * 0.02 + 17, py * 0.02 + 5) - 0.5) * 2;
          var cx0 = Math.floor(wx / cs), cy0 = Math.floor(wy / cs), f1 = 1e9, f2 = 1e9;
          for (var oy = -1; oy <= 1; oy++) for (var ox = -1; ox <= 1; ox++) { var gx2 = cx0 + ox, gy2 = cy0 + oy; if (gx2 < 0 || gy2 < 0 || gx2 >= G || gy2 >= G) continue;
            var q = pts[gy2 * G + gx2], dd = (q[0] - wx) * (q[0] - wx) + (q[1] - wy) * (q[1] - wy); if (dd < f1) { f2 = f1; f1 = dd; } else if (dd < f2) f2 = dd; }
          f1 = Math.sqrt(f1); f2 = Math.sqrt(f2);
          var edge = Math.min(1, (f2 - f1) / 2.2), edge2 = 0.55 + 0.45 * edge, dome = Math.max(0, 1 - Math.pow(f1 / (cs * 0.85), 2));
          var n = fbm(px * 0.035, py * 0.035), big = fbm(px * 0.007 + 40, py * 0.007 + 11), h = (0.5 * n + 0.28 * dome + 0.22) * edge2;
          var k = (py * M2 + px) * 4, t0 = Math.max(0, Math.min(1, h)), c = pal(t0, big);
          dA[k] = c[0]; dA[k + 1] = c[1]; dA[k + 2] = c[2]; dA[k + 3] = 255;
          var hv = Math.round(255 * t0); dB[k] = dB[k + 1] = dB[k + 2] = hv; dB[k + 3] = 255;
        }
        xA.putImageData(iA, 0, 0); xB.putImageData(iB, 0, 0);
        var cC = cv(N), xC = cC.getContext('2d'); xC.imageSmoothingEnabled = true; xC.drawImage(cA, 0, 0, N, N);
        return { c: cC, x: xC, b: cB };
      }
      function grain(x, n, a, b) { for (var gi = 0; gi < n; gi++) { x.fillStyle = rnd() < 0.5 ? a : b; x.fillRect(rnd() * N, rnd() * N, 1.5, 1.5); } }
      function floorMesh(c, b, o) {
        o = o || {}; var fT = ctex(c); var m = new T.MeshStandardMaterial({ map: fT, bumpMap: new T.CanvasTexture(b), bumpScale: o.bump || 2.2, roughness: o.rough == null ? 0.92 : o.rough, metalness: o.metal || 0 });
        if (o.emi) { m.emissiveMap = ctex(o.emi); m.emissive = new T.Color(o.emiC); m.emissiveIntensity = o.emiI || 1; }
        var f = new T.Mesh(new T.PlaneGeometry(FS, FS), m); f.rotation.x = -Math.PI / 2; f.position.set(o.x || 0, 0, 0); E.add(f); return m;
      }

      /* the wall: a lumpy raised band around the room's outline, from the floor up and back.
         pt(th) is the outline, prm(th) gives its width and height there; near > 0 keeps the side by the camera lower */
      function band(o) {
        var A = o.A || 220, RS = o.RS || 22, pos = [], uv = [], idx = [], out = o.out || 3.2, lump = o.lump == null ? 9 : o.lump;
        function P(th) { var p = o.prm(th); if (o.near) p.Hm *= 1 - o.near * Math.max(0, Math.sin(th)); return p; }
        function H(th, d, p) { var q = Math.max(0, d) / p.Wd; var y = p.Hm * (q >= 1 ? 1 : q * q * (3 - 2 * q)); return y + lump * vn(th * 10 + 3, d * 0.05) * Math.min(1, Math.max(0, d) / 25); }
        function Nn(th) { var e = 1e-3, a = o.pt(th - e), b = o.pt(th + e), tx = b[0] - a[0], tz = b[1] - a[1], L = Math.hypot(tx, tz) || 1; return [tz / L, -tx / L]; }
        for (var i = 0; i <= A; i++) {
          var th = i / A * Math.PI * 2, p = o.pt(th), nn = Nn(th), pp = P(th);
          for (var j = 0; j <= RS; j++) { var qq = j / RS, d = -8 + qq * qq * pp.Wd * out;
            pos.push(p[0] + nn[0] * d, H(th, d, pp) - (d < 0 ? 1 : 0), p[1] + nn[1] * d); uv.push(i / A * (o.rep || 7), Math.min(1, qq * 1.6)); }
        }
        for (i = 0; i < A; i++) for (var j2 = 0; j2 < RS; j2++) { var a0 = i * (RS + 1) + j2, b0 = a0 + RS + 1; idx.push(a0, b0, a0 + 1, b0, b0 + 1, a0 + 1); }
        var wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); wg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); wg.setIndex(idx); wg.computeVertexNormals();
        E.add(new T.Mesh(wg, o.mat));
        return {
          at: function (th, f) { var p = o.pt(th), nn = Nn(th), pp = P(th), d = pp.Wd * f; return new T.Vector3(p[0] + nn[0] * d, H(th, d, pp), p[1] + nn[1] * d); },
          base: function (th, d) { var p = o.pt(th), nn = Nn(th); return [p[0] + nn[0] * d, p[1] + nn[1] * d, nn]; }
        };
      }
      function wallTex(W2, H2) { var c = cv(W2 || 1024, H2 || 256); return { c: c, x: c.getContext('2d'), w: W2 || 1024, h: H2 || 256 }; }
      function wrap(w, fn) { fn(0); fn(-w); fn(w); }

      /* flames for braziers, torches and spirit fires, each with a flickering light */
      function flameTex(c1, c2, c3) { var c = cv(64, 128), x = c.getContext('2d'), g2 = x.createRadialGradient(32, 92, 2, 32, 80, 60);
        g2.addColorStop(0, c1); g2.addColorStop(0.35, c2); g2.addColorStop(1, c3); x.fillStyle = g2; x.beginPath(); x.ellipse(32, 72, 26, 56, 0, 0, 6.283); x.fill(); return ctex(c); }
      function glowT(rgb) { var c = cv(64), x = c.getContext('2d'), gg = x.createRadialGradient(32, 32, 0, 32, 32, 32); gg.addColorStop(0, 'rgba(' + rgb + ',.55)'); gg.addColorStop(1, 'rgba(' + rgb + ',0)'); x.fillStyle = gg; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); }
      var FT = {
        warm: [flameTex('rgba(255,230,160,1)', 'rgba(255,120,30,.85)', 'rgba(255,90,0,0)'), flameTex('rgba(255,255,235,1)', 'rgba(255,200,90,.9)', 'rgba(255,90,0,0)'), null, 0xffa055],
        teal: [flameTex('rgba(200,255,255,1)', 'rgba(60,200,255,.85)', 'rgba(0,120,255,0)'), flameTex('rgba(240,255,255,1)', 'rgba(150,240,255,.9)', 'rgba(0,120,255,0)'), null, 0x66dcff]
      };
      FT.warm[2] = glowT('255,150,60'); FT.teal[2] = glowT('90,210,255');
      function fire(g3, y, kind, s, lp, I, dist) {
        var f = FT[kind]; s = s || 1;
        var mk2 = function (tex, sx, sy, op) { var sp = new T.Sprite(new T.SpriteMaterial({ map: tex, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: op })); sp.scale.set(sx * s, sy * s, 1); sp.position.y = y + sy * s * 0.4; g3.add(sp); return sp; };
        var so = mk2(f[0], 20, 38, 0.95), si2 = mk2(f[1], 11, 22, 0.95), gl = mk2(f[2], 110, 110, 0.55); gl.position.y = y + 9 * s;
        var l = new T.PointLight(f[3], I, dist || 520, 2); l.position.copy(lp); E.add(l);
        FIRES.push({ p: lp, I: I, l: l, so: so, si: si2, gl: gl, ph: FIRES.length * 1.7, s: s, col: f[3], dist: dist || 520 });
      }
      var iron = new T.MeshStandardMaterial({ color: 0x2b2420, roughness: 0.6, metalness: 0.7 });
      /* a soft pool of light lying on the ground (a standing glow would be cut off by the floor) */
      function pool(par, x, y, z, size, tex, op) { var m = new T.Mesh(new T.PlaneGeometry(size, size), new T.MeshBasicMaterial({ map: tex, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: op })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); par.add(m); return m; }
      function halo2(par, y, size, tex, op) { var sp = new T.Sprite(new T.SpriteMaterial({ map: tex, blending: T.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, opacity: op })); sp.scale.set(size, size, 1); sp.position.y = y; par.add(sp); return sp; }

      if (ID === 'khalith') {
        lights([0x9a8cb8, 0x2e2012, 0.9], [0xffd8b0, 0.85], [0x7d6cff, 0.75], 0x0d0709);
        /* floor: lumpy cells (creases between them), mottled dirt and small pits */
        var F = cells(function (t0, big) { var tint = 0.78 + 0.4 * big; return [(52 + 112 * t0) * tint, (35 + 84 * t0) * tint, (22 + 52 * t0) * tint]; });
        for (var pi = 0; pi < 1400; pi++) {
          var ppx = rnd() * N, ppy = rnd() * N, pr = 0.8 + rnd() * 2.4;
          F.x.fillStyle = 'rgba(150,110,80,' + (0.25 + rnd() * 0.2) + ')'; F.x.beginPath(); F.x.arc(ppx + 0.6, ppy + 0.8, pr * 1.3, 0, 6.283); F.x.fill();
          F.x.fillStyle = 'rgba(20,11,7,' + (0.45 + rnd() * 0.3) + ')'; F.x.beginPath(); F.x.arc(ppx, ppy, pr, 0, 6.283); F.x.fill();
        }
        grain(F.x, 9000, 'rgba(0,0,0,.10)', 'rgba(255,220,180,.06)');
        floorMesh(F.c, F.b, { x: 2 });
        paintTex(F.c, 'ground', 2, 2, 'rgba(24,12,14,0.42)');
        /* web texture for the walls: dark mauve with pale cells and strands, tiles side to side */
        var w1 = wallTex(), xw = w1.x, WW = w1.w, WH = w1.h;
        var gr = xw.createLinearGradient(0, 0, 0, WH); gr.addColorStop(0, '#6e5058'); gr.addColorStop(0.5, '#4f3644'); gr.addColorStop(1, '#2e1e28'); xw.fillStyle = gr; xw.fillRect(0, 0, WW, WH);
        for (var li = 0; li < 150; li++) { var lx = rnd() * WW, ly = rnd() * WH, lr = 14 + rnd() * 34;
          wrap(WW, function (o) { var lg = xw.createRadialGradient(lx + o - lr * 0.25, ly - lr * 0.3, lr * 0.1, lx + o, ly, lr); lg.addColorStop(0, 'rgba(200,165,170,.38)'); lg.addColorStop(0.7, 'rgba(110,75,90,.18)'); lg.addColorStop(1, 'rgba(30,15,25,.35)');
            xw.fillStyle = lg; xw.beginPath(); xw.ellipse(lx + o, ly, lr, lr * 0.7, 0, 0, 6.283); xw.fill(); }); }
        for (var ci = 0; ci < 340; ci++) { var ex = rnd() * WW, ey = rnd() * WH, erx = 6 + rnd() * 20, ery = 4 + rnd() * 13, ea = rnd() * 3.14;
          wrap(WW, function (o) { xw.beginPath(); xw.ellipse(ex + o, ey, erx, ery, ea, 0, 6.283); xw.fillStyle = 'rgba(120,80,105,.28)'; xw.fill(); xw.strokeStyle = 'rgba(235,205,225,.30)'; xw.lineWidth = 1; xw.stroke(); }); }
        for (var si = 0; si < 1100; si++) { var sx = rnd() * WW, sy = rnd() * WH, L = 20 + rnd() * 110, an = rnd() * 6.283, bend = (rnd() - 0.5) * 40, al = 0.08 + rnd() * 0.3, lw = 0.5 + rnd() * 1.1;
          wrap(WW, function (o) { xw.beginPath(); xw.moveTo(sx + o, sy); xw.quadraticCurveTo(sx + o + Math.cos(an) * L / 2 - Math.sin(an) * bend, sy + Math.sin(an) * L / 2 + Math.cos(an) * bend, sx + o + Math.cos(an) * L, sy + Math.sin(an) * L);
            xw.strokeStyle = 'rgba(240,222,235,' + al + ')'; xw.lineWidth = lw; xw.stroke(); }); }
        paintTex(w1.c, 'web-wall', 4, 1, 'rgba(40,18,34,0.30)');
        var BK = band({ pt: function (th) { return [2.5 + 254 * Math.cos(th), 202 * Math.sin(th)]; }, prm: function (th) { return { Wd: 70 + 34 * fbm(th * 1.3 + 2, 1.7), Hm: 44 + 30 * fbm(th * 1.7 + 9, 4.1) }; },
          mat: new T.MeshStandardMaterial({ map: ctex(w1.c, true, true), roughness: 0.85, metalness: 0, side: T.DoubleSide }) });
        /* braziers on the wall, mostly along the back */
        [-150, -114, -66, -30, 22, 158].forEach(function (deg) {
          var p = BK.at(deg * Math.PI / 180, 0.62), g3 = new T.Group(); g3.position.copy(p);
          var post = new T.Mesh(new T.CylinderGeometry(2.2, 3.4, 16, 10), iron); post.position.y = 8; g3.add(post);
          var bowl = new T.Mesh(new T.CylinderGeometry(8, 4, 6, 16), iron); bowl.position.y = 18; g3.add(bowl);
          var coal = new T.Mesh(new T.CircleGeometry(7, 16), new T.MeshBasicMaterial({ color: 0xff7a2a })); coal.rotation.x = -Math.PI / 2; coal.position.y = 21.2; g3.add(coal);
          E.add(g3); fire(g3, 21, 'warm', 1, new T.Vector3(p.x, p.y + 34, p.z), 24000);
        });
      }

      else if (ID === 'chillhowl') {
        lights([0xb8d8f0, 0x18283a, 1.0], [0xe8f4ff, 0.95], [0x6fb8ff, 0.7], 0x060d14);
        /* floor: packed snow over ice, cracks and glossy patches, frost sparkles */
        var F2 = cells(function (t0, big) { var tint = 0.84 + 0.26 * big; return [Math.min(255, (108 + 120 * t0) * tint), Math.min(255, (138 + 102 * t0) * tint), Math.min(255, (160 + 85 * t0) * tint)]; }, 20);
        var xi = F2.x;
        for (var pa = 0; pa < 14; pa++) { var gx0 = rnd() * N, gy0 = rnd() * N, grr = 40 + rnd() * 90, gg0 = xi.createRadialGradient(gx0, gy0, 2, gx0, gy0, grr); gg0.addColorStop(0, 'rgba(120,190,225,.32)'); gg0.addColorStop(1, 'rgba(120,190,225,0)'); xi.fillStyle = gg0; xi.beginPath(); xi.ellipse(gx0, gy0, grr, grr * 0.6, rnd() * 3, 0, 6.283); xi.fill(); }
        for (var ck = 0; ck < 34; ck++) {
          var kx = rnd() * N, ky = rnd() * N, ka = rnd() * 6.283, segs = 4 + Math.floor(rnd() * 6);
          xi.beginPath(); xi.moveTo(kx, ky);
          for (var s1 = 0; s1 < segs; s1++) { ka += (rnd() - 0.5) * 1.2; kx += Math.cos(ka) * (10 + rnd() * 22); ky += Math.sin(ka) * (10 + rnd() * 22); xi.lineTo(kx, ky); }
          xi.strokeStyle = 'rgba(28,62,92,.55)'; xi.lineWidth = 1.3; xi.stroke(); xi.save(); xi.translate(0.8, 0.8); xi.strokeStyle = 'rgba(225,245,255,.35)'; xi.lineWidth = 0.8; xi.stroke(); xi.restore();
        }
        grain(xi, 5000, 'rgba(255,255,255,.55)', 'rgba(40,80,110,.12)');
        floorMesh(F2.c, F2.b, { bump: 1.6, rough: 0.55, metal: 0.05 });
        /* walls: frosted blue rock with icicle streaks */
        var w2 = wallTex(), xw2 = w2.x, W2 = w2.w, H2 = w2.h;
        var gr2 = xw2.createLinearGradient(0, 0, 0, H2); gr2.addColorStop(0, '#9fc6dc'); gr2.addColorStop(0.35, '#5e8299'); gr2.addColorStop(1, '#22384a'); xw2.fillStyle = gr2; xw2.fillRect(0, 0, W2, H2);
        for (var l2 = 0; l2 < 170; l2++) { var lx2 = rnd() * W2, ly2 = rnd() * H2, lr2 = 12 + rnd() * 36;
          wrap(W2, function (o) { var lg = xw2.createRadialGradient(lx2 + o - lr2 * 0.3, ly2 - lr2 * 0.35, lr2 * 0.1, lx2 + o, ly2, lr2); lg.addColorStop(0, 'rgba(235,248,255,.45)'); lg.addColorStop(0.65, 'rgba(110,150,175,.15)'); lg.addColorStop(1, 'rgba(10,25,40,.35)');
            xw2.fillStyle = lg; xw2.beginPath(); xw2.ellipse(lx2 + o, ly2, lr2, lr2 * 0.75, 0, 0, 6.283); xw2.fill(); }); }
        for (var ic = 0; ic < 260; ic++) { var ix = rnd() * W2, iy = rnd() * H2 * 0.6, il = 20 + rnd() * 90, iw = 1 + rnd() * 3;
          wrap(W2, function (o) { var ig = xw2.createLinearGradient(0, iy, 0, iy + il); ig.addColorStop(0, 'rgba(230,248,255,.55)'); ig.addColorStop(1, 'rgba(230,248,255,0)'); xw2.fillStyle = ig; xw2.beginPath(); xw2.moveTo(ix + o - iw, iy); xw2.lineTo(ix + o + iw, iy); xw2.lineTo(ix + o, iy + il); xw2.fill(); }); }
        for (var cr2 = 0; cr2 < 60; cr2++) { var cx2 = rnd() * W2, cy2 = rnd() * H2; wrap(W2, function (o) { xw2.beginPath(); xw2.moveTo(cx2 + o, cy2); xw2.lineTo(cx2 + o + (rnd() - 0.5) * 30, cy2 + 10 + rnd() * 30); xw2.strokeStyle = 'rgba(8,20,32,.45)'; xw2.lineWidth = 1.2; xw2.stroke(); }); }
        var BC = band({ pt: function (th) { return [5 + 268 * Math.cos(th), 205 * Math.sin(th)]; }, prm: function (th) { return { Wd: 58 + 30 * fbm(th * 1.4 + 5, 2.3), Hm: 52 + 34 * fbm(th * 1.9 + 1, 6.1) }; }, near: 0.3,
          mat: new T.MeshStandardMaterial({ map: ctex(w2.c, true, true), roughness: 0.55, metalness: 0.05, side: T.DoubleSide }) });
        /* ice spikes round the rim (the 2D arena's ring of spikes) and on the wall */
        var ice = new T.MeshStandardMaterial({ color: 0xc4eaf9, emissive: 0x1d5470, emissiveIntensity: 0.45, roughness: 0.18, metalness: 0.05, flatShading: true, transparent: true, opacity: 0.93 });
        var CN = new T.ConeGeometry(1, 1, 6);
        function spike(x, y, z, r1, h, lx, lz) { var o = new T.Mesh(CN, ice); o.scale.set(r1, h, r1); o.position.set(x, y + h / 2 - 1, z); o.rotation.set(lz, 0, -lx); E.add(o); }
        for (var k3 = 0; k3 < 34; k3++) {
          var th3 = k3 * Math.PI * 2 / 34 + 0.05, bp = BC.base(th3, 2 + (k3 % 3) * 4), hh = 22 + (k3 * 53 % 26), nn3 = bp[2];
          spike(bp[0], 0, bp[1], 5 + (k3 % 3), hh, -nn3[0] * 0.22, -nn3[1] * 0.22);
          if (k3 % 2) spike(bp[0] + nn3[1] * 7, 0, bp[1] - nn3[0] * 7, 3, hh * 0.55, -nn3[0] * 0.4 + 0.1, -nn3[1] * 0.4);
        }
        for (var k4 = 0; k4 < 22; k4++) { var th4 = k4 / 22 * Math.PI * 2 + 0.13, p4 = BC.at(th4, 0.55 + 0.4 * rnd()), h4 = 26 + rnd() * 34; spike(p4.x, p4.y, p4.z, 6 + rnd() * 4, h4, (rnd() - 0.5) * 0.5, (rnd() - 0.5) * 0.5); spike(p4.x + 9, p4.y, p4.z + 4, 4, h4 * 0.6, 0.3, 0.1); }
        /* glowing ice crystal clusters where the 2D map has them */
        var crys = new T.MeshStandardMaterial({ color: 0xaeeaff, emissive: 0x4fc8ff, emissiveIntensity: 0.7, roughness: 0.1, metalness: 0.05, flatShading: true, transparent: true, opacity: 0.9 });
        [[90, 60], [520, 60], [80, 250], [525, 250]].forEach(function (q, i) {
          var w = W(q[0], q[1]), g4 = new T.Group(); g4.position.set(w[0], 0, w[1]); E.add(g4);
          [[0, 0, 7, 28, 0, 0], [7, 3, 4.5, 18, 0.45, 0.1], [-6, 2, 4, 16, -0.4, -0.1], [2, -6, 3.6, 12, 0.1, -0.45], [-3, 6, 3.2, 10, -0.2, 0.5]].forEach(function (c) {
            var o = new T.Mesh(OCT, crys); o.scale.set(c[2], c[3], c[2]); o.position.set(c[0], c[3] * 0.5, c[1]); o.rotation.set(c[5], i * 0.7, c[4]); g4.add(o); });
          var gt4 = glowT('120,210,255'), gl4 = pool(g4, 0, 0.8, 0, 150, gt4, 0.9); halo2(g4, 18, 46, gt4, 0.55);
          var l4 = new T.PointLight(0x7fd8ff, 15000, 460, 2); l4.position.set(w[0], 34, w[1]); E.add(l4);
          FIRES.push({ p: l4.position.clone(), I: 15000, l: l4, gl: gl4, ph: i * 2.3, ice: 1, col: 0x7fd8ff, dist: 460 });
        });
        TK.push(function (dt, tt) { crys.emissiveIntensity = 0.65 + (reduce ? 0 : 0.15 * Math.sin(tt * 1.3)); });
      }

      else if (ID === 'tangleclaw') {
        lights([0xc8a888, 0x2a1c10, 0.8], [0xffe0c0, 0.7], [0xff9a50, 0.45], 0x0c0805);
        /* floor: long boards running north to south, knots and joints, straw and dirt near the walls */
        var cP = cv(N), xp = cP.getContext('2d'), cPb = cv(N), xb = cPb.getContext('2d');
        xp.fillStyle = '#1a120a'; xp.fillRect(0, 0, N, N); xb.fillStyle = '#000'; xb.fillRect(0, 0, N, N);
        for (var bx0 = 0; bx0 < N; bx0 += 30) {
          var y0 = -rnd() * 300;
          while (y0 < N) {
            var Lb = 180 + rnd() * 260, sh0 = rnd(), r1 = 104 + sh0 * 34, g1 = 70 + sh0 * 22, b1 = 42 + sh0 * 12;
            xp.fillStyle = 'rgb(' + (r1 | 0) + ',' + (g1 | 0) + ',' + (b1 | 0) + ')'; xp.fillRect(bx0 + 1, y0 + 1, 28, Lb - 2);
            xb.fillStyle = 'rgb(' + (150 + rnd() * 40 | 0) + ',' + (150 | 0) + ',150)'; xb.fillRect(bx0 + 1, y0 + 1, 28, Lb - 2);
            for (var gl0 = 0; gl0 < 9; gl0++) { var gxx = bx0 + 3 + rnd() * 24, wv = (rnd() - 0.5) * 3; xp.beginPath(); xp.moveTo(gxx, y0 + 2); xp.bezierCurveTo(gxx + wv, y0 + Lb * 0.3, gxx - wv, y0 + Lb * 0.7, gxx + wv * 0.5, y0 + Lb - 2); xp.strokeStyle = 'rgba(50,30,14,' + (0.12 + rnd() * 0.2) + ')'; xp.lineWidth = 0.6 + rnd() * 0.8; xp.stroke(); }
            if (rnd() < 0.35) { var kxx = bx0 + 8 + rnd() * 14, kyy = y0 + 20 + rnd() * (Lb - 40); xp.fillStyle = 'rgba(48,28,12,.7)'; xp.beginPath(); xp.ellipse(kxx, kyy, 3 + rnd() * 2, 5 + rnd() * 3, 0, 0, 6.283); xp.fill(); xp.strokeStyle = 'rgba(60,36,16,.35)'; xp.lineWidth = 1; xp.beginPath(); xp.ellipse(kxx, kyy, 6, 10, 0, 0, 6.283); xp.stroke(); }
            [y0 + 8, y0 + Lb - 8].forEach(function (ny) { xp.fillStyle = 'rgba(30,18,8,.8)'; xp.beginPath(); xp.arc(bx0 + 15, ny, 1.4, 0, 6.283); xp.fill(); });
            y0 += Lb;
          }
        }
        var wear = xp.createRadialGradient(U(0), U(-40), 20, U(0), U(-40), 380); wear.addColorStop(0, 'rgba(255,215,160,.13)'); wear.addColorStop(1, 'rgba(255,215,160,0)'); xp.fillStyle = wear; xp.fillRect(0, 0, N, N);
        for (var dpi = 0; dpi < 70; dpi++) { var dth = rnd() * 6.283, drr = 0.8 + rnd() * 0.25, dxx = U(Math.cos(dth) * 270 * drr), dyy = U(Math.sin(dth) * 190 * drr), drs = 20 + rnd() * 50, dg = xp.createRadialGradient(dxx, dyy, 1, dxx, dyy, drs); dg.addColorStop(0, 'rgba(40,26,12,.45)'); dg.addColorStop(1, 'rgba(40,26,12,0)'); xp.fillStyle = dg; xp.fillRect(dxx - drs, dyy - drs, drs * 2, drs * 2); }
        for (var st0 = 0; st0 < 900; st0++) { var sth = rnd() * 6.283, srr = 0.62 + rnd() * 0.4, sx0 = U(Math.cos(sth) * 270 * srr), sy0 = U(Math.sin(sth) * 190 * srr), sa0 = rnd() * 6.283, sl = 4 + rnd() * 9; xp.beginPath(); xp.moveTo(sx0, sy0); xp.lineTo(sx0 + Math.cos(sa0) * sl, sy0 + Math.sin(sa0) * sl); xp.strokeStyle = 'rgba(214,178,96,' + (0.25 + rnd() * 0.3) + ')'; xp.lineWidth = 0.8; xp.stroke(); }
        grain(xp, 6000, 'rgba(0,0,0,.10)', 'rgba(255,220,170,.05)');
        floorMesh(cP, cPb, { bump: 1.8, rough: 0.88 });
        /* walls: a palisade of upright logs lashed with rope */
        var w3 = wallTex(), xw3 = w3.x, W3 = w3.w, H3 = w3.h;
        xw3.fillStyle = '#140d07'; xw3.fillRect(0, 0, W3, H3);
        for (var lg0 = 0; lg0 < 36; lg0++) {
          var lxx = lg0 * W3 / 36, lww = W3 / 36, sh1 = 0.75 + rnd() * 0.3, lgr = xw3.createLinearGradient(lxx, 0, lxx + lww, 0);
          lgr.addColorStop(0, 'rgb(' + (40 * sh1 | 0) + ',' + (26 * sh1 | 0) + ',' + (14 * sh1 | 0) + ')'); lgr.addColorStop(0.45, 'rgb(' + (120 * sh1 | 0) + ',' + (82 * sh1 | 0) + ',' + (48 * sh1 | 0) + ')'); lgr.addColorStop(1, 'rgb(' + (36 * sh1 | 0) + ',' + (22 * sh1 | 0) + ',' + (12 * sh1 | 0) + ')');
          xw3.fillStyle = lgr; xw3.fillRect(lxx + 1, 0, lww - 2, H3);
          for (var bk = 0; bk < 7; bk++) { var bxx = lxx + 3 + rnd() * (lww - 6); xw3.beginPath(); xw3.moveTo(bxx, rnd() * H3); xw3.lineTo(bxx + (rnd() - 0.5) * 3, rnd() * H3); xw3.strokeStyle = 'rgba(20,12,6,.35)'; xw3.lineWidth = 1; xw3.stroke(); }
          if (rnd() < 0.4) { xw3.fillStyle = 'rgba(25,14,6,.6)'; xw3.beginPath(); xw3.ellipse(lxx + lww / 2, 30 + rnd() * 180, 3, 5, 0, 0, 6.283); xw3.fill(); }
        }
        [64, 168].forEach(function (ry) { xw3.fillStyle = '#8a6c3e'; xw3.fillRect(0, ry, W3, 7); for (var rx = 0; rx < W3; rx += 6) { xw3.beginPath(); xw3.moveTo(rx, ry); xw3.lineTo(rx + 5, ry + 7); xw3.strokeStyle = 'rgba(50,34,14,.6)'; xw3.lineWidth = 1.2; xw3.stroke(); } });
        var mossT = xw3.createLinearGradient(0, H3 * 0.6, 0, H3); mossT.addColorStop(0, 'rgba(10,6,3,0)'); mossT.addColorStop(1, 'rgba(10,6,3,.55)'); xw3.fillStyle = mossT; xw3.fillRect(0, 0, W3, H3);
        var SE = function (th) { var c = Math.cos(th), s = Math.sin(th), n = 8; return [270 * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), 190 * Math.sign(s) * Math.pow(Math.abs(s), 2 / n)]; };
        var BT = band({ pt: SE, prm: function (th) { return { Wd: 24 + 6 * fbm(th * 2 + 4, 1.1), Hm: 78 + 12 * fbm(th * 2.6 + 3, 2.2) }; }, near: 0.4, out: 1.9, lump: 3, A: 260, rep: 9,
          mat: new T.MeshStandardMaterial({ map: ctex(w3.c, true, true), roughness: 0.9, metalness: 0, side: T.DoubleSide }) });
        /* the north doorway: two posts, a lintel and the dark way out */
        var woodM = new T.MeshStandardMaterial({ color: 0x5a3d22, roughness: 0.85, flatShading: true });
        var dark = new T.Mesh(new T.PlaneGeometry(92, 66), new T.MeshBasicMaterial({ color: 0x030201 })); dark.position.set(0, 33, -193); E.add(dark);
        [-50, 50].forEach(function (x) { var po = new T.Mesh(new T.CylinderGeometry(6, 7, 74, 7), woodM); po.position.set(x, 37, -190); E.add(po); });
        var lin = new T.Mesh(new T.CylinderGeometry(6.4, 6.4, 124, 7), woodM); lin.rotation.z = Math.PI / 2; lin.position.set(0, 72, -190); E.add(lin);
        [-24, 0, 24].forEach(function (x) { var sk = new T.Mesh(new T.ConeGeometry(3, 9, 5), new T.MeshStandardMaterial({ color: 0xe8dcc0, roughness: 0.6 })); sk.position.set(x, 82, -187); sk.rotation.z = Math.PI; E.add(sk); });
        /* torches where the 2D map has them */
        [[232, -40], [368, -40], [60, 70], [540, 70], [60, 240], [540, 240]].forEach(function (q) {
          var w = W(q[0], q[1]), g5 = new T.Group(); g5.position.set(w[0], 0, w[1] - (q[1] < 0 ? 4 : 0)); E.add(g5);
          var po = new T.Mesh(new T.CylinderGeometry(2.2, 3.2, 44, 7), woodM); po.position.y = 22; g5.add(po);
          var hd = new T.Mesh(new T.CylinderGeometry(4, 3, 7, 8), new T.MeshStandardMaterial({ color: 0x2a1a0e, roughness: 0.9 })); hd.position.y = 46; g5.add(hd);
          fire(g5, 48, 'warm', 0.85, new T.Vector3(g5.position.x, 66, g5.position.z), 20000, 480);
        });
        /* rubble piles: rocks and broken planks */
        var rockM = new T.MeshStandardMaterial({ color: 0x5d4a34, roughness: 0.95, flatShading: true });
        [[110, 300], [490, 300], [140, -10], [460, -10]].forEach(function (q) {
          var w = W(q[0], q[1]);
          for (var k5 = 0; k5 < 8; k5++) { var rr = 4 + rnd() * 7, rk = new T.Mesh(DOD, rockM); rk.scale.set(rr, rr * 0.7, rr); rk.position.set(w[0] + (rnd() - 0.5) * 30, rr * 0.4, w[1] + (rnd() - 0.5) * 18); rk.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); E.add(rk); }
          for (var k6 = 0; k6 < 3; k6++) { var pl = new T.Mesh(new T.CylinderGeometry(1.4, 1.4, 24 + rnd() * 12, 4), woodM); pl.position.set(w[0] + (rnd() - 0.5) * 26, 3 + k6 * 1.5, w[1] + (rnd() - 0.5) * 14); pl.rotation.set(Math.PI / 2 + (rnd() - 0.5) * 0.4, rnd() * 3, (rnd() - 0.5) * 0.5); E.add(pl); }
        });
      }

      else if (ID === 'well') {
        lights([0x9cc0d8, 0x101c24, 0.9], [0xd8ecff, 0.8], [0x4fd0ff, 0.6], 0x050b0f);
        var WX = 0, WZ = -128;   /* the well, under the boss */
        /* floor: flagstones in rows, grout, cracks and moss, a ring of stones round the well */
        var cT = cv(N), xt = cT.getContext('2d'), cTb = cv(N), xtb = cTb.getContext('2d');
        xt.fillStyle = '#1b252b'; xt.fillRect(0, 0, N, N); xtb.fillStyle = '#000'; xtb.fillRect(0, 0, N, N);
        for (var ty = 0, row = 0; ty < N; ty += 40, row++) {
          var tx0 = row % 2 ? -30 : -rnd() * 20;
          while (tx0 < N) {
            var tw = 50 + rnd() * 46, v0 = rnd(), sr = 70 + v0 * 26, sg = 84 + v0 * 24, sb = 92 + v0 * 24;
            xt.fillStyle = 'rgb(' + (sr | 0) + ',' + (sg | 0) + ',' + (sb | 0) + ')'; xt.fillRect(tx0 + 2, ty + 2, tw - 4, 36);
            xt.fillStyle = 'rgba(255,255,255,.07)'; xt.fillRect(tx0 + 2, ty + 2, tw - 4, 3); xt.fillStyle = 'rgba(0,0,0,.18)'; xt.fillRect(tx0 + 2, ty + 35, tw - 4, 3);
            xtb.fillStyle = 'rgb(' + (170 + rnd() * 40 | 0) + ',170,170)'; xtb.fillRect(tx0 + 2, ty + 2, tw - 4, 36);
            if (rnd() < 0.18) { xt.beginPath(); var ccx = tx0 + 6 + rnd() * (tw - 12), ccy = ty + 4; xt.moveTo(ccx, ccy); xt.lineTo(ccx + (rnd() - 0.5) * 14, ccy + 14); xt.lineTo(ccx + (rnd() - 0.5) * 18, ccy + 32); xt.strokeStyle = 'rgba(15,22,26,.6)'; xt.lineWidth = 1; xt.stroke(); }
            tx0 += tw;
          }
        }
        for (var mo = 0; mo < 2600; mo++) { xt.fillStyle = 'rgba(' + (40 + rnd() * 30 | 0) + ',' + (100 + rnd() * 40 | 0) + ',' + (80 + rnd() * 30 | 0) + ',' + (0.12 + rnd() * 0.2) + ')'; var mx = rnd() * N, my = Math.round(rnd() * N / 40) * 40 + (rnd() - 0.5) * 4; xt.fillRect(mx, my - 1, 2 + rnd() * 3, 2); }
        var wcx = U(WX), wcy = U(WZ);
        xt.fillStyle = '#1b252b'; xt.beginPath(); xt.arc(wcx, wcy, 92, 0, 6.283); xt.fill(); xtb.fillStyle = '#000'; xtb.beginPath(); xtb.arc(wcx, wcy, 92, 0, 6.283); xtb.fill();
        for (var rs = 0; rs < 28; rs++) { var a0w = rs / 28 * 6.283, a1w = (rs + 1) / 28 * 6.283 - 0.025, v1 = rnd();
          xt.beginPath(); xt.arc(wcx, wcy, 90, a0w, a1w); xt.arc(wcx, wcy, 60, a1w, a0w, true); xt.closePath(); xt.fillStyle = 'rgb(' + (62 + v1 * 22 | 0) + ',' + (74 + v1 * 22 | 0) + ',' + (84 + v1 * 22 | 0) + ')'; xt.fill();
          xtb.beginPath(); xtb.arc(wcx, wcy, 90, a0w, a1w); xtb.arc(wcx, wcy, 60, a1w, a0w, true); xtb.closePath(); xtb.fillStyle = '#b4b4b4'; xtb.fill(); }
        var stn = xt.createRadialGradient(wcx, wcy, 60, wcx, wcy, 230); stn.addColorStop(0, 'rgba(10,40,50,.45)'); stn.addColorStop(1, 'rgba(10,40,50,0)'); xt.fillStyle = stn; xt.fillRect(0, 0, N, N);
        grain(xt, 7000, 'rgba(0,0,0,.12)', 'rgba(220,240,255,.05)');
        floorMesh(cT, cTb, { bump: 2, rough: 0.8 });
        /* walls: stone blocks with moss streaks and damp below */
        var w4 = wallTex(), xw4 = w4.x, W4 = w4.w, H4 = w4.h;
        xw4.fillStyle = '#161d22'; xw4.fillRect(0, 0, W4, H4);
        for (var by0 = 0, br0 = 0; by0 < H4; by0 += 30, br0++) { var bx1 = br0 % 2 ? -40 : 0; while (bx1 < W4) { var bw = 60 + rnd() * 50, v2 = rnd(); xw4.fillStyle = 'rgb(' + (66 + v2 * 24 | 0) + ',' + (78 + v2 * 24 | 0) + ',' + (86 + v2 * 22 | 0) + ')'; xw4.fillRect(bx1 + 2, by0 + 2, bw - 4, 26); xw4.fillStyle = 'rgba(255,255,255,.08)'; xw4.fillRect(bx1 + 2, by0 + 2, bw - 4, 3); bx1 += bw; } }
        for (var ms = 0; ms < 90; ms++) { var mx2 = rnd() * W4, ml = 30 + rnd() * 120; wrap(W4, function (o) { var mg = xw4.createLinearGradient(0, H4 - ml, 0, H4); mg.addColorStop(0, 'rgba(60,120,100,0)'); mg.addColorStop(1, 'rgba(60,120,100,.4)'); xw4.fillStyle = mg; xw4.fillRect(mx2 + o, H4 - ml, 3 + rnd() * 6, ml); }); }
        var dmp = xw4.createLinearGradient(0, 0, 0, H4); dmp.addColorStop(0, 'rgba(5,10,14,.55)'); dmp.addColorStop(0.4, 'rgba(5,10,14,0)'); xw4.fillStyle = dmp; xw4.fillRect(0, 0, W4, H4);
        var BW = band({ pt: function (th) { return [232 * Math.cos(th), 232 * Math.sin(th)]; }, prm: function (th) { return { Wd: 16 + 4 * fbm(th * 2 + 1, 3.3), Hm: 40 + 6 * fbm(th * 3 + 2, 1.4) }; }, near: 0.6, out: 2.4, lump: 2, A: 240, rep: 8,
          mat: new T.MeshStandardMaterial({ map: ctex(w4.c, true, true), roughness: 0.85, metalness: 0, side: T.DoubleSide }) });
        /* eight pillars against the wall: the ones on the near side are broken stumps */
        var pil = new T.MeshStandardMaterial({ color: 0x6d7f8a, roughness: 0.8, flatShading: true }), pil2 = new T.MeshStandardMaterial({ color: 0x55656e, roughness: 0.85, flatShading: true });
        for (var k7 = 0; k7 < 8; k7++) {
          var t7 = (k7 * 45 + 22.5) * Math.PI / 180, px7 = Math.cos(t7) * 222, pz7 = Math.sin(t7) * 222, near = pz7 > 0, ph7 = near ? 30 + (k7 * 13 % 25) : 150, g7 = new T.Group(); g7.position.set(px7, 0, pz7); E.add(g7);
          var b7 = new T.Mesh(new T.CylinderGeometry(17, 19, 8, 8), pil2); b7.position.y = 4; g7.add(b7);
          var s7 = new T.Mesh(new T.CylinderGeometry(12, 13, ph7, 12), pil); s7.position.y = 8 + ph7 / 2; g7.add(s7);
          if (!near) { var c7 = new T.Mesh(new T.CylinderGeometry(18, 14, 9, 8), pil2); c7.position.y = 8 + ph7 + 4.5; g7.add(c7); }
          else for (var rb = 0; rb < 4; rb++) { var rk7 = new T.Mesh(DOD, pil2); var rr7 = 3 + rnd() * 4; rk7.scale.set(rr7, rr7 * 0.7, rr7); rk7.position.set((rnd() - 0.5) * 34, rr7 * 0.4, (rnd() - 0.5) * 34); rk7.rotation.set(rnd() * 3, rnd() * 3, 0); g7.add(rk7); }
          if (!near && (k7 === 5 || k7 === 6 || k7 === 4 || k7 === 7)) {   /* spirit flames on the far pillars */
            var inx = -Math.cos(t7) * 15, inz = -Math.sin(t7) * 15, sg7 = new T.Group(); sg7.position.set(inx, 66, inz); g7.add(sg7);
            var bw7 = new T.Mesh(new T.CylinderGeometry(5, 2.5, 4, 10), iron); sg7.add(bw7);
            fire(sg7, 2, 'teal', 0.6, new T.Vector3(px7 + inx * 1.6, 82, pz7 + inz * 1.6), 9000, 420);
          }
        }
        /* the well: a stone rim and glowing water */
        var rimM = new T.MeshStandardMaterial({ color: 0x5d6d77, roughness: 0.8, flatShading: true, side: T.DoubleSide });
        var rw = new T.Mesh(new T.CylinderGeometry(46, 48, 12, 32, 1, true), rimM); rw.position.set(WX, 6, WZ); E.add(rw);
        var rt = new T.Mesh(new T.TorusGeometry(46, 4.4, 6, 32), rimM); rt.rotation.x = Math.PI / 2; rt.position.set(WX, 12, WZ); E.add(rt);
        var rp = cv(256), xr = rp.getContext('2d'); xr.fillStyle = '#2a8fbf'; xr.fillRect(0, 0, 256, 256);
        for (var rri = 0; rri < 26; rri++) { xr.beginPath(); xr.arc(128, 128, 8 + rri * 9 + rnd() * 4, 0, 6.283); xr.strokeStyle = 'rgba(210,245,255,' + (0.08 + rnd() * 0.18) + ')'; xr.lineWidth = 1 + rnd() * 2.5; xr.stroke(); }
        var rpT = ctex(rp), wtr = new T.Mesh(new T.CircleGeometry(42, 40), new T.MeshStandardMaterial({ map: rpT, color: 0x9fe6ff, emissive: 0x1a7aa8, emissiveIntensity: 0.9, roughness: 0.1, metalness: 0.2 }));
        wtr.rotation.x = -Math.PI / 2; wtr.position.set(WX, 9, WZ); E.add(wtr);
        var wgt = glowT('90,210,255'), wg7 = pool(E, WX, 9.6, WZ, 120, wgt, 0.8); pool(E, WX, 0.6, WZ, 260, wgt, 0.45);
        var wl = new T.PointLight(0x5fd6ff, 28000, 620, 2); wl.position.set(WX, 34, WZ); E.add(wl);
        FIRES.push({ p: wl.position.clone(), I: 28000, l: wl, gl: wg7, ph: 0.4, ice: 1, col: 0x5fd6ff, dist: 620 });
        TK.push(function (dt) { if (!reduce) wtr.rotation.z += dt * 0.12; });
      }

      else if (ID === 'dellynar' || ID === 'ravus' || ID === 'sonya' || ID === 'umbrinoth') {
        /* the Vord'anaar Prison wing: night-elf stonework, silver trim and a light colour per boss */
        var ACC = { dellynar: [138, 180, 255], ravus: [255, 111, 181], sonya: [155, 123, 255], umbrinoth: [255, 106, 40] }[ID], ACH = (ACC[0] << 16) | (ACC[1] << 8) | ACC[2], ARGB = ACC.join(',');
        FT.prison = [flameTex('rgba(255,255,255,1)', 'rgba(' + ARGB + ',.85)', 'rgba(' + ARGB + ',0)'), flameTex('rgba(255,255,255,1)', 'rgba(' + ARGB + ',.95)', 'rgba(' + ARGB + ',0)'), glowT(ARGB), ACH];
        if (ID === 'dellynar') lights([0x9aa8e0, 0x0c1024, 0.95], [0xdfe6ff, 0.8], [0x6a8cff, 0.7], 0x06081a);
        else if (ID === 'ravus') lights([0xd0a8c4, 0x1e0e1a, 0.9], [0xffe0f0, 0.75], [0xff6fb5, 0.55], 0x0e0610);
        else lights([0xc4b8ec, 0x1a1428, 1.15], [0xece4ff, 0.95], [0xa98aff, 0.75], 0x07050e);
        var stoneM = new T.MeshStandardMaterial({ color: ID === 'ravus' ? 0x6c5868 : 0x6a6880, roughness: 0.8, flatShading: true }), stoneM2 = new T.MeshStandardMaterial({ color: ID === 'ravus' ? 0x4a3846 : 0x47465a, roughness: 0.85, flatShading: true });
        var silverM = new T.MeshStandardMaterial({ color: 0xc4c2d4, roughness: 0.3, metalness: 0.8 }), accM = new T.MeshStandardMaterial({ color: ACH, emissive: ACH, emissiveIntensity: 0.8, roughness: 0.25, flatShading: true });
        function column(x, z, r, h, crown) {
          var g = new T.Group(); g.position.set(x, 0, z); E.add(g);
          var b = new T.Mesh(new T.CylinderGeometry(r + 4, r + 6, 8, 10), stoneM2); b.position.y = 4; g.add(b);
          var s = new T.Mesh(new T.CylinderGeometry(r * 0.88, r, h, 14), stoneM); s.position.y = 8 + h / 2; g.add(s);
          [0.32, 0.36].forEach(function (f, i) { var bd = new T.Mesh(new T.TorusGeometry(r * 0.94, i ? 0.6 : 1.2, 5, 22), i ? accM : silverM); bd.rotation.x = Math.PI / 2; bd.position.y = 8 + h * f + i * 2; g.add(bd); });
          if (crown) { var c = new T.Mesh(new T.CylinderGeometry(r + 5, r * 0.88, 9, 10), stoneM2); c.position.y = 8 + h + 4.5; g.add(c); var cr = new T.Mesh(OCT, accM); cr.scale.set(4, 9, 4); cr.position.y = 8 + h + 15; g.add(cr); }
          return g;
        }
        /* walls: dressed stone blocks, a silver course and a glowing rune band, damp at the foot */
        var wb = wallTex(), xwb = wb.x, WB = wb.w, HB = wb.h, cWE = cv(WB, HB), xwe = cWE.getContext('2d'); xwe.fillStyle = '#000'; xwe.fillRect(0, 0, WB, HB);
        var sb = ID === 'ravus' ? [70, 52, 66] : [64, 62, 84];
        xwb.fillStyle = '#121019'; xwb.fillRect(0, 0, WB, HB);
        for (var by1 = 0, br1 = 0; by1 < HB; by1 += 32, br1++) { var bx2 = br1 % 2 ? -46 : 0; while (bx2 < WB) { var bw1 = 64 + rnd() * 56, v4 = rnd(); xwb.fillStyle = 'rgb(' + (sb[0] + v4 * 26 | 0) + ',' + (sb[1] + v4 * 24 | 0) + ',' + (sb[2] + v4 * 26 | 0) + ')'; xwb.fillRect(bx2 + 2, by1 + 2, bw1 - 4, 28); xwb.fillStyle = 'rgba(255,255,255,.07)'; xwb.fillRect(bx2 + 2, by1 + 2, bw1 - 4, 3); bx2 += bw1; } }
        xwb.fillStyle = 'rgba(200,196,220,.55)'; xwb.fillRect(0, 96, WB, 5);
        for (var rn = 0; rn < 64; rn++) { var rx2 = rn * WB / 64 + 6, ry2 = 108; [xwb, xwe].forEach(function (q, j) { q.strokeStyle = j ? 'rgba(' + ARGB + ',1)' : 'rgba(' + ARGB + ',.75)'; q.lineWidth = 2; q.beginPath(); q.moveTo(rx2, ry2); q.lineTo(rx2 + 3 + rnd() * 4, ry2 + 6 + rnd() * 6); q.lineTo(rx2 + rnd() * 8, ry2 + 14); q.stroke(); }); }
        var dmp2 = xwb.createLinearGradient(0, 0, 0, HB); dmp2.addColorStop(0, 'rgba(4,3,8,.6)'); dmp2.addColorStop(0.45, 'rgba(4,3,8,0)'); xwb.fillStyle = dmp2; xwb.fillRect(0, 0, WB, HB);
        var wmat = new T.MeshStandardMaterial({ map: ctex(wb.c, true, true), emissiveMap: ctex(cWE, true, true), emissive: new T.Color(ACH), emissiveIntensity: 0.9, roughness: 0.85, metalness: 0, side: T.DoubleSide });

        if (ID === 'ravus') {
          /* the long hall: marble tiles, a crimson runner down the middle, pillars down both sides, drapes on the back wall */
          var cH = cv(N), xh = cH.getContext('2d'), cHb = cv(N), xhb = cHb.getContext('2d'), TS = 56 * N / FS;
          xh.fillStyle = '#1a1218'; xh.fillRect(0, 0, N, N); xhb.fillStyle = '#000'; xhb.fillRect(0, 0, N, N);
          for (var ty1 = 0; ty1 < N; ty1 += TS) for (var tx1 = 0; tx1 < N; tx1 += TS) {
            var v5 = rnd(), dk5 = ((tx1 / TS | 0) + (ty1 / TS | 0)) % 2 ? 0 : 10;
            xh.fillStyle = 'rgb(' + (60 + v5 * 22 + dk5 | 0) + ',' + (46 + v5 * 18 + dk5 | 0) + ',' + (58 + v5 * 22 + dk5 | 0) + ')'; xh.fillRect(tx1 + 2, ty1 + 2, TS - 4, TS - 4);
            xhb.fillStyle = 'rgb(' + (160 + rnd() * 40 | 0) + ',160,160)'; xhb.fillRect(tx1 + 2, ty1 + 2, TS - 4, TS - 4);
            for (var vn5 = 0; vn5 < 2; vn5++) { xh.beginPath(); var vx5 = tx1 + rnd() * TS, vy5 = ty1 + rnd() * TS; xh.moveTo(vx5, vy5); xh.quadraticCurveTo(vx5 + (rnd() - 0.5) * 40, vy5 + (rnd() - 0.5) * 40, vx5 + (rnd() - 0.5) * 60, vy5 + (rnd() - 0.5) * 60); xh.strokeStyle = 'rgba(255,170,215,' + (0.08 + rnd() * 0.1) + ')'; xh.lineWidth = 1; xh.stroke(); }
          }
          var rl = U(-58), rr2 = U(58);
          xh.fillStyle = '#5a0e28'; xh.fillRect(rl, 0, rr2 - rl, N); xhb.fillStyle = '#9a9a9a'; xhb.fillRect(rl, 0, rr2 - rl, N);
          xh.fillStyle = 'rgba(0,0,0,.25)'; for (var cs1 = 0; cs1 < N; cs1 += 3) xh.fillRect(rl, cs1, rr2 - rl, 1);
          [rl + 6, rr2 - 10].forEach(function (x5) { xh.fillStyle = '#c9a050'; xh.fillRect(x5, 0, 4, N); });
          for (var dy5 = 20; dy5 < N; dy5 += 60) { var mx5 = (rl + rr2) / 2; xh.beginPath(); xh.moveTo(mx5, dy5); xh.lineTo(mx5 + 18, dy5 + 22); xh.lineTo(mx5, dy5 + 44); xh.lineTo(mx5 - 18, dy5 + 22); xh.closePath(); xh.strokeStyle = 'rgba(214,170,90,.7)'; xh.lineWidth = 2; xh.stroke(); }
          grain(xh, 6000, 'rgba(0,0,0,.12)', 'rgba(255,220,240,.05)');
          floorMesh(cH, cHb, { bump: 1.6, rough: 0.6, metal: 0.05 });
          var SEh = function (th) { var c = Math.cos(th), s = Math.sin(th), n = 10; return [314 * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), 3 + 230 * Math.sign(s) * Math.pow(Math.abs(s), 2 / n)]; };
          band({ pt: SEh, prm: function (th) { return { Wd: 16 + 4 * fbm(th * 2 + 4, 1.3), Hm: 78 + 6 * fbm(th * 2.6 + 3, 2.2) }; }, near: 0.55, out: 1.9, lump: 2, A: 280, rep: 11, mat: wmat });
          [-186, -111, -36, 39, 114, 189].forEach(function (z) { [-291, 291].forEach(function (x) { column(x, z, 11, z > 100 ? 60 : 112, z < 100); }); });
          /* drapes on the back wall and a gold rod */
          var drM = new T.MeshStandardMaterial({ color: 0x6a1432, roughness: 0.75, side: T.DoubleSide }), drM2 = new T.MeshStandardMaterial({ color: 0x4a0c22, roughness: 0.8 });
          [-190, -95, 95, 190].forEach(function (x) { for (var f = 0; f < 7; f++) { var fo = new T.Mesh(new T.CylinderGeometry(4.6, 6.2, 104, 8, 1, true), f % 2 ? drM2 : drM); fo.position.set(x - 24 + f * 8, 52, -222 + (f % 2) * 2); E.add(fo); } });
          var rod2 = new T.Mesh(new T.CylinderGeometry(2.2, 2.2, 460, 8), new T.MeshStandardMaterial({ color: 0xd8b04a, roughness: 0.35, metalness: 0.7 })); rod2.rotation.z = Math.PI / 2; rod2.position.set(0, 106, -222); E.add(rod2);
          [[-262, -200], [262, -200], [-262, 130], [262, 130]].forEach(function (q) {
            var g6 = new T.Group(); g6.position.set(q[0], 0, q[1]); E.add(g6);
            var post6 = new T.Mesh(new T.CylinderGeometry(2.4, 4, 30, 8), iron); post6.position.y = 15; g6.add(post6);
            var bowl6 = new T.Mesh(new T.CylinderGeometry(9, 4.6, 7, 14), iron); bowl6.position.y = 32; g6.add(bowl6);
            fire(g6, 35, 'prison', 1.1, new T.Vector3(q[0], 54, q[1]), 20000, 480);
          });
        } else {
          /* a round chamber: Del'lynar's has ringed paving and rune circles, Sonya's has flagstones, a moon sigil and four pillars */
          var cR = cv(N), xr2 = cR.getContext('2d'), cRb = cv(N), xrb = cRb.getContext('2d'), cRe = cv(N), xre = cRe.getContext('2d'), K = N / FS, cx5 = U(0), cy5 = U(0);
          xr2.fillStyle = '#131420'; xr2.fillRect(0, 0, N, N); xrb.fillStyle = '#000'; xrb.fillRect(0, 0, N, N); xre.fillStyle = '#000'; xre.fillRect(0, 0, N, N);
          var fb = ID === 'dellynar' ? [56, 62, 88] : [68, 64, 88];
          if (ID === 'dellynar') {
            for (var r5 = 24; r5 < 330; r5 += 34) {
              var nS = Math.max(6, Math.round(6.283 * r5 / 48)), off5 = rnd() * 6.283;
              for (var k5 = 0; k5 < nS; k5++) { var a5 = off5 + k5 / nS * 6.283, a6 = off5 + (k5 + 1) / nS * 6.283 - 0.02, v6 = rnd();
                [[xr2, 'rgb(' + (fb[0] + v6 * 26 | 0) + ',' + (fb[1] + v6 * 26 | 0) + ',' + (fb[2] + v6 * 28 | 0) + ')'], [xrb, '#b4b4b4']].forEach(function (q) { q[0].beginPath(); q[0].arc(cx5, cy5, (r5 + 32) * K, a5, a6); q[0].arc(cx5, cy5, r5 * K + 1, a6, a5, true); q[0].closePath(); q[0].fillStyle = q[1]; q[0].fill(); }); }
            }
            [xr2, xrb].forEach(function (q, j) { q.beginPath(); q.arc(cx5, cy5, 22 * K, 0, 6.283); q.fillStyle = j ? '#b4b4b4' : 'rgb(' + fb.join(',') + ')'; q.fill(); });
            [[100, 3], [58, 2], [138, 1.5]].forEach(function (c) { [[xr2, 'rgba(140,180,255,.6)'], [xre, 'rgba(160,200,255,1)']].forEach(function (q) { q[0].beginPath(); q[0].arc(cx5, cy5, c[0] * K, 0, 6.283); q[0].strokeStyle = q[1]; q[0].lineWidth = c[1]; q[0].stroke(); }); });
            for (var g5 = 0; g5 < 28; g5++) { var ga = g5 / 28 * 6.283, gx5 = cx5 + Math.cos(ga) * 79 * K, gy5 = cy5 + Math.sin(ga) * 79 * K;
              [xr2, xre].forEach(function (q, j) { q.save(); q.translate(gx5, gy5); q.rotate(ga + Math.PI / 2); q.strokeStyle = j ? 'rgba(170,205,255,1)' : 'rgba(150,190,255,.55)'; q.lineWidth = 2; q.beginPath(); q.moveTo(-5, -7); q.lineTo(0, 7); q.lineTo(5, -7); if (g5 % 3) { q.moveTo(-4, 0); q.lineTo(4, 0); } q.stroke(); q.restore(); }); }
          } else {
            for (var ty6 = 0, row6 = 0; ty6 < N; ty6 += 44, row6++) { var tx6 = row6 % 2 ? -34 : -rnd() * 20;
              while (tx6 < N) { var tw6 = 54 + rnd() * 50, v7 = rnd(); xr2.fillStyle = 'rgb(' + (fb[0] + v7 * 24 | 0) + ',' + (fb[1] + v7 * 22 | 0) + ',' + (fb[2] + v7 * 26 | 0) + ')'; xr2.fillRect(tx6 + 2, ty6 + 2, tw6 - 4, 40); xr2.fillStyle = 'rgba(255,255,255,.06)'; xr2.fillRect(tx6 + 2, ty6 + 2, tw6 - 4, 3);
                xrb.fillStyle = 'rgb(' + (165 + rnd() * 40 | 0) + ',165,165)'; xrb.fillRect(tx6 + 2, ty6 + 2, tw6 - 4, 40); tx6 += tw6; } }
            [[xr2, 'rgba(170,140,255,.55)'], [xre, 'rgba(180,150,255,1)']].forEach(function (q) {
              q[0].lineWidth = 3; q[0].strokeStyle = q[1]; q[0].beginPath(); q[0].arc(cx5, cy5, 64 * K, 0, 6.283); q[0].stroke();
              q[0].beginPath(); q[0].arc(cx5, cy5, 40 * K, 0.6, 5.68); q[0].arc(cx5 + 16 * K, cy5, 32 * K, 5.2, 1.08, true); q[0].closePath(); q[0].fillStyle = q[1]; q[0].globalAlpha = 0.55; q[0].fill(); q[0].globalAlpha = 1;
              for (var s6 = 0; s6 < 8; s6++) { var sa6 = s6 * 0.785; q[0].beginPath(); q[0].moveTo(cx5 + Math.cos(sa6) * 70 * K, cy5 + Math.sin(sa6) * 70 * K); q[0].lineTo(cx5 + Math.cos(sa6) * 86 * K, cy5 + Math.sin(sa6) * 86 * K); q[0].stroke(); }
            });
          }
          var stn5 = xr2.createRadialGradient(cx5, cy5, 40, cx5, cy5, 280 * K); stn5.addColorStop(0, 'rgba(' + ARGB + ',.08)'); stn5.addColorStop(1, 'rgba(0,0,0,.25)'); xr2.fillStyle = stn5; xr2.fillRect(0, 0, N, N);
          grain(xr2, 7000, 'rgba(0,0,0,.12)', 'rgba(220,220,255,.05)');
          var fmR = floorMesh(cR, cRb, { bump: 2, rough: 0.75, emi: cRe, emiC: ACH, emiI: 0.65 });
          TK.push(function (dt, tt) { fmR.emissiveIntensity = 0.55 + (reduce ? 0 : 0.15 * Math.sin(tt * 1.2)); });
          band({ pt: function (th) { return [240 * Math.cos(th), 240 * Math.sin(th)]; }, prm: function (th) { return { Wd: 18 + 4 * fbm(th * 2 + 1, 3.3), Hm: 46 + 6 * fbm(th * 3 + 2, 1.4) }; }, near: 0.6, out: 2.4, lump: 2, A: 240, rep: 8, mat: wmat });
          if (ID === 'dellynar') {
            for (var k9 = 0; k9 < 8; k9++) {
              var t9 = (k9 * 45 + 22.5) * Math.PI / 180, px9 = Math.cos(t9) * 226, pz9 = Math.sin(t9) * 226, nr9 = pz9 > 0, col9 = column(px9, pz9, 11, nr9 ? 34 : 130, !nr9);
              if (!nr9 && (k9 === 5 || k9 === 6)) { var lg9 = new T.Group(); lg9.position.set(-Math.cos(t9) * 15, 70, -Math.sin(t9) * 15); col9.add(lg9); var bw9 = new T.Mesh(new T.CylinderGeometry(5, 2.5, 4, 10), silverM); lg9.add(bw9); fire(lg9, 2, 'prison', 0.55, new T.Vector3(px9 * 0.75, 96, pz9 * 0.75), 7000, 420); }
            }
            /* arcane crystals hovering by the back wall */
            var cryA = new T.MeshStandardMaterial({ color: 0xbcd4ff, emissive: 0x5a8cff, emissiveIntensity: 0.9, roughness: 0.15, flatShading: true, transparent: true, opacity: 0.92 }), FLO = [];
            [[-150, 92, -150, 12], [150, 92, -150, 12], [0, 108, -205, 15]].forEach(function (q, i) {
              var g10 = new T.Group(); g10.position.set(q[0], q[1], q[2]); E.add(g10);
              var c10 = new T.Mesh(OCT, cryA); c10.scale.set(q[3] * 0.5, q[3] * 1.5, q[3] * 0.5); g10.add(c10);
              [-1, 1].forEach(function (s) { var c11 = new T.Mesh(OCT, cryA); c11.scale.set(q[3] * 0.22, q[3] * 0.6, q[3] * 0.22); c11.position.set(s * q[3] * 0.9, -q[3] * 0.3, 0); g10.add(c11); });
              halo2(g10, 0, 70, glowT('120,160,255'), 0.45); pool(E, q[0], 0.7, q[2], 150, glowT('120,160,255'), 0.55);
              var l10 = new T.PointLight(0x8ab4ff, 12000, 420, 2); l10.position.set(q[0], q[1], q[2]); E.add(l10); FLO.push({ g: g10, y: q[1], ph: i * 2.1 });
            });
            TK.push(function (dt, tt) { FLO.forEach(function (f) { f.g.rotation.y += dt * 0.5; f.g.position.y = f.y + (reduce ? 0 : Math.sin(tt * 1.1 + f.ph) * 4); }); cryA.emissiveIntensity = 0.8 + (reduce ? 0 : 0.2 * Math.sin(tt * 1.7)); });
          } else {
            /* Sonya's four pillars (hide behind them from the effigies), braziers and two raven banners */
            [[165, 40], [435, 40], [170, 232], [430, 232]].forEach(function (q) { var w = W(q[0], q[1]); column(w[0], w[1], 15, w[1] > 0 ? 64 : 128, w[1] < 0); });
            [-158, -22, 158, 22].forEach(function (deg, i) { var t9 = deg * Math.PI / 180, px9 = Math.cos(t9) * 222, pz9 = Math.sin(t9) * 222, g9 = new T.Group(); g9.position.set(px9, 0, pz9); E.add(g9);
              var po9 = new T.Mesh(new T.CylinderGeometry(2.2, 3.6, 26, 8), iron); po9.position.y = 13; g9.add(po9); var bw9 = new T.Mesh(new T.CylinderGeometry(8, 4, 6, 14), iron); bw9.position.y = 28; g9.add(bw9);
              if (i < 2) fire(g9, 31, 'prison', 1, new T.Vector3(px9 * 0.95, 50, pz9 * 0.95), 15000, 460); });
            var bnC = cv(128, 256), bx7 = bnC.getContext('2d'); bx7.fillStyle = '#231a38'; bx7.fillRect(0, 0, 128, 256); bx7.fillStyle = '#3a2c5a'; bx7.fillRect(8, 0, 112, 236); bx7.beginPath(); bx7.moveTo(8, 236); bx7.lineTo(64, 256); bx7.lineTo(120, 236); bx7.fill();
            bx7.strokeStyle = '#cfc8e8'; bx7.fillStyle = '#cfc8e8'; bx7.lineWidth = 4; bx7.beginPath(); bx7.arc(64, 96, 34, 0.5, 5.8); bx7.stroke();
            bx7.beginPath(); bx7.moveTo(64, 70); bx7.lineTo(82, 100); bx7.lineTo(64, 140); bx7.lineTo(46, 100); bx7.closePath(); bx7.fill(); bx7.beginPath(); bx7.moveTo(46, 98); bx7.lineTo(18, 84); bx7.lineTo(40, 112); bx7.moveTo(82, 98); bx7.lineTo(110, 84); bx7.lineTo(88, 112); bx7.fill();
            var bnT = ctex(bnC);
            [-135, -45].forEach(function (deg) { var t9 = deg * Math.PI / 180, bn = new T.Mesh(new T.PlaneGeometry(34, 68), new T.MeshStandardMaterial({ map: bnT, roughness: 0.85, side: T.DoubleSide })); bn.position.set(Math.cos(t9) * 236, 70, Math.sin(t9) * 236); bn.rotation.y = Math.atan2(-Math.cos(t9), -Math.sin(t9)); E.add(bn); });
          }
        }
      }
      else if (HYT[ID]) {
        /* a Hyjal room, built from the theme table: lumpy floor, a lumpy wall band, props round the edge, floor glows, drifting motes */
        var HT = HYT[ID];
        lights(HT.lt[0], HT.lt[1], HT.lt[2], HT.fog);
        var HF = cells(function (t0, big) { var tint = 0.8 + 0.4 * big; return [(HT.pal[0] + (HT.pal[3] - HT.pal[0]) * t0) * tint, (HT.pal[1] + (HT.pal[4] - HT.pal[1]) * t0) * tint, (HT.pal[2] + (HT.pal[5] - HT.pal[2]) * t0) * tint]; });
        for (var hp = 0; hp < 900; hp++) { var hpx = rnd() * N, hpy = rnd() * N, hr = 1 + rnd() * 3; HF.x.fillStyle = HT.spot + (0.12 + rnd() * 0.2) + ')'; HF.x.beginPath(); HF.x.arc(hpx, hpy, hr, 0, 6.283); HF.x.fill(); }
        grain(HF.x, 9000, 'rgba(0,0,0,.12)', 'rgba(255,255,230,.06)');
        if (HT.cring) {   /* a ring carved in the floor round the boss */
          var hcx = U(0), hcy = U(0), hrr = HT.cring[0] / FS * N, hc = '#' + ('00000' + HT.cring[1].toString(16)).slice(-6);
          HF.x.strokeStyle = hc; HF.x.globalAlpha = 0.35; HF.x.lineWidth = 5; HF.x.beginPath(); HF.x.arc(hcx, hcy, hrr, 0, 6.283); HF.x.stroke();
          HF.x.lineWidth = 1.5; HF.x.beginPath(); HF.x.arc(hcx, hcy, hrr * 0.86, 0, 6.283); HF.x.stroke(); HF.x.globalAlpha = 1;
        }
        if (HT.pools) for (var hq = 0; hq < HT.pools; hq++) {   /* dark standing water with a sheen */
          var qx = U((rnd() - 0.5) * 380), qy = U((rnd() - 0.5) * 300), qr = 30 + rnd() * 46, qg = HF.x.createRadialGradient(qx, qy, 2, qx, qy, qr);
          qg.addColorStop(0, 'rgba(8,22,20,.85)'); qg.addColorStop(0.7, 'rgba(14,40,36,.6)'); qg.addColorStop(1, 'rgba(14,40,36,0)'); HF.x.fillStyle = qg; HF.x.beginPath(); HF.x.ellipse(qx, qy, qr * 1.3, qr, 0, 0, 6.283); HF.x.fill();
        }
        floorMesh(HF.c, HF.b, { bump: 2.4 });
        var hw = wallTex(), xh = hw.x, WWh = hw.w, WHh = hw.h, hgr = xh.createLinearGradient(0, 0, 0, WHh);
        hgr.addColorStop(0, HT.wall[0]); hgr.addColorStop(0.5, HT.wall[1]); hgr.addColorStop(1, HT.wall[2]); xh.fillStyle = hgr; xh.fillRect(0, 0, WWh, WHh);
        for (var hl = 0; hl < 220; hl++) { var hlx = rnd() * WWh, hly = rnd() * WHh, hlr = 10 + rnd() * 30; wrap(WWh, function (o) { var lg2 = xh.createRadialGradient(hlx + o, hly, 1, hlx + o, hly, hlr); lg2.addColorStop(0, 'rgba(255,255,235,.10)'); lg2.addColorStop(1, 'rgba(0,0,0,0)'); xh.fillStyle = lg2; xh.beginPath(); xh.arc(hlx + o, hly, hlr, 0, 6.283); xh.fill(); }); }
        for (var hs = 0; hs < 500; hs++) { var hsx = rnd() * WWh, hsy = rnd() * WHh, hsl = 8 + rnd() * 50; wrap(WWh, function (o) { xh.strokeStyle = 'rgba(0,0,0,' + (0.1 + rnd() * 0.2) + ')'; xh.lineWidth = 1 + rnd() * 2; xh.beginPath(); xh.moveTo(hsx + o, hsy); xh.lineTo(hsx + o + (rnd() - 0.5) * 8, hsy + hsl); xh.stroke(); }); }
        var HB = band({ pt: function (th) { return [HT.ox * Math.cos(th), HT.oz * Math.sin(th)]; }, prm: function (th) { return { Wd: 50 + 24 * fbm(th * 1.5 + 3, 2.2), Hm: HT.wh[0] + HT.wh[1] * fbm(th * 1.9 + 5, 3.1) }; }, near: 0.55, out: HT.out,
          mat: new T.MeshStandardMaterial({ map: ctex(hw.c, true, true), roughness: 0.88, metalness: 0, side: T.DoubleSide }) });
        var hglow = glowT(((HT.rim >> 16) & 255) + ',' + ((HT.rim >> 8) & 255) + ',' + (HT.rim & 255));
        function hjSpot(i, n, side) { var th = (i + 0.5) / n * Math.PI * 2 + (rnd() - 0.5) * 0.18, sn = Math.sin(th); return { th: th, near: sn > 0.35 ? 0.45 : 1, f: side == null ? 0.08 + rnd() * 0.5 : side }; }
        HT.props.forEach(function (pr) {
          var kind = pr[0], n = pr[1], c1 = pr[2], c2 = pr[3], m1 = new T.MeshStandardMaterial({ color: c1, roughness: 0.85, flatShading: true }), m2 = c2 != null ? new T.MeshStandardMaterial({ color: c2, roughness: 0.8, flatShading: true }) : m1;
          var em = new T.MeshStandardMaterial({ color: c1, emissive: c1, emissiveIntensity: 0.85, roughness: 0.25, flatShading: true });
          for (var i = 0; i < n; i++) {
            var sp = hjSpot(i, n), p = HB.at(sp.th, sp.f), g = new T.Group(), s = (0.75 + rnd() * 0.7) * sp.near; g.position.copy(p); g.rotation.y = rnd() * 6.283; g.scale.setScalar(s); E.add(g);
            if (kind === 'tree') {
              var tr = new T.Mesh(new T.CylinderGeometry(4, 7, 70, 8), m1); tr.position.y = 35; g.add(tr);
              for (var lv = 0; lv < 3; lv++) { var lf = new T.Mesh(new T.ConeGeometry(34 - lv * 8, 44, 8), m2); lf.position.y = 70 + lv * 28; g.add(lf); }
            } else if (kind === 'stone') {
              for (var rk = 0; rk < 4; rk++) { var rm = new T.Mesh(DOD, m1), rr = 7 + rnd() * 14; rm.scale.set(rr, rr * 0.8, rr); rm.position.set((rnd() - 0.5) * 36, rr * 0.5, (rnd() - 0.5) * 36); rm.rotation.set(rnd(), rnd(), rnd()); g.add(rm); }
            } else if (kind === 'pillar') {
              var ph = (i % 3 === 0) ? 36 + rnd() * 24 : 92 + rnd() * 30, pb = new T.Mesh(new T.CylinderGeometry(15, 17, 8, 8), m1); pb.position.y = 4; g.add(pb);
              var ps = new T.Mesh(new T.CylinderGeometry(10, 11, ph, 10), m1); ps.position.y = 8 + ph / 2; g.add(ps);
              if (ph > 80) { var pc = new T.Mesh(new T.CylinderGeometry(15, 11, 8, 8), m1); pc.position.y = 8 + ph + 4; g.add(pc); }
            } else if (kind === 'crystal') {
              for (var cc = 0; cc < 4; cc++) { var co = new T.Mesh(OCT, em), ch = 10 + rnd() * 22; co.scale.set(ch * 0.28, ch, ch * 0.28); co.position.set((rnd() - 0.5) * 16, ch * 0.5, (rnd() - 0.5) * 16); co.rotation.z = (rnd() - 0.5) * 0.5; g.add(co); }
              var cg = new T.Sprite(new T.SpriteMaterial({ map: hglow, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.5 })); cg.scale.set(60, 60, 1); cg.position.y = 12; g.add(cg);
            } else if (kind === 'mush') {
              var mh = 20 + rnd() * 34, st = new T.Mesh(new T.CylinderGeometry(4, 6, mh, 8), new T.MeshStandardMaterial({ color: 0xd8d0b0, roughness: 0.9 })); st.position.y = mh / 2; g.add(st);
              var cap = new T.Mesh(new T.SphereGeometry(1, 14, 8, 0, 6.283, 0, 1.57), em), cr2 = 14 + rnd() * 18; cap.scale.set(cr2, cr2 * 0.6, cr2); cap.position.y = mh; g.add(cap);
              var mg = new T.Sprite(new T.SpriteMaterial({ map: hglow, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.4 })); mg.scale.set(cr2 * 4, cr2 * 4, 1); mg.position.y = mh + 4; g.add(mg);
            } else if (kind === 'tomb') {
              var tb = new T.Mesh(new T.BoxGeometry(14, 30 + rnd() * 16, 6), m1); tb.position.y = tb.geometry.parameters.height / 2; tb.rotation.z = (rnd() - 0.5) * 0.2; g.add(tb);
              var tt = new T.Mesh(new T.CylinderGeometry(7, 7, 6, 12, 1, false, 0, 3.14), m1); tt.rotation.x = Math.PI / 2; tt.position.y = tb.geometry.parameters.height; g.add(tt);
            } else if (kind === 'pearl') {
              var pd = new T.Mesh(new T.CylinderGeometry(10, 14, 22, 10), m2 === m1 ? new T.MeshStandardMaterial({ color: 0x32406a, roughness: 0.8, flatShading: true }) : m2); pd.position.y = 11; g.add(pd);
              var pm = new T.Mesh(SPH, new T.MeshStandardMaterial({ color: c1, emissive: c1, emissiveIntensity: 0.6, roughness: 0.15, metalness: 0.2 })); pm.scale.setScalar(10); pm.position.y = 32; g.add(pm);
              var pg = new T.Sprite(new T.SpriteMaterial({ map: hglow, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.7 })); pg.scale.set(80, 80, 1); pg.position.y = 32; g.add(pg);
            } else if (kind === 'thorn') {
              for (var th2 = 0; th2 < 7; th2++) { var sk = new T.Mesh(new T.ConeGeometry(4 + rnd() * 3, 40 + rnd() * 50, 6), th2 % 3 === 0 ? em : new T.MeshStandardMaterial({ color: 0x2c2a20, roughness: 0.9, flatShading: true })); sk.position.set((rnd() - 0.5) * 26, 25, (rnd() - 0.5) * 26); sk.rotation.set((rnd() - 0.5) * 0.7, 0, (rnd() - 0.5) * 0.7); sk.scale.y = 1; g.add(sk); }
            } else if (kind === 'antler') {
              var ab = new T.Mesh(new T.CylinderGeometry(3, 5, 80, 6), m1); ab.position.y = 40; g.add(ab);
              [-1, 1].forEach(function (sd) { for (var br = 0; br < 3; br++) { var bm = new T.Mesh(new T.CylinderGeometry(1.4, 2.6, 36 - br * 6, 5), m1); bm.position.set(sd * 8, 48 + br * 12, 0); bm.rotation.z = -sd * 0.9; g.add(bm); } });
            } else if (kind === 'shard') {
              var sh = new T.Mesh(OCT, em), shs = 8 + rnd() * 12; sh.scale.set(shs * 0.6, shs, shs * 0.6); sh.position.y = 40 + rnd() * 50; g.add(sh); var ph0 = rnd() * 6, sy0 = sh.position.y;
              TK.push((function (o, ph, y0) { return function (dt, tt) { if (!reduce) { o.rotation.y += dt * 0.6; o.position.y = y0 + Math.sin(tt * 0.9 + ph) * 5; } }; })(sh, ph0, sy0));
            } else if (kind === 'lantern') {
              var lp = new T.Mesh(new T.CylinderGeometry(2.2, 3.4, 40, 8), iron); lp.position.y = 20; g.add(lp);
              fire(g, 40, HT.fires[0], 0.8, new T.Vector3(p.x, p.y + 52, p.z), 14000, 420);
            }
          }
        });
        /* braziers on the wall */
        for (var hf = 0; hf < HT.fires[1]; hf++) {
          var hfth = (hf + 0.5) / HT.fires[1] * Math.PI * 1.5 + Math.PI * 1.1, hp2 = HB.at(hfth, 0.55), hg = new T.Group(); hg.position.copy(hp2);
          var hpo = new T.Mesh(new T.CylinderGeometry(2.2, 3.4, 16, 10), iron); hpo.position.y = 8; hg.add(hpo);
          var hbo = new T.Mesh(new T.CylinderGeometry(8, 4, 6, 16), iron); hbo.position.y = 18; hg.add(hbo);
          E.add(hg); fire(hg, 21, HT.fires[0], 1, new T.Vector3(hp2.x, hp2.y + 34, hp2.z), 22000);
        }
        /* a soft glow on the floor under the boss, in the room's accent colour */
        var hbg = pool(E, 0, 0.7, 0, 320, hglow, 0.5);
        /* drifting motes: small glowing sprites */
        var hm = 46, hmS = [];
        for (var hi = 0; hi < hm; hi++) { var ms = new T.Sprite(new T.SpriteMaterial({ map: dotT, color: HT.motes, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.5 })); ms.scale.setScalar(3 + rnd() * 3); ms.position.set((rnd() - 0.5) * 520, 4 + rnd() * 120, (rnd() - 0.5) * 420); ms.userData.v = 0.4 + rnd() * 1.2; E.add(ms); hmS.push(ms); }
        TK.push(function (dt, tt) { if (reduce) return; for (var q = 0; q < hm; q++) { var m = hmS[q]; m.position.y += dt * m.userData.v * 3; if (m.position.y > 130) m.position.y = 4; m.position.x += Math.sin(tt * 0.5 + q) * dt * 3; } });
      }
      else {   /* Amethrax */
        lights([0xb0a0d8, 0x1a1224, 0.85], [0xf0e4ff, 0.75], [0xa060ff, 0.7], 0x09060e);
        var AC = W(307, 138), GEO = (MPz && MPz.geodes || []).map(function (q) { var m = MV(q); return W(m[0], m[1]); });
        /* floor: dark broken rock with amethyst veins that glow */
        var F5 = cells(function (t0, big) { var tint = 0.8 + 0.35 * big; return [(34 + 72 * t0) * tint, (30 + 56 * t0) * tint, (44 + 80 * t0) * tint]; }, 26);
        var cE = cv(N), xe = cE.getContext('2d'); xe.fillStyle = '#000'; xe.fillRect(0, 0, N, N);
        function vein(x, y, a, L, w) {
          var pts2 = [[x, y]];
          for (var s = 0; s < L; s++) { a += (rnd() - 0.5) * 0.9; x += Math.cos(a) * (8 + rnd() * 10); y += Math.sin(a) * (8 + rnd() * 10); pts2.push([x, y]); if (rnd() < 0.12 && w > 1) vein(x, y, a + (rnd() < 0.5 ? 1 : -1) * (0.6 + rnd() * 0.6), Math.floor(L / 2), w * 0.6); }
          [[F5.x, 'rgba(150,80,230,.5)', w], [xe, 'rgba(190,130,255,.8)', w * 0.8], [xe, 'rgba(140,60,255,.18)', w * 2.6]].forEach(function (q) {
            q[0].beginPath(); q[0].moveTo(pts2[0][0], pts2[0][1]); pts2.forEach(function (p) { q[0].lineTo(p[0], p[1]); }); q[0].strokeStyle = q[1]; q[0].lineWidth = q[2]; q[0].lineCap = 'round'; q[0].lineJoin = 'round'; q[0].stroke(); });
        }
        GEO.forEach(function (g) { for (var k = 0; k < 3; k++) vein(U(g[0]), U(g[1]), rnd() * 6.283, 4 + Math.floor(rnd() * 5), 1.8); });
        for (var v3 = 0; v3 < 4; v3++) vein(rnd() * N, rnd() * N, rnd() * 6.283, 5 + Math.floor(rnd() * 6), 1.3);
        grain(F5.x, 6000, 'rgba(0,0,0,.14)', 'rgba(220,200,255,.05)');
        var fm5 = floorMesh(F5.c, F5.b, { bump: 2.4, rough: 0.85, emi: cE, emiC: 0xb070ff, emiI: 0.5 });
        TK.push(function (dt, tt) { fm5.emissiveIntensity = 0.42 + (reduce ? 0 : 0.12 * Math.sin(tt * 1.1)); });
        /* walls: dark rock studded with amethyst */
        var w5 = wallTex(), xw5 = w5.x, W5 = w5.w, H5 = w5.h, cE5 = cv(W5, H5), xe5 = cE5.getContext('2d'); xe5.fillStyle = '#000'; xe5.fillRect(0, 0, W5, H5);
        var gr5 = xw5.createLinearGradient(0, 0, 0, H5); gr5.addColorStop(0, '#4a3e58'); gr5.addColorStop(0.5, '#30283c'); gr5.addColorStop(1, '#181220'); xw5.fillStyle = gr5; xw5.fillRect(0, 0, W5, H5);
        for (var l5 = 0; l5 < 160; l5++) { var lx5 = rnd() * W5, ly5 = rnd() * H5, lr5 = 12 + rnd() * 34;
          wrap(W5, function (o) { var lg = xw5.createRadialGradient(lx5 + o - lr5 * 0.3, ly5 - lr5 * 0.35, lr5 * 0.1, lx5 + o, ly5, lr5); lg.addColorStop(0, 'rgba(150,130,175,.32)'); lg.addColorStop(0.7, 'rgba(60,45,75,.15)'); lg.addColorStop(1, 'rgba(8,4,12,.4)');
            xw5.fillStyle = lg; xw5.beginPath(); xw5.ellipse(lx5 + o, ly5, lr5, lr5 * 0.75, 0, 0, 6.283); xw5.fill(); }); }
        for (var cc5 = 0; cc5 < 70; cc5++) { var ccx5 = rnd() * W5, ccy5 = 30 + rnd() * (H5 - 40), cs5 = 6 + rnd() * 14, ca5 = (rnd() - 0.5) * 1.2;
          wrap(W5, function (o) { [[xw5, 'rgba(176,110,255,.75)', 'rgba(235,210,255,.8)'], [xe5, 'rgba(190,130,255,1)', null]].forEach(function (q) {
            q[0].save(); q[0].translate(ccx5 + o, ccy5); q[0].rotate(ca5); q[0].beginPath(); q[0].moveTo(0, -cs5 * 1.6); q[0].lineTo(cs5 * 0.45, 0); q[0].lineTo(0, cs5 * 0.5); q[0].lineTo(-cs5 * 0.45, 0); q[0].closePath(); q[0].fillStyle = q[1]; q[0].fill(); if (q[2]) { q[0].strokeStyle = q[2]; q[0].lineWidth = 1; q[0].stroke(); } q[0].restore(); }); }); }
        var wm5 = new T.MeshStandardMaterial({ map: ctex(w5.c, true, true), emissiveMap: ctex(cE5, true, true), emissive: new T.Color(0xb070ff), emissiveIntensity: 0.8, roughness: 0.8, metalness: 0, side: T.DoubleSide });
        var BA = band({ pt: function (th) { return [AC[0] + 226 * Math.cos(th), AC[1] + 226 * Math.sin(th)]; }, prm: function (th) { return { Wd: 54 + 26 * fbm(th * 1.5 + 7, 2.7), Hm: 56 + 30 * fbm(th * 1.8 + 4, 5.2) }; }, near: 0.45, mat: wm5 });
        /* amethyst clusters growing out of the wall */
        var cryW = new T.MeshStandardMaterial({ color: 0xb98aff, emissive: 0x8a3cff, emissiveIntensity: 0.8, roughness: 0.22, metalness: 0.1, flatShading: true });
        for (var k8 = 0; k8 < 18; k8++) {
          var th8 = k8 / 18 * Math.PI * 2 + 0.17, p8 = BA.at(th8, 0.2 + rnd() * 0.5), g8 = new T.Group(); g8.position.copy(p8); E.add(g8);
          for (var c8 = 0; c8 < 4; c8++) { var o8 = new T.Mesh(OCT, cryW), hs = 8 + rnd() * 16; o8.scale.set(hs * 0.28, hs, hs * 0.28); o8.position.set((rnd() - 0.5) * 12, hs * 0.5, (rnd() - 0.5) * 12); o8.rotation.set((rnd() - 0.5) * 0.9, rnd() * 3, (rnd() - 0.5) * 0.9); g8.add(o8); }
        }
        /* the geodes: little amethyst clusters on the floor (Geode Pulse bursts out of them) */
        var gT = glowT('180,110,255');
        GEO.forEach(function (g, i) {
          var g9 = new T.Group(); g9.position.set(g[0], 0, g[1]); E.add(g9);
          var bs9 = new T.Mesh(DOD, new T.MeshStandardMaterial({ color: 0x2e2538, roughness: 0.9, flatShading: true })); bs9.scale.set(9, 3.4, 9); bs9.position.y = 1; g9.add(bs9);
          [[-5, 3, 9, -14], [3, 4, 12, 8], [8, 2, 7, 26]].forEach(function (c) { var o9 = new T.Mesh(OCT, cryW); o9.scale.set(3.2, c[2] * 1.5, 3.2); o9.position.set(c[0], c[2] * 0.75, c[1] - 3); o9.rotation.z = -c[3] * Math.PI / 180; g9.add(o9); });
          var gl9 = pool(g9, 0, 0.8, 0, 96, gT, 0.95); halo2(g9, 12, 30, gT, 0.5);
          if (i < 5 && i !== 2) { var l9 = new T.PointLight(0xb070ff, 11000, 380, 2); l9.position.set(g[0], 30, g[1]); E.add(l9); FIRES.push({ p: l9.position.clone(), I: 11000, l: l9, gl: gl9, ph: i * 1.9, ice: 1, col: 0xb070ff, dist: 380 }); }
        });
        TK.push(function (dt, tt) { cryW.emissiveIntensity = 0.75 + (reduce ? 0 : 0.2 * Math.sin(tt * 2.1)); });
      }

      return {
        sc: E, fires: FIRES,
        tick: function (dt, tt) {
          FIRES.forEach(function (f) {
            if (f.ice) { var fl2 = reduce ? 1 : 0.88 + 0.12 * Math.sin(tt * 1.6 + f.ph); f.l.intensity = f.I * fl2; f.gl.material.opacity = (f.gl.userData.o || (f.gl.userData.o = f.gl.material.opacity)) * (0.85 + 0.15 * fl2); return; }
            var fl = reduce ? 1 : 0.82 + 0.18 * (0.6 * Math.sin(tt * 9.1 + f.ph) * 0.5 + 0.5) + 0.12 * (vn(tt * 6 + f.ph * 10, f.ph) - 0.5);
            f.l.intensity = f.I * fl; f.so.scale.set(20 * f.s * (0.9 + 0.1 * fl), 38 * f.s * fl, 1); f.si.scale.set(11 * f.s, 22 * f.s * (0.85 + 0.2 * fl), 1); f.gl.material.opacity = 0.45 * fl;
          });
          TK.forEach(function (fn) { fn(dt, tt); });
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
        poisonTick(p, dt); cocTick(p, dt); tintTick(p, dt);
        if (p.stand) p.stand.rotation.y = Math.atan2(cam.position.x - p.g.position.x, cam.position.z - p.g.position.z);
        p.g.visible = p.u.g.style.opacity !== '0';
        trailUpdate(p.trail, w[0], w[1], now);
      });
      var a = W(bs.x, bs.y), tk = S.tank(), tw = tk ? W(tk.x, tk.y) : null, face = tw ? Math.atan2(tw[0] - a[0], tw[1] - a[1]) : null;
      if (BOSS.kind === 'spider') spiderTick(BOSS, a[0], a[1], face, dt, t); else rigTick(BOSS, a[0], a[1], face, dt, t);
      if (BOSS.blinkT > 0) { BOSS.blinkT -= dt; BOSS.g.visible = false; if (BOSS.blinkT <= 0) { BOSS.g.visible = true; burst(a[0], 30, a[1], TH.ring, 14, 60, 4, 0.5); } }
      if (!reduce && !atk && !BOSS.jump && !(BOSS.cast > 0) && !(BOSS.chan > 0) && !(BOSS.stun > 0) && !(BOSS.blinkT > 0) && !(BOSS.spin > 0) && t > nextAtk) { strike(false); nextAtk = t + 1.9 + Math.random() * 0.9; }
      atkTick(dt); tankTick(dt);
      if (BOSS.kind === 'rig') rigPost(BOSS, dt, t);
      if (!reduce) raiders(dt);
      LIVE = LIVE.filter(function (f) { return f(dt); });
      Object.keys(MOB).forEach(function (id) {
        var mm = MOB[id], m = mobs[id], on = !!(m && m.vis);
        if (mm === khal) return;
        if (on !== mm.on) {   /* adds rise out of the floor when they appear and burst when they die */
          var gp = mm.g.position;
          if (on) { var w0 = W(m.x, m.y); gp.set(w0[0], 0, w0[1]); mm.rise = reduce ? 1 : 0; burst(gp.x, 6, gp.z, mm.col, 10, 50, 3.5, 0.5); }
          else burst(gp.x, 20, gp.z, mm.col, 16, 70, 4, 0.6);
          mm.on = on;
        }
        if (mm.blinkT > 0) { mm.blinkT -= dt; if (mm.blinkT <= 0 && on) { var bw2 = W(m.x, m.y); burst(bw2[0], 30, bw2[1], mm.col || TH.ring, 12, 60, 4, 0.5); } }
        mm.g.visible = on && !(mm.blinkT > 0); if (!on) return;
        var w1 = W(m.x, m.y), rs1 = Math.max(0.02, 1 - Math.pow(1 - mm.rise, 3));
        mm.rise = Math.min(1, mm.rise + dt * 2.4);
        if (mm.kind === 'rig') {   /* Darlissa, the Avatar and Del'lynar's images: full figures that face their foe (images face the room's middle) */
          var fp = mm.foe != null ? pawns[mm.foe] : null, fc = fp ? Math.atan2(fp.g.position.x - w1[0], fp.g.position.z - w1[1]) : Math.atan2(-w1[0], -w1[1]);
          rigTick(mm, w1[0], w1[1], fc, dt, t); mm.body.scale.y = rs1; mobAtk(mm, dt); rigPost(mm, dt, t);
          if (fp && !reduce && !mm.atk && !(mm.chan > 0) && !(mm.blinkT > 0) && t > mm.nextAtk) { mm.atk = { t: 0, dur: 0.55, big: false, hit: false, p: fp }; mm.nextAtk = t + 2 + Math.random() * 0.9; }
        } else { mm.g.position.set(w1[0], 0, w1[1]); mm.g.scale.set(1, rs1, 1); }
        if (mm.tick) mm.tick(dt, t);
      });
      if (khal) {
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
      }
      if (ID === 'amethrax') { scanT -= dt; if (scanT <= 0) { crystalScan(); scanT = 0.25; } giantTick(dt, t); }
      if (SHADE && SHADE.life > 0) {   /* Sonya's shadow striking from behind a baiter */
        SHADE.life -= dt; rigTick(SHADE, SHADE.sx, SHADE.sz, SHADE.face, dt, t); mobAtk(SHADE, dt); rigPost(SHADE, dt, t);
        if (SHADE.gm) SHADE.gm.opacity = 0.62 * Math.max(0, Math.min(1, SHADE.life / 0.3, (1.25 - SHADE.life) / 0.15));
        if (SHADE.life <= 0) SHADE.g.visible = false;
      }
      syncBeams(); syncBalls(); domeTick();
      camTick(dt, t);
      if (darkT > 0) darkT -= dt; darkK += ((darkT > 0 ? 0.42 : 1) - darkK) * Math.min(1, dt * 3);   /* Enveloping Shadows dims the room */
      STATIC.forEach(function (q) { q.l.intensity = q.b * darkK; });
      if (env) { env.tick(dt, t); env.fires.forEach(function (f) { f.l.intensity *= darkK; }); fireL.forEach(function (l, i) { l.intensity = env.fires[i].l.intensity; }); r0.render(env.sc, cam); }
      r.render(sc, cam); css.render(cssSc, cam);
      syncLabels();
    }
    requestAnimationFrame(frame);
  }
})();
