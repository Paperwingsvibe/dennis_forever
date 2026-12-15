/* 3D raid buddy (test). Turned on with ?buddy=3d on a Barrow boss page (?buddy=2d turns it back off).
   Avatars: a CC0 gnome from Polygonal Mind's 100Avatars (VRM, has mouth shapes) and the CC0 "Orc Cook" by Almighty
   (plain GLB with no face rig: his jaw is opened by a morph built here in code). The mouth follows the voice clips. */
(function () {
  var K = window.VRMKit, B = window.DN_BUD;
  if (!K || !B) return;
  var fig = B.fig, bud = B.bud, reduce = B.reduce, AV = B.avatar;
  var box = document.createElement('div'); box.className = 'bud3dc'; fig.insertBefore(box, fig.firstChild);
  var cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); box.appendChild(cv);

  var r;
  try { r = new K.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'low-power' }); }
  catch (e) { B.fail(); return; }
  r.outputColorSpace = K.SRGBColorSpace; r.setClearColor(0x000000, 0);
  var sc = new K.Scene(), cam = new K.PerspectiveCamera(26, 0.8, 0.01, 50);
  sc.add(new K.HemisphereLight(0xffffff, 0x3a4a5a, 1.5));
  var key = new K.DirectionalLight(0xfff4e0, 1.7); key.position.set(1.2, 2, 2.5); sc.add(key);
  var rim = new K.DirectionalLight(0x9fd8ff, 0.9); rim.position.set(-2, 1.5, -1.5); sc.add(rim);
  var lookT = new K.Object3D(); sc.add(lookT);

  var clock = new K.Clock(), t = 0, hop = 0, nod = 0, spin = 0, lv = 0, ready = false;
  var camY = 1.5, camD = 1.4, camX = 0, camZ = 0;
  var vrm = null, bones = {}, EX = {}, headY = 1.5, scale = 1;                 /* VRM avatars */
  var root = null, rootRotY = 0, mixer = null, head = null, jawMesh = null, blinkIdx = -1, BN = {};  /* plain GLB avatars */
  var qA = new K.Quaternion(), qB = new K.Quaternion(), vX = new K.Vector3(1, 0, 0), vY = new K.Vector3(0, 1, 0);

  function size() {
    var w = box.clientWidth || 150, h = box.clientHeight || 190;
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); r.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix(); if (typeof fitCam === 'function') fitCam();
  }
  if (window.ResizeObserver) new ResizeObserver(size).observe(box); else window.addEventListener('resize', size);
  /* head-and-shoulders framing from the top of the model down to just below the neck */
  function frameShot(top, neck, cx, cz) {
    var hh = Math.max(0.05, top - neck), lo = neck - hh * 0.95, hi = top + hh * 0.12;
    var z = AV.zoom || 1;
    camY = (lo + hi) / 2 - (z - 1) * hh * 0.9; camD = (hi - lo) / 2 / Math.tan(cam.fov * Math.PI / 360) * 1.04 * z; camX = cx; camZ = cz;
  }

  var ld = new K.GLTFLoader(); ld.register(function (p) { return new K.VRMLoaderPlugin(p); });
  ld.load(AV.url, function (g) {
    if (g.userData.vrm) setupVRM(g); else setupGLB(g);
    if (AV.waistUp) bud.classList.add('bud3d-tall');
    bud.classList.add('bud3d-ready'); size(); fitCam(); ready = true; frame();
  }, undefined, function () { B.fail(); });

  /* ---------- VRM avatar (gnome) ---------- */
  function setupVRM(g) {
    vrm = g.userData.vrm;
    K.VRMUtils.removeUnnecessaryVertices(g.scene);
    if (K.VRMUtils.combineSkeletons) K.VRMUtils.combineSkeletons(g.scene);
    K.VRMUtils.rotateVRM0(vrm);
    sc.add(vrm.scene);
    ['hips', 'spine', 'chest', 'neck', 'head', 'leftUpperArm', 'rightUpperArm', 'leftLowerArm', 'rightLowerArm'].forEach(function (n) {
      bones[n] = vrm.humanoid.getNormalizedBoneNode(n);
    });
    var em = vrm.expressionManager, names = em ? Object.keys(em.expressionMap) : [];
    ['aa', 'ih', 'ou', 'ee', 'oh', 'blink', 'blinkLeft', 'blinkRight'].forEach(function (n) { EX[n] = names.indexOf(n) > -1; });
    poseVRM(); vrm.update(0);
    var hp = new K.Vector3(); bones.head.getWorldPosition(hp); headY = hp.y;
    var bb = new K.Box3().setFromObject(vrm.scene), sz = new K.Vector3(); bb.getSize(sz); scale = sz.y / 1.8;
    frameShot(bb.max.y, headY, 0, 0);
    if (vrm.lookAt) vrm.lookAt.target = lookT;
  }
  function ex(n, v) { if (vrm && vrm.expressionManager && EX[n]) vrm.expressionManager.setValue(n, v); }
  function poseVRM() {
    var b = bones, talk = B.talking();
    if (b.leftUpperArm) { b.leftUpperArm.rotation.z = 1.2 + Math.sin(t * 1.3) * 0.03; b.leftUpperArm.rotation.x = 0.05; }
    if (b.rightUpperArm) {
      var gst = talk ? Math.max(0, Math.sin(t * 1.7)) * 0.35 : 0;
      b.rightUpperArm.rotation.z = -1.2 + Math.sin(t * 1.3 + 1) * 0.03 + gst * 0.5; b.rightUpperArm.rotation.x = -gst * 0.6;
    }
    if (b.rightLowerArm) b.rightLowerArm.rotation.y = talk ? -0.4 - Math.max(0, Math.sin(t * 1.7)) * 0.9 : -0.15;
    if (b.leftLowerArm) b.leftLowerArm.rotation.y = 0.15;
    var amp = reduce ? 0 : 1;
    if (b.chest) b.chest.rotation.x = Math.sin(t * 1.6) * 0.015 * amp;
    if (b.spine) b.spine.rotation.z = Math.sin(t * 0.8) * 0.02 * amp;
    if (b.neck) { b.neck.rotation.y = Math.sin(t * 0.55) * 0.12 * amp; b.neck.rotation.z = Math.sin(t * 0.8 + 2) * 0.04 * amp; }
    if (b.head) b.head.rotation.x = (Math.sin(t * (talk ? 3.1 : 0.9)) * (talk ? 0.05 : 0.025) - nod * 0.25) * (reduce ? 0.3 : 1);
    if (b.hips) { b.hips.position.y = hop * 0.12 * scale; b.hips.rotation.y = spin; }
  }

  /* ---------- plain GLB avatar (orc) ---------- */
  function setupGLB(g) {
    root = g.scene; rootRotY = root.rotation.y; sc.add(root);
    root.traverse(function (o) { if (o.isSkinnedMesh && !jawMesh) jawMesh = o; if (o.isMesh) o.frustumCulled = false; });
    if (jawMesh) head = jawMesh.skeleton.bones.filter(function (b) { return b.name === (AV.head || 'Head'); })[0] || null;
    if (jawMesh) jawMesh.skeleton.bones.forEach(function (b) { BN[b.name] = b; });
    if (g.animations.length) {
      mixer = new K.AnimationMixer(root);
      var clip = g.animations.filter(function (a) { return a.name === (AV.idle || 'idle'); })[0] || g.animations[0];
      mixer.clipAction(clip).play(); mixer.update(0);
    }
    if (AV.jaw && jawMesh && head) buildJaw(jawMesh, jawMesh.skeleton.bones.indexOf(head), AV.jaw);
    rootRotY += AV.turn || 0;            /* a three-quarter turn toward the speech bubble reads as 3D */
    root.rotation.y = rootRotY; root.updateMatrixWorld(true);
    var bb = new K.Box3().setFromObject(root), hp = new K.Vector3();
    if (head) head.getWorldPosition(hp); else hp.set(0, bb.max.y * 0.85, 0);
    if (AV.waistUp) {
      /* waist-up shot with his whole outline inside the frame, so nothing is cut off by straight edges */
      var h = bb.max.y - bb.min.y, lo = bb.min.y + h * AV.waistUp, hi = bb.max.y + h * 0.03;
      camY = (lo + hi) / 2; camX = (bb.min.x + bb.max.x) / 2; camZ = hp.z;
      fitW = (bb.max.x - bb.min.x) * 0.5 * 1.5; fitH = (hi - lo) / 2 * 1.04;
    } else frameShot(bb.max.y, hp.y, hp.x, hp.z);
  }
  var fitW = 0, fitH = 0;
  function fitCam() {   /* distance that fits both the height and the width of the shot */
    if (!fitH) return;
    var tn = Math.tan(cam.fov * Math.PI / 360);
    camD = Math.max(fitH / tn, fitW / (tn * cam.aspect));
  }
  /* A jaw-drop shape made in code: points that follow the head bone, sit below the mouth line and toward the
     front swing down around a hinge near the ears. The lip crease in the texture stretches into the open mouth. */
  function buildJaw(mesh, hi, J) {
    var geo = mesh.geometry, pos = geo.attributes.position, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight;
    var d = new Float32Array(pos.count * 3), fi = (J.front || 'x') === 'x' ? 0 : 2;
    var hingeF = J.hinge, hingeY = J.mouthY + 0.01, A = J.angle || 0.3;
    for (var i = 0; i < pos.count; i++) {
      var w = 0; for (var j = 0; j < 4; j++) if (si.getComponent(i, j) === hi) w += sw.getComponent(i, j);
      if (w < 0.3) continue;
      var f0 = fi === 0 ? pos.getX(i) : pos.getZ(i), y = pos.getY(i);
      if (y > J.mouthY || f0 < J.fMin) continue;
      var k = Math.min(1, (J.mouthY - y) / 0.01) * Math.min(1, (f0 - J.fMin) / 0.03) * Math.min(1, w);
      var a = -A * k, df = f0 - hingeF, dy = y - hingeY, ca = Math.cos(a), sa = Math.sin(a);
      d[i * 3 + fi] = hingeF + df * ca - dy * sa - f0; d[i * 3 + 1] = hingeY + df * sa + dy * ca - y;
    }
    var targets = [new K.Float32BufferAttribute(d, 3)];
    /* blink: squash the skin around each eye toward the eye's middle line, so the lids meet over the pupil */
    var BL = AV.blink;
    if (BL) {
      var b2 = new Float32Array(pos.count * 3);
      for (i = 0; i < pos.count; i++) {
        w = 0; for (j = 0; j < 4; j++) if (si.getComponent(i, j) === hi) w += sw.getComponent(i, j);
        if (w < 0.3) continue;
        var fr = fi === 0 ? pos.getX(i) : pos.getZ(i), sd = fi === 0 ? pos.getZ(i) : pos.getX(i), yy = pos.getY(i);
        if (fr < BL.fMin) continue;
        for (var e = 0; e < BL.eyes.length; e++) {
          var u = (sd - BL.eyes[e][1]) / BL.rs, v = (yy - BL.eyes[e][0]) / BL.ry, q = u * u + v * v;
          if (q < 1) b2[i * 3 + 1] += (BL.eyes[e][0] - yy) * (1 - q) * (1 - q);
        }
      }
      targets.push(new K.Float32BufferAttribute(b2, 3)); blinkIdx = 1;
    }
    geo.morphTargetsRelative = true; geo.morphAttributes.position = targets;
    mesh.updateMorphTargets(); for (i = 0; i < targets.length; i++) mesh.morphTargetInfluences[i] = 0;
  }
  /* turn a bone a little around a world axis, on top of whatever the animation set this frame */
  function twist(bone, axis, ang) {
    if (!bone || !ang) return;
    bone.parent.getWorldQuaternion(qA);
    qB.setFromAxisAngle(axis, ang); qB.premultiply(qA.clone().invert()).multiply(qA);
    bone.quaternion.premultiply(qB);
  }

  /* ---------- body language for rigged GLB avatars (layered on top of the idle animation) ---------- */
  var axF = new K.Vector3(), axL = new K.Vector3(), axR = new K.Vector3(), axU = new K.Vector3(0, 1, 0), pA = new K.Vector3(), pB = new K.Vector3();
  function charAxes() { var a = root.rotation.y; axF.set(Math.sin(a), 0, Math.cos(a)); axL.set(Math.cos(a), 0, -Math.sin(a)); axR.copy(axL).negate(); }
  /* one arm: raise forward, swing out, bend the elbow, turn the palm up, tip the wrist (radians) */
  function arm(side, v) {
    var sg = side === 'L' ? 1 : -1, ua = BN[side + '_Upperarm'], fa = BN[side + '_Forearm'], hd = BN[side + '_Hand'];
    if (!ua || !fa) return;
    twist(ua, axR, v[0]); twist(ua, axF, sg * v[1]); twist(fa, axR, v[2]);
    if (hd && v[3]) { fa.getWorldPosition(pA); hd.getWorldPosition(pB); pB.sub(pA).normalize(); twist(hd, pB, -sg * v[3]); }
    if (hd && v[4]) twist(hd, axR, v[4]);
  }
  /* [raise forward, swing out, elbow, palm up, wrist] */
  var REST = [0.06, 0.12, 0.3, 0.1, 0], TALK = [0.16, 0.14, 0.62, 0.35, 0];
  var GT = {
    openR:  { R: [0.34, 0.14, 0.58, 0.7, 0.12], nod: 0.35 },
    openL:  { L: [0.34, 0.14, 0.58, 0.7, 0.12], nod: 0.35 },
    spread: { R: [0.3, 0.24, 0.48, 0.75, 0], L: [0.3, 0.24, 0.48, 0.75, 0], shrug: 0.12, nod: 0.25 },
    point:  { R: [0.85, 0.02, -0.25, 0, 0.1], nod: 0.5 },
    beat:   { R: [0.22, 0.06, 0.85, 0.3, -0.35], L: [0.22, 0.06, 0.85, 0.3, -0.35], nod: 0.6, sharp: true }
  };
  var GK = Object.keys(GT), gest = [], nextG = 0, lastG = '', talkAmt = 0, prevLv = 0, forced = null;
  function smooth(x) { return x * x * (3 - 2 * x); }
  function env(g) {
    var x = (t - g.t0) / g.dur; if (x < 0 || x > 1) return 0;
    var a = Math.min(1, x / (g.sharp ? 0.18 : 0.28)), d = Math.min(1, (1 - x) / 0.42);
    return smooth(Math.min(a, d));
  }
  function startGesture() {
    var k = GK[Math.floor(Math.random() * GK.length)]; if (k === lastG) k = GK[(GK.indexOf(k) + 1) % GK.length];
    lastG = k; gest.push({ k: k, t0: t, dur: 0.9 + Math.random() * 0.8, amp: 0.75 + Math.random() * 0.35, sharp: GT[k].sharp });
    nod = Math.max(nod, GT[k].nod || 0.3); nextG = t + 0.75 + Math.random() * 1.0;
  }
  function body(talk, dt) {
    if (!BN.L_Upperarm) return;
    charAxes();
    talkAmt += ((talk ? 1 : 0) - talkAmt) * Math.min(1, dt * 3);
    var amp = reduce ? 0.25 : 1;
    /* start a new gesture on the stronger syllables, or every so often if the volume can't be read */
    if (talk && !reduce && !forced && t > nextG && (B.level() == null ? true : (lv > 0.45 && lv > prevLv + 0.02))) startGesture();
    prevLv = lv;
    gest = gest.filter(function (g) { return t - g.t0 < g.dur; });
    var side = { L: [], R: [] }, shrug = 0, lean = 0;
    ['L', 'R'].forEach(function (sd) {
      for (var i = 0; i < 5; i++) side[sd][i] = REST[i] + (TALK[i] - REST[i]) * talkAmt;
    });
    var all = forced ? [{ k: forced, e: 1, amp: 1 }] : gest.map(function (g) { return { k: g.k, e: env(g), amp: g.amp }; });
    all.forEach(function (g) {
      var d = GT[g.k], w = g.e * g.amp;
      ['L', 'R'].forEach(function (sd) { if (d[sd]) for (var i = 0; i < 5; i++) side[sd][i] += d[sd][i] * w; });
      shrug += (d.shrug || 0) * w; lean += 0.04 * w;
    });
    /* weight shift, slight lean in while talking, a little shoulder lift on the shrug */
    twist(BN.Hip, axU, Math.sin(t * 0.6) * 0.05 * amp);
    twist(BN.Spine01, axL, (0.04 + 0.05 * talkAmt + lean) * amp);
    twist(BN.Spine02, axU, Math.sin(t * 0.9) * 0.04 * amp * (0.5 + talkAmt));
    if (shrug) { twist(BN.L_Clavicle, axF, shrug * amp); twist(BN.R_Clavicle, axF, -shrug * amp); }
    arm('L', side.L.map(function (v) { return v * amp; }));
    arm('R', side.R.map(function (v) { return v * amp; }));
  }

  /* ---------- per frame ---------- */
  var blinkT = 2, blinkV = 0;
  function frame() {
    requestAnimationFrame(frame);
    if (!ready || bud.hidden || document.hidden) { clock.getDelta(); return; }
    var dt = Math.min(clock.getDelta(), 0.05); t += dt;
    var talk = B.talking(), L = B.level();
    var target = L != null && B.speaking() ? L : (talk ? 0.45 + 0.45 * Math.sin(t * 17) * Math.sin(t * 5.3 + 1) : 0);
    lv += (target - lv) * (target > lv ? 0.55 : 0.3);
    hop = Math.max(0, hop - dt * 2.6); nod = Math.max(0, nod - dt * 2.2); spin *= Math.pow(0.02, dt);
    var bounce = hop > 0 ? Math.sin((1 - hop) * Math.PI) : 0;
    if (vrm) {
      var n1 = 0.5 + 0.5 * Math.sin(t * 6.1), n2 = 0.5 + 0.5 * Math.sin(t * 4.3 + 2), n3 = 0.5 + 0.5 * Math.sin(t * 7.7 + 4);
      ex('aa', Math.min(1, lv * (0.55 + 0.45 * n1))); ex('oh', lv * 0.35 * n2); ex('ee', lv * 0.25 * n3); ex('ih', lv * 0.15 * (1 - n1));
      blinkT -= dt; if (blinkT <= 0) { blinkV = 1; blinkT = 2.2 + Math.random() * 3.2; }
      blinkV = Math.max(0, blinkV - dt * 7);
      var bv = blinkV > 0 ? 1 - Math.abs(blinkV - 0.5) * 2 : 0;
      if (EX.blink) ex('blink', bv); else { ex('blinkLeft', bv); ex('blinkRight', bv); }
      poseVRM();
      lookT.position.set(cam.position.x + Math.sin(t * 0.4) * 0.3, cam.position.y, cam.position.z);
      vrm.update(dt);
      vrm.scene.position.y = bounce * 0.12 * scale;
    } else if (root) {
      if (mixer) mixer.update(reduce ? 0 : dt);
      if (jawMesh) jawMesh.morphTargetInfluences[0] = Math.min(1, lv * 1.1);
      if (jawMesh && blinkIdx > 0) {
        blinkT -= dt; if (blinkT <= 0) { blinkV = 1; blinkT = 2.2 + Math.random() * 3.2; }
        blinkV = hold ? 0.5 : Math.max(0, blinkV - dt * 7);
        jawMesh.morphTargetInfluences[blinkIdx] = blinkV > 0 ? 1 - Math.abs(blinkV - 0.5) * 2 : 0;
      }
      var amp = reduce ? 0.3 : 1;
      body(talk, dt);
      /* nod while talking, a slow look around otherwise, a bigger nod on each gesture and new tip */
      twist(head, axL, ((talk ? Math.sin(t * 3.1) * 0.05 : Math.sin(t * 0.9) * 0.02) + nod * 0.2) * amp);
      twist(head, axU, (Math.sin(t * 0.55) * 0.1 - 0.12) * amp);   /* glance a bit toward the camera */
      root.position.y = bounce * 0.06;
      root.rotation.y = rootRotY + spin;
    }
    cam.position.set(camX, camY + 0.06 * camD, camZ + camD); cam.lookAt(camX, camY, camZ);
    r.render(sc, cam);
  }
  var hold = false;
  B.poseTest = function (k) { forced = k || null; };   /* testing: hold one gesture at full strength */
  B.blinkNow = function (h) { blinkV = 1; blinkT = 3; hold = !!h; };   /* handy for testing: blinkNow(true) holds the eyes shut */
  document.addEventListener('dn:step', function () { if (!reduce) { hop = 1; nod = 1; } });
  fig.addEventListener('click', function () { if (!reduce) { hop = 1; spin = Math.PI * 2; } });
})();
