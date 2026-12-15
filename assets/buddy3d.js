/* 3D raid buddy (test): a free CC0 gnome avatar from Polygonal Mind's 100Avatars (#047), rendered with three.js + three-vrm.
   Turned on with ?buddy=3d on a Barrow boss page (?buddy=2d turns it back off). The mouth follows the voice clips. */
(function () {
  var K = window.VRMKit, B = window.DN_BUD;
  if (!K || !B) return;
  var fig = B.fig, bud = B.bud, reduce = B.reduce;
  var box = document.createElement('div'); box.className = 'bud3dc'; fig.insertBefore(box, fig.firstChild);
  var cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); box.appendChild(cv);

  var r;
  try { r = new K.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'low-power' }); }
  catch (e) { B.fail(); return; }
  r.outputColorSpace = K.SRGBColorSpace; r.setClearColor(0x000000, 0);
  var sc = new K.Scene(), cam = new K.PerspectiveCamera(26, 0.8, 0.05, 30);
  sc.add(new K.HemisphereLight(0xffffff, 0x3a4a5a, 1.5));
  var key = new K.DirectionalLight(0xfff4e0, 1.7); key.position.set(1.2, 2, 2.5); sc.add(key);
  var rim = new K.DirectionalLight(0x9fd8ff, 0.9); rim.position.set(-2, 1.5, -1.5); sc.add(rim);
  var lookT = new K.Object3D(); sc.add(lookT);

  var vrm = null, bones = {}, EX = {}, headY = 1.5, scale = 1, camY = 1.5, camD = 1.4, clock = new K.Clock(), t = 0;
  var blinkT = 2, blinkV = 0, hop = 0, nod = 0, spin = 0, lv = 0;
  function size() {
    var w = box.clientWidth || 150, h = box.clientHeight || 190;
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); r.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix();
  }
  if (window.ResizeObserver) new ResizeObserver(size).observe(box); else window.addEventListener('resize', size);

  var ld = new K.GLTFLoader(); ld.register(function (p) { return new K.VRMLoaderPlugin(p); });
  ld.load(B.model, function (g) {
    vrm = g.userData.vrm; if (!vrm) { B.fail(); return; }
    K.VRMUtils.removeUnnecessaryVertices(g.scene);
    if (K.VRMUtils.combineSkeletons) K.VRMUtils.combineSkeletons(g.scene);
    K.VRMUtils.rotateVRM0(vrm);
    sc.add(vrm.scene);
    ['hips', 'spine', 'chest', 'neck', 'head', 'leftUpperArm', 'rightUpperArm', 'leftLowerArm', 'rightLowerArm', 'leftHand', 'rightHand'].forEach(function (n) {
      bones[n] = vrm.humanoid.getNormalizedBoneNode(n);
    });
    var em = vrm.expressionManager, names = em ? Object.keys(em.expressionMap) : [];
    ['aa', 'ih', 'ou', 'ee', 'oh', 'blink', 'blinkLeft', 'blinkRight', 'happy', 'surprised'].forEach(function (n) { EX[n] = names.indexOf(n) > -1; });
    pose(0); vrm.update(0);
    var hp = new K.Vector3(); bones.head.getWorldPosition(hp); headY = hp.y;
    var bb = new K.Box3().setFromObject(vrm.scene), sz = new K.Vector3(); bb.getSize(sz); scale = sz.y / 1.8;
    /* frame head and shoulders: from just above the top of his head down to his shoulders */
    var top = bb.max.y, neck = headY, hh = Math.max(0.15, top - neck);
    var lo = neck - hh * 0.95, hi = top + hh * 0.12, mid = (lo + hi) / 2, half = (hi - lo) / 2;
    camY = mid; camD = half / Math.tan(cam.fov * Math.PI / 360) * 1.04;
    if (vrm.lookAt) vrm.lookAt.target = lookT;
    size(); frame();
    bud.classList.add('bud3d-ready');
  }, undefined, function () { B.fail(); });

  function ex(n, v) { if (vrm && vrm.expressionManager && EX[n]) vrm.expressionManager.setValue(n, v); }
  function pose(s) {
    var b = bones, talk = B.talking();
    /* arms relaxed at the sides, a small idle swing; more movement while he talks */
    if (b.leftUpperArm) { b.leftUpperArm.rotation.z = 1.2 + Math.sin(t * 1.3) * 0.03; b.leftUpperArm.rotation.x = 0.05; }
    if (b.rightUpperArm) {
      var g = talk ? Math.max(0, Math.sin(t * 1.7)) * 0.35 : 0;
      b.rightUpperArm.rotation.z = -1.2 + Math.sin(t * 1.3 + 1) * 0.03 + g * 0.5; b.rightUpperArm.rotation.x = -g * 0.6;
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
  function frame() {
    requestAnimationFrame(frame);
    if (!vrm || bud.hidden || document.hidden) { clock.getDelta(); return; }
    var dt = Math.min(clock.getDelta(), 0.05); t += dt;
    /* mouth: follow the loudness of the clip when the browser lets us measure it, else a natural flap */
    var talk = B.talking(), L = B.level();
    var target = L != null && B.speaking() ? L : (talk ? 0.45 + 0.45 * Math.sin(t * 17) * Math.sin(t * 5.3 + 1) : 0);
    lv += (target - lv) * (target > lv ? 0.55 : 0.3);
    var n1 = 0.5 + 0.5 * Math.sin(t * 6.1), n2 = 0.5 + 0.5 * Math.sin(t * 4.3 + 2), n3 = 0.5 + 0.5 * Math.sin(t * 7.7 + 4);
    ex('aa', Math.min(1, lv * (0.55 + 0.45 * n1))); ex('oh', lv * 0.35 * n2); ex('ee', lv * 0.25 * n3); ex('ih', lv * 0.15 * (1 - n1));
    /* blinking */
    blinkT -= dt; if (blinkT <= 0) { blinkV = 1; blinkT = 2.2 + Math.random() * 3.2; }
    blinkV = Math.max(0, blinkV - dt * 7);
    var bv = blinkV > 0 ? 1 - Math.abs(blinkV - 0.5) * 2 : 0;   /* closes then opens */
    if (EX.blink) ex('blink', bv); else { ex('blinkLeft', bv); ex('blinkRight', bv); }
    hop = Math.max(0, hop - dt * 2.6); nod = Math.max(0, nod - dt * 2.2); spin *= Math.pow(0.02, dt);
    pose(dt);
    lookT.position.set(cam.position.x + Math.sin(t * 0.4) * 0.3, cam.position.y, cam.position.z);
    vrm.update(dt);
    /* head-and-shoulders shot */
    cam.position.set(0, camY + 0.04 * camD, camD); cam.lookAt(0, camY, 0);
    var bounce = hop > 0 ? Math.sin((1 - hop) * Math.PI) * 0.12 * scale : 0;
    vrm.scene.position.y = bounce;
    r.render(sc, cam);
  }
  document.addEventListener('dn:step', function () { if (!reduce) { hop = 1; nod = 1; } });
  fig.addEventListener('click', function () { if (!reduce) { hop = 1; spin = Math.PI * 2; } });
})();
