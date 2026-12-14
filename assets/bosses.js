/* Barrow Deeps data. Edit text, map pins (pos = [x,y] as fractions of the map) and steps here. */
window.BD = (function () {
  var R = function (a, b) { return function (u, i) { return i < 2 ? a : b + (i % 3) * 8; }; };
  function T(i) { return i; }

  var bosses = {};

  /* ------------------------------------------------------------ Chillhowl */
  bosses.chillhowl = {
    id: 'chillhowl', bg: 'cavern', n: 1, file: 'chillhowl.html', name: 'Chillhowl', short: 'Chillhowl',
    img: 'assets/portraits/chillhowl.png', e: '❄️', col: '#10202c',
    pos: [0.3125, 0.4734],
    kind: 'Beast (yeti)', area: '',
    meta: '2 tanks, 2 healers, 6 damage', time: '3 to 5 minutes',
    gist: 'Tank swaps on Bitter Cold. Run out of Frigid Squall.',
    desc: 'Chillhowl, Barrow Deeps boss 1: tank swaps on Bitter Cold, ranged spread 8 yards, run out of Frigid Squall.',
    overview: [
      'Chillhowl is a tank race. Every Rime Slam adds a Bitter Cold stack (+2% damage on the next slam), so two tanks trade him.',
      'The raid stays spread, runs out of Frigid Squall, and dodges the snow he leaves behind.',
      'Where: Shimmering Cavern, first boss from the Winterspring entrance.'
    ],
    todo: ['Ranged 8+ yards apart. Melee behind him.', 'Swap tanks at 8-10 Bitter Cold stacks.', 'Run out of the squall. Stay out of the snow.'],
    roles: {
      tank: ['Swap at 8 to 10 Bitter Cold stacks.', 'Hold him near the room\'s edge. After each jump, drag him to clean floor.', 'Save Shield Wall, Last Stand and a Frost potion for stacks above 10.', 'You get pulled in too. Run out with everyone.'],
      healer: ['Heal the tank right after every Rime Slam.', 'Keep everyone near full for Stalagmite Upheaval.', 'Use group heals during Blizzard.', 'Be 20+ yards out when the squall ends.'],
      melee: ['Stay 5+ yards from other players.', 'Targeted by a boulder or spikes? Step away from the group.', 'Walk out of the squall and use instants while moving.', 'Stay out of the snow.'],
      ranged: ['Spread 5+ yards. Stacked ranged wipes raids.', 'Walk out of the squall, keep casting, finish 20+ yards away.', 'You can leave Blizzard if healing struggles, but you lose damage.', 'Stay out of the snow.']
    },
    cheat: [['Always', 'Ranged 8+ yards apart'], ['Squall starts', 'Run away from him'], ['Squall ends', 'Be 20+ yards out'], ['After the jump', 'Tank drags him to clean floor'], ['8 to 10 stacks', 'Swap tanks']],
    abilities: [
      { name: 'Rime Slam', tag: 'Tank', fx: 'rime', i: 'spell_frost_iceclaw', e: '🧊', d: 'Heavy hit on his target. Each one adds a Bitter Cold stack: +2% to the next slam for the whole fight.' },
      { name: 'Frigid Squall', tag: 'Raid, 10 second channel', fx: 'squall', i: 'spell_shadow_soulleech_2', e: '🌬️', d: 'Pulls everyone within about 35 yards toward him. Run away the whole time.' },
      { name: 'Blizzard', tag: 'Raid damage over time', fx: 'blizzard', i: 'spell_frost_icestorm', e: '🌨️', d: 'A roughly 35 yard storm around him. About 781 Frost every 2 seconds.' },
      { name: 'Furious Smash', tag: 'Raid burst', fx: 'smash', i: 'ability_deathknight_pillaroffrost', e: '💥', d: 'He jumps when the squall ends: about 2,500 Frost inside 20 yards, and snow is left behind.' },
      { name: 'Snowlder Toss', tag: 'Targeted player', fx: 'snowlder', i: 'inv_ammo_snowball', e: '⛄', d: 'A boulder hits everyone within 5 yards of its target. Step away from your neighbors.' },
      { name: 'Stalagmite Upheaval', tag: 'Targeted player', fx: 'stalagmite', i: 'spell_frost_iceshard', e: '🧊', d: 'Spikes erupt under a player and hit everyone within 5 yards. Can finish someone who is low.' },
      { name: 'Snowdrift', tag: 'Floor hazard', fx: 'snowdrift', i: 'spell_frost_chillingblast', e: '❄️', d: 'Frozen patches left by Furious Smash. Stay out, and tank him so they land away from the middle.' }
    ],
    units: [
      { k: 'tank', a: 90, r: 38 }, { k: 'tank', a: 50, r: 85 },
      { k: 'heal', a: 165, r: 105 }, { k: 'heal', a: 15, r: 105 },
      { k: 'melee', a: 140, r: 60 }, { k: 'melee', a: 40, r: 60 }, { k: 'melee', a: 112, r: 72 },
      { k: 'range', a: 128, r: 130 }, { k: 'range', a: 52, r: 130 }, { k: 'range', a: 90, r: 142 }
    ],
    rings: [
      { id: 'r35', r: 210, col: '#5fc3e8', fill: 'rgba(95,195,232,.08)', dash: true },
      { id: 'r20', r: 120, col: 'rgba(255,255,255,.75)', fill: 'rgba(255,255,255,.16)', hot: '#f08a3c', hotFill: 'rgba(240,138,60,.22)', label: '20 yd' }
    ],
    puddles: [[300, 150, 50], [262, 190, 28], [340, 186, 22]],
    steps: [
      { n: 'Spread', t: 'Melee together behind him, out of snowball shadows. Ranged 8+ yards apart so an ice spike hits one player. Swap tanks at 8-10 Bitter Cold stacks.', rings: { r20: 1 }, lines: 1, fx: [['rime', 0], ['snowlder', 1400], ['stalagmite', 3200]], active: ['rime', 'snowlder', 'stalagmite'] },
      { n: 'Squall pull', t: 'Frigid Squall begins. Blizzard fills about 35 yards and everyone is dragged toward him for 10 seconds. Use group heals and start running.', rad: function (u, i) { return i < 2 ? 26 : 20 + (i % 3) * 8; }, rings: { r20: 1, r35: 1 }, fx: [['squall', 0], ['blizzard', 0]], active: ['squall', 'blizzard'] },
      { n: 'Run out', t: 'Walk away from him the whole channel. Keep casting if you can. You need to be more than 20 yards out when it ends.', rad: function (u, i) { return 138 + (i % 3) * 20; }, rings: { r20: 1, r35: 1 }, fx: [['blizzard', 0], ['squall', 600]], active: ['squall', 'blizzard'] },
      { n: 'Furious Smash', t: 'He jumps for about 2,500 Frost damage inside the 20 yard ring. A clean raid takes nothing. A Snowdrift puddle is left where he landed.', rad: function (u, i) { return 138 + (i % 3) * 20; }, rings: { r20: 'hot' }, pud: true, fx: [['smash', 200]], active: ['smash', 'snowdrift'] },
      { n: 'Reposition', t: 'The tank drags him off the Snowdrift onto clean floor, the way you agreed before the pull. Re-spread, heal up. Repeat.', bx: 190, bmove: 'Drag him off the Snowdrift', rings: { r20: 1 }, lines: 1, pud: true, fx: [['snowdrift', 300]], active: ['snowdrift'] }
    ]
  };

  /* ------------------------------------------------------------ Elder Tangleclaw */
  bosses.tangleclaw = {
    id: 'tangleclaw', bg: 'furbolg', n: 2, file: 'elder-tangleclaw.html', name: 'Elder Tangleclaw', short: 'Tangleclaw',
    e: '🐻', col: '#2a1c10',
    pos: [0.3897, 0.7633],
    kind: 'Humanoid (furbolg)', area: '',
    meta: '1 tank, 2 healers, 7 damage', time: '',
    gist: 'Kill the totems in order: Fire, Wind, Water, Earth.',
    desc: 'Elder Tangleclaw, Barrow Deeps boss 2: kill the totems in order, spread for Chain Lightning, break the bubbles.',
    overview: [
      'Elder Tangleclaw drops two of his four totems at a time, and the totems do most of the damage.',
      'Kill them in order: Fire, Wind, Water, Earth. Break any Crushing Waters bubble right away.',
      'At about 30% all four totems come up at once: use every cooldown.',
      'Where: the Blackmaw furbolg halls.'
    ],
    todo: ['Spread 5+ yards so Chain Lightning cannot jump.', 'Switch to each totem as it lands.', 'Break bubbles on healers and melee first.'],
    roles: {
      tank: ['One tank is enough.', 'Use a defensive while the Wind Totem is up: it speeds up his attacks.', 'Save cooldowns for the four-totem burst.'],
      healer: ['Top up after every Flame Nova. It grows 20% each pulse.', 'In a Crushing Waters bubble? DPS breaks you out first.', 'Save cooldowns for the four-totem burst.'],
      melee: ['Kill Fire first, then Wind, Water, Earth.', 'Break bubbles fast, starting with healers and melee.', 'Kill the Earth Totem to remove its adds.'],
      ranged: ['Spread 5+ yards: Chain Lightning jumps between players.', 'Single-target each totem in order.', 'Break bubbles fast.']
    },
    cheat: [['Always', 'Spread 5+ yards'], ['Totem lands', 'Fire, Wind, Water, Earth'], ['Bubble', 'Break it at once'], ['Wind Totem up', 'Tank cooldown'], ['About 30%', 'All four totems: cooldowns']],
    abilities: [
      { name: 'Chain Lightning', tag: 'Random player', fx: 'chain', i: 'spell_nature_chainlightning', e: '⚡', d: 'Jumps between players. Spread 5+ yards so it cannot chain.' },
      { name: 'Fire Totem', tag: 'Flame Nova, raid', fx: 'flame', i: 'spell_shaman_improvedfirenova', e: '🔥', d: 'Flame Nova grows 20% with every pulse. Kill this one first.' },
      { name: 'Wind Totem', tag: 'Furious Assault, tank', fx: 'wind', i: 'ability_skyreach_four_wind', e: '💨', d: 'Speeds up his attacks on the tank. Use a cooldown while it is up.' },
      { name: 'Water Totem', tag: 'Crushing Waters, player', fx: 'bubble', i: 'inv_elemental_primal_water', e: '💧', d: 'Locks a player in a bubble until you kill it. Free healers and melee first.' },
      { name: 'Earth Totem', tag: 'Call of the Earth, adds', fx: 'earth', i: 'spell_nature_earthelemental_totem', e: '🪨', d: 'Calls weak adds. They vanish when the totem dies.' },
      { name: 'Totemic Resurgence', tag: 'About 30% health', fx: 'resurge', i: 'ability_shaman_totemrelocation', e: '🗿', d: 'All four totems at once. Save every cooldown for this.' }
    ],
    units: [
      { k: 'tank', a: 90, r: 72 },
      { k: 'heal', a: 165, r: 125 }, { k: 'heal', a: 15, r: 125 },
      { k: 'melee', a: -90, r: 66 }, { k: 'melee', a: -118, r: 82 }, { k: 'melee', a: -62, r: 82 },
      { k: 'range', a: 200, r: 150 }, { k: 'range', a: -20, r: 150 }, { k: 'range', a: 128, r: 150 }, { k: 'range', a: 52, r: 150 }
    ],
    rings: [],
    /* totems drop at his feet the way a shaman places them: Fire front-left, Earth front-right, Water back-right, Air back-left (he faces the tank, south) */
    mobs: [
      { id: 'fire', e: '🔥', col: '#f08a3c', size: 15, tag: '1' }, { id: 'wind', e: '💨', col: '#9fd8e8', size: 15, tag: '2' },
      { id: 'water', e: '💧', col: '#4f9ef0', size: 15, tag: '3' }, { id: 'earth', e: '🪨', col: '#b08d5a', size: 15, tag: '4' }
    ],
    steps: [
      { n: 'Spread', t: 'One tank holds him facing away. Melee behind him. Ranged and healers 5+ yards apart so Chain Lightning (3s cast) cannot jump.', fx: [['chain', 0]], active: ['chain'] },
      { n: 'Fire and Wind', t: 'Totems drop at his feet like a shaman\'s: Fire at his front-left foot, Air behind-left. Kill Fire first (Flame Nova grows 20% a pulse), then Wind. Tank cooldown while Wind is up.', mobs: { fire: [335, 185], wind: [335, 115] }, fx: [['flame', 300], ['wind', 1900]], active: ['flame', 'wind'] },
      { n: 'Water and Earth', t: 'Earth lands at his front-right foot, Water behind-right. Bubble on a healer or melee? Break it before anything. Earth adds run to the tank: ignore them, kill the totem.', mobs: { water: [265, 115], earth: [265, 185] }, fx: [['bubble', 300], ['earth', 1500]], active: ['bubble', 'earth'] },
      { n: 'All four at 30%', t: 'About 30%: Totemic Resurgence. All four at his feet, old ones back to full. Cooldowns. Same order: Fire, Wind, Water, Earth.', mobs: { fire: [335, 185], wind: [335, 115], water: [265, 115], earth: [265, 185] }, fx: [['resurge', 200]], active: ['resurge'] }
    ]
  };

  /* ------------------------------------------------------------ Khalith */
  bosses.khalith = {
    id: 'khalith', bg: 'webs', n: 3, file: 'khalith.html', name: 'Khalith the Dreadspinner', short: 'Khalith',
    e: '🕷️', col: '#140a1a',
    pos: [0.3241, 0.2241],
    kind: 'Beast (spider)', area: '',
    meta: '1 tank, 2 healers, 7 damage', time: '',
    gist: 'Keep Khalith slowed. Cleanse the poison.',
    desc: 'Khalith the Dreadspinner, Barrow Deeps boss 3: tank Arrax, keep Khalith slowed, cleanse Ruinous Blight.',
    overview: [
      'Two spiders at once. Broodweaver Arrax is tanked. Khalith cannot be tanked: it chases one player, so keep it slowed.',
      'Poison is the main damage. Cleanse it and heal through.',
      'Kill both together. Arrax has more health.',
      'Where: the web cave past the Deathvenom Spiders.'
    ],
    todo: ['Keep Khalith slowed all fight (Crippling Poison, Frost Shock, Earthbind).', 'Fixated? Circle Arrax so cleave hits both.', 'Kill both within 5 min or Arrax berserks.', 'Walk around webs. Break webbed players out.'],
    roles: {
      tank: ['One tank holds Arrax in place.', 'Save a defensive for Dreadful Pierce (about 9,400 physical).', 'Nobody tanks Khalith.'],
      healer: ['Ruinous Blight is raid-wide poison and the biggest damage in the fight. Cure it and heal through.', 'Keep one healer on the tank while the others cleanse.', 'Cures: Abolish Poison, Cure Poison, Poison Cleansing Totem.'],
      melee: ['Stay on Arrax and cleave both spiders while the fixated player circles.', 'Break webbed players out right away.', 'Rogues: keep Khalith slowed.'],
      ranged: ['Fixated? Keep moving and stay clear of the group. Circle Arrax.', 'Walk around webs. Never stand in them.', 'Spread out so one Blight tick does not stack on you.']
    },
    cheat: [['Always', 'Keep Khalith slowed'], ['Fixated', 'Circle Arrax, stay clear of the group'], ['Ruinous Blight', 'Cleanse the poison'], ['Webbed player', 'Break out at once'], ['Kill order', 'Both spiders together']],
    abilities: [
      { name: 'Dreadful Pierce', tag: 'Tank', fx: 'pierce', i: 'inv_minespider2_blood', e: '🕷️', d: 'Arrax\'s heavy hit on the tank, about 9,400 physical. Use a defensive.' },
      { name: 'Ruinous Blight', tag: 'Raid poison', fx: 'blight', i: 'inv_ability_poison_orb', e: '☠️', d: 'Poison on the whole raid that keeps ticking. The biggest damage in the fight: cleanse it.' },
      { name: 'Fixate', tag: 'Khalith, one player', fx: 'fixate', i: 'inv_ability_poison_missile', e: '🎯', d: 'Khalith chases one player. Keep moving in a circle around Arrax so cleave hits both spiders.' },
      { name: 'Binding Webs', tag: 'Floor hazard', fx: 'webs', i: 'inv_misc_web_01', e: '🕸️', d: 'Webs root anyone caught. Walk around them and break webbed players out.' }
    ],
    units: [
      { k: 'tank', a: 90, r: 38 },
      { k: 'heal', a: 165, r: 110 }, { k: 'heal', a: 15, r: 110 },
      { k: 'melee', a: 140, r: 55 }, { k: 'melee', a: 40, r: 55 }, { k: 'melee', a: 115, r: 62 },
      { k: 'range', a: 200, r: 140 }, { k: 'range', a: -20, r: 140 }, { k: 'range', a: 128, r: 135 }, { k: 'range', a: 52, r: 135, fixated: true }
    ],
    rings: [{ id: 'kite', r: 85, col: '#f08a3c', fill: 'rgba(240,138,60,.06)', dash: true }],
    pudStyle: { fill: 'rgba(235,235,235,.10)', stroke: '#cfd8dc' },
    mobs: [{ id: 'khalith', e: '🕷️', col: '#f08a3c', size: 15 }],
    steps: [
      { n: 'Set up', t: 'One tank holds Arrax in place. Khalith wanders, slowed. Arrax hits the tank with Dreadful Pierce: use a defensive.', mobs: { khalith: [440, 60] }, fx: [['pierce', 0]], active: ['pierce'] },
      { n: 'Fixate', t: 'Khalith fixates one player. That player keeps moving in a circle around Arrax so cleave hits both spiders. Everyone else stays clear.', mobs: { khalith: [342, 76] },
        ang: function (u, i) { return i === 9 ? -30 : u.a; }, rad: function (u, i) { return i === 9 ? 85 : u.r; }, rings: { kite: 1 }, fx: [['fixate', 0]], active: ['fixate'] },
      { n: 'Ruinous Blight', t: 'Poison lands on the whole raid and keeps ticking. Healers cleanse it. Keep one healer on the tank.', mobs: { khalith: [440, 60] }, fx: [['blight', 0], ['blight', 1800]], active: ['blight'] },
      { n: 'Webs', dur: 8000, t: 'Coiled Gallows (3s cast) leaves webs. Walk around them, never through. Break anyone caught out at once.', mobs: { khalith: [440, 60] }, fx: [['webs', 0]], active: ['webs'] }
    ]
  };

  /* ------------------------------------------------------------ Well of Sorrow */
  bosses.well = {
    id: 'well', bg: 'well', n: 4, file: 'well-of-sorrow.html', name: 'Well of Sorrow', short: 'Well of Sorrow',
    e: '💧', col: '#0a2236',
    pos: [0.131, 0.309],
    kind: 'Elemental (water)', area: '',
    meta: '1 tank, 2 healers, 7 damage', time: '4 minute enrage',
    gist: 'A damage race: kill it before the 4-minute enrage.',
    desc: 'Well of Sorrow, Barrow Deeps boss 4: a 4-minute damage race. Spread, manage Power Overwhelming, clear in pools.',
    overview: [
      'The Well of Sorrow is a damage check: about a million health and a 4-minute enrage.',
      'Three players at a time get Power Overwhelming: free spells and haste, but each stack pulses Frost damage on them and everyone within 8 yards.',
      'Standing in a Corrupted Tears pool clears your stacks.',
      'Where: round chamber, first boss from the Mount Hyjal entrance.'
    ],
    todo: ['Spread out. Stay 8+ yards from anyone with Power Overwhelming.', 'Cast freely with it, then clear in a pool when healers call it.', 'Below 30%, stop clearing and burn him before 4:00.', 'After a pool you get 30s with no new stacks.'],
    roles: {
      tank: ['One tank.', 'Healers need steady heals on you for Hydraulic Press.', 'Keep him in melee range of the raid.'],
      healer: ['Power Overwhelming is about half of all damage taken.', 'Top up before every Merciless Flood.', 'Call the pool clears. One player per pool.'],
      melee: ['Stay in melee range so Violent Swell does not pound the raid.', 'Got Power Overwhelming? Step away from others (8 yards).', 'Kill Corrupted Tears apart from each other.'],
      ranged: ['Spread 8+ yards from anyone holding Power Overwhelming.', 'Cast freely with it. Clear in a pool when called.', 'Kill Corrupted Tears apart from each other.']
    },
    cheat: [['Always', 'Spread out'], ['Power Overwhelming', 'Cast freely, watch your stacks'], ['Healer calls it', 'Clear in a pool, one per pool'], ['Merciless Flood', 'Heal everyone up'], ['Below 30%', 'Stop clearing, burn him']],
    abilities: [
      { name: 'Power Overwhelming', tag: '3 players', fx: 'power', i: 'inv_artifact_powerofthedarkside', e: '🔮', d: 'Free spells and 3% haste per stack. Every stack also pulses growing Frost damage on you and anyone within 8 yards.' },
      { name: 'Corrupted Tears', tag: 'Green pools', fx: 'tears', i: 'inv_maldraxxusslime_green', e: '🟢', d: 'Leave a green pool when they die. Standing in one clears your Power Overwhelming stacks.' },
      { name: 'Merciless Flood', tag: 'Raid damage', fx: 'flood', i: 'shaman_pvp_ripplingwaters', e: '🌊', d: 'A wave hits the whole raid. Top everyone up before it lands.' },
      { name: 'Hydraulic Press', tag: 'Tank', fx: 'press', i: 'shaman_pvp_ripplingwaters', e: '🔨', d: 'Heavy hit on the tank. Keep steady healing on them.' },
      { name: 'Violent Swell', tag: 'No melee in range', fx: 'swell', i: 'ability_shawaterelemental_split', e: '🌀', d: 'If nobody is in melee range, Violent Swell pounds the raid. Keep melee on him.' }
    ],
    units: [
      { k: 'tank', a: 90, r: 38 },
      { k: 'heal', a: 135, r: 110 }, { k: 'heal', a: 45, r: 110 },
      { k: 'melee', a: 150, r: 48 }, { k: 'melee', a: 30, r: 48 }, { k: 'melee', a: 270, r: 48 },
      { k: 'range', a: 170, r: 150 }, { k: 'range', a: 10, r: 150 }, { k: 'range', a: 235, r: 150 }, { k: 'range', a: 305, r: 150 }
    ],
    rings: [],
    puddles: [[200, 55, 26], [400, 65, 26], [300, 308, 26]],
    pudStyle: { fill: 'rgba(110,210,90,.38)', stroke: '#8fe07a' },
    steps: [
      { n: 'Spread', t: 'He stays in the middle; nobody moves him. Melee spread around him and someone is always in melee, or Violent Swell hits everyone.', fx: [['press', 200]], active: ['press', 'swell'] },
      { n: 'Power Overwhelming', t: 'Three players get Power Overwhelming. Cast freely, but each stack pulses growing Frost damage on you and everyone within 8 yards. Stay clear of each other.', fx: [['power', 0]], active: ['power'] },
      { n: 'Corrupted Tears', t: 'Tank taunts the Tears away from the healers. Kill them one at a time in different spots. One player per green pool, when healers call it.', pud: true, fx: [['tears', 0]], active: ['tears'] },
      { n: 'Merciless Flood', t: 'A wave hits the whole raid. Healers top everyone up before it lands, with steady healing on the tank for Hydraulic Press.', fx: [['press', 0], ['flood', 1300]], active: ['flood', 'press'] },
      { n: 'Below 30%', t: 'Stop clearing stacks and burn him. He enrages at 4:00, so use every cooldown.', fx: [['power', 0]], active: ['power'] }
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
      'Amethrax is a crystal giant with one repeating loop: two raid-wide Geode Pulses, a giant crystal, then three Crystal Breaker punches.',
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
      { name: 'Geode Pulse', tag: 'Raid, twice a loop', fx: 'pulse', i: 'inv_datacrystal07', e: '💠', d: 'Raid-wide Arcane damage and about half of all damage taken. Plan cooldowns.' },
      { name: 'Crystal Breaker', tag: 'Tank, 3 per loop', fx: 'breaker', i: 'inv_weapon_hand_08', e: '👊', d: 'Cone punch, about 7,800 physical, with a knockback. Jagged Wounds makes the next punch hit 50% harder.' },
      { name: 'Amethyst Expulsion', tag: 'Raid, once a loop', fx: 'expel', i: 'spell_arcane_blast', e: '✨', d: 'Beams fly out and a new Unstable Amethyst crystal appears under the boss. Then move him.' },
      { name: 'Unstable Amethyst', tag: 'Floor hazard', fx: 'unstable', i: 'inv_ability_spellslingermage_splinterspurple', e: '🔮', d: 'A giant crystal that burns anyone near it. Walk away at once. They slowly fill the room.' }
    ],
    group: true, gmodes: { behind: { melee: [140, 48], heal: [180, 80], range: [-140, 70] } },
    map: { k: 0.4, ox: 510, oy: 545, reg: [20, 20, 1000, 1040], frac: [0.4584, 0.4263], fw: 0.1108, c: [528, 515],
      route: [[352, 920], [693, 798], [853, 515], [693, 233], [366, 233], [203, 515], [366, 798]] },
    units: [
      { k: 'tank', a: 0, r: 33 }, { k: 'tank', a: -108, r: 42 },
      { k: 'heal', a: -133, r: 84 }, { k: 'heal', a: 133, r: 84 },
      { k: 'melee', a: -153, r: 31 }, { k: 'melee', a: 152, r: 32 }, { k: 'melee', a: 107, r: 43 },
      { k: 'range', a: -151, r: 58 }, { k: 'range', a: 180, r: 52 }, { k: 'range', a: 151, r: 59 }
    ],
    rings: [],
    steps: [
      { n: 'Route', at: 0, route: true, dur: 4000, t: 'Start at 1, in the south. After each cycle, walk him to the next number: counter-clockwise. Everyone stays behind him; only the tank stands in front, with his back to the wall.' },
      { n: 'Geode Pulses', at: 0, t: 'Two raid-wide pulses. Use raid cooldowns.', fx: [['pulse', 0]], active: ['pulse'] },
      { n: 'Crystal Breaker', at: 0, dur: 10200, t: 'Punch, taunt, punch, taunt, punch, taunt. Every punch drops his aggro, so the other tank taunts at once. Back to the wall. The tank pops a defensive before the third punch, which hits 50% harder.', fx: [['breaker', 0]], active: ['breaker'] },
      { n: 'Expulsion', at: 0, tank: 1, dur: 7000, t: 'Amethyst Expulsion drops a crystal under the boss. Then walk him to the next number and stay away from the crystal.', fx: [['expel', 0]], active: ['expel', 'unstable'] },
      { n: 'Loop 2', at: 1, crystals: [0], tank: 1, dur: 9500, t: 'Same loop from spot 2. Pulses, three punches, Expulsion. The old crystal stays. Move to 3.', fx: [['pulse', 0], ['expel', 3200]], active: ['pulse', 'expel', 'unstable'] },
      { n: 'Loop 3', at: 2, crystals: [0, 1], tank: 1, dur: 9500, t: 'Spot 3. Two crystals now. Same loop, then move to 4. Stay behind him, away from every crystal.', fx: [['pulse', 0], ['expel', 3200]], active: ['pulse', 'expel', 'unstable'] },
      { n: 'Room fills', at: 3, crystals: [0, 1, 2], dur: 6000, t: 'Crystals stay all fight and fill the room. Keep walking him counter-clockwise. Kill him before it is full.', active: ['unstable'] }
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
