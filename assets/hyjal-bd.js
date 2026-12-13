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
  var VDROP = function (n, col, t) { return { k: 'drop', n: n, col: col, t: t, vd: true }; };
  var FALL = function (stay) { return { k: 'fall', stay: stay, col: '#fff', t: 'Starfall' }; };
  var PUSH = function (t) { return { k: 'push', col: WHT, t: t }; };
  var BEAR = function () { return { k: 'bear', col: '#6bd08a', t: "Heal Ala'ro" }; };
  var BEAM = function (at) { return { k: 'beam', at: at, col: '#ffd36a', t: 'Lunar Beam' }; };
  var RAGE = function (at) { return { k: 'rage', at: at, col: '#ffd36a', t: 'Lunar Rage' }; };
  var CYC = function () { return { k: 'cyc', col: '#9fd8e8', t: 'Cyclone', cast: 2000 }; };
  var CST = function (sp, ms, chan) { sp.cast = ms; sp.chan = chan; return sp; };
  var FOC = function (who, at, t, col) { return { k: 'focus', who: who, at: at, t: t, col: col || GOLD }; };
  var KITE = function () { return { k: 'kite', col: ORG, t: 'Druid of the Claw' }; };
  var TRAP = function () { return { k: 'trap', n: 3, col: '#7ee0ff', t: 'Freezing Arrow', cast: 1000 }; };
  var MSHOT = function (stay) { return { k: 'mshot', stay: stay, col: '#ffb060', t: 'Multi-Shot', cast: 4200, chan: true }; };
  var WIND = function (ok) { return { k: 'wind', ok: ok, col: '#cfe6ff', t: 'Howling Wind', cast: 3000 }; };
  var BIRD = function () { return { k: 'bird', col: '#cfe6ff', t: 'Bird' }; };
  var PK = function (n, col, t, r) { var o = P(n, col, t, r); o.keep = true; return o; };
  var SDOWN = function () { return { k: 'sdown', col: '#8fd3ff', t: 'Shield down' }; };
  var PULL = function (r, t, col) { return { k: 'pull', r: r, t: t, col: col }; };
  var L = function (n, t, col) { return { k: 'line', n: n, t: t, col: col || PUR }; };
  var FEAR = function (t) { return { k: 'fear', t: t, col: RED }; };
  var W = function (sp, sy) { sp.sy = sy; return sp; };
  var RUN = function (o) { o.k = 'runout'; o.col = o.col || GOLD; return o; };
  var TXT = function (t, col) { return { k: 'txt', t: t, col: col || GOLD }; };
  function ring(id, yd, label, col) { return { id: id, r: yd * 6, col: col || 'rgba(255,255,255,.75)', fill: 'rgba(255,255,255,.12)', hot: ORG, hotFill: 'rgba(240,138,60,.22)', label: label }; }
  var AR = {
   bandalar: { specs: [A(5, '🌳', 'Treants', 'ability_druid_forceofnature'), CST(M(2, 0, 'Rooted', G), 3000), R(6, G, 'Thorns Aura'), CST(C(15, 'Wild Slash'), 1000), RUN({ n: 3, r: 10, col: GOLD, t: "Heaven's Wrath", t2: 'Explodes alone at the edge' }), W(M(3, 10, "Heaven's Wrath", GOLD), [['mark', "Wrath on me! Oops, stacked", 100]])],
    rings: [ring('r10', 10, '10 yd')],
    steps: [
     { n: 'Treants', t: 'Treants wake around the platform edge. The off-tank drags each one onto Bandalar so the cleave hits both.', fx: [[0, 0]], active: [0] },
     { n: 'Slash ✖', t: 'WRONG: the raid stands in front of him. Wild Slash (1s cast, 15 yd cone) hits everyone.', m: 'f', fx: [[3, 0]], active: [3] },
     { n: 'Slash ✔', t: 'RIGHT: the tank turns him away. The raid stacks next to him, a little behind. Only the tank is hit.', fx: [[3, 0]], active: [3] },
     { n: 'Roots', t: 'Entangling Roots (3s cast) roots players. Dispel them fast. Melee: Thorns hurts, so keep them healed.', fx: [[1, 0], [2, 1500]], active: [1, 2] },
     { n: 'Wrath ✖', t: 'WRONG: stacked up. Three marked players explode within 10 yds and hit everyone nearby.', rings: { r10: 1 }, fx: [[5, 0]], active: [4] },
     { n: 'Wrath ✔', t: 'RIGHT: marked players run to the platform edge at once, explode alone, then walk back.', fx: [[4, 0]], active: [4] }] },

   gloomlurker: { specs: [R(8, '#9fc5a8', 'Renewing Fog +10%/s'), R(30, RED, 'Gruesome Wail', false, true, ['tank', 'melee'], 'Only melee hit'), { k: 'knock', col: '#9fc5a8', t: 'Mournful Blow' }, RAID('Unnerving Mist', '#9fc5a8'), CST(TXT('Horror up: ping it', PUR), 3000), RAID('Writhing Agony', G)],
    rings: [ring('r30', 30, '30 yd')],
    gmodes: { far: { melee: [-90, 50], heal: [160, 212], range: [18, 212] } },
    mobs: [{ id: 'fog', e: '🐊', col: '#9fc5a8', size: 17 }, { id: 'horror', e: '👻', col: PUR, size: 14 }],
    steps: [
     { n: 'Wail ✖', t: 'WRONG: healers and ranged inside 30 yds. Gruesome Wail hits them for about 1,874.', rings: { r30: 1 }, fx: [[1, 0]], active: [1] },
     { n: 'Wail ✔', t: 'RIGHT: melee stack behind him. Ranged and healers just over 30 yds out. Nobody leaves the water.', m: 'x', rings: { r30: 1 }, fx: [[1, 0]], active: [1] },
     { n: 'Knockback', t: 'Tank faces him away. Mournful Blow throws the tank back: off-tank taunts at once, tank runs back and taunts again.', m: 'x', fx: [[2, 0]], active: [2] },
     { n: 'Foglurker', t: 'Off-tank holds the Foglurker far from him. Renewing Fog heals anything close to him. Nobody kills it.', m: 'x', mobs: { fog: [520, 270] }, tk: [null, [492, 248]], fx: [[0, 0]], active: [0] },
     { n: 'Horror', t: 'A Horror spawned next to him: the tank pulls him away. Whoever sees it pings it. Ranged kill it fast.', m: 'x', bx: 230, by: 105, bmove: 'Pull him off the Horror', mobs: { fog: [520, 270], horror: [350, 185] }, tk: [null, [492, 248]], fx: [[4, 0], [5, 1500]], active: [4, 5] }] },

   gharalis: { specs: [T('Vicious Bite', RED, true), RUN({ n: 2, r: 5, D: 235, col: G, t: 'Reeking Miasma', t2: 'Wash it off in the water' }), CST({ k: 'pool', n: 2, col: '#8bc34a', t: 'Rotting Spit', r: 5, keep: true, front: true }, 3000), CST(RAID('Boiling Scream', ORG), 2000), TXT('+20% damage taken: BURN', ORG), TXT('PURGE the shield', GOLD), TXT('Pearls to pedestals', GOLD), W(RAID('Piercing Wail: 8s stun', PUR), [['heal', 'Topping everyone up!', 200]])],
    gmodes: { g1: { melee: [40, 60], heal: [120, 160], range: [150, 170] }, g2: { melee: [-20, 60], heal: [60, 160], range: [90, 170] }, g3: { melee: [-80, 60], heal: [0, 160], range: [30, 170] } },
    mobs: [{ id: 'ghost', e: '👻', col: PUR, size: 16 }],
    steps: [
     { n: 'Pull', t: 'Tank takes him at the far end, facing away. Melee on his right, ranged and healers spread on the left. Rotting Spit (3s) leaves acid.', gm: 'g1', bx: 300, by: 62, tk: [[300, 24], [338, 40]], fx: [[2, 0]], active: [2] },
     { n: 'Circle', t: 'Acid stays, so the tank walks him slowly around the platform. Keep acid off the middle: Kathris lands there.', gm: 'g2', bx: 224, by: 106, bmove: 'Tank walks him in a slow circle', tk: [[191, 87], [215, 66]], fx: [[2, 600]], active: [2] },
     { n: 'Bite', t: 'Swap tanks after every Vicious Bite (20s bleed). Raid cooldown for each Boiling Scream (2s cast).', gm: 'g2', bx: 224, by: 106, tk: [[191, 87], [215, 66]], fx: [[0, 0], [3, 1700]], active: [0, 3] },
     { n: 'Miasma', t: 'Keep circling. Reeking Miasma (3 players): run into the water beside the platform, then come back. Not while the water bubbles.', gm: 'g3', bx: 224, by: 194, bmove: 'Keep circling', tk: [[191, 213], [212, 236]], fx: [[1, 0]], active: [1] },
     { n: 'Ghost', t: 'Body down: Kathris drops into the middle for about 30s. Off-tank grabs her at once. Cooldowns: get her as low as you can.', gm: 'g3', bx: 224, by: 194, tk: [[191, 213], [300, 112]], mobs: { ghost: [300, 150] }, fx: [], active: [] },
     { n: 'Burn', t: 'Body is back with almost full health: Unstable Possession, he takes 20% more damage. Potions now.', gm: 'g3', bx: 224, by: 194, tk: [[191, 213], [212, 236]], fx: [[4, 0]], active: [4] },
     { n: 'End', t: 'Ghost again, from where you left her. At about 40% Piercing Wail stuns everyone 8s and she flees. Top everyone up.', gm: 'g3', bx: 224, by: 194, tk: [[191, 213], [300, 112]], mobs: { ghost: [300, 150] }, fx: [[7, 600]], active: [7] }] },
   kathris: { specs: [CST(TXT('INTERRUPT Shriek', GOLD), 2000), CST(T('Shrouding Bolt', PUR, true), 1500), RUN({ n: 5, r: 4, dir: -147, fan: 8, D: 185, keep: true, keepR: 18, col: '#5fd3c4', t: 'Soul Rip', t2: 'Souls spawn here' }), { k: 'adds', n: 5, e: '👻', t: 'Souls', col: GOLD, dir: -147, D: 185 }, RAID('Malady', PUR), FEAR('Fear'), CST(RAID('Haunt', PUR), 1500), W(M(4, 0, 'Tortured Mind: decurse', PUR), [['range', 'Decursing!', 500]]),
      W(CST(TXT('SOUL TETHER: melee back off', PUR), 3000), [['melee', 'Backing off her!', 400]]), W(RUN({ n: 8, r: 4, dir: -35, fan: 7, D: 185, keep: true, keepR: 18, col: '#5fd3c4', t: 'Soul Rip x8', t2: 'Sector 2' }), [['mark', 'Soul Rip! Sector 2!', 100]]), W({ k: 'adds', n: 8, e: '👻', t: 'Souls', col: GOLD, dir: -35, D: 185 }, [['range', 'AoE the souls!', 500]])],
    gmodes: { kc: { melee: [90, 50], heal: [75, 125], range: [105, 140] }, kt: { melee: [90, 95], heal: [75, 140], range: [105, 155] } },
    steps: [
     { n: 'Pull 40%', t: 'She starts at 40%. Tank her in the middle. Kick every Shriek (2+ kickers), swap on every Bolt, decurse Tortured Mind.', gm: 'kc', bx: 300, by: 150, tk: [[300, 112], [340, 120]], fx: [[0, 0], [1, 2300], [7, 3800]], active: [0, 1, 7] },
     { n: 'Move', t: 'Before 30%: the tank drags her 15-20 yds toward sector 1. Hold damage until she is there. Heal through Haunt.', gm: 'kc', bx: 225, by: 100, bmove: 'Drag her into sector 1', tk: [[225, 62], [265, 70]], fx: [[6, 300]], active: [6] },
     { n: 'Tether 30%', t: 'Soul Tether (3s): she jumps to the middle for 30s. Melee back off or get feared. 5 Soul Rip players run out together. Never dispel it.', gm: 'kt', bx: 300, by: 150, bmove: 'She jumps to the middle', tk: [[300, 112], [340, 120]], fx: [[8, 0], [2, 1200]], active: [3, 2, 5] },
     { n: 'Souls', t: 'Souls walk to her. Stun them where they bunch up and AoE them down. Each one that reaches her stacks Malady on the raid.', gm: 'kt', bx: 300, by: 150, tk: [[300, 112], [340, 120]], fx: [[3, 0], [4, 2800]], active: [3, 4] },
     { n: 'Tether 20%', t: 'Same at 20%: 8 Soul Rips. Use a new sector, then walk back in. Stand in no old puddle.', gm: 'kt', bx: 300, by: 150, tk: [[300, 112], [340, 120]], fx: [[8, 0], [9, 1200], [10, 3600]], active: [3, 2] },
     { n: 'Last 10%', t: 'Last Tether at 10%: 10 souls. Kill them first: raids that ignored them lost half the raid. Cooldowns now.', gm: 'kt', bx: 300, by: 150, tk: [[300, 112], [340, 120]], fx: [[4, 0]], active: [4, 3] }] },
   decay: { specs: [CST(T('Breath of Decay: +60% Nature taken', '#8bc34a', true), 3000), RUN({ n: 2, r: 5, dir: 180, fan: 16, D: 200, keep: true, keepR: 26, disp: true, col: '#c9a14a', t: 'Mycosis', t2: 'Dispel here: mushrooms grow' }), CST(PK(2, '#c9a14a', 'Spore Explosion', 8), 5000), CST({ k: 'pool', n: 4, col: '#8a6d3b', t: 'Mushrooms explode', r: 8 }, 3000), C(15, 'Rotting Breath: -25% healing', '#8bc34a'), TXT('Spore-Scarred: +20% Nature taken', '#c9a14a')],
    steps: [
     { n: 'Breath ✖', t: 'WRONG: standing in front of him. Rotting Breath (15 yds) cuts everyone\'s healing 25%, and Breath of Decay hits there too.', m: 'f', fx: [[4, 0]], active: [4, 0] },
     { n: 'Breath ✔', t: 'RIGHT: tank faces him at the wall, everyone else in a line behind. Swap tanks at 2 Rotting Breath stacks or on Breath of Decay.', fx: [[4, 0], [0, 1600]], active: [4, 0] },
     { n: 'Mycosis', t: 'Mycosis on 2-3 players: walk left to the edge, then get dispelled there. The mushrooms it leaves infect anyone who steps in.', fx: [[1, 0]], active: [1, 5] },
     { n: 'Spores', t: 'Floor fungus casts Spore Explosion (5s). Walk away from it. Melee: never get dispelled on the boss.', fx: [[2, 0]], active: [2] },
     { n: 'Putrefaction', t: 'Putrefaction (3s cast, 7-8s channel): mushrooms grow under you and explode. Tank moves him first; the raid walks right together, slowly.', bx: 430, by: 130, bmove: 'Tank moves him right, raid follows', fx: [[3, 0]], active: [3] }] },

   battalion: { specs: [CST(M(1, 0, 'Fel Kindling: dispel', G), 1500), RUN({ n: 1, r: 5, dir: 0, D: 185, keep: true, keepR: 30, col: ORG, t: 'Chaos Brand', t2: 'Fel Fire stays here' }), CST(C(30, 'Boulder Toss', '#b08d5a'), 2000), RUN({ n: 2, r: 10, D: 205, disp: true, col: PUR, t: 'Arcane Bloom', t2: 'Dispel once clear' }), TXT('Break the shield', GOLD), L(2, 'Time-Lost Arrow', GOLD), A(4, '🪖', 'Troops'), W(CST(RAID('Avalanche Wave', '#b08d5a'), 4000), [['heal', 'Topping everyone off!', 4300]]), M(3, 10, 'Chaotic Attack', ORG)],
    pudStyle: { fill: 'rgba(240,138,60,.32)', stroke: ORG },
    steps: [
     { n: 'Vaelorian', t: 'Spread about 10 yds for his missiles. Off-tank drags each soldier wave into the raid. Dispel Fel Kindling.', m: 's', fx: [[6, 0], [0, 1500]], active: [6, 0] },
     { n: 'Chaos Brand', t: 'Chaos Brand: walk the fire out to the side. Fel Fire stays. Fire under him? The tank walks Vaelorian out of it.', m: 's', pud: [[300, 150, 36]], bx: 215, by: 150, bmove: 'Out of the Fel Fire', fx: [[1, 300]], active: [1] },
     { n: 'Boulder ✖', t: 'WRONG: raid in front of Basaltus. Boulder Toss (2s cast) can one-shot whoever it hits.', m: 'f', fx: [[2, 0]], active: [2] },
     { n: 'Boulder ✔', t: 'RIGHT: tank turns Basaltus away. Nobody in front. Avalanche Wave (4s): everyone flies, heal up after.', fx: [[2, 0], [7, 1800]], active: [2] },
     { n: 'Astraea', t: 'Arcane Bloom: run out of the raid, dispel once clear. Switch to Prismatic Aegis. Dodge the slow orbs.', m: 's', fx: [[3, 0], [4, 2600]], active: [3, 4] },
     { n: 'Return', t: 'He keeps his old threat: taunt the moment he returns. At the end all three come back: kill one at a time.', fx: [[5, 0]], active: [5] }] },

   sylvestris: { specs: [TXT("Elune's Grace: -99%", WHT), CST(T('Charged Shot', GOLD), 4000), CST(L(3, 'Ricochet', GOLD), 2000), PK(4, PUR, 'Rain of Arrows', 8), R(10, ICE, 'Storm Leap')],
    mobs: [{ id: 'bird', e: '🦅', col: ICE, size: 17 }],
    steps: [
     { n: 'Phase 1', t: 'The Stormwraith circles overhead. Tank holds Sylvestris. Shield the tank on Charged Shot (4s cast).', mobs: { bird: [540, 0] }, fx: [[1, 0]], active: [1] },
     { n: 'Ricochet', t: 'Ranged spread for Ricochet (2s cast). Walk out of Rain of Arrows at once. Arrows stay a while.', m: 's', mobs: { bird: [60, 10] }, fx: [[2, 0], [3, 2600]], active: [2, 3] },
     { n: 'Bird lands', t: 'About 75%: the Stormwraith lands. Off-tank holds it right next to her. Elune\'s Grace on her? Hit the bird.', mobs: { bird: [356, 120] }, tk: [null, [392, 104]], fx: [[0, 0]], active: [0] },
     { n: 'Mounted', t: 'About 50%: she rides the bird. One target now. Group up, cleave and burn. One tank holds, one stands ready.', fx: [[4, 0]], active: [4] }] },
   anara: { specs: [DROP(2, '#bfe3ff', 'Lunar Mark'), VDROP(2, '#b58cf0', 'Umbral Mark'), PUSH('Lunar Cascade'), FALL(false), CST(PULL(35, 'SINGULARITY: RUN', PUR), 2000), TXT('Absorbs physical only', WHT), W(CST(T('Lunar Fire', '#bfe3ff', true), 1500), [['tank', 'Fire on me! Walking out!', 300], ['otank', 'Taunted!', 1300]])],
    gabs: true,
    gmodes: (function () { var o = {}; [['a1', 72], ['a2', 4], ['a2b', -20], ['a3', -38], ['a4', -106], ['a5', -130]].forEach(function (q) { o[q[0]] = { melee: [q[1], 134], heal: [q[1] + 20, 152], range: [q[1] - 16, 182] }; }); return o; })(),
    tl: (function () {
      var W = function (sp, sy) { sp.sy = sy; return sp; }, MS = [['mark', 'Lunar Mark! Running to the ramp', 100], ['heal', 'In position. Dispelling! Got you bro!', 2000]], MV = [['mark', 'Umbral Mark! Running 20 yds out', 100], ['heal', 'In position. Dispelling! Got you bro!', 2000]];
      var RG = function (a, o) { var r = a * Math.PI / 180, c = Math.cos(r), n = Math.sin(r), r2 = (a + 38) * Math.PI / 180; o.bx = Math.round(300 + c * 80); o.by = Math.round(150 + n * 80); o.tk = [[Math.round(300 + c * 40), Math.round(150 + n * 40)], [Math.round(300 + Math.cos(r2) * 52), Math.round(150 + Math.sin(r2) * 52)]]; return o; };
      return {
        dur: 92, markers: [
          { n: 'Lunar Mark', at: 0, t: 'Lunar Mark: run to the edge, first at the ramp. Dispel only once they are there. Each star goes one spot counter-clockwise.' },
          { n: 'Starfall', at: 22, t: 'Starfall (2.5s cast) lands where you stand. The tank walks her counter-clockwise on the inner ring; everyone steps with her.' },
          { n: 'Cascade', at: 38, t: 'She moves to the middle for Lunar Cascade: three pushes. Do not get pushed into a star. Then phase 2.' },
          { n: 'Umbral Mark', at: 50, t: 'Phase 2: Umbral Mark. Run 20 yds from everyone, dispel at the edge. The void pulls you in: never walk back through one.' },
          { n: 'Singularity', at: 78, t: 'Singularity (2s cast) forms where she stands. Run the moment the cast starts. Anyone pulled in dies.' }],
        phases: [RG(72, { from: 0, gm: 'a1' }), RG(4, { from: 11, gm: 'a2', bmove: 'Tank walks her counter-clockwise' }), RG(-20, { from: 23, gm: 'a2b', bmove: 'Starfall: everyone steps on' }), { from: 37, gm: 'a2b', bx: 300, by: 150, tk: [[338, 150], [300, 112]], bmove: 'She moves to the middle' }, RG(-38, { from: 48, gm: 'a3', bmove: 'Back on the ring: keep going' }), RG(-106, { from: 59, gm: 'a4', bmove: 'Counter-clockwise again' }), RG(-130, { from: 69, gm: 'a5', bmove: 'Starfall: step on' })],
        events: [
          { t: 3, fx: W(DROP(2, '#bfe3ff', 'Lunar Mark'), MS) },
          { t: 12, fx: W(DROP(2, '#bfe3ff', 'Lunar Mark'), MS) },
          { t: 18, fx: W(CST(T('Lunar Fire', '#bfe3ff', true), 1500), [['tank', 'Fire on me! Walking out!', 300], ['otank', 'Taunted!', 1300]]) },
          { t: 22, fx: W(FALL(false), [['melee', 'Moving together!', 900], ['range', 'Moving together!', 900]]) },
          { t: 40, fx: PUSH('Lunar Cascade') }, { t: 42, fx: PUSH('Lunar Cascade') }, { t: 44, fx: PUSH('Lunar Cascade') },
          { t: 46, say: ['heal', 'Raid heals!'] },
          { t: 51, fx: W(VDROP(2, '#b58cf0', 'Umbral Mark'), MV) },
          { t: 57, fx: W(CST(T('Umbral Fire', PUR, true), 1500), [['tank', 'Fire on me! Walking out!', 300], ['otank', 'Taunted!', 1300]]) },
          { t: 61, fx: W(VDROP(2, '#b58cf0', 'Umbral Mark'), MV) },
          { t: 68, fx: W(FALL(false), [['melee', 'Moving together!', 900], ['range', 'Moving together!', 900]]) },
          { t: 79, fx: W(PULL(35, 'SINGULARITY: RUN', PUR), [['range', 'RUN!', 300], ['melee', 'RUN!', 350], ['heal', 'RUN!', 400]]) }]
      };
    })(),
    steps: [
     { n: 'Lunar Mark', t: 'Lunar Mark: run to the edge, first at the ramp. Dispel only once they are there. Each star goes one spot counter-clockwise.', gm: 'a1', fx: [[0, 0]], active: [0], dur: 9000 },
     { n: 'Starfall \u2716', t: 'WRONG: standing still. Starfall lands on the spot you were in. Stars stay.', gm: 'a2', fx: [[6, 0]], active: [3], dur: 5000 },
     { n: 'Starfall \u2714', t: 'RIGHT: melee stack and ranged stack move together. Starfall hits empty ground.', gm: 'a2', fx: [[3, 0]], active: [3], dur: 5000 },
     { n: 'Cascade', t: 'Lunar Cascade pushes everyone back. After the third push: phase 2.', gm: 'a3', fx: [[2, 0], [2, 2000], [2, 4000]], active: [2], dur: 7000 },
     { n: 'Umbral Mark', t: 'Phase 2: Umbral Mark. Run 20 yds out, dispel at the edge. The void pulls you in.', gm: 'a3', fx: [[1, 0]], active: [1], dur: 9000 },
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
       { n: 'Pull', at: 0, t: 'Healers heal the bear all fight. Minderel takes 99% less damage until it is full. One huntress each side, tanked apart.' },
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
          { n: 'Traps', at: 0, t: 'Freezing Arrow (1s) puts traps under players. Walk off before they arm (3s). Drop them near the sides; keep the middle clear.' },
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

   council: { specs: [TXT('+15% damage (druids close)', WHT), TXT('-5% damage taken (close)', G), { k: 'pool', n: 2, col: ICE, t: 'Hurricane', r: 10, keep: true, at: [[168, 100], [112, 212]], cast: 3000 }, TXT('INTERRUPT Tranquility', GOLD), TXT('Switch off Barkskin', G), M(1, 0, 'Enfeeble: remove 10s', '#a07a50'), RAID('Bloom: cure it', G)],
    gabs: true,
    gmodes: { c1: { melee: [8, 196], heal: [-12, 140], range: [22, 168] } },
    rings: [ring('r40', 40, '40 yd')],
    mobs: [{ id: 'm1', e: '🌲', col: G, size: 15 }, { id: 'm2', e: '🌲', col: G, size: 15 }, { id: 'm3', e: '🌲', col: G, size: 15 }],
    steps: [
     { n: 'Split', t: 'Sendariel stays on his side with his tank, a healer and a few ranged. The other three go up the ramp, 20+ yds apart.', gm: 'c1', bx: 130, by: 150, tk: [[94, 150], [420, 22]], rings: { r40: 1 }, mobs: { m1: [420, 52], m2: [548, 168], m3: [420, 285] }, fx: [[0, 0], [1, 1500]], active: [0, 1] },
     { n: 'Hurricane', t: 'Hurricane (3s cast) only reaches 40 yds from Sendariel. The main raid stays out of that. Anyone inside runs out.', gm: 'c1', bx: 130, by: 150, tk: [[94, 150], [420, 22]], rings: { r40: 1 }, mobs: { m1: [420, 52], m2: [548, 168], m3: [420, 285] }, fx: [[2, 0], [5, 2600]], active: [2, 5] },
     { n: 'Interrupts', t: 'Kick every Tranquility before the channel starts. Switch off any druid with Barkskin.', gm: 'c1', bx: 130, by: 150, tk: [[94, 150], [420, 22]], mobs: { m1: [420, 52], m2: [548, 168], m3: [420, 285] }, fx: [[3, 0], [4, 1500]], active: [3, 4] },
     { n: 'Curses', t: 'Remove Enfeeble within 10s. Cure Bloom on sight. The melee druid\'s tank saves cooldowns for Berserk.', gm: 'c1', bx: 130, by: 150, tk: [[94, 150], [420, 22]], mobs: { m1: [420, 52], m2: [548, 168], m3: [420, 285] }, fx: [[6, 0]], active: [6] }] },
   nythus: { specs: [RAID('Unstable Dream +15% dmg taken', '#7be0a0'), RAID('Dream ends', RED), R(10, GOLD, 'STUNNED: BURN'), M(2, 0, 'Brambles', G), L(3, 'Emerald Lightning', '#7be0a0'), RAID('Rootbound Agony', G), T('Breath', '#7be0a0', true)],
    gabs: true,
    sprPos: [[372, 46], [480, 100], [480, 214], [372, 264], [242, 110], [256, 124], [228, 98], [242, 190], [256, 176], [228, 202], [394, 34], [352, 56], [498, 86], [468, 118], [498, 228], [468, 196], [394, 276], [352, 254]],
    steps: [
     { n: 'Pods', t: 'Tank pulls him to the side and points Breath away. Everyone in pods of 2-3, wide gaps. Never stand between pods.', m: 's', bx: 190, by: 150, tk: [[128, 150], [150, 92]], fx: [[6, 0], [4, 1700]], active: [6, 4] },
     { n: 'Brambles', t: 'Brambles trap players around the room. Kill or stun them before the cast ends. Melee: shortest way back.', m: 's', bx: 190, by: 150, tk: [[128, 150], [150, 92]], fx: [[3, 0], [5, 1600]], active: [3, 5] },
     { n: 'Dream', t: 'Unstable Dream: big mana regen, extra haste, more damage taken. Heal big. Spend mana freely.', m: 's', bx: 190, by: 150, tk: [[128, 150], [150, 92]], fx: [[0, 0], [1, 2200]], active: [0, 1] },
     { n: 'Waking', t: 'Dream ends: he is stunned for about 10s and takes double damage. Every cooldown. Free trapped players.', m: 's', bx: 190, by: 150, tk: [[128, 150], [150, 92]], fx: [[2, 0]], active: [2] }] },
   wildking: { specs: [A(2, '🌟', 'Wild Spirit'), { k: 'pool', n: 2, col: PUR, t: 'Assimilation', r: 8, keep: true, at: [[212, 118], [392, 246]] }, RAID('Dreamfall', '#7be0a0'), T('Dire Laceration', RED, true), FEAR('Dreadful Screech'), M(5, 0, 'Silken Tomb', '#ddd'), TXT('Convoke + Assimilation + Dreamfall', GOLD), { k: 'charge', r: 10, col: ORG, t: 'Thunder Lizard charge' }],
    gmodes: { wf: { melee: [10, 64], heal: [22, 230], range: [2, 262] } },
    steps: [
     { n: 'Spider', t: 'Spider: Silken Tombs wrap about 5 players. Raid stacks loosely by him so AoE breaks every tomb at once.', fx: [[5, 0]], active: [5] },
     { n: 'Lizard', t: 'Thunder Lizard charges a random player and slams where he lands. Spread a little around him.', m: 's', fx: [[7, 0]], active: [] },
     { n: 'Raven', t: 'Raven fears 4-5 players. Tremor Totems near the raid. Later, keep clear of Wild Spirits in case a fear throws you in.', fx: [[4, 0]], active: [4] },
     { n: 'Spirits', t: 'A Wild Spirit fixates a player: lead it through the boss so the raid cleaves it. If it reaches you, it blows up 20 yds.', fx: [[0, 0], [0, 2000]], active: [0] },
     { n: 'Wild Form', t: 'About 45%: Chain Lightning hits the main tank and jumps. Tank him far from the raid. Pools heal him.', gm: 'wf', bx: 205, by: 118, tk: [[145, 92], [175, 66]], fx: [[1, 0], [2, 1800]], active: [1, 2] },
     { n: 'Pools', t: 'A pool under him heals him: drag him out. Never stand in one. Swap tanks on every Dire Laceration.', gm: 'wf', bx: 230, by: 40, bmove: 'Drag him out of the pool', tk: [[172, 10], [200, -12]], fx: [[3, 600]], active: [3, 1] }] }
  };

  /* chat-bubble callouts: [who, text, delay ms]; who = tank, otank, heal, melee, range, mark (the targeted players) */
  var SY = {
   bandalar: { 0: [['otank', 'Grabbing the Treants!', 500], ['melee', 'Killing Treants!', 900]], 1: [['mark', 'Rooted! Dispel me please!', 100], ['heal', 'Got you bro!', 1400]], 2: [['melee', 'Ow, Thorns! Heal me!', 300]], 4: [['mark', "Heaven's Wrath on me!", 100]] },
   gloomlurker: { 0: [['otank', 'Foglurker is far away!', 600]], 1: [['tank', 'Staying in the water!', 600]], 4: [['range', 'Horror! Pinging it!', 300], ['tank', 'Pulling him off it!', 900]] },
   gharalis: { 0: [['heal', 'Got you bro!', 1000]], 1: [['mark', 'Miasma! Jumping in the water!', 100]], 2: [['tank', 'Spit in front! Walking him on', 3400]], 3: [['heal', 'Raid heals!', 300]], 4: [['melee', 'Cooldowns!', 200], ['range', 'Cooldowns!', 300]] },
   kathris: { 0: [['melee', 'Interrupting Shriek!', 200]], 1: [['heal', 'Got you bro!', 1000]], 2: [['mark', 'Soul Rip! Sector 1!', 100]], 3: [['range', 'Killing the souls!', 500], ['melee', 'Stunning the souls!', 800]], 4: [['heal', 'Raid heals!', 300]], 5: [['heal', 'Fear Ward up!', 200]] },
   decay: { 0: [['heal', 'Healing the tank!', 1200]], 1: [['mark', 'Mycosis! Dispel at the edge', 100], ['heal', 'Got you bro!', 1500]], 2: [['mark', 'Spore! Moving out', 100]], 3: [['melee', 'Walking right together!', 300], ['range', 'Walking right!', 500]], 4: [['tank', 'Breath on me only!', 300]] },
   battalion: { 0: [['mark', 'Fel Kindling! Dispel me!', 100], ['heal', 'Got you bro!', 1400]], 1: [['mark', 'Chaos Brand! Carrying it aside', 100]], 3: [['mark', 'Running out of the Bloom!', 100]], 4: [['range', 'Breaking the shield!', 300], ['melee', 'Breaking the shield!', 400]], 5: [['mark', 'Arrow on me!', 100], ['heal', 'Got you bro!', 1000]], 6: [['otank', 'Taunting the soldiers!', 500]] },
   sylvestris: { 0: [['range', 'Switching targets!', 200], ['melee', 'Switching targets!', 300]], 1: [['tank', 'Defensive up!', 100], ['heal', 'Got you bro!', 900]], 2: [['mark', 'Ricochet! Staying spread', 100]], 3: [['mark', 'Moving out of the arrows!', 100]], 4: [['range', 'Spreading out!', 300]] },
   anara: { 0: [['mark', 'Lunar Mark! Running to the ramp', 100], ['heal', 'In position. Dispelling! Got you bro!', 2000]], 1: [['mark', 'Umbral Mark! Running to the ramp', 100], ['heal', 'In position. Dispelling! Got you bro!', 2000]], 2: [['heal', 'Raid heals!', 400]], 3: [['melee', 'Moving together!', 900], ['range', 'Moving together!', 900]], 4: [['range', 'RUN!', 300], ['melee', 'RUN!', 350], ['heal', 'RUN!', 400]], 6: [['melee', 'Ow! I stood still!', 2200]] },
   minderel: { 0: [['melee', 'Burn! Cooldowns!', 200], ['range', 'Fire! Cooldowns!', 300]], 1: [['mark', 'Moonfire on me!', 100], ['heal', 'Got you bro!', 1200]], 2: [['heal', "Healing Ala'ro!", 100], ['range', 'Killing the adds!', 900]], 3: [['mark', 'Enfeebled! Remove it please!', 100], ['heal', 'Got you bro!', 1200]], 4: [['mark', 'Dodging Cyclone!', 100]], 5: [['melee', 'Beam! Running out!', 500], ['tank', 'Moving out!', 600]], 6: [['range', 'Running from the huntress!', 400], ['melee', 'Running!', 450], ['heal', 'Running!', 500]], 7: [], 8: [['tank', 'Got the Sentinels!', 300], ['otank', 'Got these ones!', 800]], 9: [['tank', 'Got the first Huntress!', 400], ['otank', 'Got the second!', 800]], 12: [['heal', 'Bear is full!', 100]], 10: [['range', 'Killing the ice mob!', 300]], 11: [['range', 'Distracting Shot! Kiting!', 300], ['melee', 'Stun the bear!', 1500]] },
   stillwind: { 0: [['mark', 'Trap! Walking away!', 100]], 1: [['range', 'Running through the boss!', 900], ['melee', 'Sidestepping!', 1000]], 2: [['range', 'Running against the wind!', 300], ['melee', 'Running north!', 400], ['heal', 'Running north!', 500]], 3: [['heal', 'Got you bro!', 1000]], 4: [['mark', 'Barb! Heal me!', 100], ['heal', 'Got you bro!', 900]], 5: [['heal', 'Raid heals!', 300]], 6: [['range', 'Ow! Multi-Shot!', 3800]], 7: [['range', 'Falling off!', 2600]], 8: [['melee', 'Pushed back!', 1700]] },
   council: { 0: [['tank', 'Keeping the druids apart!', 300]], 2: [['range', 'Staying 40 yds from Sendariel!', 400]], 3: [['melee', 'Interrupted Tranquility!', 300]], 4: [['range', 'Barkskin off!', 300]], 5: [['mark', 'Enfeeble on me! Dispel please', 100], ['heal', 'Got you bro!', 1000]], 6: [['heal', 'Curing Bloom!', 300]] },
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
      loot: (window.HJL || {})[id], yt: (window.HJY || {})[id], group: true, flat: id === 'bandalar', lead: id === 'bandalar' ? 'Opener. Treants, roots, thorns.' : '', bg: ({ bandalar: 'ring', gloomlurker: 'bog', kathris: 'crypt', gharalis: 'crypt', anara: 'anara', minderel: 'minderel', stillwind: 'stillwind' })[id] || '', gmodes: ar.gmodes, gabs: ar.gabs, sprPos: ar.sprPos, tl: ar.tl, puddles: ar.puddles, pudStyle: ar.pudStyle, abilities: abil, units: UNITS, rings: ar.rings || [], mobs: ar.mobs || [], fxspec: fxspec,
      steps: ar.steps.map(function (s) {
        var SBX = s.bx != null ? s.bx : 300, SBY = s.by != null ? s.by : 150;
        return { n: s.n, t: s.t, dur: s.dur, bx: s.bx, by: s.by, bmove: s.bmove, tank: s.tank, rings: s.rings, mobs: s.mobs, lines: 0, prog: s.prog, shield: s.shield, heal: s.heal, ang: s.tk ? function (u, i) { return u.k === 'tank' && s.tk[i] ? Math.atan2(s.tk[i][1] - SBY, s.tk[i][0] - SBX) * 180 / Math.PI : u.a; } : undefined, rad: s.tk ? function (u, i) { return u.k === 'tank' && s.tk[i] ? Math.hypot(s.tk[i][0] - SBX, s.tk[i][1] - SBY) : u.r; } : undefined, pud: s.pud, mode: s.gm || ({ f: 'front', s: 'spread', x: 'far' })[s.m], fx: (s.fx || []).map(function (f) { return ['a' + f[0], f[1]]; }), active: (s.active || []).map(function (i) { return 'a' + i; }) };
      })
    };
  });
  D.tabs = function (cur) {
    return '<nav class="raidnav" aria-label="Raids"><a class="tab" href="index.html">Raids</a><a class="tab" href="hyjal.html">Hyjal Summit</a></nav>';
  };
  window.BD = D;
})();
