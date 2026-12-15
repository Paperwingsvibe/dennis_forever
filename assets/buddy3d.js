/* 3D raid buddy (test). Turned on with ?buddy=3d on a Barrow boss page (?buddy=2d turns it back off).
   Avatars: a CC0 gnome from Polygonal Mind's 100Avatars (VRM, has mouth shapes) and the CC0 "Orc Cook" by Almighty
   (plain GLB with no face rig: his jaw is opened by a morph built here in code), and a realistic human from Avatar SDK's
   MetaPerson Creator with a full face rig (the standard 52 face shapes, trimmed to the ones used here). The mouth follows the voice clips. */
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
  var BASE = [], FM = [], FV = {}, EYES = [];   /* base pose, meshes with face shapes, face shape values, eyes */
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
  if (K.MeshoptDecoder) ld.setMeshoptDecoder(K.MeshoptDecoder);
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
    root.traverse(function (o) {
      if (o.isSkinnedMesh && !jawMesh) jawMesh = o;
      if (o.isMesh) { o.frustumCulled = false; if (o.morphTargetDictionary && AV.arkit) FM.push(o); }
      if (o.isBone && !BN[o.name]) BN[o.name] = o;
    });
    head = BN[AV.head || 'Head'] || null;
    if (AV.bones) for (var bk in AV.bones) if (BN[AV.bones[bk]]) BN[bk] = BN[AV.bones[bk]];
    if (g.animations.length) {
      mixer = new K.AnimationMixer(root);
      var clip = g.animations.filter(function (a) { return a.name === (AV.idle || 'idle'); })[0] || g.animations[0];
      mixer.clipAction(clip).play(); mixer.update(0);
    }
    if (AV.jaw && jawMesh && head) buildJaw(jawMesh, jawMesh.skeleton.bones.indexOf(head), AV.jaw);
    if (!mixer) {   /* no idle animation in the file: settle him out of the T-pose, then remember that as his base pose */
      charAxes();
      if (AV.rest) restPose(AV.rest);
      root.traverse(function (o) { if (o.isBone) BASE.push([o, o.quaternion.clone()]); });
      ['LeftEye', 'RightEye'].forEach(function (n) {
        var b = BN[n]; if (!b) return;
        b.getWorldQuaternion(qA); EYES.push({ b: b, f: new K.Vector3(0, 0, 1).applyQuaternion(qA.invert()) });
      });
    }
    rootRotY += AV.turn || 0;            /* a three-quarter turn toward the speech bubble reads as 3D */
    root.rotation.y = rootRotY; root.updateMatrixWorld(true);
    root.traverse(function (o) { if (o.isSkinnedMesh && o.computeBoundingBox) o.computeBoundingBox(); });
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
  /* out of the T-pose: curl the fingers a little, then lower the arms to his sides */
  function restPose(P) {
    ['L', 'R'].forEach(function (sd) {
      var sg = sd === 'L' ? 1 : -1, F = sd === 'L' ? 'Left' : 'Right', c = P.curl || [0.2, 0.3, 0.2];
      ['Index', 'Middle', 'Ring', 'Pinky'].forEach(function (fg, fi) {
        for (var j = 1; j <= 3; j++) twist(BN[F + 'Hand' + fg + j], axF, -sg * c[j - 1] * (1 + fi * 0.12));
      });
      twist(BN[F + 'HandThumb2'], axF, -sg * 0.15);
      twist(BN[F + 'Arm'], axF, -sg * P.arm);
    });
  }
  /* face shapes for avatars with the standard face rig: every mesh that has a shape gets the same value */
  function face(n, v) { FV[n] = v < 0 ? 0 : v > 1 ? 1 : v; }
  function both(n, v, w) { face(n + 'Left', v * (w == null ? 1 : w)); face(n + 'Right', v * (w == null ? 1 : 2 - w)); }
  function applyFace() {
    for (var i = 0; i < FM.length; i++) { var m = FM[i], d = m.morphTargetDictionary; for (var k in FV) { var j = d[k]; if (j !== undefined) m.morphTargetInfluences[j] = FV[k]; } }
  }
  var tn = 0.5, sb = 0, brow = 0, smile = 0.16, gazeT = 0, gaze = [0, 0], gazeTo = [0, 0], eyeV = new K.Vector3(), eyeP = new K.Vector3();
  function arkitFace(talk, dt, bv) {
    var T = B.tone ? B.tone() : null, S = B.sib ? B.sib() : null;
    if (T == null) { T = 0.5 + 0.4 * Math.sin(t * 4.3) * Math.sin(t * 2.1 + 1); S = Math.max(0, Math.sin(t * 3.1) - 0.7); }
    tn += (T - tn) * 0.4; sb += (S - sb) * 0.45;
    var open = lv * (1 - 0.65 * sb);
    /* mouth: open on loud sounds, round on dark ones ("oo/oh"), wide on bright ones ("ee"), teeth together on hiss ("s") */
    face('jawOpen', open * 0.55);
    face('mouthFunnel', open * 0.55 * Math.max(0, 0.55 - tn) * 1.8);
    face('mouthPucker', open * 0.4 * Math.max(0, 0.35 - tn) * 2.8);
    both('mouthStretch', open * 0.32 * tn + sb * 0.3);
    both('mouthLowerDown', open * 0.4);
    both('mouthUpperUp', open * 0.18 * tn + sb * 0.22);
    face('mouthClose', talk ? Math.max(0, 0.12 - lv) * 0.8 : 0);
    /* brows lift on strong words and each new tip; a soft resting smile */
    var lift = Math.min(1, nod * 0.7 + (lv > 0.62 ? 0.35 : 0));
    brow += (lift - brow) * (1 - Math.exp(-dt * (lift > brow ? 9 : 3)));
    smile += ((talk ? 0.12 : 0.2) - smile) * (1 - Math.exp(-dt * 2));
    var th = FW.think || 0, sc2 = FW.scratch || 0;
    face('browInnerUp', brow * 0.55 + sc2 * 0.45 + th * 0.15);
    both('browOuterUp', brow * 0.45 + th * 0.35, 1 - th * 0.9);   /* thinking: one brow up */
    both('browDown', th * 0.35, 1 + th * 0.9);
    both('mouthSmile', smile + open * 0.1 * tn - th * 0.12, 1 + sc2 * 0.5);
    both('mouthPress', th * 0.35 + sc2 * 0.15);
    face('mouthRollLower', th * 0.2);
    both('cheekSquint', smile * 0.35);
    both('eyeSquint', smile * 0.25 + sc2 * 0.2);
    both('eyeBlink', bv);
    /* eyes: hold eye contact with small darts; look up and away while thinking */
    gazeT -= dt;
    if (gazeT <= 0) { gazeTo = [(Math.random() - 0.5) * 0.12, (Math.random() - 0.5) * 0.06]; gazeT = talk ? 0.7 + Math.random() * 1.6 : 1.2 + Math.random() * 2.5; }
    var gx = gazeTo[0] - th * 0.28 + sc2 * 0.15, gy = gazeTo[1] + th * 0.22 - sc2 * 0.05;
    gaze[0] += (gx - gaze[0]) * Math.min(1, dt * 18); gaze[1] += (gy - gaze[1]) * Math.min(1, dt * 18);
    both('eyeLookUp', Math.max(0, gaze[1]) * 2.2); both('eyeLookDown', Math.max(0, -gaze[1]) * 2.2);
    applyFace();
  }
  /* turn each eye toward the camera, plus the gaze offset, limited so the eyes never roll too far */
  function aimEyes() {
    for (var i = 0; i < EYES.length; i++) {
      var e = EYES[i]; e.b.getWorldPosition(eyeP); eyeV.copy(cam.position).sub(eyeP).normalize();
      eyeV.applyAxisAngle(axU, gaze[0]); eyeV.y += gaze[1]; eyeV.normalize();
      e.b.getWorldQuaternion(qA); pA.copy(e.f).applyQuaternion(qA);
      var ang = Math.min(pA.angleTo(eyeV), 0.4); if (ang < 1e-4) continue;
      pB.crossVectors(pA, eyeV).normalize(); twist(e.b, pB, ang);
    }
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
    var g = AV.gest; if (g) v = v.map(function (x, i) { return x * g[i]; });   /* per-avatar: e.g. keep a person's hands in front of the body */
    twist(ua, axR, v[0]); twist(ua, axF, sg * v[1]); twist(fa, axR, v[2]);
    if (hd && v[3]) { fa.getWorldPosition(pA); hd.getWorldPosition(pB); pB.sub(pA).normalize(); twist(hd, pB, -sg * v[3]); }
    if (hd && v[4]) twist(hd, axR, v[4]);
  }
  /* [raise forward, swing out, elbow, palm up, wrist] in radians, added on top of the idle animation */
  var REST = [0.06, 0.12, 0.3, 0.1, 0], TALK = [0.14, 0.13, 0.55, 0.3, 0];
  /* talk: gestures on the louder words. idle: things he does between lines. head: [nod, turn, tilt] */
  var ACT = {
    openR:   { k: 'talk', R: [0.3, 0.12, 0.5, 0.6, 0.1], nod: 0.25 },
    openL:   { k: 'talk', L: [0.3, 0.12, 0.5, 0.6, 0.1], nod: 0.25 },
    spread:  { k: 'talk', R: [0.26, 0.22, 0.42, 0.65, 0], L: [0.26, 0.22, 0.42, 0.65, 0], shrug: 0.1, nod: 0.2 },
    point:   { k: 'talk', R: [0.7, 0.02, -0.2, 0, 0.08], nod: 0.35 },
    beat:    { k: 'talk', R: [0.2, 0.05, 0.7, 0.25, -0.25], L: [0.2, 0.05, 0.7, 0.25, -0.25], nod: 0.4 },
    think:   { k: 'idle', R: [0.45, -0.18, 1.7, 0.3, 0.2], L: [0.28, -0.3, 1.25, 0.2, 0], head: [0.1, -0.22, 0.1], dur: [3.6, 4.6] },
    scratch: { k: 'idle', R: [1.6, 0.5, 2.3, 0.4, 0.3], head: [0.1, 0.1, -0.2], scratch: 1, dur: [2.6, 3.2] }
  };
  if (AV.act) for (var ak in AV.act) ACT[ak] = AV.act[ak];   /* per-avatar versions of a pose */
  var TALKK = Object.keys(ACT).filter(function (k) { return ACT[k].k === 'talk'; }), IDLEK = ['think', 'scratch'];
  var acts = [], nextG = 0, nextIdle = 6, lastG = '', lastIdle = '', talkAmt = 0, prevLv = 0, forced = null;
  var CUR = { L: REST.slice(), R: REST.slice() }, curLean = 0, curShrug = 0, headAdd = [0, 0, 0]; var FW = {};
  function smooth(x) { return x * x * (3 - 2 * x); }
  function env(a) {
    var x = t - a.t0; if (x < 0 || x > a.dur) return 0;
    var up = a.idle ? 0.75 : 0.45, down = a.idle ? 0.9 : 0.6;
    return smooth(Math.min(1, x / up, (a.dur - x) / down));
  }
  function start(k, idle) {
    var d = ACT[k], dr = d.dur || [1.5, 2.3];
    acts.push({ k: k, t0: t, dur: dr[0] + Math.random() * (dr[1] - dr[0]), amp: idle ? 1 : 0.8 + Math.random() * 0.25, idle: idle });
    if (!idle) { nod = Math.max(nod, d.nod || 0.2); nextG = t + 1.4 + Math.random() * 1.1; lastG = k; }
    else { nextIdle = t + 9 + Math.random() * 7; lastIdle = k; }
  }
  function pick(list, last) { var k = list[Math.floor(Math.random() * list.length)]; return k === last ? list[(list.indexOf(k) + 1) % list.length] : k; }
  function body(talk, dt) {
    if (!BN.L_Upperarm) return;
    charAxes();
    talkAmt += ((talk ? 1 : 0) - talkAmt) * (1 - Math.exp(-dt * 2));
    var amp = reduce ? 0.25 : 1;
    if (!forced && !reduce) {
      /* a new gesture on a stronger syllable, at most every second and a half or so */
      if (talk && t > nextG && (B.level() == null ? true : (lv > 0.45 && lv > prevLv + 0.02))) start(pick(TALKK, lastG), false);
      /* between lines: now and then think it over or scratch his head */
      if (!talk && talkAmt < 0.1 && t > nextIdle) start(pick(IDLEK, lastIdle), true);
      if (talk) acts.forEach(function (a) { if (a.idle && t - a.t0 < a.dur - 0.9) a.dur = t - a.t0 + 0.9; });   /* ease out of idle moves when he starts talking */
    }
    prevLv = lv;
    acts = acts.filter(function (a) { return t - a.t0 < a.dur; });
    var tgt = { L: [], R: [] }, shrug = 0, lean = 0, hd = [0, 0, 0], scr = 0; var fw = {};
    ['L', 'R'].forEach(function (sd) { for (var i = 0; i < 5; i++) tgt[sd][i] = REST[i] + (TALK[i] - REST[i]) * talkAmt; });
    var list = forced ? [{ k: forced, w: 1 }] : acts.map(function (a) { return { k: a.k, w: env(a) * a.amp }; });
    list.forEach(function (a) {
      var d = ACT[a.k], w = a.w;
      /* idle moves are exact poses, so undo the per-avatar gesture scaling that arm() applies */
      var G = AV.gest || [1, 1, 1, 1, 1];
      ['L', 'R'].forEach(function (sd) { if (d[sd]) for (var i = 0; i < 5; i++) tgt[sd][i] += (d.k === 'idle' ? d[sd][i] / G[i] - tgt[sd][i] : d[sd][i]) * w; });
      shrug += (d.shrug || 0) * w; lean += (d.k === 'talk' ? 0.03 : 0) * w;
      if (d.head) for (var h = 0; h < 3; h++) hd[h] += d.head[h] * w;
      if (d.scratch) scr = Math.max(scr, w);
      if (d.k === 'idle') fw[a.k] = Math.max(fw[a.k] || 0, w);
    });
    /* glide every joint toward its target instead of snapping */
    var kf = forced ? 1 : 1 - Math.exp(-dt * 4.5);
    ['L', 'R'].forEach(function (sd) { for (var i = 0; i < 5; i++) CUR[sd][i] += (tgt[sd][i] - CUR[sd][i]) * kf; });
    curLean += (lean - curLean) * kf; curShrug += (shrug - curShrug) * kf;
    for (var h = 0; h < 3; h++) headAdd[h] += (hd[h] - headAdd[h]) * kf;
    ['think', 'scratch'].forEach(function (k) { FW[k] = (FW[k] || 0) + ((fw[k] || 0) - (FW[k] || 0)) * kf; });
    twist(BN.Hip, axU, Math.sin(t * 0.45) * 0.045 * amp);
    twist(BN.Spine01, axL, (0.04 + 0.04 * talkAmt + curLean) * amp);
    twist(BN.Spine02, axU, Math.sin(t * 0.7) * 0.035 * amp * (0.5 + talkAmt));
    if (curShrug) { twist(BN.L_Clavicle, axF, curShrug * amp); twist(BN.R_Clavicle, axF, -curShrug * amp); }
    var R = CUR.R.map(function (v) { return v * amp; });
    if (scr && !reduce) { R[2] += Math.sin(t * 13) * 0.07 * scr; R[4] += Math.sin(t * 13 + 1) * 0.12 * scr; }   /* the scratch itself */
    arm('L', CUR.L.map(function (v) { return v * amp; }));
    arm('R', R);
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
    hop = Math.max(0, hop - dt * 2.2); nod = Math.max(0, nod - dt * 1.4); spin *= Math.pow(0.02, dt);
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
      for (var bi = 0; bi < BASE.length; bi++) BASE[bi][0].quaternion.copy(BASE[bi][1]);
      if (jawMesh && AV.jaw) jawMesh.morphTargetInfluences[0] = Math.min(1, lv * 1.1);
      if (jawMesh && blinkIdx > 0) {
        blinkT -= dt; if (blinkT <= 0) { blinkV = 1; blinkT = 2.2 + Math.random() * 3.2; }
        blinkV = hold ? 0.5 : Math.max(0, blinkV - dt * 7);
        jawMesh.morphTargetInfluences[blinkIdx] = blinkV > 0 ? 1 - Math.abs(blinkV - 0.5) * 2 : 0;
      }
      if (FM.length) {
        blinkT -= dt; if (blinkT <= 0) { blinkV = 1; blinkT = 2.2 + Math.random() * 3.2; }
        blinkV = hold ? 0.5 : Math.max(0, blinkV - dt * 7);
        arkitFace(talk, dt, blinkV > 0 ? 1 - Math.abs(blinkV - 0.5) * 2 : 0);
      }
      var amp = reduce ? 0.3 : 1;
      body(talk, dt);
      /* nod while talking, a slow look around otherwise, a bigger nod on each gesture and new tip */
      twist(head, axL, ((talk ? Math.sin(t * 2.2) * 0.035 : Math.sin(t * 0.8) * 0.02) + nod * 0.16 + headAdd[0]) * amp);
      twist(head, axU, (Math.sin(t * 0.45) * 0.09 - 0.12 + headAdd[1]) * amp);   /* glance a bit toward the camera */
      if (headAdd[2]) twist(head, axF, headAdd[2] * amp);
      if (EYES.length && !reduce) { root.updateMatrixWorld(true); aimEyes(); }
      root.position.y = bounce * 0.06;
      root.rotation.y = rootRotY + spin;
    }
    if (dbgCam) { var bn = BN[dbgCam[0]]; if (bn) { bn.getWorldPosition(pA); cam.position.set(pA.x + dbgCam[2], pA.y + 0.02, pA.z + dbgCam[1]); cam.lookAt(pA); } }
    else { cam.position.set(camX, camY + 0.06 * camD, camZ + camD); cam.lookAt(camX, camY, camZ); }
    r.render(sc, cam);
  }
  var hold = false, dbgCam = null;
  B.dbgCam = function (bone, d, x) { dbgCam = bone ? [bone, d || 0.4, x || 0] : null; };   /* testing: point the camera at one bone */
  B.poseTest = function (k) { forced = k || null; };
  B.tune = function (k, d) { ACT[k] = d; };   /* testing: try new values for a pose */   /* testing: hold one gesture at full strength */
  B.blinkNow = function (h) { blinkV = 1; blinkT = 3; hold = !!h; };   /* handy for testing: blinkNow(true) holds the eyes shut */
  document.addEventListener('dn:step', function () { if (!reduce) { hop = 1; nod = 1; } });
  fig.addEventListener('click', function () { if (!reduce) { hop = 1; spin = Math.PI * 2; } });
})();
