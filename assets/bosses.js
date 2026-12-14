/* Barrow Deeps data. Edit text, map pins (pos = [x,y] as fractions of the map) and steps here. */
window.BD = (function () {
  var R = function (a, b) { return function (u, i) { return i < 2 ? a : b + (i % 3) * 8; }; };
  function T(i) { return i; }

  var bosses = {};

  /* ------------------------------------------------------------ Chillhowl */
  bosses.chillhowl = {
    id: 'chillhowl', bg: 'cavern', bx: 300, by: 40, n: 1, file: 'chillhowl.html', name: 'Chillhowl', short: 'Chillhowl',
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
      ranged: ['5+ yards apart, always.', 'Boulder on you? Step off when the cast ends.', 'Squall: walk out, 20+ yards by the end.', 'Stay out of the snow.']
    },
    cheat: [['Always', '5+ yards apart'], ['Spike or boulder', 'Move away from the group'], ['Squall starts', 'Run away from him'], ['Squall ends', 'Be 20+ yards out'], ['After the slam', 'Drag him to clean floor'], ['8 to 10 stacks', 'Swap tanks']],
    abilities: [
      { name: 'Stalagmite Upheaval', tag: 'Two players, every 10s', fx: 'stalagmite', i: 'spell_frost_iceshard', e: '🧊', d: 'Every 10s from 0:12: two spikes race underground to two players. About 1,560 Frost to them and anyone within 5 yards.' },
      { name: 'Snowlder Toss', tag: 'Player, every 24s', fx: 'snowlder', i: 'inv_ammo_snowball', e: '⛄', d: 'Every 24s from 0:16. 1.5s cast at a player: about 3,000 Frost and a knockback within 5 yards. Step off when the cast ends.' },
      { name: 'Rime Slam', tag: 'Tank, every 10s', fx: 'rime', i: 'spell_frost_iceclaw', e: '🧊', d: 'Every 10s from 0:09, about 2,200 Frost. Each hit adds Bitter Cold (+2% next slam), which never drops.' },
      { name: 'Frigid Squall', tag: 'Raid, every 51s', fx: 'squall', i: 'spell_shadow_soulleech_2', e: '🌬️', d: 'First at 0:30-0:46, then every 51s. Drags everyone in for 10 seconds. Run away the whole time, tanks too.' },
      { name: 'Blizzard', tag: 'Raid, during the pull', fx: 'blizzard', i: 'spell_frost_icestorm', e: '🌨️', d: 'About 700 Frost every 2s to everyone during the pull.' },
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
    id: 'tangleclaw', bg: 'furbolg', bx: 300, by: 55, n: 2, file: 'elder-tangleclaw.html', name: 'Elder Tangleclaw', short: 'Tangleclaw',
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
    todo: ['Spread 5+ yards so Chain Lightning cannot jump.', 'Single-target the totems: Fire, Wind, Water, Earth.', 'Break bubbles first, starting with healers.'],
    roles: {
      tank: ['Pull him to the north wall, in front of the doorway, facing away from the raid. That leaves the whole room for the ranged.', 'Defensive while the Wind Totem lives: every hit speeds him up.', 'Pick up the Rumblers from the Earth Totem.', 'Save cooldowns for the four-totem burst at 30%.'],
      healer: ['Top up after every Flame Nova. It grows 20% each pulse.', 'In a Crushing Waters bubble? The raid breaks you out first.', 'Save cooldowns for the four-totem burst.'],
      melee: ['Stand behind him, 5 yards from each other.', 'Totems only take single-target damage. Switch as they land.', 'Break bubbles fast: killing the Water Totem does not free them.'],
      ranged: ['Spread 5+ yards: Chain Lightning jumps to anyone within 5.', 'Single-target each totem in order. DoTs and AoE do nothing.', 'Break bubbles fast.']
    },
    cheat: [['Always', 'Spread 5+ yards'], ['Bubble', 'Break it first'], ['Totems land', 'Fire, Wind, Water, Earth'], ['Wind Totem up', 'Tank cooldown'], ['Earth Totem', 'Tank holds the Rumblers'], ['About 30%', 'All four totems: cooldowns']],
    abilities: [
      { name: 'Chain Lightning', tag: 'Random player', fx: 'chain', i: 'spell_nature_chainlightning', e: '⚡', d: '3s cast about every 5 seconds: about 2,000 Nature, jumping to up to 5 players within 5 yards of each other. Spread.' },
      { name: 'Fire Totem', tag: 'Flame Nova, raid', fx: 'flame', i: 'spell_shaman_improvedfirenova', e: '🔥', d: 'Flame Nova on the whole raid, 20% stronger every pulse (Kindling Flame). Kill it first.' },
      { name: 'Wind Totem', tag: 'Furious Assault, tank', fx: 'wind', i: 'ability_skyreach_four_wind', e: '💨', d: 'Every hit on the tank adds 10% attack speed, stacking until the totem dies. Kill it second.' },
      { name: 'Water Totem', tag: 'Crushing Waters, player', fx: 'bubble', i: 'inv_elemental_primal_water', e: '💧', d: 'Bubbles a player: about 625 Nature every 1.5s. Break the bubble (about 4,400 health): killing the totem does not free them.' },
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
    id: 'khalith', bg: 'webs', n: 3, file: 'khalith.html', name: 'Khalith the Dreadspinner', short: 'Khalith',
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
      healer: ['Cure Ruinous Blight fast: a poison for 15 seconds, about 8 times a kill.', 'Pre-shield the tank before Dreadful Pierce.', 'Fixated? Loop Arrax like everyone else.'],
      melee: ['Stand on Arrax\'s sides and back. Khalith passes through you: cleave both.', 'Rogues and warriors: keep the slow on Khalith.', 'Step out of the runner\'s way, then back in.'],
      ranged: ['Spread outside the loop. Frostbolt and Concussive Shot keep Khalith slowed.', 'Fixated? Walk a circle around Arrax through the melee, never into the ranged.', 'Cocoon? Switch to it at once.']
    },
    cheat: [['Always', 'Khalith slowed'], ['Fixated', 'Loop Arrax through the melee'], ['Fixate ends', 'Don\'t stand next to her'], ['Ruinous Blight', 'Cure the poison'], ['Cocoon', 'Break it at once'], ['End', 'Both die together']],
    abilities: [
      { name: 'Fixate', tag: 'Khalith, one player', fx: 'fixate', i: 'inv_ability_poison_missile', e: '🎯', d: '1s cast. Chases one random player for 20 seconds, then recasts on someone new at once. Loop Arrax through the melee with her slowed.' },
      { name: 'Coiled Gallows', tag: 'Khalith, caught player', fx: 'webs', i: 'inv_misc_web_01', e: '🕸️', d: '3s cast when she reaches her target. Cocoons them until the raid breaks it. The web stays on the floor and slows: walk around it.' },
      { name: 'Ruinous Blight', tag: 'Arrax, raid poison', fx: 'blight', i: 'inv_ability_poison_orb', e: '☠️', d: 'About 2,100 Nature to everyone plus a poison: 375 every 3 seconds for 15 seconds. Cure it.' },
      { name: 'Dreadful Pierce', tag: 'Arrax, tank', fx: 'pierce', i: 'inv_minespider2_blood', e: '🕷️', d: '2s cast every 15 to 17 seconds: about 9,400 physical on the tank. Defensive or a pre-shield.' },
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
      { n: 'Set up', t: 'Tank holds Arrax in the middle, never moves it. Melee on its sides and back, ranged outside the loop. Keep Khalith slowed all fight.', mobs: { khalith: [430, 70] }, fx: [['slowK', 600], ['pierce', 2600]], active: ['pierce'] },
      { n: 'Fixate', dur: 15000, t: 'Khalith chases one player for 20s. They loop Arrax through the melee, Khalith slowed behind. Melee cleave both on every pass.', mobs: { khalith: [430, 70] }, fx: [['fixate', 0]], active: ['fixate'] },
      { n: 'Next fixate', dur: 15000, t: 'At 20s she recasts on someone new at once. Don\'t stand next to her when it ends. New runner loops; the old one walks back.', mobs: { khalith: [430, 70] }, fx: [['fixate2', 0]], active: ['fixate'] },
      { n: 'Blight', t: 'Ruinous Blight: raid damage plus a 15s poison, about 8 a kill. Cure it fast. Dreadful Pierce hits the tank every 15 to 17s.', mobs: { khalith: [420, 64] }, fx: [['blight', 0], ['pierce', 5600]], active: ['blight', 'pierce'] },
      { n: 'Caught', dur: 15000, t: 'Slow drops, she catches the runner: Coiled Gallows (3s) cocoons them. Everyone breaks them out. The web stays: walk around it.', mobs: { khalith: [430, 70] }, fx: [['caught', 0]], active: ['webs', 'fixate'] },
      { n: 'Together', prog: ['Both spiders', 6], t: 'They share all damage. If one dies first, the other enrages, and Arrax berserks at 5 minutes. Bring both down together.', mobs: { khalith: [368, 96] }, fx: [['together', 0]], active: ['together'] }
    ]
  };

  /* ------------------------------------------------------------ Well of Sorrow */
  bosses.well = {
    id: 'well', bg: 'well', bx: 300, by: 22, n: 4, file: 'well-of-sorrow.html', name: 'Well of Sorrow', short: 'Well of Sorrow',
    e: '💧', col: '#0a2236',
    pos: [0.131, 0.309],
    kind: 'Elemental (water)', area: '',
    meta: '1 tank, 2 healers, 7 damage', time: '4 minute enrage',
    gist: 'A damage race: kill it before the 4-minute enrage.',
    desc: 'Well of Sorrow, Barrow Deeps boss 4: a 4-minute damage race. Spread, ride Power Overwhelming, clear stacks in Tear pools.',
    overview: [
      'The Well of Sorrow is a damage check with a hard enrage at 4:00.',
      'Every 30 seconds three players get Power Overwhelming: free spells and haste, but every stack pulses Frost on them and anyone within 8 yards.',
      'Corrupted Tears leave green pools. Stepping in one clears your stacks and makes you immune for 30 seconds.',
      'He never moves: the Well sits at the north end of its round chamber, with room behind it for the melee.',
      'Where: round chamber, first boss from the Mount Hyjal entrance.'
    ],
    todo: ['Melee always in range. Everyone else spread.', 'Power on you? Step 8 yards from others and pump.', 'Kill Tears apart. One player per pool.', 'Below 30%, stop clearing and burn before 4:00.'],
    roles: {
      tank: ['Hold him in front. Hydraulic Press every 19 seconds.', 'Taunt every Corrupted Tear off the healers.', 'Kill Tears in separate spots so the pools don\'t overlap.'],
      healer: ['Power Overwhelming is the top killer. Watch the carriers.', 'Top everyone up before every Merciless Flood.', 'Call the pool clears. One player per pool.'],
      melee: ['Stay in melee range all fight, or Violent Swell hits the raid.', 'Got Power Overwhelming? Space out from the other melee.', 'Hit the Tears where the tank puts them.'],
      ranged: ['Spread 5+ yards, and 8+ from anyone with Power Overwhelming.', 'Power on you? Step out and use your most expensive spells.', 'Clear in a pool only when the healers call it.']
    },
    cheat: [['Always', 'Spread, melee in range'], ['Power Overwhelming', '8 yards from others, pump'], ['Tears', 'Tank taunts, kill apart'], ['Healer calls it', 'Clear in a pool, one per pool'], ['Merciless Flood', 'Heal everyone up'], ['Below 30%', 'Stop clearing, burn']],
    abilities: [
      { name: 'Power Overwhelming', tag: '3 players, every 30s', fx: 'power', i: 'inv_artifact_powerofthedarkside', e: '🔮', d: 'From 0:14, every 30 seconds, 3s cast. Free spells and +3% haste a stack; every 3 seconds a new stack pulses Frost on you and anyone within 8 yards.' },
      { name: 'Corrupted Tears', tag: '3 adds, every 40s', fx: 'tears', i: 'inv_maldraxxusslime_green', e: '🟢', d: 'Three at 0:31, then every 40 seconds. They run at the healers, so the tank taunts them. Each leaves a green pool where it dies.' },
      { name: 'Fel Drenched', tag: 'Green pools', fx: 'poolClear', i: 'spell_fel_incinerate', e: '🟩', d: 'Step in a pool: your Power Overwhelming stacks are gone and you are immune for 30 seconds. One player per pool.' },
      { name: 'Merciless Flood', tag: 'Raid, every 28s', fx: 'flood', i: 'shaman_pvp_ripplingwaters', e: '🌊', d: 'From 0:25, every 28 seconds. 2s cast, about 1,500 Frost to everyone. No dodging it: heal up before it lands.' },
      { name: 'Hydraulic Press', tag: 'Tank, every 19s', fx: 'press', i: 'shaman_pvp_ripplingwaters', e: '🔨', d: 'From 0:17, every 19 seconds: about 2,800 Frost on the tank.' },
      { name: 'Violent Swell', tag: 'No melee / enrage', fx: 'swell', i: 'ability_shawaterelemental_split', e: '🌀', d: 'About 940 to everyone, again and again, whenever nobody is in melee range, and nonstop from the 4:00 enrage.' }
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
      { n: 'Burn', t: 'Below 30%: stop clearing and burn. Carriers keep 8+ yards from everyone. At 4:00 he enrages: Violent Swell over and over.', rad: function (u) { return u.k === 'range' || u.k === 'heal' ? u.r * 1.06 : u.r; }, fx: [['power', 0], ['swell', 6600]], active: ['power', 'swell'] }
    ]
  };

  /* ------------------------------------------------------------ Amethrax */
  bosses.amethrax = {
    id: 'amethrax', n: 5, file: 'amethrax.html', name: 'Amethrax', short: 'Amethrax',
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
      tank: ['Stand with your back to a wall so the knockback cannot throw you.', 'Trade after each Crystal Breaker. The other tank taunts.', 'Save defensives for punches with Jagged Wounds stacked.'],
      healer: ['Geode Pulse is about half of all damage taken. Plan cooldowns for it.', 'Keep the active tank up through each punch.', 'Arcane resistance helps.'],
      melee: ['Stay behind him, never in front.', 'Walk away from crystals at once.', 'Ignore Crystal Revenants near 15%: they are reported immune.'],
      ranged: ['Stay behind him and walk away from every crystal.', 'Move along the wall with the boss.', 'Ignore Crystal Revenants near 15%.']
    },
    cheat: [['Always', 'Stay behind him'], ['Geode Pulse x2', 'Raid cooldowns'], ['Giant crystal', 'Walk away at once'], ['Crystal Breaker x3', 'Tanks trade each punch'], ['Room filling', 'Move him along the wall']],
    abilities: [
      { name: 'Geode Pulse', tag: 'Raid, twice a minute', fx: 'pulse', i: 'inv_datacrystal07', e: '💠', d: '1.9s cast at about :08 and :20 of every minute: about 1,100 Arcane to everyone, then 156 a second for 5 seconds. Almost half of all damage taken.' },
      { name: 'Amethyst Attunement', tag: 'Warning, once a minute', fx: 'attune', i: 'spell_arcane_arcane04', e: '🔔', d: '3s cast around :20. He draws in the small crystals: punches and a giant crystal are next.' },
      { name: 'Crystal Breaker', tag: 'Tank, 3 a minute', fx: 'breaker', i: 'inv_weapon_hand_08', e: '👊', d: '1s cast at about :41, :50 and :60. Cone punch, about 7,800 physical, knockback and aggro drop. Jagged Wounds: the next punch hits 50% harder for 20 seconds.' },
      { name: 'Amethyst Expulsion', tag: 'Once a minute', fx: 'expel', i: 'spell_arcane_blast', e: '✨', d: '3s cast. A giant Unstable Amethyst crystal rises where he stands. Then move him to the next spot.' },
      { name: 'Unstable Amethyst', tag: 'Floor hazard', fx: 'unstable', i: 'inv_ability_spellslingermage_splinterspurple', e: '🔮', d: 'About 625 Arcane a second to anyone near a giant crystal. They stay all fight and fill the room.' }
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

  return {
    name: 'The Barrow Deeps',
    order: ['chillhowl', 'tangleclaw', 'khalith', 'well', 'amethrax'],
    bosses: bosses,
    locked: [
      { id: 'dellynar', img: 'assets/portraits/dellynar.png', n: 6, name: 'Del\'lynar Songwood', e: '🔮', pos: [0.5901, 0.3295], gist: 'An arcane caster with mirror images, a chasing orb and a Time Stop, going by the game files. Behind the prison door.' },
      { id: 'ravus', img: 'assets/portraits/ravus.png', n: 7, name: 'Ravus and Darlissa', e: '😈', pos: [0.5981, 0.6555], gist: 'An incubus and a succubus bound together who charm players, going by the game files. Behind the prison door.' },
      { id: 'sonya', img: 'assets/portraits/sonya.png', n: 8, name: 'Sonya Darkhallow', e: '🗡️', pos: [0.6827, 0.4921], gist: 'The Fallen Warden and likely the last boss: Fan of Knives, Shadowstep, shadow waves and pools, going by the game files. Behind the prison door.' }
    ],
    overview: [
      'The Barrow Deeps is the 10-player raid under Mount Hyjal: level 60, 8 bosses, weekly reset, no attunement.',
      'Click a boss on the map or in the list to open its fight.',
      'Five bosses are open now. Three sit behind the Vord\'anaar Prison door.'
    ],
    entrances: [
      ['Winterspring', 'Ruins of Kel\'Theril, about 50, 47. First boss: Chillhowl. Most raids use this door.'],
      ['Mount Hyjal', 'Tainted Foothills, about 70, 62. First boss: Well of Sorrow.'],
      ['Blackmaw Hold', 'Portal behind Varrox Bleakhoof, the last boss of the dungeon.']
    ],
    door: [
      'Kill the five open bosses. Each drops a shard.',
      'Combine them into a Corrupted Gemstone. It starts Secret of the Barrow Deeps: take it to Thera Duskwhisper in Winterspring.',
      'Reach Honored with The Watchers. Trash pays up to Friendly; boss kills and Unsullied Owl Statuettes (1,500 each) do the rest.',
      'Buy Intricate Filigree (200 gold) from Nelanna Keeneye and forge the Brooch of the Wardens.'
    ]
  };
})();
