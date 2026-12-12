/* Builds window.BD (Barrow-style boss objects) for Hyjal Summit from window.HJ, with a generic pseudo-arena. Arena shapes are approximate. */
(function () {
  var H = window.HJ;
  var G = '#6bbf59', ICE = '#9fd8e8', GOLD = '#ffd36a', RED = '#e5655a', PUR = '#9b6bd6', ORG = '#f08a3c', WHT = '#cfe6ff';
  var R = function (r, col, t, swap, chk, ok, okt) { return { k: 'ring', r: r, col: col, t: t, swap: swap, chk: chk, ok: ok, okt: okt }; };
  var RAID = function (t, col) { return { k: 'raid', col: col, t: t }; };
  var T = function (t, col, swap) { return { k: 'tank', col: col || RED, t: t, swap: swap }; };
  var M = function (n, burst, t, col) { return { k: 'marks', n: n, r: burst, t: t, col: col || GOLD, chk: !!burst, okt: 'Clean: nobody else hit' }; };
  var P = function (n, col, t, r, chk) { return { k: 'pool', n: n, col: col, t: t, r: r, chk: chk, ok: [], okt: 'Clean: spread' }; };
  var C = function (L, t, col) { return { k: 'cone', L: L, t: t, col: col || ORG, okt: 'Only the tank hit' }; };
  var A = function (n, e, t, ic) { return { k: 'adds', n: n, e: e, t: t, col: GOLD, ic: ic }; };
  var DROP = function (n, col, t) { return { k: 'drop', n: n, col: col, t: t }; };
  var FALL = function (stay) { return { k: 'fall', stay: stay, col: '#fff', t: 'Starfall' }; };
  var PUSH = function (t) { return { k: 'push', col: WHT, t: t }; };
  var BEAR = function () { return { k: 'bear', col: '#6bd08a', t: "Heal Ala'ro" }; };
  var BEAM = function (at) { return { k: 'beam', at: at, col: '#ffd36a', t: 'Lunar Beam' }; };
  var RAGE = function (at) { return { k: 'rage', at: at, col: '#ffd36a', t: 'Lunar Rage' }; };
  var CYC = function () { return { k: 'cyc', col: '#9fd8e8', t: 'Cyclone', cast: 2000 }; };
  var CST = function (sp, ms, chan) { sp.cast = ms; sp.chan = chan; return sp; };
  var FOC = function (who, at, t, col) { return { k: 'focus', who: who, at: at, t: t, col: col || GOLD }; };
  var KITE = function () { return { k: 'kite', col: ORG, t: 'Druid of the Claw' }; };
  var TRAP = function () { return { k: 'trap', n: 3, col: '#7ee0ff', t: 'Freezing Arrow' }; };
  var MSHOT = function (stay) { return { k: 'mshot', stay: stay, col: '#ffb060', t: 'Multi-Shot', cast: 4200, chan: true }; };
  var WIND = function (ok) { return { k: 'wind', ok: ok, col: '#cfe6ff', t: 'Howling Wind' }; };
  var BIRD = function () { return { k: 'bird', col: '#cfe6ff', t: 'Bird' }; };
  var PK = function (n, col, t, r) { var o = P(n, col, t, r); o.keep = true; return o; };
  var SDOWN = function () { return { k: 'sdown', col: '#8fd3ff', t: 'Shield down' }; };
  var PULL = function (r, t, col) { return { k: 'pull', r: r, t: t, col: col }; };
  var L = function (n, t, col) { return { k: 'line', n: n, t: t, col: col || PUR }; };
  var FEAR = function (t) { return { k: 'fear', t: t, col: RED }; };
  var TXT = function (t, col) { return { k: 'txt', t: t, col: col || GOLD }; };
  function ring(id, yd, label, col) { return { id: id, r: yd * 6, col: col || 'rgba(255,255,255,.75)', fill: 'rgba(255,255,255,.12)', hot: ORG, hotFill: 'rgba(240,138,60,.22)', label: label }; }
  var AR = {
   bandalar: { specs: [A(5, '🌳', 'Treants', 'ability_druid_forceofnature'), M(2, 0, 'Rooted', G), R(6, G, 'Thorns Aura'), C(26, 'Wild Slash'), M(3, 10, "Heaven's Wrath", GOLD)],
    rings: [ring('r10', 10, '10 yd')],
    steps: [
     { n: 'Treants', t: 'Main tank holds Bandalar away from the raid. Off-tank grabs each Treant wave. Kill them fast.', fx: [[0, 0]], active: [0] },
     { n: 'Slash \u2716', t: 'WRONG: the raid stands in front of him. Wild Slash hits everyone.', m: 'f', fx: [[3, 0]], active: [3] },
     { n: 'Slash \u2714', t: 'RIGHT: tank faces him away. Everyone else stays behind or beside him. Only the tank is hit.', fx: [[3, 0]], active: [3] },
     { n: 'Roots', t: 'Roots land on players. Dispel them before they run for the edge. Melee: Thorns hurts, so heal up.', fx: [[1, 0], [2, 1500]], active: [1, 2] },
     { n: 'Wrath \u2716', t: "WRONG: stacked up. Three marked players explode within 10 yds and hit everyone nearby.", rings: { r10: 1 }, fx: [[4, 0]], active: [4] },
     { n: 'Wrath \u2714', t: "RIGHT: marked players run clear of the raid. Spread so nobody else is within 10 yds.", m: 's', rings: { r10: 1 }, fx: [[4, 0]], active: [4] }] },

   gloomlurker: { specs: [R(8, '#9fc5a8', 'Renewing Fog +10%/s'), R(30, RED, 'Gruesome Wail', false, true, ['tank', 'melee'], 'Only melee hit'), T('Mournful Blow'), RAID('Unnerving Mist', '#9fc5a8'), A(3, '👻', 'Horrors'), RAID('Writhing Agony', G)],
    rings: [ring('r30', 30, '30 yd')],
    steps: [
     { n: 'Wail \u2716', t: 'WRONG: healers and ranged inside 30 yds. Gruesome Wail hits them for about 1,874.', rings: { r30: 1 }, fx: [[1, 0]], active: [1] },
     { n: 'Wail \u2714', t: 'RIGHT: healers and ranged stay 30+ yds out. Only melee and the tank take it. Stay in the water.', m: 'x', rings: { r30: 1 }, fx: [[1, 0], [2, 1800]], active: [1, 2] },
     { n: 'Adds', t: 'Off-tank holds the Foglurker add away. Kill the Mist-Forgotten Horrors fast.', fx: [[4, 0], [3, 1500]], active: [4, 3] },
     { n: 'Fog', t: 'If his health climbs, the tank drags him out of the fog.', fx: [[0, 0], [5, 1500]], active: [0, 5] }] },

   gharalis: { specs: [T('Vicious Bite', RED, true), P(3, G, 'Miasma', 5), PK(2, '#8bc34a', 'Rotting Spit', 5), RAID('Boiling Scream', ORG), TXT('+20% damage taken: BURN', ORG), TXT('PURGE the shield', GOLD), TXT('Pearls to pedestals', GOLD)],
    steps: [
     { n: 'Body phase', t: 'Swap tanks on Vicious Bite (20s bleed). Step out of Rotting Spit pools.', fx: [[0, 0], [2, 1800]], active: [0, 2] },
     { n: 'Miasma', t: 'Jump in the water to wash off Reeking Miasma. Heal through Boiling Scream.', fx: [[1, 0], [3, 1700]], active: [1, 3] },
     { n: 'Burn', t: 'Unstable Possession: she takes 20% more damage. Cooldowns now.', fx: [[4, 0]], active: [4] },
     { n: 'Ghost phase', t: 'Body falls: Kathris\'s ghost rises. Off-tank picks her up. Body returns, then ghost again. Ends at 40% when she escapes.', fx: [], active: [] }] },
   kathris: { specs: [TXT('INTERRUPT Shriek', GOLD), T('Shrouding Bolt', PUR, true), M(1, 0, 'Soul Rip', PUR), A(4, '👻', 'Souls'), RAID('Malady', PUR), FEAR('Fear')],
    steps: [
     { n: 'Interrupt', t: 'Interrupt every Shriek (it silences casting for 6s). Swap tanks on each Shrouding Bolt.', fx: [[0, 0], [1, 1600]], active: [0, 1] },
     { n: 'Souls', t: 'Marked players lead their souls aside. The raid stuns and kills them. Stun the souls and kill them before they reach her.', fx: [[3, 0], [2, 1700]], active: [3, 2] },
     { n: 'Fear', t: 'Aura of Fear: use Fear Ward or Tremor Totem. Souls reaching her trigger Malady.', fx: [[5, 0], [4, 1600]], active: [5, 4] }] },
   decay: { specs: [CST(R(40, '#8bc34a', 'Breath of Decay', true, true, ['tank', 'melee'], 'Only melee hit: top up first'), 3000), PK(2, '#c9a14a', 'Mycosis', 5), PK(2, '#c9a14a', 'Spore Explosion', 8), RAID('Putrefaction', '#8a6d3b')],
    rings: [ring('r40', 40, '40 yd')],
    steps: [
     { n: 'Breath \u2716', t: 'WRONG: healers and ranged inside 40 yds. Breath of Decay hits them (about 3,749 Nature).', rings: { r40: 1 }, fx: [[0, 0]], active: [0] },
     { n: 'Breath \u2714', t: 'RIGHT: ranged and healers stay outside 40 yds. Melee top up before the 3s cast ends. Swap tanks after each Breath.', m: 'x', rings: { r40: 1 }, fx: [[0, 0]], active: [0] },
     { n: 'Fungus', t: 'Dispel Mycosis at the edge of clean ground. Step away from fungi and Spore Explosion.', m: 's', fx: [[1, 0], [2, 1700]], active: [1, 2] },
     { n: 'Putrefaction', t: 'Move to clean ground. Save cooldowns for the last third.', fx: [[3, 0]], active: [3] }] },

   battalion: { specs: [M(1, 0, 'Fel Kindling: dispel', G), M(1, 0, 'Chaos Brand: run aside', ORG), CST(C(30, 'Boulder Toss', '#b08d5a'), 2000), PK(2, PUR, 'Arcane Bloom', 10), TXT('Break the shield', GOLD), L(2, 'Time-Lost Arrow', GOLD), A(4, '🪖', 'Troops')],
    steps: [
     { n: 'Vaelorian', t: 'First commander (hands over around 45%). Dispel Fel Kindling. Carry Chaos Brand fire aside.', fx: [[6, 0], [0, 1500], [1, 2600]], active: [6, 0, 1] },
     { n: 'Boulder \u2716', t: 'WRONG: raid in front of Basaltus. Boulder Toss can one-shot whoever it hits.', m: 'f', fx: [[2, 0]], active: [2] },
     { n: 'Boulder \u2714', t: 'RIGHT: tank turns Basaltus away. Nobody stands in front. Only the tank takes it (about 40% handover).', fx: [[2, 0]], active: [2] },
     { n: 'Astraea', t: 'Run out of Arcane Bloom. Break Prismatic Aegis.', m: 's', fx: [[3, 0], [4, 1700]], active: [3, 4] },
     { n: 'Vaelorian back', t: 'Taunt Vaelorian when he returns. Watch Time-Lost Arrow targets.', fx: [[5, 0]], active: [5] }] },

   sylvestris: { specs: [TXT("Elune's Grace: -99%", WHT), CST(T('Charged Shot', GOLD), 4000), L(3, 'Ricochet', GOLD), PK(4, PUR, 'Rain of Arrows', 8), R(10, ICE, 'Storm Leap')],
    steps: [
     { n: 'Elune\'s Grace', t: "Hit whichever of the two is NOT shielded (-99%). They share one health pool.", fx: [[0, 0]], active: [0] },
     { n: 'Charged Shot', t: 'Tank cooldown on Charged Shot. Spread for Ricochet.', fx: [[1, 0], [2, 1600]], active: [1, 2] },
     { n: 'Arrows and Leap', t: 'Stay out of Rain of Arrows. Spread for Storm Leap (10 yds).', fx: [[3, 0], [4, 1700]], active: [3, 4] }] },
   anara: { specs: [DROP(2, '#bfe3ff', 'Lunar Mark'), DROP(2, '#b58cf0', 'Umbral Mark'), PUSH('Lunar Cascade'), FALL(false), PULL(35, 'SINGULARITY: RUN', PUR), TXT('Absorbs physical only', WHT), FALL(true)],
    gmodes: { a1: { melee: [72, 108], heal: [92, 138], range: [58, 152] }, a2: { melee: [4, 108], heal: [24, 138], range: [-10, 152] }, a3: { melee: [-38, 108], heal: [-18, 138], range: [-52, 152] }, a4: { melee: [-106, 108], heal: [-86, 138], range: [-120, 152] } },
    tl: (function () {
      var W = function (sp, sy) { sp.sy = sy; return sp; }, MS = [['mark', 'Running to the ramp!', 100], ['heal', 'In position. Dispelling! Got you bro!', 2000]];
      return {
        dur: 92, markers: [
          { n: 'Umbral Mark', at: 0, t: 'Marked: run to the edge, first at the ramp. Dispel only once they are there. Each star goes one spot counter-clockwise.' },
          { n: 'Starfall', at: 22, t: 'Starfall lands on the spot you were in. Melee stack and ranged stack move together. Stars stay.' },
          { n: 'Cascade', at: 40, t: 'Lunar Cascade pushes everyone back. After the third push: phase 2.' },
          { n: 'Lunar Mark', at: 50, t: 'Phase 2: Lunar Mark. Same plan. Old stars stay. New stars keep going counter-clockwise.' },
          { n: 'Singularity', at: 78, t: 'Run the moment it starts. Anyone pulled in dies.' }],
        phases: [{ from: 0, gm: 'a1' }, { from: 14, gm: 'a2' }, { from: 36, gm: 'a3' }, { from: 74, gm: 'a4' }],
        events: [
          { t: 3, fx: W(DROP(2, '#b58cf0', 'Umbral Mark'), MS) },
          { t: 12, fx: W(DROP(2, '#b58cf0', 'Umbral Mark'), MS) },
          { t: 22, fx: W(FALL(false), [['melee', 'Moving together!', 900], ['range', 'Moving together!', 900]]) },
          { t: 40, fx: PUSH('Lunar Cascade') }, { t: 42, fx: PUSH('Lunar Cascade') }, { t: 44, fx: PUSH('Lunar Cascade') },
          { t: 46, say: ['heal', 'Raid heals!'] },
          { t: 51, fx: W(DROP(2, '#bfe3ff', 'Lunar Mark'), MS) },
          { t: 61, fx: W(DROP(2, '#bfe3ff', 'Lunar Mark'), MS) },
          { t: 68, fx: W(FALL(false), [['melee', 'Moving together!', 900], ['range', 'Moving together!', 900]]) },
          { t: 79, fx: W(PULL(35, 'SINGULARITY: RUN', PUR), [['range', 'RUN!', 300], ['melee', 'RUN!', 350], ['heal', 'RUN!', 400]]) }]
      };
    })(),
    steps: [
     { n: 'Umbral Mark', t: 'Marked: run to the edge, first at the ramp. Dispel only once they are there. Each star goes one spot counter-clockwise.', gm: 'a1', fx: [[1, 0]], active: [1], dur: 9000 },
     { n: 'Starfall \u2716', t: 'WRONG: standing still. Starfall lands on the spot you were in. Stars stay.', gm: 'a2', fx: [[6, 0]], active: [3], dur: 5000 },
     { n: 'Starfall \u2714', t: 'RIGHT: melee stack and ranged stack move together. Starfall hits empty ground.', gm: 'a2', fx: [[3, 0]], active: [3], dur: 5000 },
     { n: 'Cascade', t: 'Lunar Cascade pushes everyone back. After the third push: phase 2.', gm: 'a3', fx: [[2, 0], [2, 2000], [2, 4000]], active: [2], dur: 7000 },
     { n: 'Lunar Mark', t: 'Phase 2: Lunar Mark. Same plan. Old stars stay. New stars keep going counter-clockwise.', gm: 'a3', fx: [[0, 0]], active: [0], dur: 9000 },
     { n: 'Singularity', t: 'Run the moment it starts. Anyone pulled in dies.', gm: 'a4', fx: [[4, 0]], active: [4] }] },

   minderel: { specs: [R(8, '#7ee0ff', 'Frozen +25% Fire'), M(2, 0, 'Moonfire', WHT), BEAR(), M(1, 0, 'Enfeeble: remove 10s', '#a07a50'), CYC(), BEAM([200, 142]), RAGE([400, 142]), T('Faerie Fire', ORG, true),
      FOC('tank', [[170, 178], [420, 110], [385, 180]], 'Tank', G), TXT('2 Huntresses: tank apart', PUR), FOC('range', [[118, 208], [492, 226]], 'Kill it', '#7ee0ff'), KITE(), SDOWN()],
    gmodes: { m0: { melee: [150, 95], heal: [-135, 105], range: [100, 120] }, m1: { melee: [90, 88], heal: [90, 128], range: [90, 152] }, m2: { melee: [100, 60], heal: [90, 115], range: [60, 135] } },
    mobs: [{ id: 'hunt1', e: '\uD83C\uDFF9', col: PUR, size: 15 }, { id: 'hunt2', e: '\uD83C\uDFF9', col: PUR, size: 15 }].concat([1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return { id: 'sn' + n, e: '\uD83C\uDF3F', col: G, size: 10 }; }), [{ id: 'ice1', e: '\uD83C\uDFF9', col: '#7ee0ff', size: 13 }, { id: 'ice2', e: '\uD83C\uDFF9', col: '#7ee0ff', size: 13 }]),
    tl: (function () {
      var W = function (sp, sy) { sp.sy = sy; return sp; };
      var TK = [[238, 138], [362, 138]];
      var sentSy = function (a, b2) { return [['tank', a, 300], ['otank', b2, 800]]; };
      var MKR = [
       { n: 'Pull', at: 0, t: 'Healers heal the bear all fight. Minderel is immune until it is full. One huntress each side, tanked apart.' },
       { n: 'Sentinels', at: 6, t: 'Sentinels keep spawning. The tank nearest each wave picks them up.' },
       { n: 'Beam', at: 9, t: 'Lunar Beam: melee and tanks run out. Lunar Rage: everyone runs from the huntress.' },
       { n: 'Druid', at: 16, t: 'Druid of the Claw cannot be tanked. A hunter kites it through the huntresses. Stun it. Ranged kill the mob on the ice.' },
       { n: 'Huntresses down', at: 32, t: 'Huntresses do not respawn. More Sentinels and a second Druid still come while the bear heals.' },
       { n: 'Shield', at: 60, t: 'Bear full. The shield drops and the adds stop. Minderel is targetable.' },
       { n: 'Boss', at: 62, t: 'Cyclone goes where he faces. Swap tanks on Faerie Fire. Heal Moonfire. Then Crystallize: burn.' }];
      return {
        dur: 88, speed: 1, markers: MKR, shieldEnd: 60, healEnd: 60,
        prog: [[0, 5], [16, 30], [34, 52], [56, 90], [60, 100]],
        phases: [{ from: 0, gm: 'm1', tk: TK }, { from: 60, gm: 'm2' }],
        mobs: [
          { id: 'hunt1', pos: [200, 142], from: 1.5, to: 32 }, { id: 'hunt2', pos: [400, 142], from: 1.5, to: 36 },
          { id: 'sn1', pos: [170, 178], from: 6, to: 15 }, { id: 'sn2', pos: [215, 186], from: 6, to: 15 },
          { id: 'sn3', pos: [420, 110], from: 14, to: 23 }, { id: 'sn4', pos: [385, 180], from: 14, to: 23 },
          { id: 'sn5', pos: [160, 120], from: 24, to: 33 }, { id: 'sn6', pos: [230, 185], from: 24, to: 33 }, { id: 'sn7', pos: [410, 150], from: 24, to: 33 },
          { id: 'sn8', pos: [175, 150], from: 36, to: 45 }, { id: 'sn9', pos: [395, 120], from: 36, to: 45 },
          { id: 'ice1', pos: [118, 208], from: 12, to: 20 }, { id: 'ice2', pos: [492, 226], from: 30, to: 39 }],
        kite: [[16, 34], [42, 56]],
        kiteSpec: W(KITE(), [['range', 'Distracting Shot! Kiting!', 300], ['melee', 'Stun the bear!', 1500]]),
        events: [
          { t: 2, say: ['tank', 'Got the first Huntress!'] }, { t: 2.8, say: ['otank', 'Got the second!'] }, { t: 4, say: ['heal', "Healing Ala'ro!"] },
          { t: 6.5, fx: W(FOC('tank', [[170, 178], [215, 186]], 'Tank', G), sentSy('Got the Sentinels!', 'Got these ones!')) },
          { t: 9, fx: W(BEAM([200, 142]), [['melee', 'Beam! Running out!', 500], ['tank', 'Moving out!', 600]]) },
          { t: 12.5, fx: W(FOC('range', [[118, 208]], 'Kill it', '#7ee0ff'), [['range', 'Killing the ice mob!', 300]]) },
          { t: 14.5, fx: W(FOC('tank', [[420, 110], [385, 180]], 'Tank', G), sentSy('More Sentinels!', 'Got these!')) },
          { t: 18, fx: W(RAGE([400, 142]), [['range', 'Running from the huntress!', 400], ['melee', 'Running!', 450]]) },
          { t: 22, fx: W(BEAM([400, 142]), [['melee', 'Beam! Running out!', 500], ['tank', 'Moving out!', 600]]) },
          { t: 24.5, fx: W(FOC('tank', [[160, 120], [230, 185], [410, 150]], 'Tank', G), sentSy('Sentinels again!', 'Got them!')) },
          { t: 28, fx: W(RAGE([200, 142]), [['range', 'Running from the huntress!', 400], ['melee', 'Running!', 450]]) },
          { t: 30.5, fx: W(FOC('range', [[492, 226]], 'Kill it', '#7ee0ff'), [['range', 'Ice mob on the right!', 300]]) },
          { t: 32.2, say: ['melee', 'Huntress down!'] }, { t: 36.4, say: ['tank', 'Huntresses dead!'] },
          { t: 36.5, fx: W(FOC('tank', [[175, 150], [395, 120]], 'Tank', G), sentSy('Last Sentinels!', 'Got them!')) },
          { t: 58, say: ['heal', 'Almost there!'] },
          { t: 60, fx: W(SDOWN(), [['heal', 'Bear is full!', 100]]) },
          { t: 62.5, fx: W(CYC(), [['mark', 'Dodging Cyclone!', 100]]) },
          { t: 67, fx: T('Faerie Fire', ORG, true) },
          { t: 69, fx: W(M(2, 0, 'Moonfire', WHT), [['mark', 'Moonfire on me!', 100], ['heal', 'Got you bro!', 1200]]) },
          { t: 72.5, fx: W(M(1, 0, 'Enfeeble: remove 10s', '#a07a50'), [['mark', 'Enfeebled! Remove it please!', 100], ['heal', 'Got you bro!', 1200]]) },
          { t: 76, fx: W(CYC(), [['mark', 'Dodging Cyclone!', 100]]) },
          { t: 79, fx: W(R(8, '#7ee0ff', 'Frozen +25% Fire'), [['melee', 'Burn! Cooldowns!', 200], ['range', 'Fire! Cooldowns!', 300]]) }]
      };
    })(),
    steps: [{ n: 'Pull', t: '' }] },

   stillwind: { specs: [TRAP(), MSHOT(false), WIND(true), T('Pierce Armor -75%', RED, true), M(2, 0, 'Serrated Barb', RED), RAID('Biting Chill', ICE), MSHOT(true), WIND(false), BIRD()],
    gmodes: { b1: { melee: [90, 55], heal: [110, 120], range: [70, 85] }, bx: { melee: [90, 55], heal: [110, 125], range: [75, 190] }, wn: { melee: [-90, 60], heal: [-90, 105], range: [-75, 80] } },
    puddles: [[210, 100, 22], [390, 90, 22], [250, 225, 22], [350, 235, 22], [170, 165, 22], [440, 175, 22], [300, 300, 22], [240, 45, 22], [380, 310, 22], [480, 120, 22], [140, 230, 22], [470, 260, 22]],
    pudStyle: { fill: 'rgba(126,224,255,.22)', stroke: '#7ee0ff' },
    tl: (function () {
      var W = function (sp, sy) { sp.sy = sy; return sp; };
      return {
        dur: 84, pud: true, markers: [
          { n: 'Traps', at: 0, t: 'Freezing Arrow drops traps. Touch one and you freeze. Traps stay all fight.' },
          { n: 'Shot', at: 9, t: 'Stand close to the boss. Ranged run THROUGH him to leave the Multi-Shot cone.' },
          { n: 'Wind', at: 24, t: 'Howling Wind: run NORTH against it. The big push comes after.' },
          { n: 'Bird', at: 42, t: 'A bird spawns and shoves everyone back. Stay off the edge.' },
          { n: 'Barb', at: 66, t: 'Serrated Barb bleeds random players. Swap tanks on Pierce Armor.' }],
        phases: [{ from: 0, gm: 'b1', pud: true }, { from: 24, gm: 'wn' }, { from: 34, gm: 'b1' }, { from: 58, gm: 'wn' }, { from: 68, gm: 'b1' }],
        events: [
          { t: 2, fx: W(TRAP(), [['mark', 'Trap! Walking away!', 100]]) },
          { t: 10, fx: W(MSHOT(false), [['range', 'Running through the boss!', 900], ['melee', 'Sidestepping!', 1000]]) },
          { t: 17, fx: T('Pierce Armor -75%', RED, true) },
          { t: 20, fx: W(M(2, 0, 'Serrated Barb', RED), [['mark', 'Barb! Heal me!', 100], ['heal', 'Got you bro!', 900]]) },
          { t: 25, fx: W(WIND(true), [['range', 'Running against the wind!', 300], ['melee', 'Running north!', 400], ['heal', 'Running north!', 500]]) },
          { t: 35, fx: W(TRAP(), [['mark', 'Trap! Walking away!', 100]]) },
          { t: 42, fx: BIRD() },
          { t: 49, fx: W(MSHOT(false), [['range', 'Running through the boss!', 900], ['melee', 'Sidestepping!', 1000]]) },
          { t: 53, fx: W(RAID('Biting Chill', ICE), [['heal', 'Raid heals!', 300]]) },
          { t: 59, fx: W(WIND(true), [['range', 'Running against the wind!', 300], ['melee', 'Running north!', 400], ['heal', 'Running north!', 500]]) },
          { t: 68, fx: W(M(2, 0, 'Serrated Barb', RED), [['mark', 'Barb! Heal me!', 100], ['heal', 'Got you bro!', 900]]) },
          { t: 72, fx: T('Pierce Armor -75%', RED, true) },
          { t: 76, fx: W(TRAP(), [['mark', 'Trap! Walking away!', 100]]) }]
      };
    })(),
    steps: [
     { n: 'Traps', t: 'Freezing Arrow drops traps. Touch one and you freeze. Traps stay all fight.', gm: 'b1', pud: true, fx: [[0, 0]], active: [0], dur: 6500 },
     { n: 'Shot \u2716', t: 'WRONG: standing in the Multi-Shot cone. It is wide at range.', gm: 'bx', pud: true, fx: [[6, 0]], active: [1], dur: 6500 },
     { n: 'Shot \u2714', t: 'RIGHT: stand close. Ranged run THROUGH the boss to leave the cone.', gm: 'b1', pud: true, fx: [[1, 0]], active: [1], dur: 6500 },
     { n: 'Wind \u2716', t: 'WRONG: standing still. The wind blows you off the cliff.', gm: 'b1', pud: true, fx: [[7, 0]], active: [2], dur: 7000 },
     { n: 'Wind \u2714', t: 'RIGHT: run NORTH against the wind. The big push comes after.', gm: 'wn', pud: true, fx: [[2, 0]], active: [2], dur: 7000 },
     { n: 'Bird', t: 'A bird spawns and shoves everyone back. Stay off the edge.', gm: 'b1', pud: true, fx: [[8, 0]], active: [], dur: 5000 },
     { n: 'Barb', t: 'Serrated Barb bleeds random players. Swap tanks on Pierce Armor.', gm: 'b1', pud: true, fx: [[4, 0], [3, 1800], [5, 3200]], active: [4, 3, 5] }] },

   council: { specs: [TXT('+15% damage (druids close)', WHT), TXT('-5% damage taken (close)', G), PK(2, ICE, 'Hurricane', 10), TXT('INTERRUPT Tranquility', GOLD), TXT('Switch off Barkskin', G), M(1, 0, 'Enfeeble: remove 10s', '#a07a50'), RAID('Bloom: cure it', G)],
    rings: [ring('r20', 20, '20 yd')],
    mobs: [{ id: 'm1', e: '🌲', col: G, size: 15 }, { id: 'm2', e: '🌲', col: G, size: 15 }, { id: 'm3', e: '🌲', col: G, size: 15 }],
    steps: [
     { n: 'Spread them', t: 'Four druids, one health pool. Keep them 20+ yds apart so they do not share buffs.', rings: { r20: 1 }, mobs: { m1: [110, 60], m2: [490, 60], m3: [300, 300] }, fx: [[0, 0], [1, 1500]], active: [0, 1] },
     { n: 'Hurricane', t: 'Run out of Hurricanes. Cleave the Treants.', mobs: { m1: [110, 60], m2: [490, 60], m3: [300, 300] }, fx: [[2, 0], [5, 1700]], active: [2, 5] },
     { n: 'Interrupts', t: 'Interrupt Tranquility. Switch off Barkskin.', mobs: { m1: [110, 60], m2: [490, 60], m3: [300, 300] }, fx: [[3, 0], [4, 1500]], active: [3, 4] },
     { n: 'Curses', t: 'Remove Enfeeble within 10s. Cure Bloom on sight. Melee druid\'s tank saves cooldowns for Berserk.', mobs: { m1: [110, 60], m2: [490, 60], m3: [300, 300] }, fx: [[6, 0]], active: [6] }] },
   nythus: { specs: [RAID('Unstable Dream +15% dmg taken', '#7be0a0'), RAID('Dream ends', RED), R(10, GOLD, 'STUNNED: BURN'), M(2, 0, 'Brambles', G), L(3, 'Emerald Lightning', '#7be0a0'), RAID('Rootbound Agony', G), T('Breath', '#7be0a0', true)],
    steps: [
     { n: 'Breath', t: 'Swap tanks every 2 breath stacks. Spread for Emerald Lightning chains.', fx: [[6, 0], [4, 1700]], active: [6, 4] },
     { n: 'Brambles', t: 'Kill or stun Crushing Brambles fast. A finished one kills its player.', fx: [[3, 0], [5, 1600]], active: [3, 5] },
     { n: 'Dream', t: 'Unstable Dream: big mana regen, extra haste, more damage taken. Heal big. Spend mana freely.', fx: [[0, 0], [1, 2200]], active: [0, 1] },
     { n: 'Waking', t: 'Dreamless Waking stuns him and doubles his damage taken. Every cooldown.', fx: [[2, 0]], active: [2] }] },
   wildking: { specs: [A(2, '🌟', 'Wild Spirit'), PK(2, PUR, 'Assimilation', 8), RAID('Dreamfall', '#7be0a0'), T('Dire Laceration', RED, true), FEAR('Dreadful Screech'), M(5, 0, 'Silken Tomb', '#ddd'), TXT('Convoke + Assimilation + Dreamfall', GOLD)],
    steps: [
     { n: 'Forms', t: 'Spider (Silken Tombs on about 5 players), Thunder Lizard (charges), raven (fear). Tremor Totem helps.', fx: [[5, 0], [4, 1700]], active: [5, 4] },
     { n: 'Spirits', t: 'Wild Spirits chase players and explode within about 20 yds if they arrive. Lead them through the boss.', fx: [[0, 0], [0, 2000]], active: [0] },
     { n: 'Wild Form', t: 'At about 45%. Keep him out of Assimilation pools (they heal him). Tank away from the raid for Chain Lightning.', fx: [[1, 0], [2, 1500]], active: [1, 2] },
     { n: 'Crown', t: 'Crown of the Heavens keeps it all running. Save mana, fear tools and cooldowns. Swap tanks on Dire Laceration.', fx: [[6, 0], [3, 1700]], active: [6, 3] }] }
  };

  /* chat-bubble callouts: [who, text, delay ms]; who = tank, otank, heal, melee, range, mark (the targeted players) */
  var SY = {
   bandalar: { 0: [['otank', 'Grabbing the Treants!', 500], ['melee', 'Killing Treants!', 900]], 1: [['mark', 'Rooted! Dispel me please!', 100], ['heal', 'Got you bro!', 1400]], 2: [['melee', 'Ow, Thorns! Heal me!', 300]], 4: [['mark', "Heaven's Wrath on me!", 100]] },
   gloomlurker: { 0: [['tank', 'Staying in the water!', 600]], 2: [['otank', 'Taunting after the knockback!', 700]], 4: [['otank', 'Got the Foglurker!', 500], ['range', 'Killing the Horrors!', 900]] },
   gharalis: { 0: [['heal', 'Got you bro!', 1000]], 1: [['mark', 'Miasma! Jumping in the water!', 100]], 2: [['mark', 'Spit on me! Moving!', 100]], 3: [['heal', 'Raid heals!', 300]], 4: [['melee', 'Cooldowns!', 200], ['range', 'Cooldowns!', 300]] },
   kathris: { 0: [['melee', 'Interrupting Shriek!', 200]], 1: [['heal', 'Got you bro!', 1000]], 2: [['mark', 'Soul Rip! Running out!', 100]], 3: [['range', 'Killing the souls!', 500], ['melee', 'Stunning the souls!', 800]], 4: [['heal', 'Raid heals!', 300]], 5: [['heal', 'Fear Ward up!', 200]] },
   decay: { 0: [['heal', 'Topping off the melee!', 100]], 1: [['mark', 'Mycosis! Dispel at the edge', 100], ['heal', 'Got you bro!', 1500]], 2: [['mark', 'Spore! Moving out', 100]], 3: [['melee', 'Moving to clean ground!', 300], ['range', 'Moving to clean ground!', 400]] },
   battalion: { 0: [['mark', 'Fel Kindling! Dispel me!', 100], ['heal', 'Got you bro!', 1400]], 1: [['mark', 'Chaos Brand! Carrying it aside', 100]], 3: [['mark', 'Running out of the Bloom!', 100]], 4: [['range', 'Breaking the shield!', 300], ['melee', 'Breaking the shield!', 400]], 5: [['mark', 'Arrow on me!', 100], ['heal', 'Got you bro!', 1000]], 6: [['otank', 'Taunting the soldiers!', 500]] },
   sylvestris: { 0: [['range', 'Switching targets!', 200], ['melee', 'Switching targets!', 300]], 1: [['tank', 'Defensive up!', 100], ['heal', 'Got you bro!', 900]], 2: [['mark', 'Ricochet! Staying spread', 100]], 3: [['mark', 'Moving out of the arrows!', 100]], 4: [['range', 'Spreading out!', 300]] },
   anara: { 0: [['mark', 'Lunar Mark! Running to the ramp', 100], ['heal', 'In position. Dispelling! Got you bro!', 2000]], 1: [['mark', 'Umbral Mark! Running to the ramp', 100], ['heal', 'In position. Dispelling! Got you bro!', 2000]], 2: [['heal', 'Raid heals!', 400]], 3: [['melee', 'Moving together!', 900], ['range', 'Moving together!', 900]], 4: [['range', 'RUN!', 300], ['melee', 'RUN!', 350], ['heal', 'RUN!', 400]], 6: [['melee', 'Ow! I stood still!', 2200]] },
   minderel: { 0: [['melee', 'Burn! Cooldowns!', 200], ['range', 'Fire! Cooldowns!', 300]], 1: [['mark', 'Moonfire on me!', 100], ['heal', 'Got you bro!', 1200]], 2: [['heal', "Healing Ala'ro!", 100], ['range', 'Killing the adds!', 900]], 3: [['mark', 'Enfeebled! Remove it please!', 100], ['heal', 'Got you bro!', 1200]], 4: [['mark', 'Dodging Cyclone!', 100]], 5: [['melee', 'Beam! Running out!', 500], ['tank', 'Moving out!', 600]], 6: [['range', 'Running from the huntress!', 400], ['melee', 'Running!', 450], ['heal', 'Running!', 500]], 7: [], 8: [['tank', 'Got the Sentinels!', 300], ['otank', 'Got these ones!', 800]], 9: [['tank', 'Got the first Huntress!', 400], ['otank', 'Got the second!', 800]], 12: [['heal', 'Bear is full!', 100]], 10: [['range', 'Killing the ice mob!', 300]], 11: [['range', 'Distracting Shot! Kiting!', 300], ['melee', 'Stun the bear!', 1500]] },
   stillwind: { 0: [['mark', 'Trap! Walking away!', 100]], 1: [['range', 'Running through the boss!', 900], ['melee', 'Sidestepping!', 1000]], 2: [['range', 'Running against the wind!', 300], ['melee', 'Running north!', 400], ['heal', 'Running north!', 500]], 3: [['heal', 'Got you bro!', 1000]], 4: [['mark', 'Barb! Heal me!', 100], ['heal', 'Got you bro!', 900]], 5: [['heal', 'Raid heals!', 300]], 6: [['range', 'Ow! Multi-Shot!', 3800]], 7: [['range', 'Falling off!', 2600]], 8: [['melee', 'Pushed back!', 1700]] },
   council: { 0: [['tank', 'Keeping the druids apart!', 300]], 2: [['mark', 'Running out of Hurricane!', 100]], 3: [['melee', 'Interrupted Tranquility!', 300]], 4: [['range', 'Barkskin off!', 300]], 5: [['mark', 'Enfeeble on me! Dispel please', 100], ['heal', 'Got you bro!', 1000]], 6: [['heal', 'Curing Bloom!', 300]] },
   nythus: { 0: [['heal', 'Healing big!', 200], ['range', 'Burning!', 400]], 1: [['heal', 'Spending mana freely!', 200], ['range', 'Burning!', 300]], 2: [['melee', 'Every cooldown!', 200], ['range', 'Every cooldown!', 300]], 3: [['mark', 'Brambles! Stun it please!', 100], ['melee', 'Killing the bramble!', 1000]], 4: [['mark', 'Lightning on me! Spread!', 100]], 5: [['heal', 'Raid heals!', 300]], 6: [['heal', 'Got you bro!', 1200]] },
   wildking: { 0: [['range', 'Leading the spirit through him!', 600]], 1: [['mark', 'Not standing in the pool!', 100]], 2: [['heal', 'Raid heals!', 300]], 3: [['heal', 'Got you bro!', 1200]], 4: [['melee', 'Tremor Totem down!', 400]], 5: [['mark', 'Webbed! Free me!', 100], ['melee', 'Breaking you out!', 1300]], 6: [['range', 'Cooldowns!', 300], ['heal', 'Cooldowns!', 400]] }
  };
  Object.keys(SY).forEach(function (id) { Object.keys(SY[id]).forEach(function (i) { if (AR[id].specs[i]) AR[id].specs[i].sy = SY[id][i]; }); });
  var UNITS = [
   { k: 'tank', a: 90, r: 38 }, { k: 'tank', a: 50, r: 85 },
   { k: 'heal', a: 160, r: 110 }, { k: 'heal', a: 20, r: 110 }, { k: 'heal', a: 125, r: 125 }, { k: 'heal', a: 55, r: 125 },
   { k: 'melee', a: 140, r: 60 }, { k: 'melee', a: 40, r: 60 }, { k: 'melee', a: 112, r: 72 }, { k: 'melee', a: 68, r: 72 }, { k: 'melee', a: 90, r: 80 }, { k: 'melee', a: 170, r: 70 },
   { k: 'range', a: 195, r: 140 }, { k: 'range', a: -15, r: 140 }, { k: 'range', a: 120, r: 150 }, { k: 'range', a: 60, r: 150 }, { k: 'range', a: 90, r: 158 }, { k: 'range', a: 150, r: 150 }, { k: 'range', a: 30, r: 150 }, { k: 'range', a: 180, r: 120 }
  ];
  var wingCol = { R: '#2f4f3a', U: '#2f4a55', V: '#4f3f2a', S: '#3a3a5c' };
  var D = { order: H.order, bosses: {}, overview: H.overview, entrances: H.entrances, locked: [], door: [] };
  var ICN = {"Force of Nature":"spell_nature_naturesblessing","Entangling Roots":"spell_nature_stranglevines","Thorns Aura":"spell_nature_thorns","Wild Slash":"inv_sword_1h_nature_d_01","Heaven's Wrath":"ability_vehicle_electrocharge","Renewing Fog":"ability_monk_renewingmists","Beseech the Mists":"ability_vanish","Writhing Agony":"spell_warlock_soulburn","Gruesome Wail":"spell_shadow_deathscream","Mournful Blow":"ability_kick","Vicious Bite":"ability_racial_cannibalize","Reeking Miasma":"ability_creature_poison_01","Rotting Spit":"spell_yorsahj_bloodboil_purple","Boiling Scream":"ability_ironmaidens_corruptedblood","Unstable Possession":"ui_darkshore_warfront_horde_banshee","Shriek":"spell_shadow_psychicscream","Soul Tether":"inv_shadowflame_orb","Malady":"ability_rogue_envelopingshadows","Aura of Fear":"spell_shadow_possession","Soul Rip":"spell_shadow_soulleech_3","Shrouding Bolt":"spell_shadow_shadowbolt","Breath of Decay":"spell_deathknight_necroticplague","Mycosis":"inv_mushroom_09","Spore Explosion":"inv_helm_armor_fungarian_d_01_red","Putrefaction":"ability_smash","Fel Kindling":"spell_fire_felimmolation","Chaos Brand":"ability_demonhunter_fierybrand","Boulder Toss":"inv_stone_14","Arcane Bloom":"spell_arcane_invocation","Prismatic Aegis":"spell_arcane_arcanetorrent","Time-Lost Arrow":"trade_engineering","Summon Troops":"achievement_character_nightelf_female","Elune's Grace":"spell_holy_elunesgrace","Storm Leap":"ability_mount_warhippogryph","Lunar Mark":"spell_nature_moonglow","Umbral Mark":"artifactability_balancedruid_newmoon","Lunar Cascade":"spell_arcane_starfire","Starfall":"ability_druid_starfall","Singularity":"ability_priest_cascade_shadow","Astral Bulwark":"spell_arcane_arcaneresilience","Enfeeble":"spell_shadow_lifedrain02","Tranquility":"spell_nature_tranquility","Barkskin":"spell_nature_stoneclawtotem","Unstable Dream":"spell_fire_burnoutgreen","Dreamless Waking":"inv_legion_faction_dreamweavers","Heavenly Collapse":"spell_nature_wispsplode","Convoke the Spirits":"spell_nature_wispsplode","Assimilation":"spell_fire_moltenbloodgreen","Dreadful Screech":"spell_nzinsanity_fearofdeath","Dire Laceration":"ability_ironmaidens_corruptedblood","Dreamfall":"spell_druid_sunfall","Crown of the Heavens":"ability_druid_manatree"}, SPL = {"Force of Nature":1250316,"Entangling Roots":1250381,"Heaven's Wrath":1250387,"Wild Slash":1250494,"Thorns Aura":1250462,"Tranquility":1250468,"Barkskin":1250467,"Breath of Decay":1258572,"Mycosis":1258971,"Time-Lost Arrow":1294122,"Summon Troops":1291629,"Elune's Grace":1272794,"Renewing Fog":1289927,"Rotting Spit":1263733,"Unstable Possession":1287664,"Soul Tether":1270498,"Aura of Fear":1294620,"Lunar Mark":1271351,"Umbral Mark":1271352,"Starfall":1286114,"Lunar Cascade":1288388,"Singularity":1293989,"Crystallize":1293889,"Unstable Dream":1270643,"Dreamless Waking":1270648,"Convoke the Spirits":1269047,"Assimilation":1269532,"Dreadful Screech":1269585,"Dire Laceration":1269603};
  H.order.forEach(function (id) {
    var h = H.bosses[id], ar = AR[id], names = [];
    var fxspec = {}; (ar.specs || []).forEach(function (q, i) { fxspec['a' + i] = q; });
    var abil = h.abilities.map(function (a, i) {
      fxspec['a' + i] = ar.specs[i] || TXT(a[0]);
      return { name: a[0], tag: '', fx: 'a' + i, i: ICN[a[0]] || '', sp: SPL[a[0]], e: a[2], d: a[1] };
    });
    D.bosses[id] = {
      id: id, n: h.n, file: 'hyjal-' + id + '.html', name: h.name, short: h.short, e: h.e, col: wingCol[h.wing], pos: h.pos,
      kind: '', area: '', meta: id === 'council' ? '4 tanks, 4 healers, 12 damage' : '2 tanks, 4 healers, 14 damage', time: H.wings[h.wing],
      gist: h.gist, overview: [h.gist, 'Wing: ' + H.wings[h.wing] + '.', 'Arena is a generic ring, not the real room. Tips from early guides.'], todo: h.tips,
      cheat: h.abilities.map(function (a) { return [a[0], a[1]]; }),
      loot: (window.HJL || {})[id], yt: (window.HJY || {})[id], group: true, flat: id === 'bandalar', lead: id === 'bandalar' ? 'Opener. Treants, roots, thorns.' : '', bg: ({ bandalar: 'ring', gloomlurker: 'bog', kathris: 'crypt', gharalis: 'crypt', anara: 'anara', minderel: 'minderel', stillwind: 'stillwind' })[id] || '', gmodes: ar.gmodes, tl: ar.tl, puddles: ar.puddles, pudStyle: ar.pudStyle, abilities: abil, units: UNITS, rings: ar.rings || [], mobs: ar.mobs || [], fxspec: fxspec,
      steps: ar.steps.map(function (s) {
        return { n: s.n, t: s.t, dur: s.dur, rings: s.rings, mobs: s.mobs, lines: 0, prog: s.prog, shield: s.shield, heal: s.heal, ang: s.tk ? function (u, i) { return u.k === 'tank' && s.tk[i] ? Math.atan2(s.tk[i][1] - 150, s.tk[i][0] - 300) * 180 / Math.PI : u.a; } : undefined, rad: s.tk ? function (u, i) { return u.k === 'tank' && s.tk[i] ? Math.hypot(s.tk[i][0] - 300, s.tk[i][1] - 150) : u.r; } : undefined, pud: s.pud, mode: s.gm || ({ f: 'front', s: 'spread', x: 'far' })[s.m], fx: (s.fx || []).map(function (f) { return ['a' + f[0], f[1]]; }), active: (s.active || []).map(function (i) { return 'a' + i; }) };
      })
    };
  });
  D.tabs = function (cur) {
    return '<nav class="raidnav" aria-label="Raids"><a class="tab" href="index.html">Raids</a><a class="tab" href="hyjal.html">Hyjal Summit</a></nav>';
  };
  window.BD = D;
})();
