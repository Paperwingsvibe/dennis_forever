/* Recent changes: Blizzard's WoW: Forever raid hotfixes since the raids opened on Dec 9, 2026, boss by boss, newest first.
   From the official hotfix notes (Dec 10, 11, 14, 15, 16, 17 and 18). "−20%" means 20% less than before that hotfix.
   raid: lines that hit every fight in that raid (shown in each boss's list). boss: lines for that fight only. */
window.CHANGES = {
  src: 'https://worldofwarcraft.blizzard.com/en-us/news/24315281',
  latest: '2026-12-18',
  raid: {
    barrow: {
      '2026-12-17': ['Players who die inside can use the Fallen Warden at the Winterspring entrance to get back to the Hyjal entrance.'],
      '2026-12-16': ['Trash: health −15%, melee −10%.', 'Crystal Revenants are immune to crowd control, and their spells hit much smaller.', 'Blackmaw Totemics: Fire Nova −45%.'],
      '2026-12-15': ['Trash: health −15%.', 'Deathvenom Crawler: Poison Charge now needs 8+ yards of range.'],
      '2026-12-14': ['Most raid gear is a little better (higher item level).'],
      '2026-12-10': ['Every enemy in the raid: melee −25%.', 'Trash: Deepfrost Webspinner Poison Spray −12%, Deepscar Wendigo Frost Breath −10%, Deepscar Brute War Stomp −30%, Cleave −40% (now 3 targets, was 5), Execute −30%, Deepscar Hunter Rend Flesh −10%.']
    },
    hyjal: {
      '2026-12-16': ['Trash: health −15%, melee −10%.'],
      '2026-12-15': ['Trash: health −15%.'],
      '2026-12-14': ['Most raid gear is a little better (higher item level).'],
      '2026-12-10': ['Every enemy in the raid: melee −25%.']
    }
  },
  boss: {
    /* ---------------- The Barrow Deeps ---------------- */
    chillhowl: [
      ['2026-12-16', ['Health −14%.', 'Melee −10%.', 'Stalagmite Upheaval −10% (single target and area).', 'Blizzard −20%.']],
      ['2026-12-15', ['Stalagmite Upheaval −10% (single target and area).']],
      ['2026-12-10', ['Health −20%.', 'Blizzard −10%.', 'Fixed Stalagmite Upheaval sometimes hitting a player twice.']]
    ],
    tangleclaw: [
      ['2026-12-16', ['Elder Tangleclaw: health −10%, melee −20%.', 'Totems: health −20%.', 'Crushing Waters: health −20%, damage −25%.', 'Chain Lightning −20%.', 'Raging Rumblers: melee −20%.']],
      ['2026-12-15', ['Flame Nova −9%.', 'Fixed the fight sometimes resetting.']],
      ['2026-12-10', ['Elder Tangleclaw: health −20%.', 'All four totems: health −20%.', 'Crushing Waters: health −20%.']]
    ],
    khalith: [
      ['2026-12-16', ['Khalith: health −10%, and she moves slower.', 'Broodweaver Arrax: health −10%, melee −30%.', 'Ruinous Blight: first hit −15%, ticks −25%.', 'Dreadful Pierce −30%.']],
      ['2026-12-15', ['Ruinous Blight: first hit −10%, ticks −15%.', 'Fixed Coiled Gallows when a player breaks Paralyzing Venom and runs far away.']],
      ['2026-12-10', ['Khalith: health −10%.', 'Broodweaver Arrax: health −10%.', 'Ruinous Blight: first hit −10% (ticks unchanged).']]
    ],
    well: [
      ['2026-12-16', ['Enrage 60 seconds later: 5:00 (was 4:00).', 'Power Overwhelming −25%.', 'Merciless Flood −25%.', 'Corrupted Tears: health −10%.']],
      ['2026-12-15', ['Power Overwhelming ticks −10%.']],
      ['2026-12-14', ['Fixed spells failing to cast with Power Overwhelming and Clearcasting both up.', 'Power Overwhelming can no longer be carried out of the raid.']],
      ['2026-12-10', ['Health −20%.', 'Power Overwhelming −20% per stack.', 'Corrupted Tears: health −20%.']]
    ],
    amethrax: [
      ['2026-12-16', ['Health −20%.', 'Melee −20%.', 'Crystal Breaker −20%.', 'Jagged Wounds lasts 15 seconds (was 20).', 'Geode Pulse −25%.', 'Unstable Amethyst ticks −25%.']],
      ['2026-12-10', ['Geode Pulse −10%.']]
    ],
    dellynar: [
      ['2026-12-17', ['Kills now give Conqueror of the Deeps credit (bug fixed).']],
      ['2026-12-16', ['Health −20%.', 'Melee −20%.', 'Arcane Orb impact −33%.', 'Runic Tempest −33%, and it waits 1.5 seconds longer before pulsing.', 'Inexorable Advance: longer wait after he picks a wall.']],
      ['2026-12-15', ['Fixed the fight sometimes not ending.']]
    ],
    ravus: [
      ['2026-12-16', ['Ravus and Darlissa: health −40%, melee −40%.', 'Ravish −35%.', 'Passion Nova −20%.', 'Out With a Bang −30%.', 'Charmed players get 25% less bonus health.']]
    ],
    umbrinoth: [
      ['2026-12-16', ['Blizzard: Umbrinoth, the hidden boss, will not be nerfed. He is meant to be an optional challenge.']]
    ],
    sonya: [
      ['2026-12-18', ['Fixed Sonya getting stuck in combat in the Seat of the Raven.', 'Cache of the Wardens can be looted again (bug fixed).']],
      ['2026-12-17', ['Kills now give Conqueror of the Deeps credit (bug fixed).']],
      ['2026-12-16', ['Sonya: health −20%, melee −15%.', 'Deepening Shadows −50%.', 'Fan of Knives: recast 5 seconds later, first hit −20%, bleed −25%, smaller radius.', 'Avatar of Vengeance: health −20%, melee −25%.', 'Blizzard: Umbrinoth, the hidden boss, will not be nerfed. He is meant to be an optional challenge.']]
    ],

    /* ---------------- Hyjal Summit ---------------- */
    bandalar: [
      ['2026-12-16', ['Melee −30%.', 'Thorns Aura −40%.', 'Heaven\'s Wrath −25%.', 'Wild Slash −25%.', 'Treants: melee −20%.']],
      ['2026-12-15', ['Thorns Aura −15%.']],
      ['2026-12-10', ['Health −20%.', 'Treants: health −20%.', 'Thorns Aura −15%.']]
    ],
    gloomlurker: [
      ['2026-12-16', ['Melee −30%.', 'Gruesome Wail −25%.', 'Mournful Blow −40%.', 'Mist-Forgotten Horrors: health −30%.', 'Writhing Agony ticks every 3 seconds (was 2).']],
      ['2026-12-10', ['Mist-Forgotten Horrors: health −25%.', 'Gruesome Wail −10%.']]
    ],
    gharalis: [
      ['2026-12-16', ['Melee −30%.', 'Boiling Scream −30% (hit and ticks).', 'Reeking Miasma ticks every 2 seconds (was 1.5).', 'Vicious Bite: hit −40%, bleed −50%.', 'Kathris deals 25% less damage in this fight.']],
      ['2026-12-15', ['Boiling Scream ticks −20%.']],
      ['2026-12-10', ['Boiling Scream: hit −10%, ticks −20%.']]
    ],
    kathris: [
      ['2026-12-16', ['Health −20%.', 'Haunt recast 15 seconds later.', 'Tortured Mind −30%, hits 5 players (was 7).', 'Shriek recast 5 seconds later.', 'Shrouding Bolt recast 5 seconds later, lasts 15 seconds (was 25).', 'Fragmented Soul: health −80%.']],
      ['2026-12-15', ['Fragmented Soul: health −20%.']]
    ],
    decay: [
      ['2026-12-16', ['Health −35%.', 'Melee −30%.', 'Mycosis −40%.', 'Half as many mushrooms.', 'Spore Explosion −60%, and it can hurt you only once every 3 seconds.']],
      ['2026-12-15', ['Mycosis ticks −33%.']],
      ['2026-12-10', ['Health −20%.', 'Mycosis −20%.']]
    ],
    battalion: [
      ['2026-12-16', ['Vaelorian, Basaltus and Astraea: health −40%, melee −20%.', 'Prismatic Aegis: absorb −40%, damage −15%.', 'Chaotic Attack −25%, splash radius −20%.', 'Fel Kindling hits 5 players (was 6).', 'Phasic Rend −25%.', 'Boulder Toss −60%.', 'Druid of the Claw: health −20%, melee −50%.']],
      ['2026-12-10', ['Chaotic Attack −10%.', 'Phasic Rend −10%.']]
    ],
    sylvestris: [
      ['2026-12-16', ['Sylvestris and the Stormwraith: health −30%.', 'Ricochet −40%.', 'Shoot −40%.', 'Storm Leap −30%.', 'Ruination lasts 15 seconds (was 10), hits 5 players (was 8), recast every 30-35 seconds.']]
    ],
    anara: [
      ['2026-12-17', ['Resets when you leave her room.']],
      ['2026-12-16', ['Health −10%.', 'Melee −15%.', 'Lunar Mark hits 3 players.', 'Starfall −30%.', 'Singularity ticks every second (was every 0.5).', 'Lunar Bombardment −25%.', 'Lunar Venting −25%.', 'Lunar Fire −13%.', 'Lunar Expulsion −20%, radius 10 yards (was 20).', 'Umbral Expulsion −20%, radius 10 yards (was 20).', 'Umbral Mark −30%.']],
      ['2026-12-15', ['Lunar Mark hits 4 players (was 5), damage −10%.', 'Lunar Bombardment −15%.']],
      ['2026-12-11', ['Singularity and Starfall −35%, and both can now be resisted.', 'First Starfall comes 2 seconds later.', 'Lunar Mark: 7 seconds longer cooldown, hits 5 players, damage −4%.', 'Lunar Fire: 2 seconds shorter cooldown.', 'Lunar Venting −35%.']],
      ['2026-12-10', ['Health −20%.', 'Lunar Cascade −20%.', 'Starfall lands 0.5 seconds later, shows where it will land, and locks its spots when the cast ends.', 'Singularity ticks −20%.']]
    ],
    minderel: [
      ['2026-12-17', ['Healing Ala\'ro now starts the encounter.']],
      ['2026-12-16', ['Elder Minderel: health −20%, melee −12%.', 'Ala\'ro: health −20%.', 'Moonfire: hit −20%, ticks −35%.', 'Enfeeble −35%.', 'Wither and Bloom hit 4 players (was 5).', 'Prismatic Afflictions recast 15 seconds later.', 'Cyclones recast 20 seconds later.', 'Huntress Glaives: less damage, jump to 2 players (was 4).', 'Huntresses Sylandris and Aelandra: health and melee −20%.', 'Lucent Beam: ticks −40%, hit +15%, recast 15 seconds later.', 'Blackthorne Sentinel −40% damage.', 'Druid of the Claw: health −40%.', 'Stuck adds now teleport to the players.']],
      ['2026-12-10', ['Elder Minderel: health −10%.', 'Ala\'ro: health −10%.', 'Moonfire −10% (hit and ticks).']]
    ],
    stillwind: [
      ['2026-12-16', ['Health −30%.', 'Melee −15%.', 'No more Thrash or Biting Chill.', 'Serrated Barb: first cast 5 seconds later, recast 15 seconds later, hit −25%, bleed −30%, hits 5 players (was 6).', 'Multi-Shot −30%.']]
    ],
    council: [
      ['2026-12-17', ['Resets when you leave the Emerald Antechamber.']],
      ['2026-12-16', ['Bosses: health −15%.', 'Treants: health −50%.', 'Force of Nature recast 10 seconds later.', 'Hurricane: recast 15 seconds later, ticks −40% and every 3 seconds, half the slow.', 'Dire Cat Form deals 50% less.', 'Rake ticks every 3 seconds.', 'Maul −25%.', 'Starsurge −25%.', 'Mass Insect Swarm −20%, hits 5 players (was 10).', 'Empowering Roar gives +5% damage (was +10%).', 'Lady Starsong\'s Astral Influence, Starsurge and Arcane Wrath can no longer be dodged by breaking line of sight.']]
    ],
    nythus: [
      ['2026-12-17', ['Crushing Brambles damage change undone (it did not work as intended).']],
      ['2026-12-16', ['Health −20%.', 'Melee −25%.', 'Rootbound Agony −40%.', 'Emerald Lightning −40%.', 'Crushing Brambles: health −30%, can no longer be stunned.', 'Crushing Embrace cast takes 25 seconds (was 20).']]
    ],
    wildking: [
      ['2026-12-17', ['Health cut is −40%. The −60% posted on Dec 16 was a typo.']],
      ['2026-12-16', ['Health −40% (posted as −60%).', 'Melee −30%.', 'Dreamfall −60%.', 'Dire Laceration: hit −35%, bleed −40%.', 'Silken Tombs: health −30%.', 'Malignancy −20%.', 'Wild Spirits: health −25%, Detonate −50%.']],
      ['2026-12-15', ['Wild Spirits: health −25%.', 'Dreamfall ticks −15%.', 'The quest "The Wild King Must Die" now gives its reward. Already done it? Collect it from Rix Xizzix in Booty Bay.']],
      ['2026-12-10', ['Dreamfall −10%.', 'Fixed Dreamfall and Convoke the Spirits sometimes not being cast.']]
    ]
  }
};
