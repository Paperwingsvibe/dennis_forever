/* Barrow Deeps data. Edit text, map pins (pos = [x,y] as fractions of the map) and steps here. */
window.BD = (function () {
  var R = function (a, b) { return function (u, i) { return i < 2 ? a : b + (i % 3) * 8; }; };
  function T(i) { return i; }

  var bosses = {};

  /* ------------------------------------------------------------ Chillhowl */
  bosses.chillhowl = {
    id: 'chillhowl', swapRoles: true, bg: 'cavern', bx: 300, by: 40, n: 1, file: 'chillhowl.html', name: 'Chillhowl', short: 'Chillhowl',
    img: 'assets/portraits/chillhowl.png', e: '❄️', col: '#10202c',
    pos: [0.3125, 0.4734],
    kind: 'Beast (yeti)', area: '',
    meta: '2 tanks, 2 healers, 6 damage', time: '3 to 5 minutes',
    gist: 'Spread 5 yards. Swap tanks on Bitter Cold. Run out of Frigid Squall.',
    desc: 'Chillhowl, Barrow Deeps boss 1: spread 5 yards for spikes and boulders, tank swaps on Bitter Cold, run out of Frigid Squall.',
    overview: [
      'Pull him to the north wall, then circle the room clockwise. Ice spikes every 10s are the top killer: stay 5+ yards apart.',
      'Bitter Cold stacks on the tank never drop: two tanks trade him.',
      'Every 51 seconds he drags the raid in, then slams everything inside 20 yards. Run out against the pull.',
      'Where: Shimmering Cavern, first boss from the Winterspring entrance.'
    ],
    todo: ['Everyone 5+ yards apart. Melee behind him.', 'Spike or boulder on you? Move away from the group.', 'Swap tanks at 8-10 Bitter Cold stacks.', 'Squall: run out, past 20 yards when it ends.'],
    roles: {
      tank: ['Pull him to the north wall. After each jump, drag him clockwise to clean floor.', 'Swap at 8 to 10 Bitter Cold stacks.', 'Defensives and a Frost potion for the end of each turn.', 'You get pulled in too: run out.'],
      healer: ['Heal the tank after every Rime Slam.', 'Keep everyone high: spikes finish off the low.', 'Group heals during Blizzard.', 'Be 20+ yards out when the squall ends.'],
      melee: ['Behind him, 5+ yards from each other.', 'Spike or boulder on you? Step away from the group.', 'Squall: run out, come back after the slam.'],
      ranged: ['5+ yards apart, always. ', 'Boulder on you? Step off when the cast ends.', 'Squall: walk out, 20+ yards by the end.', 'Stay out of the snow.']
    },
    cheat: [['Always', '5+ yards apart'], ['Spike or boulder', 'Move away from the group'], ['Squall starts', 'Run away from him'], ['Squall ends', 'Be 20+ yards out'], ['After the slam', 'Drag him to clean floor'], ['8 to 10 stacks', 'Swap tanks']],
    abilities: [
      { name: 'Stalagmite Upheaval', tag: 'Two players, every 10s', fx: 'stalagmite', i: 'spell_frost_iceshard', e: '🧊', d: 'Every 10s from 0:12: two spikes race underground to two players. About 1,125 Frost to them and anyone within 5 yards (1,260 before Dec 16).' },
      { name: 'Snowlder Toss', tag: 'Player, every 24s', fx: 'snowlder', i: 'inv_ammo_snowball', e: '⛄', d: 'Every 24s from 0:16. 1.5s cast at a player: about 3,000 Frost and a knockback within 5 yards. Step off when the cast ends.' },
      { name: 'Rime Slam', tag: 'Tank, every 10s', fx: 'rime', i: 'spell_frost_iceclaw', e: '🧊', d: 'Every 10s from 0:09, about 2,200 Frost. Each hit adds Bitter Cold (+2% next slam), which never drops.' },
      { name: 'Frigid Squall', tag: 'Raid, every 51s', fx: 'squall', i: 'spell_shadow_soulleech_2', e: '🌬️', d: 'First at 0:30-0:46, then every 51s. Drags everyone in for 10 seconds. Run away the whole time, tanks too.' },
      { name: 'Blizzard', tag: 'Raid, during the pull', fx: 'blizzard', i: 'spell_frost_icestorm', e: '🌨️', d: 'About 530 Frost every 2s to everyone during the pull.' },
      { name: 'Furious Smash', tag: 'Raid, 20 yards', fx: 'smash', i: 'ability_deathknight_pillaroffrost', e: '💥', d: '11s after the pull starts: about 2,500 Frost within 20 yards.' },
      { name: 'Snowdrift', tag: 'Floor hazard', fx: 'snowdrift', i: 'spell_frost_chillingblast', e: '❄️', d: 'Left where he lands and under a few players: about 1,250 every 2s. Step off it.' }
    ],
    units: [
      { k: 'tank', a: 90, r: 38 }, { k: 'tank', a: 48, r: 80 },
      { k: 'heal', a: 150, r: 112 }, { k: 'heal', a: 30, r: 112 },
      { k: 'melee', a: -142, r: 50 }, { k: 'melee', a: -38, r: 50 }, { k: 'melee', a: -90, r: 56 },
      { k: 'range', a: 118, r: 158 }, { k: 'range', a: 62, r: 158 }, { k: 'range', a: 90, r: 190 }
    ],
    /* against the north wall nobody can run north: anyone behind him goes around to the south */
    away: function (a, k) { var r = a * Math.PI / 180; if (Math.sin(r) < .35) return (Math.cos(r) >= 0 ? 26 : 154) + ((k % 3) - 1) * 7; return a; },
    rings: [
      { id: 'r35', r: 210, col: '#5fc3e8', fill: 'rgba(95,195,232,.08)', dash: true },
      { id: 'r20', r: 120, col: 'rgba(255,255,255,.75)', fill: 'rgba(255,255,255,.16)', hot: '#f08a3c', hotFill: 'rgba(240,138,60,.22)', label: '20 yd' }
    ],
    puddles: [[300, 40, 48], [262, 78, 26], [340, 74, 22]],
    steps: [
      { n: 'Pull', t: '5+ yards apart, melee behind. Two spikes hit two players, then a boulder often follows on one of them. Wait for the cast, step off.', fx: [['rime', 0], ['stalagmite', 2200], ['snowlder', 5600, 1]], active: ['rime', 'stalagmite', 'snowlder'] },
      { n: 'Every 10s', t: 'Slam and two spikes every 10 seconds, a boulder every 24. Spike or boulder on you? Move away from the group, never into it.', fx: [['stalagmite', 0], ['rime', 3200], ['snowlder', 5600]], active: ['stalagmite', 'rime', 'snowlder'] },
      { n: 'Tank swap', t: 'Swap at 8 to 10 Bitter Cold stacks. They never fall off, so tanks take turns. Defensives at the end of each turn.', fx: [['swapDemo', 0]], active: ['rime'] },
      { n: 'Squall', dur: 14500, t: 'Every 51s he drags everyone in for 10s while Blizzard ticks. Run away the whole time, tanks too. Be past 20 yards at the end.', rings: { r20: 1, r35: 1 }, fx: [['squall', 0], ['blizzard', 200]], active: ['squall', 'blizzard'] },
      { n: 'Smash', t: 'He jumps: about 2,500 Frost inside 20 yards. Snow lands where he hits and under a few players. Step off it at once.', ang: function (u, i) { return bosses.chillhowl.away(u.a, i); }, rad: function (u, i) { return 140 + (i % 3) * 16; }, rings: { r20: 'hot' }, pud: true, fx: [['smash', 300]], active: ['smash', 'snowdrift'] },
      { n: 'Reposition', t: 'Tank drags him clockwise to the next stretch of wall: clean floor, raid stays in front. Re-spread. The cycle repeats every 51 seconds.', bx: 478, by: 150, ang: function (u) { return u.a + 80; }, rad: function (u) { return u.k === 'range' ? u.r * .9 : u.r; }, bmove: 'Drag him to the next wall', pud: true, fx: [['rime', 2400], ['stalagmite', 4400]], active: ['snowdrift', 'rime', 'stalagmite'] }
    ]
  };

  /* ------------------------------------------------------------ Elder Tangleclaw */
  bosses.tangleclaw = {
    id: 'tangleclaw', swapRoles: true, bg: 'furbolg', bx: 300, by: 55, n: 2, file: 'elder-tangleclaw.html', name: 'Elder Tangleclaw', short: 'Tangleclaw',
    e: '🐻', col: '#2a1c10',
    pos: [0.3897, 0.7633],
    kind: 'Humanoid (furbolg)', area: '',
    meta: '1 tank, 2 healers, 7 damage', time: '4 to 5 minutes',
    gist: 'Kill the totems in order: Fire, Wind, Water, Earth.',
    desc: 'Elder Tangleclaw, Barrow Deeps boss 2: break bubbles, kill the totems Fire, Wind, Water, Earth, spread for Chain Lightning.',
    overview: [
      'Elder Tangleclaw drops two random totems at a time, and the totems do most of the damage. They only take single-target damage.',
      'Break any Crushing Waters bubble first, then kill Fire, Wind, Water, Earth.',
      'At about 30% all four come back at once and any still standing heal to full: use every cooldown.',
      'Where: the Blackmaw furbolg halls.'
    ],
    todo: ['Spread 5+ yards so Chain Lightning cannot jump.', 'Single-target the totems: Fire, Wind, Water, Earth.', 'One ranged owns the bubbles: healers first.'],
    roles: {
      tank: ['Pull him to the north wall, in front of the doorway, facing away from the raid. That leaves the whole room for the ranged.', 'Defensive while the Wind Totem lives: every hit speeds him up.', 'Pick up the Rumblers. Keep them off the healers.', 'Save cooldowns for the four-totem burst at 30%.'],
      healer: ['Top up after every Flame Nova. It grows 20% each pulse.', 'In a Crushing Waters bubble? The raid breaks you out first.', 'Save cooldowns for the four-totem burst.'],
      melee: ['Stand behind him, 5 yards from each other.', 'Totems only take single-target damage. Switch as they land.', 'Break bubbles fast: killing the Water Totem does not free them.'],
      ranged: ['Spread 5+ yards: Chain Lightning jumps to anyone within 5.', 'Single-target each totem in order. DoTs and AoE do nothing.', 'Break bubbles fast.']
    },
    cheat: [['Always', 'Spread 5+ yards'], ['Bubble', 'Break it first'], ['Totems land', 'Fire, Wind, Water, Earth'], ['Wind Totem up', 'Tank cooldown'], ['Earth Totem', 'Tank holds the Rumblers'], ['About 30%', 'All four totems: cooldowns']],
    abilities: [
      { name: 'Chain Lightning', tag: 'Random player', fx: 'chain', i: 'spell_nature_chainlightning', e: '⚡', d: '3s cast about every 5 seconds: about 1,600 Nature, jumping to up to 5 players within 5 yards of each other. Spread.' },
      { name: 'Fire Totem', tag: 'Flame Nova, raid', fx: 'flame', i: 'spell_shaman_improvedfirenova', e: '🔥', d: 'Flame Nova on the whole raid, 20% stronger every pulse (Kindling Flame). Kill it first.' },
      { name: 'Wind Totem', tag: 'Furious Assault, tank', fx: 'wind', i: 'ability_skyreach_four_wind', e: '💨', d: 'Every hit on the tank adds 10% attack speed, stacking until the totem dies. Kill it second.' },
      { name: 'Water Totem', tag: 'Crushing Waters, player', fx: 'bubble', i: 'inv_elemental_primal_water', e: '💧', d: 'Bubbles a player: about 470 Nature every 1.5s. Break the bubble (about 3,500 health): killing the totem does not free them.' },
      { name: 'Earth Totem', tag: 'Call of the Earth, adds', fx: 'earth', i: 'spell_nature_earthelemental_totem', e: '🪨', d: 'Four Rumblers, then one more every 5 seconds. The tank holds them. Killing the totem removes them all.' },
      { name: 'Totemic Resurgence', tag: 'About 30% health', fx: 'resurge', i: 'ability_shaman_totemrelocation', e: '🗿', d: 'All four totems at once, and any still standing heal to full. Save every cooldown for this.' }
    ],
    units: [
      { k: 'tank', a: 90, r: 72 },
      { k: 'heal', a: 160, r: 140 }, { k: 'heal', a: 20, r: 140 },
      { k: 'melee', a: -108, r: 62 }, { k: 'melee', a: -72, r: 62 }, { k: 'melee', a: -90, r: 42 },
      { k: 'range', a: 130, r: 175 }, { k: 'range', a: 50, r: 175 }, { k: 'range', a: 105, r: 205 }, { k: 'range', a: 75, r: 205 }
    ],
    rings: [],
    /* totems drop at his feet the way a shaman places them: Fire front-left, Earth front-right, Water back-right, Air back-left (he faces the tank, south) */
    mobs: [
      { id: 'fire', e: '🔥', col: '#f08a3c', size: 15, tag: '1' }, { id: 'wind', e: '💨', col: '#9fd8e8', size: 15, tag: '2' },
      { id: 'water', e: '💧', col: '#4f9ef0', size: 15, tag: '3' }, { id: 'earth', e: '🪨', col: '#b08d5a', size: 15, tag: '4' }
    ],
    steps: [
      { n: 'Spread', t: 'Pull him to the north wall, melee behind. Ranged use the room, 5+ yards apart: Chain Lightning (every 5s) jumps within 5.', fx: [['chain', 0], ['chain', 5200]], active: ['chain'] },
      { n: 'Fire + Wind', t: 'Two random totems at his feet. Single-target only. Fire first (Flame Nova grows 20%), then Wind. Tank cooldown on Wind.', mobs: { fire: [335, 90], wind: [335, 20] }, fx: [['flame', 300], ['wind', 2600], ['down', 5200, 'fire'], ['down', 8200, 'wind']], active: ['flame', 'wind'] },
      { n: 'Water + Earth', t: 'Break bubbles first: killing Water won\'t free them. Tank grabs the Rumblers. Then Water, then Earth: Rumblers vanish with it.', mobs: { water: [265, 20], earth: [265, 90] }, fx: [['bubble', 300], ['earth', 1500], ['down', 6400, 'water'], ['down', 8800, 'earth']], active: ['bubble', 'earth'] },
      { n: 'At 30%', dur: 17000, t: 'About 30%: all four return and any still up heal to full. Cooldowns. Bubbles, then Fire, Wind, Water, Earth.', mobs: { fire: [335, 90], wind: [335, 20], water: [265, 20], earth: [265, 90] }, fx: [['resurge', 0], ['bubble', 2800], ['down', 5600, 'fire'], ['down', 7400, 'wind'], ['down', 9200, 'water'], ['down', 11000, 'earth']], active: ['resurge'] }
    ]
  };

  /* ------------------------------------------------------------ Khalith */
  bosses.khalith = {
    id: 'khalith', bg: 'webs', swapRoles: true, n: 3, file: 'khalith.html', name: 'Khalith the Dreadspinner', short: 'Khalith',
    e: '🕷️', col: '#140a1a',
    pos: [0.3241, 0.2241],
    kind: 'Beast (spider)', area: '',
    meta: '1 tank, 2 healers, 7 damage', time: 'About 3.5 minutes',
    gist: 'Keep Khalith slowed. Loop it around Arrax. Cure the poison.',
    desc: 'Khalith the Dreadspinner, Barrow Deeps boss 3: tank Arrax, kite slowed Khalith around it, cure Ruinous Blight, kill both together.',
    overview: [
      'Two spiders that share health. Broodweaver Arrax is tanked in the middle and never moves.',
      'Khalith cannot be tanked: it fixates one player at a time. That player loops Arrax through the melee with Khalith slowed behind, so cleave hits both.',
      'Cure Ruinous Blight, break cocooned players out, and kill both together.',
      'Where: the web cave past the Deathvenom Spiders.'
    ],
    todo: ['Keep Khalith slowed all fight (Crippling Poison, Frost Shock, Earthbind).', 'Fixated? Loop Arrax through the melee.', 'Cocooned player? Break them out at once.', 'Kill both together or the other enrages.'],
    roles: {
      tank: ['Hold Arrax in the middle. Never move it.', 'Defensive for Dreadful Pierce, every 15 to 17 seconds.', 'Nobody tanks Khalith.'],
      healer: ['Heal the tank right after Pierce: Blight can land on top. Then cure Blight, lowest health first.', 'Pre-shield the tank before Dreadful Pierce.', 'Fixated? Loop Arrax like everyone else.'],
      melee: ['Stand on Arrax\'s sides and back. Khalith passes through you: cleave both.', 'Rogues and warriors: keep the slow on Khalith.', 'Step out of the runner\'s way, then back in.'],
      ranged: ['Spread outside the loop. Frostbolt and Concussive Shot keep Khalith slowed.', 'Fixated? Walk a circle around Arrax through the melee, never into the ranged.', 'Cocoon? Switch to it at once.']
    },
    cheat: [['Always', 'Khalith slowed'], ['Fixated', 'Loop Arrax through the melee'], ['Fixate ends', 'Don\'t stand next to her'], ['Ruinous Blight', 'Cure the poison'], ['Cocoon', 'Break it at once'], ['End', 'Both die together']],
    abilities: [
      { name: 'Fixate', tag: 'Khalith, one player', fx: 'fixate', i: 'inv_ability_poison_missile', e: '🎯', d: '1s cast. Chases one random player for 20 seconds, then recasts on someone new at once. Loop Arrax through the melee with her slowed.' },
      { name: 'Coiled Gallows', tag: 'Khalith, caught player', fx: 'webs', i: 'inv_misc_web_01', e: '🕸️', d: '3s cast when she reaches her target. Cocoons them until the raid breaks it. The web stays on the floor and slows: walk around it.' },
      { name: 'Ruinous Blight', tag: 'Arrax, raid poison', fx: 'blight', i: 'inv_ability_poison_orb', e: '☠️', d: 'About 1,600 Nature to everyone plus a poison: about 240 every 3 seconds for 15 seconds. Cure it.' },
      { name: 'Dreadful Pierce', tag: 'Arrax, tank', fx: 'pierce', i: 'inv_minespider2_blood', e: '🕷️', d: '2s cast every 15 to 17 seconds: about 6,600 physical on the tank. Defensive or a pre-shield.' },
      { name: 'Life Mate', tag: 'Both spiders', fx: 'together', i: 'ability_hunter_pet_spider', e: '💞', d: 'They share every point of damage. If one dies first, the other enrages. Arrax also berserks at 5 minutes.' }
    ],
    units: [
      { k: 'tank', a: 90, r: 38 },
      { k: 'heal', a: 160, r: 120 }, { k: 'heal', a: 20, r: 120 },
      { k: 'melee', a: -150, r: 58 }, { k: 'melee', a: -30, r: 58 }, { k: 'melee', a: -90, r: 60 },
      { k: 'range', a: -165, r: 152 }, { k: 'range', a: -15, r: 152 }, { k: 'range', a: 128, r: 142 }, { k: 'range', a: 52, r: 142, fixated: true }
    ],
    rings: [],
    pudStyle: { fill: 'rgba(235,235,235,.10)', stroke: '#cfd8dc' },
    mobs: [{ id: 'khalith', e: '🕷️', col: '#f08a3c', size: 15 }],
    steps: [
      { n: 'Set up', dur: 15000, t: 'Tank holds Arrax in the middle. All fight, Khalith fixates one player: they loop Arrax through the melee with her slowed behind, so melee cleave both.', mobs: { khalith: [430, 70] }, fx: [['slowK', 600], ['fixate', 1400], ['pierce', 2600]], active: ['fixate', 'pierce'] },
      { n: 'Next fixate', dur: 15000, keepFix: 1, t: 'At 20s she recasts on someone new at once. Don\'t stand next to her when it ends. New runner loops; the old one walks back.', mobs: { khalith: [430, 70] }, fx: [['fixate2', -950, 'cont']], active: ['fixate'] },
      { n: 'Blight', dur: 13000, keepFix: 1, t: 'Ruinous Blight: raid damage plus a 15s poison, about 8 a kill. Cure it fast. Dreadful Pierce hits the tank every 15 to 17s.', mobs: { khalith: [420, 64] }, fx: [['fixate', -950, 'cont'], ['blight', 0], ['pierce', 5600]], active: ['blight', 'pierce'] },
      { n: 'Caught', dur: 15000, keepFix: 1, t: 'Slow drops, she catches the runner: Coiled Gallows (3s) cocoons them. Everyone breaks them out. The web stays: walk around it.', mobs: { khalith: [430, 70] }, fx: [['caught', -950, 'cont']], active: ['webs', 'fixate'] },
      { n: 'Together', keepFix: 1, prog: ['Both spiders', 6], t: 'They share all damage. If one dies first, the other enrages, and Arrax berserks at 5 minutes. Bring both down together.', mobs: { khalith: [368, 96] }, fx: [['fixate', -950, 'cont'], ['together', 0]], active: ['together'] }
    ]
  };

  /* ------------------------------------------------------------ Well of Sorrow */
  bosses.well = {
    id: 'well', swapRoles: true, bg: 'well', bx: 300, by: 22, n: 4, file: 'well-of-sorrow.html', name: 'Well of Sorrow', short: 'Well of Sorrow',
    e: '💧', col: '#0a2236',
    pos: [0.131, 0.309],
    kind: 'Elemental (water)', area: '',
    meta: '1 tank, 2 healers, 7 damage', time: '5 minute enrage',
    gist: 'A damage race: kill it before the 5-minute enrage.',
    desc: 'Well of Sorrow, Barrow Deeps boss 4: a 5-minute damage race. Spread, ride Power Overwhelming, clear stacks in Tear pools.',
    overview: [
      'The Well of Sorrow is a damage check with a hard enrage at 5:00 (4:00 before Dec 16).',
      'Every 30 seconds three players get Power Overwhelming: free spells and haste, but every stack pulses Frost on them and anyone within 8 yards.',
      'Corrupted Tears leave green pools. Stepping in one clears your stacks and makes you immune for 30 seconds.',
      'He never moves: the Well sits at the north end of its round chamber, with room behind it for the melee.',
      'Where: round chamber, first boss from the Mount Hyjal entrance.'
    ],
    todo: ['Melee always in range. Everyone else spread.', 'Power on you? Step 8 yards from others and pump.', 'Kill Tears apart. One player per pool.', 'Below 30%, stop clearing and burn before 5:00.'],
    roles: {
      tank: ['Hold him in front. Hydraulic Press every 19 seconds.', 'Taunt every Corrupted Tear off the healers. Frost resistance helps with Press.', 'Kill Tears in separate spots so the pools don\'t overlap.'],
      healer: ['Power Overwhelming is the top killer. Watch the carriers.', 'Top everyone up before every Merciless Flood.', 'Call the pool clears. One player per pool.'],
      melee: ['Stay in melee range all fight, or Violent Swell hits the raid.', 'Got Power Overwhelming? Space out from the other melee.', 'Hit the Tears where the tank puts them.'],
      ranged: ['Spread 5+ yards, and 8+ from anyone with Power Overwhelming.', 'Power on you? Step out and use your most expensive spells.', 'Clear in a pool only when the healers call it.']
    },
    cheat: [['Always', 'Spread, melee in range'], ['Power Overwhelming', '8 yards from others, pump'], ['Tears', 'Tank taunts, kill apart'], ['Healer calls it', 'Clear in a pool, one per pool'], ['Merciless Flood', 'Heal everyone up'], ['Below 30%', 'Stop clearing, burn before 5:00']],
    abilities: [
      { name: 'Power Overwhelming', tag: '3 players, every 30s', fx: 'power', i: 'inv_artifact_powerofthedarkside', e: '🔮', d: 'From 0:14, every 30 seconds, 3s cast. Free spells and +3% haste a stack; every 3 seconds a new stack pulses Frost on you and anyone within 8 yards.' },
      { name: 'Corrupted Tears', tag: '3 adds, every 40s', fx: 'tears', i: 'inv_maldraxxusslime_green', e: '🟢', d: 'Three at 0:31, then every 40 seconds. They run at the healers, so the tank taunts them. Each leaves a green pool where it dies.' },
      { name: 'Fel Drenched', tag: 'Green pools', fx: 'poolClear', i: 'spell_fel_incinerate', e: '🟩', d: 'Step in a pool: your Power Overwhelming stacks are gone and you are immune for 30 seconds. One player per pool.' },
      { name: 'Merciless Flood', tag: 'Raid, every 28s', fx: 'flood', i: 'shaman_pvp_ripplingwaters', e: '🌊', d: 'From 0:25, every 28 seconds. 2s cast, about 1,100 to 1,230 Frost to everyone. No dodging it: heal up before it lands.' },
      { name: 'Hydraulic Press', tag: 'Tank, every 19s', fx: 'press', i: 'shaman_pvp_ripplingwaters', e: '🔨', d: 'From 0:17, every 19 seconds: about 2,800 Frost on the tank.' },
      { name: 'Violent Swell', tag: 'No melee / enrage', fx: 'swell', i: 'ability_shawaterelemental_split', e: '🌀', d: 'About 940 to everyone, again and again, whenever nobody is in melee range, and nonstop from the 5:00 enrage.' }
    ],
    units: [
      { k: 'tank', a: 90, r: 44 },
      { k: 'heal', a: 150, r: 140 }, { k: 'heal', a: 30, r: 140 },
      { k: 'melee', a: -132, r: 50 }, { k: 'melee', a: -48, r: 50 }, { k: 'melee', a: -90, r: 60 },
      { k: 'range', a: 165, r: 205 }, { k: 'range', a: 15, r: 205 }, { k: 'range', a: 115, r: 190 }, { k: 'range', a: 65, r: 190 }
    ],
    inside: function (x, y) { return Math.hypot(x - 300, y - 150) < 208; },
    rings: [],
    puddles: [[165, 216, 24], [435, 216, 24], [300, 252, 24]],
    pudStyle: { fill: 'rgba(110,210,90,.38)', stroke: '#8fe07a' },
    steps: [
      { n: 'Spread', t: 'Tank in front, melee behind and always in range, or Violent Swell hits everyone. Others 5+ yards apart. Press on the tank every 19s.', fx: [['press', 1800]], active: ['press', 'swell'] },
      { n: 'Power', t: 'Every 30s three players get Power Overwhelming: free spells, more haste, but a Frost pulse hits 8 yards. Step away and pump.', fx: [['power', 0]], active: ['power'] },
      { n: 'Flood', t: 'Every 28s: Merciless Flood, a 2s cast on everyone. You can\'t dodge it, so top the raid up before it lands.', fx: [['flood', 0], ['press', 5200]], active: ['flood', 'press'] },
      { n: 'Tears', t: 'Every 40s three Corrupted Tears run at the healers. Tank taunts them. Kill them apart: each leaves a green pool.', fx: [['tears', 0]], active: ['tears'] },
      { n: 'Clear stacks', t: 'When healers call it, carriers step into a pool: stacks gone, immune 30s. One per pool. Don\'t clear early.', pud: true, fx: [['poolClear', 0]], active: ['poolClear', 'power'] },
      { n: 'Burn', t: 'Below 30%: stop clearing and burn. Carriers keep 8+ yards from everyone. At 5:00 he enrages: Violent Swell over and over.', rad: function (u) { return u.k === 'range' || u.k === 'heal' ? u.r * 1.06 : u.r; }, fx: [['power', 0], ['swell', 6600]], active: ['power', 'swell'] }
    ]
  };

  /* ------------------------------------------------------------ Amethrax */
  bosses.amethrax = {
    id: 'amethrax', swapRoles: true, n: 5, file: 'amethrax.html', name: 'Amethrax', short: 'Amethrax',
    e: '💎', col: '#241236',
    pos: [0.5015, 0.4968],
    kind: 'Giant (crystal)', area: '',
    meta: '2 tanks, 2 healers, 6 damage', time: '',
    gist: 'Tank swaps on Crystal Breaker. Walk away from the crystals.',
    desc: 'Amethrax, Barrow Deeps boss 5: tank swaps on Crystal Breaker, plan cooldowns for Geode Pulse.',
    overview: [
      'Amethrax is a crystal giant on a one-minute loop: two raid-wide Geode Pulses, Attunement, three Crystal Breaker punches, then a giant crystal.',
      'Each punch makes the next one hit 50% harder (Jagged Wounds), so two tanks trade after every punch.',
      'It is Arcane damage, so bring Arcane resistance.',
      'Start in the south of the room, then walk him counter-clockwise, one spot per cycle.'
    ],
    todo: ['Tank him at the room edge, back to the wall.', 'Swap tanks after every Crystal Breaker.', 'Stay behind him. Only the active tank stands in front.', 'Walk away from every Unstable Amethyst crystal.', 'Kill him before the crystals fill the room.'],
    roles: {
      tank: ['Stand with your back to a wall so the knockback cannot throw you.', 'Trade after each Crystal Breaker. The other tank waits out of the cone and taunts.', 'Save defensives for punches with Jagged Wounds stacked.'],
      healer: ['Geode Pulse is about half of all damage taken. Plan cooldowns for it.', 'Keep the active tank full. Shield just before each punch.', 'Arcane resistance helps.'],
      melee: ['Stay behind him, never in front.', 'Walk away from crystals at once.', 'Ignore Crystal Revenants near 15%: they are reported immune.'],
      ranged: ['Stay behind him and walk away from every crystal.', 'Move along the wall with the boss.', 'Ignore Crystal Revenants near 15%.']
    },
    cheat: [['Always', 'Stay behind him'], ['Geode Pulse x2', 'Raid cooldowns'], ['Giant crystal', 'Walk away at once'], ['Crystal Breaker x3', 'Tanks trade each punch'], ['Room filling', 'Move him along the wall']],
    abilities: [
      { name: 'Geode Pulse', tag: 'Raid, twice a minute', fx: 'pulse', i: 'inv_datacrystal07', e: '💠', d: '1.9s cast at about :08 and :20 of every minute: about 845 Arcane to everyone, then about 125 a second for 5 seconds. Almost half of all damage taken.' },
      { name: 'Amethyst Attunement', tag: 'Warning, once a minute', fx: 'attune', i: 'spell_arcane_arcane04', e: '🔔', d: '3s cast around :20. He draws in the small crystals: punches and a giant crystal are next.' },
      { name: 'Crystal Breaker', tag: 'Tank, 3 a minute', fx: 'breaker', i: 'inv_weapon_hand_08', e: '👊', d: '1s cast at about :41, :50 and :60. Cone punch, about 6,200 physical, knockback and aggro drop. Jagged Wounds: the next punch hits 50% harder for 15 seconds.' },
      { name: 'Amethyst Expulsion', tag: 'Once a minute', fx: 'expel', i: 'spell_arcane_blast', e: '✨', d: '3s cast. A giant Unstable Amethyst crystal rises where he stands. Then move him to the next spot.' },
      { name: 'Unstable Amethyst', tag: 'Floor hazard', fx: 'unstable', i: 'inv_ability_spellslingermage_splinterspurple', e: '🔮', d: 'About 470 Arcane a second to anyone near a giant crystal. They stay all fight and fill the room.' }
    ],
    group: true, gmodes: { behind: { melee: [140, 48], heal: [180, 80], range: [-140, 70] } },
    map: { k: 0.4, ox: 510, oy: 545, reg: [20, 20, 1000, 1040], frac: [0.4584, 0.4263], fw: 0.1108, c: [528, 515],
      route: [[352, 920], [693, 798], [853, 515], [693, 233], [366, 233], [203, 515], [366, 798]],
      /* small geodes on the floor: Geode Pulse also bursts out of each one, so never stand next to them */
      geodes: [[892, 725], [892, 305], [528, 95], [164, 305], [164, 725], [550, 934], [590, 548], [468, 476]] },
    units: [
      { k: 'tank', a: 0, r: 33 }, { k: 'tank', a: -108, r: 42 },
      { k: 'heal', a: -133, r: 84 }, { k: 'heal', a: 133, r: 84 },
      { k: 'melee', a: -153, r: 31 }, { k: 'melee', a: 152, r: 32 }, { k: 'melee', a: 107, r: 43 },
      { k: 'range', a: -151, r: 58 }, { k: 'range', a: 180, r: 52 }, { k: 'range', a: 151, r: 59 }
    ],
    rings: [],
    steps: [
      { n: 'Route', at: 0, route: true, dur: 6500, t: 'Start at 1, walk him counter-clockwise one number a minute. Raid behind him; only the tank in front, back to the wall.' },
      { n: 'Geode Pulses', at: 0, t: 'Geode Pulse twice a minute: raid hit plus 5s of ticks. Raid cooldowns. Then Attunement: punches and a crystal are next.', fx: [['pulse', 0], ['attune', 8400]], active: ['pulse', 'attune'] },
      { n: 'Crystal Breaker', at: 0, dur: 14500, t: 'Three punches. Each knocks the tank back and drops aggro: other tank taunts at once. Each one makes the next 50% harder.', fx: [['breaker', 0]], active: ['breaker'] },
      { n: 'Expulsion', at: 0, tank: 1, dur: 11000, t: 'Amethyst Expulsion (3s cast) raises a giant crystal where he stands. Walk him to the next number and keep away from it.', fx: [['expel', 0]], active: ['expel', 'unstable'] },
      { n: 'Loop 2', at: 1, crystals: [0], tank: 1, dur: 17500, t: 'Same minute from spot 2: pulses, Attunement, three punches, Expulsion. The old crystal stays. Move to 3.', fx: [['pulse', 0], ['expel', 8800]], active: ['pulse', 'expel', 'unstable'] },
      { n: 'Loop 3', at: 2, crystals: [0, 1], tank: 1, dur: 17500, t: 'Spot 3. Two crystals now. Same minute, then move to 4. Stay behind him, away from every crystal.', fx: [['pulse', 0], ['expel', 8800]], active: ['pulse', 'expel', 'unstable'] },
      { n: 'Room fills', at: 3, crystals: [0, 1, 2], dur: 8000, t: 'Crystals stay all fight and fill the room. Keep walking him counter-clockwise. Kill him before it is full.', active: ['unstable'] }
    ]
  };


  /* ============ the prison wing (bosses 6-8). Timings and numbers from the first kill logs, Dec 15-16 ============ */
  /* unit placed at an absolute spot (x, y), stored relative to the boss at (bx, by) */
  function rel(k, x, y, bx, by, o) { var r = { k: k, a: Math.atan2(y - by, x - bx) * 180 / Math.PI, r: Math.hypot(x - bx, y - by), px: x, py: y }; for (var q in o || {}) r[q] = o[q]; return r; }

  /* ------------------------------------------------------------ Del'lynar Songwood */
  var DIMG = { img1: [125, 30], img2: [475, 30], img3: [160, 258], img4: [440, 258] };
  bosses.dellynar = {
    id: 'dellynar', swapRoles: true, bg: 'prison', acc: '#8ab4ff', bx: 300, by: 150, n: 6, file: 'dellynar-songwood.html', name: 'Del\'lynar Songwood', short: 'Del\'lynar',
    e: '🔮', col: '#14203a',
    pos: [0.5901, 0.3295],
    kind: 'Caster (arcane)', area: '',
    meta: '1 tank, 2 healers, 7 damage', time: '',
    gist: 'Soak the Arcane Orbs in two groups. Stay away from his images.',
    desc: 'Del\'lynar Songwood, Barrow Deeps boss 6: soak Arcane Orb in two groups that take turns, stay 8 yards from his images, top up before Time Stop.',
    overview: [
      'Del\'lynar is an arcane caster. Arcane Orb does about 40% of all damage, so the fight is about soaking it.',
      'Every 30 seconds an orb flies at the tank with 4 charges. Each player it passes through takes a charge; the charges left hit the whole raid.',
      'Soakers get Arcane Vulnerability for 30 seconds, so two soak groups take turns.',
      'About once a minute he teleports to a wall with his four images. Wait in the middle, then run to the far wall together.',
      'Below 10% he casts Time Stop: everyone is stunned for 12 seconds. When it ends, so does the fight.'
    ],
    todo: ['Know your soak group. Soak every other orb.', 'Stay 8 yards from his images. Never hit them.', 'Runic Tempest on you? Stand alone.', 'Before 10%: everyone to full health.'],
    roles: {
      tank: ['One tank is enough. With two, trade after each orb.', 'Keep him in the middle, away from the images.', 'Use a cooldown when an orb reaches you.'],
      healer: ['Arcane Orb is about 40% of all damage. Heal the soakers.', 'Get everyone to full before 10%: you are stunned too.', 'Arcane resistance helps.'],
      melee: ['Know your soak group. Step into the orb\'s path on your turn.', 'Arcane Vulnerability on you: skip the next orb.', 'Never hit the images.'],
      ranged: ['Stay 8+ yards from every image.', 'Runic Tempest on you: 5+ yards from everyone for 12 seconds.', 'Teleport: wait in the middle, then run to the far wall together.']
    },
    cheat: [['Always', '8 yards from images'], ['Arcane Orb', 'Your group soaks'], ['Arcane Vulnerability', 'Skip the next orb'], ['Runic Tempest', 'Stand alone'], ['Teleport', 'Middle, then far wall'], ['10%', 'Full health before Time Stop']],
    abilities: [
      { name: 'Arcane Orb', tag: 'At the tank, every 30s', fx: 'orb', i: 'spell_mage_arcaneorb', e: '🔵', d: '3.5s cast, from 0:20 then every 30 seconds. Flies at the tank with 4 charges. Each player it passes takes about 520 and removes a charge (1 always stays). When it lands, the raid is hit once per charge left.' },
      { name: 'Arcane Vulnerability', tag: 'Soakers, 30s', fx: 'vuln', i: 'spell_arcane_arcanetorrent', e: '🟣', d: 'Soaking gives +500% damage from orbs for 30 seconds. That is why two groups take turns.' },
      { name: 'Arcane Cascade', tag: 'Images, 8 yards', fx: 'cascade', i: 'spell_magic_lesserinvisibilty', e: '🧙', d: 'Four images that can\'t be hurt. About 1,250 every 2 seconds to anyone within 8 yards of one. Keep away and don\'t attack them.' },
      { name: 'Inexorable Advance', tag: 'About once a minute', fx: 'advance', i: 'spell_arcane_blink', e: '💫', d: 'He picks a wall, waits a few seconds, then teleports there with his images: about 2,800 to anyone within 10 yards of him or an image. Overflowing Mana pools follow: about 620 every half second for 6 seconds.' },
      { name: 'Runic Tempest', tag: '1 player, about once a minute', fx: 'rune', i: 'spell_arcane_arcane02', e: '🌀', d: 'After a short delay, about 415 to everyone within 5 yards of the player, for 12 seconds. Stand alone until it ends.' },
      { name: 'Time Stop', tag: 'Below 10%', fx: 'timestop', i: 'inv_misc_pocketwatch_01', e: '⏱️', d: 'Everyone is stunned for 12 seconds, healers too. He casts Open Portal (5s) and nothing comes through. When the stun ends, the fight is over.' }
    ],
    mobs: [
      { id: 'img1', e: '🧙', col: '#8ab4ff', size: 13 }, { id: 'img2', e: '🧙', col: '#8ab4ff', size: 13 },
      { id: 'img3', e: '🧙', col: '#8ab4ff', size: 13 }, { id: 'img4', e: '🧙', col: '#8ab4ff', size: 13 }
    ],
    units: [
      { k: 'tank', a: 90, r: 84 },
      { k: 'heal', a: -140, r: 120 }, { k: 'heal', a: -40, r: 120 },
      { k: 'melee', a: -60, r: 44, sg: 1 }, { k: 'melee', a: -120, r: 44, sg: 1 }, { k: 'melee', a: -90, r: 50, sg: 2 },
      { k: 'range', a: -165, r: 140, sg: 1 }, { k: 'range', a: -15, r: 140, sg: 2 }, { k: 'range', a: -110, r: 160, sg: 2 }, { k: 'range', a: -70, r: 160 }
    ],
    inside: function (x, y) { return Math.hypot(x - 300, y - 150) < 222; },
    rings: [],
    puddles: [[125, 30, 48], [475, 30, 48], [160, 258, 48], [440, 258, 48]],
    pudStyle: { fill: 'rgba(138,180,255,.16)', stroke: '#8ab4ff' },
    steps: [
      { n: 'Set up', pud: true, mobs: DIMG, t: 'Tank him in the middle. Everyone stays 8+ yards from his four images and never hits them.', fx: [['cascade', 0]], active: ['cascade'] },
      { n: 'Orb 1', pud: true, dur: 11500, mobs: DIMG, t: 'Arcane Orb flies at the tank with 4 charges. Group 1 stands in its path: each soaker takes a charge. Charges left hit the raid.', fx: [['orb', 0, 1]], active: ['orb', 'vuln'] },
      { n: 'Orb 2', pud: true, dur: 11500, mobs: DIMG, t: '30s later, the next orb. Group 1 still has Arcane Vulnerability (+500% orb damage), so group 2 soaks. Keep taking turns.', fx: [['orb', 0, 2]], active: ['orb', 'vuln'] },
      { n: 'Tempest', pud: true, dur: 10000, mobs: DIMG, t: 'About once a minute a player gets Runic Tempest: 5-yard damage for 12 seconds. Walk out and stand alone until it ends.', fx: [['rune', 0]], active: ['rune'] },
      { n: 'Teleport', pud: true, mobs: DIMG, dur: 14500, rad: function (u) { return u.k === 'tank' ? u.r : Math.min(u.r, 46); }, t: 'About once a minute: wait in the middle. He teleports to a wall with his images. Run to the far wall together, clear of the mana pools.', fx: [['advance', 0]], active: ['advance'] },
      { n: 'Time Stop', pud: true, mobs: DIMG, dur: 16500, prog: ['Del\'lynar', 10], t: 'Below 10%: heal everyone to full. Time Stop stuns the whole raid for 12 seconds. When it ends, the fight is over.', fx: [['timestop', 0]], active: ['timestop'] }
    ]
  };

  /* ------------------------------------------------------------ Ravus and Darlissa */
  var RV = [170, -20], RVM = { darlissa: [430, -20] }, RV2 = [170, 40];
  function parkA(u) { return u.park ? Math.atan2(u.py - RV2[1], u.px - RV2[0]) * 180 / Math.PI : u.a; }
  function parkR(u) { return u.park ? Math.hypot(u.px - RV2[0], u.py - RV2[1]) : u.r; }
  bosses.ravus = {
    id: 'ravus', swapRoles: true, bg: 'prison', room: 'hall', acc: '#ff6fb5', bx: RV[0], by: RV[1], n: 7, file: 'ravus-and-darlissa.html', name: 'Ravus and Darlissa', short: 'Ravus & Darlissa',
    e: '😈', col: '#2a1022',
    pos: [0.5981, 0.6555],
    kind: 'Demons (shadow)', area: '',
    meta: '2 tanks, 3 healers, 5 damage', time: '',
    gist: 'One tank each, 30 yards apart. Control the charmed players.',
    desc: 'Ravus and Darlissa, Barrow Deeps boss 7: two demons with shared health. Tank them apart, drop Out With a Bang pools at the back, control charmed players.',
    overview: [
      'An incubus and a succubus with one shared health bar. Each needs its own tank, at least 30 yards from the other.',
      'Start them at the back of the room. Out With a Bang leaves pools, so walk them forward as the back fills up.',
      'Primal Attraction charms the player farthest from each boss. Park a chosen player (a third healer or a warlock) in the far corner from each one.',
      'A charmed player walks toward the bosses and attacks people. Root, stun, slow or fear them; they break free at half health.',
      'A third healer helps. Shadow resistance helps.'
    ],
    todo: ['Tanks hold them 30+ yards apart.', 'Only tanks stand in front: Ravish can still one-shot anyone else.', 'Out With a Bang on you? Run out, drop it at the back.', 'Charmed player: root, stun, slow or fear them. No DoTs.'],
    roles: {
      tank: ['One boss each, 30+ yards apart, starting at the back.', 'Ravish hits for about 6,300 every 13 seconds. Defensives up.', 'Walk them forward together when the back fills with pools.'],
      healer: ['Tanks take Ravish every 13 seconds. Keep them topped.', 'Passion Nova hits everyone within 30 yards of a boss.', 'A third healer can park in a far corner for Primal Attraction.'],
      melee: ['Never stand in front of a boss.', 'Out With a Bang on you: run out of the raid before it goes off.', 'Stun or slow a charmed player if they reach you.'],
      ranged: ['Stand 30+ yards from both bosses if you can.', 'Root, fear or slow charmed players before they get within 15 yards (a frost trap or Blessing of Freedom helps when two paths cross). No DoTs on them.', 'Parked player: stay the farthest from your boss. Move when the raid moves.']
    },
    cheat: [['Always', 'Bosses 30+ yards apart'], ['Ravish', 'Only tanks in front'], ['Out With a Bang', 'Run out, pool at the back'], ['Primal Attraction', 'Parked player gets it'], ['Charmed', 'Root, stun, slow, fear'], ['Back full', 'Walk them forward']],
    abilities: [
      { name: 'Ravish', tag: 'Tanks, every 13s', fx: 'ravish', i: 'ability_warrior_decisivestrike', e: '🗡️', d: '2s cast, about every 13 seconds from each boss: about 6,000 to 6,600 physical on its tank. It can still kill anyone else.' },
      { name: 'Passion Nova', tag: '30 yards, every 20s', fx: 'nova', i: 'spell_shadow_shadowfury', e: '💜', d: '2s cast, about every 20 seconds from each boss: about 2,000 Shadow to everyone within 30 yards of it.' },
      { name: 'Out With a Bang', tag: '1 player each, every 30s', fx: 'bang', i: 'spell_fire_selfdestruct', e: '💥', d: 'At 0:10, then every 30 seconds, one player per boss. After 6 seconds: about 2,000 to everyone within 15 yards, and a Wicked Discharge pool (about 860 a second) stays.' },
      { name: 'Primal Attraction', tag: 'Farthest player, every 40s', fx: 'charm', i: 'spell_shadow_mindsteal', e: '💘', d: 'At 0:20, then every 40 seconds, each boss charms the player farthest from it. They walk toward the bosses attacking people and break free at half health (25% less bonus health since Dec 16). Within 15 yards of a boss they die (Heartbreak).' }
    ],
    mobs: [{ id: 'darlissa', e: '💋', col: '#ff6fb5', size: 25 }],
    units: [
      rel('tank', 170, 22, RV[0], RV[1]), rel('tank', 430, 22, RV[0], RV[1]),
      rel('heal', 300, 190, RV[0], RV[1]), rel('heal', 205, 205, RV[0], RV[1]), rel('heal', 565, 262, RV[0], RV[1], { park: 'ravus' }),
      rel('melee', 126, -12, RV[0], RV[1]), rel('melee', 474, -12, RV[0], RV[1]),
      rel('range', 300, 140, RV[0], RV[1]), rel('range', 395, 200, RV[0], RV[1]), rel('range', 35, 262, RV[0], RV[1], { park: 'darlissa' })
    ],
    inside: function (x, y) { return x > -2 && x < 602 && y > -66 && y < 368; },
    rings: [],
    steps: [
      { n: 'Set up', mobs: RVM, t: 'Tank them 30+ yards apart at the back. They share one health bar. A chosen player parks in each far corner.', fx: [['link', 0]], active: [] },
      { n: 'Ravish', mobs: RVM, t: 'Each boss casts Ravish (2s) about every 13 seconds: about 6,300 physical on its tank. It can still kill anyone else, so only tanks in front.', fx: [['ravish', 0]], active: ['ravish'] },
      { n: 'Bang', mobs: RVM, t: 'Every 30s, one player per boss. Run out of the raid: after 6s it blasts 15 yards and leaves a pool. Drop it at the back.', fx: [['bang', 0]], active: ['bang'] },
      { n: 'Charm', mobs: RVM, dur: 13500, t: 'Every 40s each boss charms the player farthest from it: the parked player. Root, stun, slow or fear them until they break free.', fx: [['charm', 0]], active: ['charm'] },
      { n: 'Nova', mobs: RVM, t: 'About every 20s from each boss: 2s cast, about 2,000 Shadow to everyone within 30 yards. Heal through it. Shadow resistance helps.', fx: [['nova', 0]], active: ['nova'] },
      { n: 'Move up', bx: RV2[0], by: RV2[1], mobs: { darlissa: [430, RV2[1]] }, ang: parkA, rad: parkR, t: 'Pools fill the back. Tanks walk both bosses forward together; the raid follows and the parked players stay farthest away.', fx: [['moveup', 0]], active: ['bang', 'charm'] }
    ]
  };

  /* ------------------------------------------------------------ Sonya Darkhallow */
  var SY = [300, 120], SYM = { eff1: [225, -62], eff2: [375, -62] };
  var SAV = { 1: [390, 84], 4: [362, 166], 5: [418, 166], 6: [390, 174] };   /* Avatar phase: second tank and the melee on the Avatar */
  function avA(u, i) { var p = SAV[i]; return p ? Math.atan2(p[1] - SY[1], p[0] - SY[0]) * 180 / Math.PI : u.a; }
  function avR(u, i) { var p = SAV[i]; return p ? Math.hypot(p[0] - SY[0], p[1] - SY[1]) : u.r; }
  bosses.sonya = {
    id: 'sonya', swapRoles: true, bg: 'prison', acc: '#9b7bff', shy: 52, bx: SY[0], by: SY[1], n: 8, file: 'sonya-darkhallow.html', name: 'Sonya Darkhallow', short: 'Sonya',
    e: '🗡️', col: '#1c1230',
    pos: [0.6827, 0.4921],
    kind: 'Fallen Warden (shadow)', area: '',
    meta: '2 tanks, 2 healers, 6 damage', time: '',
    gist: 'Tank swaps on Shadow Strike. At 20%, kill the Avatar, then burn her.',
    desc: 'Sonya Darkhallow, Barrow Deeps boss 8: tank swaps on Shadow Strike, bait the ambushes to the wall, hide from the effigies, kill the Avatar of Vengeance at 20%.',
    overview: [
      'Sonya is a rogue-style warden. Shadow Strike wrecks the tank\'s armor, so two tanks trade.',
      'Enveloping Shadows puts a shadow on everyone (half the damage since Dec 16), then three ambushes that knock back and leave pools. Bait them to the wall.',
      'Mark of the Raven: two Guardian Effigies beam a player. Break line of sight behind a pillar.',
      'At about 20% the Avatar of Vengeance comes. She takes 99% less damage until it dies, so kill it fast.',
      'Bring Shadow Protection and Concentration Aura. If you die in her room, run back down the stairs.'
    ],
    todo: ['Tank her mid-room. Swap on Shadow Strike.', 'Bait the ambushes at the wall.', 'Raven on you? Hide behind a pillar.', 'At 20%: kill the Avatar, then burn her.'],
    roles: {
      tank: ['Keep her in the middle: Forceful Kick knocks you back.', 'Trade after each Shadow Strike. Wait for the debuff to drop.', 'Second tank: pick up the Avatar at 20%, right beside her.'],
      healer: ['Shadows: damage on everyone, then three ambushes. Cooldowns for it.', 'Shadow Strike leaves a bleed and -95% armor on the tank.', 'Fan of Knives: a hit, then 15 seconds of ticks.'],
      melee: ['Stay behind her.', 'At 20%: everyone on the Avatar. Sappers and cooldowns.', 'Never hit the Spirits of Vengeance.'],
      ranged: ['Shadows: stand at the wall so ambush pools land there.', 'Mark of the Raven on you: hide behind a pillar, but spread: a Trap of Night roots everyone near it.', 'At 20%: all damage on the Avatar. She takes 99% less until it dies.']
    },
    cheat: [['Always', 'Middle, raid behind'], ['Shadow Strike', 'Other tank taunts'], ['Shadows', 'Bait ambushes at the wall'], ['Mark of the Raven', 'Behind a pillar'], ['20%: Avatar', 'Melee and Sappers on it'], ['Avatar dead', 'Burn her']],
    abilities: [
      { name: 'Shadow Strike', tag: 'Tank, every 20-25s', fx: 'sstrike', i: 'ability_rogue_shadowstrikes', e: '🗡️', d: '0.5s cast from 0:15. About 1,700, then 1,100 every 2 seconds, -25% speed and -95% armor. Forceful Kick knocks the tank back. Trade tanks.' },
      { name: 'Fan of Knives', tag: 'About every 75s', fx: 'fan', i: 'ability_rogue_fanofknives', e: '🔪', d: 'She blinks, then Fan of Knives from 0:20: about 2,100 nearby, then about 1,050 every 3 seconds for 15 seconds.' },
      { name: 'Enveloping Shadows', tag: 'Every 60-80s', fx: 'shadows', i: 'ability_rogue_envelopingshadows', e: '🌑', d: '3s cast at 0:40. Deepening Shadows: about 140 a second on everyone. Then three Shadow Barrage ambushes 5-10 seconds apart: about 2,950, a knockback and a Shadow Pool (about 470 a second).' },
      { name: 'Mark of the Raven', tag: 'Every 25-35s', fx: 'raven', i: 'ability_hunter_markedfordeath', e: '🐦', d: 'From 1:15. Two Guardian Effigies beam the marked player for 15 seconds. Break line of sight.' },
      { name: 'Trap of Night', tag: 'Root, 6s', fx: 'trap', i: 'ability_ensnare', e: '🪤', d: 'Roots the target and everyone near them for 6 seconds. Traps can hide in pillars and walls, so don\'t clump there (one hidden trap rooted a whole group).' },
      { name: 'Avatar of Vengeance', tag: 'At 20%', fx: 'avatar', i: 'spell_shadow_shadowform', e: '👹', d: 'She is stunned 5 seconds and takes 99% less damage while it lives. About 229,000 health and it can be stunned. Shadow Spheres hit the closest player for about 750 each, from 2 every 5 seconds up to 19. Spirits of Vengeance can\'t be hurt: ignore them.' },
      { name: 'Assimilate', tag: 'Avatar dies', fx: 'assimilate', i: 'spell_shadow_lifedrain02', e: '🩸', d: 'The Avatar dies, her damage reduction ends and the spheres stop. The first kill took the last 20% in 41 seconds.' }
    ],
    mobs: [
      { id: 'eff1', e: '🗿', col: '#9b7bff', size: 14 }, { id: 'eff2', e: '🗿', col: '#9b7bff', size: 14 },
      { id: 'avatar', e: '👹', col: '#b84dff', size: 22, tag: 1 },
      { id: 'sp1', e: '👻', col: '#7d8aa0', size: 11 }, { id: 'sp2', e: '👻', col: '#7d8aa0', size: 11 }
    ],
    pillars: [[165, 40, 18], [435, 40, 18], [170, 232, 18], [430, 232, 18]],
    units: [
      { k: 'tank', a: -90, r: 42 }, { k: 'tank', a: -130, r: 72 },
      { k: 'heal', a: 135, r: 130 }, { k: 'heal', a: 45, r: 130 },
      { k: 'melee', a: 70, r: 42 }, { k: 'melee', a: 110, r: 42 }, { k: 'melee', a: 90, r: 50 },
      { k: 'range', a: 155, r: 155 }, { k: 'range', a: 25, r: 155 }, { k: 'range', a: 90, r: 140 }
    ],
    inside: function (x, y) { return Math.hypot(x - 300, y - 150) < 222; },
    rings: [],
    steps: [
      { n: 'Set up', mobs: SYM, t: 'Tank her in the middle, away from walls: Forceful Kick knocks the tank back. Raid behind her. Shadow Protection and Concentration Aura.', fx: [['setup', 0]], active: [] },
      { n: 'Strike', mobs: SYM, t: 'Every 20-25s: a big hit, a bleed and -95% armor on the tank, then a kick back. The other tank taunts at once.', fx: [['sstrike', 0]], active: ['sstrike'] },
      { n: 'Knives', mobs: SYM, t: 'About every 75s she blinks and casts Fan of Knives: about 2,100 to everyone nearby, then a 15-second bleed. Healing cooldowns.', fx: [['fan', 0]], active: ['fan'] },
      { n: 'Shadows', mobs: SYM, dur: 14500, t: 'Enveloping Shadows: damage on everyone, then three ambushes that knock back and leave pools. Ranged bait them at the wall.', fx: [['shadows', 0]], active: ['shadows'] },
      { n: 'Raven', mobs: SYM, dur: 12500, t: 'Mark of the Raven: two effigies beam you for 15 seconds. Get behind a pillar. Trap of Night roots a player for 6 seconds.', fx: [['raven', 0], ['trap', 6200]], active: ['raven', 'trap'] },
      { n: 'Avatar', mobs: { eff1: SYM.eff1, eff2: SYM.eff2, avatar: [390, 128], sp1: [205, 128], sp2: [482, 98] }, shield: true, ang: avA, rad: avR, dur: 13000, prog: ['Sonya', 20], t: 'At 20% she is stunned and shielded (-99% damage). Second tank takes the Avatar beside her; melee, Sappers and cooldowns on it. Ignore the spirits.', fx: [['avatar', 0]], active: ['avatar'] },
      { n: 'Burn', mobs: { eff1: SYM.eff1, eff2: SYM.eff2, avatar: [390, 128] }, shield: true, ang: avA, rad: avR, dur: 10500, prog: ['Sonya', 20], t: 'Avatar dead: Assimilate ends her shield and the spheres stop. Everyone back on her and burn the last 20%.', fx: [['assimilate', 0]], active: ['assimilate'] }
    ]
  };


  /* ------------------------------------------------------------ Umbrinoth (secret boss, behind Sonya) */
  var UM = [300, 110], UMW = { imp1: [200, 20], imp2: [250, 8], imp3: [350, 8], imp4: [400, 20], imp5: [225, 60], imp6: [375, 60] };
  bosses.umbrinoth = {
    id: 'umbrinoth', swapRoles: true, bg: 'prison', acc: '#ff6a28', bx: UM[0], by: UM[1], n: 9, file: 'umbrinoth.html', name: 'Umbrinoth', short: 'Umbrinoth',
    e: '😈', col: '#2a1008',
    pos: [0.7300, 0.5300],
    kind: 'Pit Lord (fire, secret boss)', area: '',
    meta: '1 tank, 3 healers, 6 damage', time: 'About 8 minutes',
    gist: 'Share every Infernal Slash. Step out of Doom. Kill each wave.',
    desc: 'Umbrinoth, the secret Barrow Deeps boss: a Pit Lord behind Sonya. Share Infernal Slash, step away from Mark of Doom, kill four demon waves, beat the 8:30 berserk.',
    overview: [
      'Umbrinoth is the secret ninth boss: a Pit Lord in the Vault of Chains. Kill Sonya, then resurrect her corpse (any resurrection) to open the way.',
      'Fire damage all fight. Bring Fire Resistance and a Greater Fire Protection Potion. Berserk at about 8:30, so keep pace: near 60% before 4:00, near 20% shortly after 7:00.',
      'Infernal Slash every 20s hits what is in front for 8,435 Fire split between them. At least 5 players must share it.',
      'Mark of Doom kills in 10s unless a curse removal clears it. Mark of Chaos drops fire, then an Infernal. Move out of the raid for both.',
      'At 80%, 60%, 40% and 20% a Nether Tear brings a demon wave. Kill each wave, then back on him.',
      'Not part of Conqueror of the Deeps, and not nerfed on Dec 16.'
    ],
    todo: ['Slash: 5+ players in front to share it.', 'Doom on you? Run 5 yards from everyone, get the curse removed.', 'Chaos on you? Go to a corner. Dispel it; the Infernal still spawns.', 'Waves at 80, 60, 40 and 20%.'],
    roles: {
      tank: ['Hold him facing away from the raid. Turn him toward it just before each Infernal Slash.', 'Doom on you? Melee step back first, then get the curse removed.', 'The Felguard at 60% and 20%: nobody tanks it. Hand it to the kiter.'],
      healer: ['Rain of Chaos is more than half of all damage. Group heals.', 'Infernal Slash is split: heal everyone who shared it.', 'One mage or druid for curses, one priest or paladin for magic. Dispel Chaos, remove Doom.'],
      melee: ['Stand behind him, 5 yards apart. At least 5 of you in front of the turn.', 'Doom on you: step 5 yards from everyone.', 'Kill the Fel Imps beside the boss. Their death blast hits 10 yards.'],
      ranged: ['Spread 5 yards. Leave Rain of Chaos circles at once.', 'One of you kites the Enraged Felguard at 60% and 20%. Others stun and kill it.', 'Chaos on you: corner, then dispel. The Infernal still spawns there.']
    },
    cheat: [['Always', 'Fire resist, 5 yards apart'], ['Infernal Slash', '5+ share it'], ['Rain of Chaos', 'Walk out'], ['Mark of Doom', 'Alone, then curse removal'], ['Mark of Chaos', 'Corner, dispel'], ['80/60/40/20%', 'Kill the wave']],
    abilities: [
      { name: 'Infernal Slash', tag: 'Frontal, every 20s', fx: 'umslash', i: 'ability_warrior_cleave', e: '🔥', d: 'First at about 0:10, then about every 20s. A frontal cleave: 8,435 Fire split among everyone hit. Those hit take 50% more from the next Slash for 20s. At least 5 players must share it.' },
      { name: 'Rain of Chaos', tag: 'Raid, every 30s', fx: 'umrain', i: 'spell_fire_selfdestruct', e: '☄️', d: 'First at 0:30, then about every 30s. Fire for 6s: 422 every 0.5s. More than half of all damage in the fight. Leave the circles.' },
      { name: 'Mark of Doom', tag: '1 player', fx: 'ummarks', i: 'spell_shadow_curseofsargeras', e: '💀', d: 'Kills the player in 10s. If removed, it explodes on players within 3 yards. Step 5 yards from everyone, then Remove Lesser Curse or Remove Curse.' },
      { name: 'Mark of Chaos', tag: '1 player, with Doom', fx: 'ummarks', i: 'spell_fire_felflamering', e: '🌋', d: 'Fire under the target for 10s, then an Infernal spawns there. Go to a corner and dispel it with Dispel Magic or Cleanse. The Infernal still spawns.' },
      { name: 'Hellfire', tag: 'Each Infernal, 10 yards', fx: 'ummarks', i: 'spell_fire_incinerate', e: '🔥', d: 'About 1,720 Fire every 3s to anyone within 10 yards of an Infernal. Keep them away from the raid.' },
      { name: 'Nether Tear', tag: '80, 60, 40, 20%', fx: 'umimps', i: 'spell_arcane_portaldalaran', e: '🌀', d: 'A portal opens at each threshold and a different demon group comes out. The portal lasts 15s and sends Fel Imps.' },
      { name: 'Phase Explosion', tag: 'Fel Imp dies', fx: 'umimps', i: 'spell_fire_felflamestrike', e: '💥', d: 'When a Fel Imp dies it blasts about 2,500 to 2,800 Fire within 10 yards. Kill them beside the boss with AoE and spread out of the blasts.' },
      { name: 'Enraged Felguard', tag: '60% and 20%', fx: 'umguard', i: 'spell_shadow_summonfelguard', e: '👹', d: 'Nobody tanks it. One ranged player kites it while others stun and kill it. Leeching Strike heals it.' },
      { name: 'Felhunters', tag: '40% and 20%', fx: 'umhunt', i: 'spell_shadow_summonfelhunter', e: '🐕', d: 'Four Felhunters linked to the boss by Fel Infusion. At 40% pull them together and AoE them. At 20% ignore them and burn Umbrinoth.' },
      { name: 'Cave In', tag: 'About 15%', fx: 'umcave', i: 'spell_nature_earthquake', e: '🪨', d: 'A 4s cast, then a 2s stun for everyone within 40 yards. Might of the Legion at 20% also gives him 15% faster attacks.' },
      { name: 'Berserk', tag: 'About 8:30', fx: 'umcave', i: 'spell_shadow_unholyfrenzy', e: '⏱️', d: 'About 8:30: 150% faster attacks and +500 Physical per hit. The raid cannot survive it.' }
    ],
    mobs: [
      { id: 'imp1', e: '👿', col: '#ff6a28', size: 9 }, { id: 'imp2', e: '👿', col: '#ff6a28', size: 9 }, { id: 'imp3', e: '👿', col: '#ff6a28', size: 9 },
      { id: 'imp4', e: '👿', col: '#ff6a28', size: 9 }, { id: 'imp5', e: '👿', col: '#ff6a28', size: 9 }, { id: 'imp6', e: '👿', col: '#ff6a28', size: 9 },
      { id: 'guard', e: '👹', col: '#b84dff', size: 20 }, { id: 'hunt', e: '🐕', col: '#4dd0a0', size: 12 }
    ],
    units: [
      { k: 'tank', a: -90, r: 44 },
      { k: 'heal', a: 135, r: 140 }, { k: 'heal', a: 45, r: 140 }, { k: 'heal', a: 90, r: 160 },
      { k: 'melee', a: 65, r: 46 }, { k: 'melee', a: 90, r: 50 }, { k: 'melee', a: 115, r: 46 },
      { k: 'range', a: 160, r: 120 }, { k: 'range', a: 20, r: 120 }, { k: 'range', a: 90, r: 118 }
    ],
    inside: function (x, y) { return Math.hypot(x - 300, y - 150) < 222; },
    rings: [],
    steps: [
      { n: 'Set up', t: 'Fire Resistance Aura or Totem and a Greater Fire Protection Potion. One mage or druid for curses, one priest or paladin for magic. The raid stands behind him, 5 yards apart.', fx: [['umsetup', 0]], active: [] },
      { n: 'Slash', t: 'Every 20s the tank turns him toward the raid: 8,435 Fire split between everyone hit. At least 5 players must be in front. The next Slash hits 50% harder on those hit.', fx: [['umslash', 0]], active: ['umslash'] },
      { n: 'Rain', t: 'Every 30s: Rain of Chaos. Fire circles under the raid, 422 every 0.5s for 6s. Walk out at once.', fx: [['umrain', 0]], active: ['umrain'] },
      { n: 'Marks', dur: 12500, t: 'Doom on one player, Chaos on another. Doom: 5 yards from everyone, curse removal. Chaos: corner, dispel. The Infernal still spawns there.', fx: [['ummarks', 0]], active: ['ummarks'] },
      { n: '80% imps', mobs: UMW, dur: 11000, t: 'Nether Tear: about 12 Fel Imps. Kill them next to the boss with AoE. Each one blasts 10 yards when it dies.', fx: [['umimps', 0]], active: ['umimps'] },
      { n: '60% Felguard', mobs: { guard: [300, 40] }, dur: 11000, t: 'Enraged Felguard. Nobody tanks it. One ranged kites it, others stun and kill it. Leeching Strike heals it.', fx: [['umguard', 0]], active: ['umguard'] },
      { n: '40% Hunters', mobs: { hunt: [300, 40] }, dur: 11000, t: 'Four Felhunters linked to him. Pull them together and AoE them down.', fx: [['umhunt', 0]], active: ['umhunt'] },
      { n: '20% Burn', mobs: { guard: [240, 40], hunt: [360, 40] }, dur: 11000, t: 'Felguard, Felhunters and imps. Kite the Felguard, ignore the rest, and put every cooldown on Umbrinoth. Cave In stuns at about 15%.', fx: [['umcave', 0]], active: ['umcave'] }
    ]
  };

  return {
    name: 'The Barrow Deeps',
    order: ['chillhowl', 'tangleclaw', 'khalith', 'well', 'amethrax', 'dellynar', 'ravus', 'sonya', 'umbrinoth'],
    bosses: bosses,
    locked: [],
    overview: [
      'The Barrow Deeps is the 10-player raid under Mount Hyjal: level 60, 8 bosses, weekly reset, no attunement.',
      'Click a boss on the map or in the list to open its fight.',
      'Eight bosses count for the achievement. The last three sit behind the Vord\'anaar Prison door. A secret ninth, Umbrinoth, waits behind Sonya.'
    ],
    entrances: [
      ['Winterspring', 'Ruins of Kel\'Theril, about 50, 47. First boss: Chillhowl. Most raids use this door.'],
      ['Mount Hyjal', 'Tainted Foothills, about 70, 62. First boss: Well of Sorrow.'],
      ['Blackmaw Hold', 'Portal behind Varrox Bleakhoof, the last boss of the dungeon.']
    ],
    door: [
      'Kill the first five bosses. Each drops a shard.',
      'Combine them into a Corrupted Gemstone. It starts Secret of the Barrow Deeps: take it to Thera Duskwhisper in Winterspring.',
      'Reach Honored with The Watchers. Trash pays up to Friendly; boss kills and Unsullied Owl Statuettes (1,500 each) do the rest.',
      'Buy Intricate Filigree (200 gold) from Nelanna Keeneye and forge the Brooch of the Wardens.'
    ]
  };
})();
