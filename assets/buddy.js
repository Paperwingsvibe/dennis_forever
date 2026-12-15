/* The raid buddy: an original goofy helper who reads the bottom tips out loud on the Barrow Deeps stages.
   Close him and the normal tip text comes back. The Buddy button in the stage controls brings him back. */
(function () {
  var LINES = {
    chillhowl: [
      "Spread out, 5 yards, buddy! Melee in the back! Spikes hit two people, then a boulder comes for one of 'em. Wait for the windup, THEN step. Trust me.",
      "Every 10 seconds: slam plus two spikes. Every 24: boulder. If it's on YOU, walk AWAY from your friends. Not into 'em! Why would you bring it to us?!",
      "Tanks! Swap at like 8 to 10 Bitter Cold. Those stacks NEVER go away. Like glitter. Pop a defensive at the end of your turn.",
      "Big suck! Every 51 seconds he vacuums everybody in for 10 seconds. RUN. Run the whole time, tanks too! Be past 20 yards when it stops.",
      "He's jumping! HE'S JUMPING! 2,500 Frost inside 20 yards. Snow lands where he hits and under some people. Get off the snow. Snow bad.",
      "Tank, drag him clockwise to the next wall. Clean floor! Raid stays in front, spread back out. Then we do it all again every 51. I love it here."
    ],
    tangleclaw: [
      "North wall, melee behind him. Ranged, spread 5 yards and use the whole room! Chain Lightning every 5 seconds jumps to buddies within 5. Don't be a buddy.",
      "Two totems pop at his feet. ONE target at a time, no cleave! Fire first, it grows 20%. Then Wind. Tank, hit a cooldown on Wind, big guy.",
      "Bubbles first! Killing Water does NOT pop 'em, I checked. Tank grabs the Rumblers. Then Water, then Earth, and the Rumblers go poof.",
      "30%! ALL FOUR come back and anything still up heals to full. Cooldowns! Bubbles, then Fire, Wind, Water, Earth. Say it with me!"
    ],
    khalith: [
      "Tank parks Arrax, the big one, in the middle. Never move it! Melee on the sides and the back. Ranged outside the loop. Keep the little one SLOWED.",
      "Uh oh, she likes you. 20 seconds! Loop Arrax through the melee, she follows behind all slowed. Melee, whack both every pass. Teamwork!",
      "Time's up, she picks a new friend instantly. Don't stand next to her when it ends! New runner loops, old runner strolls back. Casual.",
      "Raid damage plus a 15 second poison, about 8 a kill. Cure it FAST! Tank gets stabbed every 15 to 17 seconds. Healers, love on the tank.",
      "Slow fell off and she GOT 'em! Coiled Gallows, 3 seconds, burrito. Everybody smack 'em out! The web stays, so walk around it.",
      "They share ALL the damage. One dies first? The other one freaks out. Arrax goes berserk at 5 minutes. Bring 'em down together!"
    ],
    well: [
      "Tank in front. Melee ALWAYS in range behind it, or Violent Swell smacks everybody. Everyone else 5 yards apart. Press on the tank every 19.",
      "Three people get Power Overwhelming every 30 seconds! Free spells! More haste! But a Frost pulse hits 8 yards, so step away from us and PUMP.",
      "Every 28 seconds: Merciless Flood, 2 second cast, hits everyone, can't dodge it. Healers, top us off BEFORE it lands. Please. I'm scared.",
      "Every 40 seconds three Tears go running at the healers! Tank taunts 'em. Kill 'em apart. Each one leaves a green pool, and that pool matters.",
      "When healers call it, carriers hop in a pool. Stacks gone, immune 30 seconds. One per pool! Don't clear early, it's not bath time yet.",
      "Under 30%! Stop clearing and BURN. Carriers stay 8 yards from everybody. At 4:00 he enrages and spams Violent Swell. So, don't be at 4:00."
    ],
    amethrax: [
      "Start at 1 and walk him counter-clockwise, one number a minute. Raid behind him, only the tank in front with its back to the wall. It's a parade!",
      "Geode Pulse twice a minute: raid hit plus 5 seconds of ticks. Cooldowns! Then Attunement means punches and a crystal are next.",
      "Three punches! Each one knocks the tank back and drops aggro, so other tank TAUNTS right away. And each punch is 50% harder. Yikes.",
      "Amethyst Expulsion, 3 second cast, and a GIANT crystal pops where he stands. Walk him to the next number and stay away from the big rock.",
      "Spot 2, same minute! Pulses, Attunement, three punches, Expulsion. The old crystal stays put. Then we go to 3.",
      "Spot 3. Two crystals now! Same deal, then move to 4. Stay behind him, away from every crystal. Rocks are not your friends.",
      "Crystals never leave and the room fills up. Keep walking him counter-clockwise. Kill him before we run outta room. Go go GO!"
    ]
  };
  var QUIPS = [
    "I read the whole guide! Well. The pictures.",
    "Is this the raid? I brought snacks.",
    "I'm not lost, I'm scouting.",
    "Somebody pass me a mana potion. For hydration.",
    "Okay I'm focused. I'm SO focused. What are we doing?",
    "Did somebody say loot? I heard loot.",
    "I put my keybinds on the number pad. All of them.",
    "Is it bad if my health bar is blinking?"
  ];

  var boss = document.body.dataset.boss, L = LINES[boss], stage = document.getElementById('stage');
  if (!L || !stage) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function store(v) { try { if (v == null) return localStorage.getItem('dnBuddy'); localStorage.setItem('dnBuddy', v); } catch (e) { return null; } }

  var SVG = '<svg viewBox="0 0 120 150" aria-hidden="true">' +
    '<ellipse class="bsh" cx="60" cy="145" rx="32" ry="4.5" fill="rgba(0,0,0,.55)"/>' +
    '<g class="bbd">' +
      '<g class="barm bal"><path d="M34 104 Q20 112 16 126" stroke="#3d0907" stroke-width="15" stroke-linecap="round" fill="none"/><path d="M34 104 Q20 112 16 126" stroke="#b8261d" stroke-width="11" stroke-linecap="round" fill="none"/><circle cx="15" cy="128" r="7" fill="#f6cba1" stroke="#3a2418" stroke-width="1.8"/></g>' +
      '<g class="barm bar"><path d="M86 104 Q100 112 104 126" stroke="#3d0907" stroke-width="15" stroke-linecap="round" fill="none"/><path d="M86 104 Q100 112 104 126" stroke="#b8261d" stroke-width="11" stroke-linecap="round" fill="none"/><circle cx="105" cy="128" r="7" fill="#f6cba1" stroke="#3a2418" stroke-width="1.8"/></g>' +
      '<path d="M30 104 Q32 91 60 89 Q88 91 90 104 L94 142 Q60 148 26 142 Z" fill="#b8261d" stroke="#3d0907" stroke-width="2.2"/>' +
      '<path d="M43 127 h34 l4 12 h-42z" fill="#9a1d16"/>' +
      '<path d="M54 93 v13 M66 93 v13" stroke="#eadfff" stroke-width="2.2" stroke-linecap="round"/>' +
      '<circle cx="60" cy="116" r="7.5" fill="#ffd36a" stroke="#3d0907" stroke-width="1.6"/><text x="60" y="119.6" font-size="10" font-weight="900" font-family="Arial,sans-serif" text-anchor="middle" fill="#3d0907">D</text>' +
      '<g class="bhd">' +
        '<circle cx="25" cy="61" r="7" fill="#f6cba1" stroke="#3a2418" stroke-width="1.8"/><circle cx="95" cy="61" r="7" fill="#f6cba1" stroke="#3a2418" stroke-width="1.8"/>' +
        '<ellipse cx="60" cy="58" rx="34" ry="33" fill="#f6cba1" stroke="#3a2418" stroke-width="2.2"/>' +
        '<path d="M27 47 Q29 23 47 20 L42 7 L55 17 L60 2 L66 17 L79 7 L74 21 Q93 25 93 47 Q85 34 73 32 Q61 39 47 32 Q35 36 27 47Z" fill="#6b4428" stroke="#2e1b10" stroke-width="2" stroke-linejoin="round"/>' +
        '<path d="M24 60 Q23 16 60 14 Q97 16 96 60" stroke="#1d2a36" stroke-width="5.5" fill="none"/>' +
        '<rect x="15" y="50" width="13" height="21" rx="5" fill="#1d2a36"/><rect x="92" y="50" width="13" height="21" rx="5" fill="#1d2a36"/>' +
        '<circle class="bled" cx="21.5" cy="60.5" r="2.6" fill="#5ee0c8"/><circle class="bled" cx="98.5" cy="60.5" r="2.6" fill="#5ee0c8"/>' +
        '<path d="M22 70 Q25 85 42 83" stroke="#1d2a36" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="44.5" cy="82.5" r="4.2" fill="#33475a" stroke="#1d2a36" stroke-width="1.2"/>' +
        '<ellipse cx="38" cy="73" rx="6" ry="3.5" fill="#ff8f8f" opacity=".5"/><ellipse cx="82" cy="73" rx="6" ry="3.5" fill="#ff8f8f" opacity=".5"/>' +
        '<path d="M27 58 Q26 92 60 101 Q94 92 93 58 Q90 70 82 73 Q71 69 60 71 Q49 69 38 73 Q30 70 27 58Z" fill="#5b3a24" stroke="#2e1b10" stroke-width="1.8" stroke-linejoin="round"/><path d="M36 84 l3 4 M44 90 l2 4 M76 90 l-2 4 M84 84 l-3 4 M60 96 v4" stroke="#3d2616" stroke-width="1.6" stroke-linecap="round"/>' +
        '<g class="beye"><ellipse cx="47" cy="55" rx="6.4" ry="7.2" fill="#fff" stroke="#3a2418" stroke-width="1.8"/><ellipse cx="73" cy="55" rx="6.4" ry="7.2" fill="#fff" stroke="#3a2418" stroke-width="1.8"/>' +
          '<g class="bpp"><circle cx="47.5" cy="56" r="3.6" fill="#2a1a10"/><circle cx="72.5" cy="56" r="3.6" fill="#2a1a10"/><circle cx="48.7" cy="54.6" r="1.2" fill="#fff"/><circle cx="73.7" cy="54.6" r="1.2" fill="#fff"/></g></g>' +
        '<g class="bbr"><path class="bbl" d="M37 41 Q46 36 55 40" stroke="#3b2414" stroke-width="4.4" fill="none" stroke-linecap="round"/><path class="bbrr" d="M65 40 Q74 36 83 41" stroke="#3b2414" stroke-width="4.4" fill="none" stroke-linecap="round"/></g>' +
        '<path d="M60 60 q5 6 -1 8.5" stroke="#c98a60" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
        '<g class="bmo"><path d="M46 75 Q60 92 74 75 Q60 78.5 46 75Z" fill="#5a1620" stroke="#3a2418" stroke-width="2.2" stroke-linejoin="round"/><path d="M50 76.3 Q60 79.3 70 76.3 L69 80 Q60 82.5 51 80Z" fill="#fff"/><ellipse cx="60" cy="86" rx="5.5" ry="2.4" fill="#e5707e"/></g>' +
        '<path d="M44 74.5 Q52 68 60 71 Q68 68 76 74.5 Q68 76.5 60 74.5 Q52 76.5 44 74.5Z" fill="#5b3a24" stroke="#2e1b10" stroke-width="1.6" stroke-linejoin="round"/>' +
      '</g>' +
    '</g></svg>';

  var bud = document.createElement('div'); bud.className = 'bud'; bud.id = 'bud';
  bud.innerHTML = '<div class="budf" role="button" tabindex="0" aria-label="Raid buddy. Click him for a joke.">' + SVG +
    '<button type="button" class="budx" aria-label="Close the raid buddy and show the normal tips" title="Close the raid buddy">×</button></div>' +
    '<div class="bub" aria-live="polite"><p></p></div>';
  stage.appendChild(bud);
  var fig = bud.querySelector('.budf'), bub = bud.querySelector('.bub'), out = bub.querySelector('p'), xb = bud.querySelector('.budx');

  var ctl = stage.querySelector('.stctl'), btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'stb budb'; btn.id = 'budBtn'; btn.title = 'Raid buddy on or off';
  btn.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="9" r="6" fill="#f6cba1"/><path d="M3 7 Q4 2 8 2 Q12 2 13 7 Q11 4.5 8 5 Q5 4.5 3 7Z" fill="#6b4428"/><circle cx="6" cy="8.6" r="1.2" fill="#111"/><circle cx="10" cy="8.6" r="1.2" fill="#111"/><path d="M5.5 11.4 Q8 13.6 10.5 11.4" stroke="#111" stroke-width="1.2" fill="none"/></svg>Buddy';
  ctl.insertBefore(btn, ctl.querySelector('#fsBtn'));
  var synth = window.speechSynthesis, vbtn = null;
  if (synth && window.SpeechSynthesisUtterance) {
    vbtn = document.createElement('button'); vbtn.type = 'button'; vbtn.className = 'stb vob'; vbtn.id = 'voBtn';
    vbtn.title = 'Buddy reads the tips out loud'; vbtn.setAttribute('aria-label', 'Buddy voice');
    vbtn.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 6h3l4-3.2v10.4l-4-3.2h-3z" fill="currentColor"/><path class="vw" d="M10.6 5.4q2 2.6 0 5.2M12.5 3.6q3.5 4.4 0 8.8" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/><path class="vx" d="M10.8 6l4 4M14.8 6l-4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
    ctl.insertBefore(vbtn, ctl.querySelector('#fsBtn'));
  }
  document.body.classList.add('hasbud');

  var tmr = 0, quipT = 0, cur = '', on = store() !== '0', timers = [], typing = false, speaking = false;
  function vstore(v) { try { if (v == null) return localStorage.getItem('dnBuddyVoice'); localStorage.setItem('dnBuddyVoice', v); } catch (e) { return null; } }
  var voiceOn = !!vbtn && vstore() === '1', voice = null, unlockedOK = false;
  /* pick the most natural English voice this device has: Premium / Enhanced / Natural first, never the novelty ones */
  function score(v) {
    var n = v.name, sc = 0;
    if (/Premium/i.test(n)) sc += 70; else if (/Enhanced|Natural|Neural/i.test(n)) sc += 60;
    if (/Online|Google/i.test(n) || v.localService === false) sc += 15;
    if (/en[-_]US/i.test(v.lang)) sc += 12; else if (/en[-_](GB|AU|CA|IE)/i.test(v.lang)) sc += 6;
    if (/Andrew|Guy|Brian|Christopher|Eric|Davis|Evan|Nathan|Aaron|Tom|Alex|Daniel|Arthur|Jamie|Reed|Rocko|Roger|Steffan/i.test(n)) sc += 8;
    if (/\bMale\b/i.test(n)) sc += 8;
    /* he has a beard: keep him off the voices that sound female */
    if (/Female|Google US English|Zira|Aria|Jenny|Ava|Emma|Michelle|Sonia|Libby|Natasha|Samantha|Karen|Moira|Tessa|Victoria|Zoe|Allison|Susan|Hazel|Catherine|Serena|Martha|Fiona|Veena|Nicky|Joanna|Salli|Kimberly|Ivy|Kendra|Ana\b|Clara|Elizabeth/i.test(n)) sc -= 25;
    if (/Microsoft (David|Mark|Zira|Hazel|George|Susan)\b(?!.*(Natural|Online))/i.test(n)) sc -= 30;   /* the old robotic Windows voices */
    if (/Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Fred|Junior|Ralph|Kathy|Princess|Grandma|Grandpa|Eddy|Flo|Sandy|Shelley/i.test(n)) sc -= 200;
    return sc;
  }
  function enVoices() { return (synth.getVoices() || []).filter(function (v) { return /^en[-_]/i.test(v.lang); }).sort(function (a, b) { return score(b) - score(a); }); }
  function nstore(v) { try { if (v == null) return localStorage.getItem('dnBuddyVoiceName') || ''; localStorage.setItem('dnBuddyVoiceName', v); } catch (e) { return ''; } }
  /* the voice you picked in the dropdown, or else the most natural English male voice this device has */
  function pickVoice() {
    var vs = enVoices(), want = nstore();
    if (want) { var m = vs.filter(function (v) { return v.name === want; })[0]; if (m) return m; }
    return vs[0] || null;
  }
  var vsel = null;
  function shortName(n) { return n.replace(/^Microsoft\s+/i, '').replace(/\s+-\s+English.*$/i, '').replace(/\s*Online\s*\(Natural\)/i, ' (Natural)').replace(/^Google\s+/i, 'Google '); }
  function fillSel() {
    if (!vsel) return;
    var vs = enVoices(), want = nstore();
    vsel.innerHTML = '<option value="">Auto: ' + (vs[0] ? shortName(vs[0].name) : 'best voice') + '</option>' +
      vs.map(function (v) { return '<option value="' + v.name.replace(/"/g, '&quot;') + '">' + shortName(v.name) + '</option>'; }).join('');
    vsel.value = want && vs.some(function (v) { return v.name === want; }) ? want : '';
  }
  if (vbtn) {
    vsel = document.createElement('select'); vsel.className = 'vsel'; vsel.title = 'Pick the buddy\'s voice'; vsel.setAttribute('aria-label', 'Buddy voice');
    ctl.insertBefore(vsel, vbtn);
    vsel.addEventListener('change', function () { nstore(vsel.value); voice = pickVoice(); vbtn.title = 'Mute the buddy (' + (voice ? shortName(voice.name) : 'default voice') + ')'; speak(cur); });
    voice = pickVoice(); fillSel();
    var vch = function () { voice = pickVoice(); fillSel(); };
    if (synth.addEventListener) synth.addEventListener('voiceschanged', vch); else synth.onvoiceschanged = vch;
  }
  function spoken(s) {
    return s.replace(/(\d+):00/g, '$1 minutes').replace(/\b[A-Z]{2,}(?:'[A-Z]+)?\b/g, function (w) { return w.toLowerCase(); });
  }
  function hush() { if (synth) { try { synth.cancel(); } catch (e) {} } speaking = false; if (!typing) fig.classList.remove('talk'); }
  var hinted = false, startT = 0;
  function hint() {
    if (hinted) return; hinted = true;
    type("Can't hear me? Turn your volume up. On iPhone, flip the silent switch off.");
    clearTimeout(quipT); quipT = setTimeout(function () { type(cur); }, 6000);
  }
  function speak(s) {
    if (!voiceOn || !on || !synth || !s) return;
    var busy = synth.speaking || synth.pending;
    hush();
    if (!voice || /Microsoft (David|Mark|Zira)\b/i.test(voice.name)) voice = pickVoice() || voice;   /* Chrome loads its better voices a moment late */
    var u = new SpeechSynthesisUtterance(spoken(s)); window.__dnU = u;   /* keep a reference so the browser doesn't drop it mid-line */
    if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = 'en-US';
    u.rate = 1.04; u.pitch = 1;
    speaking = true; fig.classList.add('talk');
    u.onend = function () { speaking = false; if (!typing) fig.classList.remove('talk'); };
    u.onerror = function (e) { speaking = false; if (!typing) fig.classList.remove('talk'); if (e && e.error && !/interrupted|canceled/.test(e.error)) hint(); };
    u.onstart = function () { speaking = true; unlockedOK = true; clearTimeout(startT); fig.classList.add('talk'); };
    function go() { try { synth.resume(); synth.speak(u); } catch (e) { speaking = false; } }
    /* speak right away when nothing is playing (phones need that for the first tap); after a cancel, wait a beat */
    if (busy) setTimeout(go, 90); else go();
    setTimeout(function () { if (window.__dnU === u && speaking) { speaking = false; if (!typing) fig.classList.remove('talk'); } }, 2500 + s.length * 75);
  }
  /* lets Play cycle wait for him to finish talking before the next step */
  window.DN_BUSY = function () { return !!(on && voiceOn && synth && (speaking || synth.speaking || synth.pending)); };
  function later(f, ms) { timers.push(setTimeout(f, ms)); }
  function type(s) {
    clearInterval(tmr); typing = false; if (!speaking) fig.classList.remove('talk'); out.textContent = '';
    if (reduce) { out.textContent = s; return; }
    var i = 0; typing = true; fig.classList.add('talk');
    tmr = setInterval(function () {
      i += s.charAt(i) === ' ' ? 2 : 1; out.textContent = s.slice(0, i);
      if (i >= s.length) { clearInterval(tmr); typing = false; if (!speaking) fig.classList.remove('talk'); }
    }, 24);
  }
  function act(c, ms) { if (reduce) return; fig.classList.remove(c); void fig.offsetWidth; fig.classList.add(c); later(function () { fig.classList.remove(c); }, ms); }
  function say(k) {
    var s = L[k] || (window.DN_STEP && window.DN_STEP.t) || ''; cur = s; clearTimeout(quipT);
    bub.classList.remove('pop'); void bub.offsetWidth; bub.classList.add('pop');
    type(s); speak(s); act('hype', 900);
  }
  function setOn(v) {
    on = v; store(v ? '1' : '0');
    document.body.classList.toggle('budon', v); bud.hidden = !v;
    btn.setAttribute('aria-pressed', v ? 'true' : 'false');
    if (v && window.DN_STEP) say(window.DN_STEP.k);
    if (!v) { clearInterval(tmr); clearTimeout(quipT); typing = false; hush(); }
  }
  document.addEventListener('dn:step', function (e) { if (on) say(e.detail.k); });
  xb.addEventListener('click', function (e) { e.stopPropagation(); setOn(false); btn.focus(); });
  btn.addEventListener('click', function () { setOn(!on); });
  function setVoice(v) {
    voiceOn = v; vstore(v ? '1' : '0'); vbtn.setAttribute('aria-pressed', v ? 'true' : 'false'); document.body.classList.toggle('budvo', v);
    if (v) { voice = pickVoice() || voice; fillSel(); }
    vbtn.title = v ? 'Mute the buddy (' + (voice ? shortName(voice.name) : 'default voice') + ')' : 'Buddy reads the tips out loud';
    if (v) {
      speak(out.textContent && cur ? cur : (window.DN_STEP ? (L[window.DN_STEP.k] || '') : ''));
      clearTimeout(startT); startT = setTimeout(function () { if (voiceOn && !unlockedOK) hint(); }, 3000);
    } else hush();
  }
  if (vbtn) {
    vbtn.setAttribute('aria-pressed', voiceOn ? 'true' : 'false'); document.body.classList.toggle('budvo', voiceOn);
    vbtn.addEventListener('click', function () { setVoice(!voiceOn); });
    window.addEventListener('pagehide', hush);
    /* browsers block speech until the first tap; once you touch the page he catches up on the current tip */
    var unlocked = false;
    document.addEventListener('click', function () {
      if (unlocked) return; unlocked = true;
      setTimeout(function () { if (voiceOn && on && !speaking && !(synth.speaking || synth.pending)) speak(cur); }, 0);
    }, true);
  }
  function poke() {
    act('spin', 900);
    var q = QUIPS[Math.floor(Math.random() * QUIPS.length)]; type(q); speak(q);
    clearTimeout(quipT);
    quipT = setTimeout(function back() { if (speaking) { quipT = setTimeout(back, 300); return; } type(cur); }, 3800);
  }
  fig.addEventListener('click', poke);
  fig.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); poke(); } });

  /* idle life: blinking, darting eyes, the odd goofy move */
  var pp = bud.querySelector('.bpp');
  if (!reduce) {
    (function blink() { setTimeout(function () { if (on) act('blink', 150); blink(); }, 2200 + Math.random() * 3200); })();
    (function look() { setTimeout(function () { if (on) { var dx = (Math.random() * 2 - 1) * 2, dy = (Math.random() * 2 - 1) * 1.4; pp.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)'; } look(); }, 900 + Math.random() * 1800); })();
    (function goof() { setTimeout(function () { if (on && !fig.classList.contains('talk')) act(['scratch', 'hop', 'brows', 'wiggle'][Math.floor(Math.random() * 4)], 1300); goof(); }, 7000 + Math.random() * 6000); })();
  }
  setOn(on);
})();
