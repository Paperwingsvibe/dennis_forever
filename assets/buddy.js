/* The raid buddy: an original helper who reads the bottom tips out loud on the Barrow Deeps stages.
   Close him and the normal tip text comes back. The Buddy button in the stage controls brings him back. */
(function () {
  var LINES = {
    "chillhowl": [
      "Spread out at least 5 yards apart, with melee behind him. Two ice spikes hit two players, and a boulder often follows on one of them. Wait for the cast, then step off.",
      "Every 10 seconds he slams the tank and sends two spikes. Every 24 seconds he throws a boulder. If a spike or a boulder is on you, move away from the group, never into it.",
      "Swap tanks at 8 to 10 stacks of Bitter Cold. The stacks never fall off, so the tanks take turns. Use a defensive at the end of each turn.",
      "Every 51 seconds, Frigid Squall pulls everyone in for 10 seconds while Blizzard ticks. Keep running away the whole time, tanks included. Be past 20 yards when it ends.",
      "Furious Smash. He jumps and deals about 2,500 Frost damage within 20 yards. Snow lands where he hits and under a few players. Step off it right away.",
      "Tank, drag him clockwise to the next stretch of wall with clean floor. The raid stays in front and spreads out again. The cycle repeats every 51 seconds."
    ],
    "tangleclaw": [
      "Pull him to the north wall, with melee behind. Ranged, use the room and stay at least 5 yards apart. Chain Lightning every 5 seconds jumps to anyone within 5 yards.",
      "Two random totems appear at his feet. Single-target damage only. Kill Fire first, because Flame Nova grows 20 percent each time. Then Wind. Tank, use a cooldown during Wind.",
      "Break the bubbles first, because killing the Water totem does not free them. The tank picks up the Rumblers. Then kill Water, then Earth. The Rumblers vanish with Earth.",
      "At about 30 percent, all four totems return and any still alive heal to full. Use cooldowns. Break the bubbles, then kill Fire, Wind, Water, and Earth."
    ],
    "khalith": [
      "The tank holds Arrax in the middle and never moves it. Melee stand on its sides and back. Ranged stay outside the loop. Keep Khalith slowed the whole fight.",
      "Khalith fixates one player for 20 seconds. That player loops around Arrax through the melee, with Khalith slowed behind them. Melee hit both spiders on every pass.",
      "After 20 seconds she fixates someone new right away. Don't stand next to her when it ends. The new target starts the loop, and the old one walks back.",
      "Ruinous Blight hits the raid and leaves a 15 second poison, about 8 per kill. Cure it fast. Dreadful Pierce hits the tank every 15 to 17 seconds.",
      "If the slow drops, she catches her target and casts Coiled Gallows for 3 seconds, which cocoons them. Everyone breaks them out. The web stays, so walk around it.",
      "The spiders share all damage. If one dies first, the other enrages, and Arrax goes berserk at 5 minutes. Bring both down together."
    ],
    "well": [
      "Tank in front. Melee stay behind and always in range, or Violent Swell hits everyone. Everyone else stays at least 5 yards apart. Hydraulic Press hits the tank every 19 seconds.",
      "Every 30 seconds, three players get Power Overwhelming. Free spells and more haste, but a Frost pulse hits everyone within 8 yards. Step away from the group and keep casting.",
      "Every 28 seconds he casts Merciless Flood, a 2 second cast that hits the whole raid. It can't be avoided, so top everyone up before it lands.",
      "Every 40 seconds, three Corrupted Tears run at the healers. The tank taunts them. Kill them apart from each other, because each one leaves a green pool.",
      "When the healers call it, players with Power Overwhelming step into a pool. Their stacks clear and they are immune for 30 seconds. One player per pool. Don't clear too early.",
      "Below 30 percent, stop clearing stacks and burn the boss. Carriers stay at least 8 yards from everyone. At 4 minutes he enrages and casts Violent Swell over and over."
    ],
    "amethrax": [
      "Start at spot 1 and walk him counter-clockwise, one spot each minute. The raid stays behind him. Only the tank is in front, with their back to the wall.",
      "Geode Pulse hits the raid twice a minute, followed by 5 seconds of damage. Use raid cooldowns. Amethyst Attunement warns that punches and a crystal are next.",
      "Crystal Breaker is three punches. Each one knocks the tank back and drops threat, so the other tank taunts right away. Each punch hits 50 percent harder than the last.",
      "Amethyst Expulsion is a 3 second cast that raises a giant crystal where he stands. Walk him to the next spot and stay away from the crystal.",
      "Spot 2 is the same minute. Pulses, Attunement, three punches, Expulsion. The old crystal stays. Then move to spot 3.",
      "Spot 3 has two crystals. Same minute again, then move to spot 4. Stay behind him and away from every crystal.",
      "Crystals stay for the whole fight and fill the room. Keep walking him counter-clockwise, and kill him before the room is full."
    ]
  };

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
  bud.innerHTML = '<div class="budf" role="button" tabindex="0" aria-label="Raid buddy. Click him to hear the tip again.">' + SVG +
    '<button type="button" class="budx" aria-label="Close the raid buddy and show the normal tips" title="Close the raid buddy">×</button></div>' +
    '<div class="bub" aria-live="polite"><p></p></div>';
  stage.appendChild(bud);
  var fig = bud.querySelector('.budf'), bub = bud.querySelector('.bub'), out = bub.querySelector('p'), xb = bud.querySelector('.budx');

  var ctl = stage.querySelector('.stctl'), btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'stb budb'; btn.id = 'budBtn'; btn.title = 'Raid buddy on or off';
  btn.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="9" r="6" fill="#f6cba1"/><path d="M3 7 Q4 2 8 2 Q12 2 13 7 Q11 4.5 8 5 Q5 4.5 3 7Z" fill="#6b4428"/><circle cx="6" cy="8.6" r="1.2" fill="#111"/><circle cx="10" cy="8.6" r="1.2" fill="#111"/><path d="M5.5 11.4 Q8 13.6 10.5 11.4" stroke="#111" stroke-width="1.2" fill="none"/></svg>Buddy';
  ctl.insertBefore(btn, ctl.querySelector('#fsBtn'));
  /* recorded clips (assets/voice/<boss>-<step>.mp3, quip-<n>.mp3), made with the open Kokoro voice model; the browser voice is only a fallback */
  var CLIPS = true, CLIPV = 'michael1';
  var synth = window.speechSynthesis, vbtn = null;
  if (CLIPS || (synth && window.SpeechSynthesisUtterance)) {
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
  function enVoices() { if (!synth) return []; return (synth.getVoices() || []).filter(function (v) { return /^en[-_]/i.test(v.lang); }).sort(function (a, b) { return score(b) - score(a); }); }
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
  if (vbtn && synth) {
    voice = pickVoice();
    var vch = function () { voice = pickVoice(); fillSel(); };
    if (synth.addEventListener) synth.addEventListener('voiceschanged', vch); else synth.onvoiceschanged = vch;
  }
  if (vbtn && synth && !CLIPS) {
    vsel = document.createElement('select'); vsel.className = 'vsel'; vsel.title = 'Pick the buddy\'s voice'; vsel.setAttribute('aria-label', 'Buddy voice');
    ctl.insertBefore(vsel, vbtn);
    vsel.addEventListener('change', function () { nstore(vsel.value); voice = pickVoice(); vbtn.title = 'Mute the buddy (' + (voice ? shortName(voice.name) : 'default voice') + ')'; speak(cur); });
    fillSel();
  }
  function spoken(s) {
    return s.replace(/(\d+):00/g, '$1 minutes').replace(/\b[A-Z]{2,}(?:'[A-Z]+)?\b/g, function (w) { return w.toLowerCase(); });
  }
  /* ---- recorded clips with the mouth following the loudness of the audio ---- */
  var aud = null, actx = null, an = null, abuf = null, fbuf = null, raf = 0, lv = 0, tone = 0.5, sib = 0, clipN = 0, wd = 0, lastText = '', curKey = '';
  var mo = bud.querySelector('.bmo');
  var VOICEDIR = 'assets/voice/';   /* the 3D orc swaps in his own deeper, growly voice */
  function clipURL(key) { return VOICEDIR + key + '.mp3?v=' + CLIPV; }
  function endClip() { clearTimeout(wd); speaking = false; stopLips(); if (!typing) fig.classList.remove('talk'); }
  function lipsInit() {   /* call from a tap: browsers only start audio processing after one */
    if (reduce || !aud) return;
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { if (!actx) actx = new AC(); } catch (e) { actx = null; return; }
    var hook = function () {
      if (an || actx.state !== 'running') return;
      try { var src = actx.createMediaElementSource(aud); an = actx.createAnalyser(); an.fftSize = 512; src.connect(an); an.connect(actx.destination); abuf = new Uint8Array(an.fftSize); fbuf = new Uint8Array(an.frequencyBinCount); } catch (e) { an = null; }
    };
    if (actx.state === 'running') hook(); else if (actx.resume) actx.resume().then(hook, function () {});
  }
  function lipLoop() {
    if (!an || !speaking) { stopLips(); return; }
    an.getByteTimeDomainData(abuf);
    var sum = 0; for (var i = 0; i < abuf.length; i++) { var d = (abuf[i] - 128) / 128; sum += d * d; }
    var t = Math.min(1, Math.max(0, (Math.sqrt(sum / abuf.length) - 0.012) * 7));
    lv += (t - lv) * (t > lv ? 0.65 : 0.3);
    /* how bright the sound is: low for "oo/oh", high for "ee", and how much hiss there is for "s/sh/f" (3D mouth shapes) */
    an.getByteFrequencyData(fbuf);
    var hz = actx.sampleRate / an.fftSize, e = 0, c = 0, hi = 0;
    for (i = 2; i < fbuf.length; i++) { var m = fbuf[i] * fbuf[i], f = i * hz; if (f < 9500) { e += m; c += m * f; } if (f > 4000) hi += m; }
    var cen = e > 0 ? c / e : 1200, tn = Math.min(1, Math.max(0, (cen - 650) / 2200)), sb = e > 0 ? Math.min(1, Math.max(0, hi / (e + 1) * 3 - 0.15)) : 0;
    tone += (tn - tone) * 0.35; sib += (sb - sib) * 0.4;
    mo.style.transform = 'scaleY(' + (0.3 + lv * 0.85).toFixed(3) + ')';
    raf = requestAnimationFrame(lipLoop);
  }
  function startLips() { if (!an || reduce) return; fig.classList.add('lips'); cancelAnimationFrame(raf); raf = requestAnimationFrame(lipLoop); }
  function stopLips() { cancelAnimationFrame(raf); fig.classList.remove('lips'); if (mo) mo.style.transform = ''; lv = 0; }
  function getAud() {
    if (aud) return aud;
    aud = new Audio(); aud.preload = 'auto';
    aud.addEventListener('playing', function () { speaking = true; unlockedOK = true; clearTimeout(startT); fig.classList.add('talk'); if (actx && actx.state !== 'running' && actx.resume) actx.resume(); startLips(); });
    aud.addEventListener('loadedmetadata', function () { clearTimeout(wd); wd = setTimeout(endClip, ((aud.duration || 12) + 1.5) * 1000); });
    aud.addEventListener('ended', endClip);
    aud.addEventListener('error', function () { var n = clipN; endClip(); if (aud.getAttribute('src') && n === clipN) ttsSpeak(lastText); });
    return aud;
  }
  function playClip(key, s) {
    hush(); getAud(); var my = ++clipN; lastText = s;
    aud.src = clipURL(key);
    speaking = true; fig.classList.add('talk');
    var p; try { p = aud.play(); } catch (e) { p = null; }
    if (p && p.catch) p.catch(function (err) {
      if (my !== clipN) return; endClip();
      if (!err || err.name !== 'NotAllowedError') { if (err && err.name !== 'AbortError') ttsSpeak(s); }
    });
  }
  function hush() {
    if (synth) { try { synth.cancel(); } catch (e) {} }
    if (aud) { try { aud.pause(); } catch (e) {} }
    clearTimeout(wd); speaking = false; stopLips(); if (!typing) fig.classList.remove('talk');
  }
  var hinted = false, startT = 0;
  function hint() {
    if (hinted) return; hinted = true;
    type("Can't hear me? Turn your volume up. On iPhone, flip the silent switch off.");
    clearTimeout(quipT); quipT = setTimeout(function () { type(cur); }, 6000);
  }
  function speak(s, key) {
    if (!voiceOn || !on || !s) return;
    if (CLIPS && key) { playClip(key, s); return; }
    ttsSpeak(s);
  }
  function ttsSpeak(s) {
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
  window.DN_BUSY = function () { return !!(on && voiceOn && (speaking || (synth && (synth.speaking || synth.pending)))); };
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
    var s = L[k] || (window.DN_STEP && window.DN_STEP.t) || ''; cur = s; curKey = L[k] ? boss + '-' + k : ''; clearTimeout(quipT);
    bub.classList.remove('pop'); void bub.offsetWidth; bub.classList.add('pop');
    type(s); speak(s, curKey); act('hype', 900);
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
    if (v && synth) { voice = pickVoice() || voice; fillSel(); }
    vbtn.title = v ? (CLIPS ? 'Mute the buddy' : 'Mute the buddy (' + (voice ? shortName(voice.name) : 'default voice') + ')') : 'Buddy reads the tips out loud';
    if (v) {
      getAud(); lipsInit();
      speak(cur || (window.DN_STEP ? (L[window.DN_STEP.k] || '') : ''), curKey);
      clearTimeout(startT); startT = setTimeout(function () { if (voiceOn && !unlockedOK) hint(); }, 3000);
    } else hush();
  }
  if (vbtn) {
    vbtn.setAttribute('aria-pressed', voiceOn ? 'true' : 'false'); document.body.classList.toggle('budvo', voiceOn);
    vbtn.addEventListener('click', function () { setVoice(!voiceOn); });
    window.addEventListener('pagehide', hush);
    /* browsers block speech until the first tap; once you touch the page he catches up on the current tip */
    var unlocked = false;
    document.addEventListener('click', function (e) {
      if (unlocked) return; unlocked = true;
      if (voiceOn && on && !speaking && !(vbtn.contains(e.target))) { getAud(); lipsInit(); speak(cur, curKey); }
    }, true);
  }
  function poke() {
    act('hop', 700);
    if (cur) { clearTimeout(quipT); type(cur); if (voiceOn) { getAud(); lipsInit(); } speak(cur, curKey); }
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

  /* ---- 3D test mode: ?buddy=3d turns it on (remembered), ?buddy=2d turns it off ---- */
  var mode = (location.search.match(/[?&]buddy=(2d|3d)/i) || [])[1];
  try { if (mode) localStorage.setItem('dnBuddyMode', mode.toLowerCase()); mode = localStorage.getItem('dnBuddyMode'); } catch (e) {}
  if (mode === '3d') {
    /* test avatars: a realistic human from Avatar SDK's MetaPerson Creator (full face rig), the orc cook (CC0, Almighty)
       and the gnome (CC0, 100Avatars #047) */
    var AVS = {
      human: { name: 'Human', url: 'assets/avatars/human.glb?v=1', head: 'Head', waistUp: 0.45, turn: 0.32, arkit: true,
               rest: { arm: 1.5, curl: [0.35, 0.5, 0.35] }, gest: [1.2, 0.4, 1.35, 0.8, 1],
               act: { think: { k: 'idle', R: [0.72, -0.25, 2.02, 0.35, 0.3], L: [0.28, -0.3, 1.25, 0.2, 0], head: [0.1, -0.22, 0.1], dur: [3.6, 4.6] } },
               bones: { Hip: 'Hips', Spine01: 'Spine1', Spine02: 'Spine2', L_Clavicle: 'LeftShoulder', R_Clavicle: 'RightShoulder',
                        L_Upperarm: 'LeftArm', R_Upperarm: 'RightArm', L_Forearm: 'LeftForeArm', R_Forearm: 'RightForeArm', L_Hand: 'LeftHand', R_Hand: 'RightHand' } },
      orc: { name: 'Orc', url: 'assets/avatars/orc-cook.glb?v=1', voice: 'assets/voice-orc/', voicev: 'orc1', head: 'Head', idle: 'idle', waistUp: 0.42, turn: 0.38,
             jaw: { front: 'x', mouthY: 0.82, fMin: 0.03, hinge: 0.02, angle: 0.32 },
             blink: { eyes: [[0.8805, 0.0276], [0.8805, -0.021]], rs: 0.018, ry: 0.015, fMin: 0.06 } },
      gnome: { name: 'Gnome', url: 'assets/avatars/gnome.vrm?v=1' }
    };
    var av = (location.search.match(/[?&]av=(human|orc|gnome)/i) || [])[1];
    try { if (av) localStorage.setItem('dnBuddyAv', av.toLowerCase()); av = localStorage.getItem('dnBuddyAv'); } catch (e) {}
    if (!AVS[av]) av = 'human';
    if (AVS[av].voice) { VOICEDIR = AVS[av].voice; CLIPV = AVS[av].voicev || CLIPV; }
    window.DN_BUD = {
      fig: fig, bud: bud, reduce: reduce, avatar: AVS[av],
      talking: function () { return fig.classList.contains('talk'); },
      speaking: function () { return speaking; },
      level: function () { return an ? lv : null; },
      tone: function () { return an ? tone : null; },
      sib: function () { return an ? sib : null; },
      fail: function () { bud.classList.remove('bud3d', 'bud3d-ready'); }
    };
    bud.classList.add('bud3d');
    /* small picker in the stage controls to swap avatars while we test */
    var asel = document.createElement('select'); asel.className = 'vsel avsel'; asel.title = 'Test avatar'; asel.setAttribute('aria-label', 'Test avatar');
    asel.innerHTML = Object.keys(AVS).map(function (k) { return '<option value="' + k + '">' + AVS[k].name + '</option>'; }).join('');
    asel.value = av; ctl.insertBefore(asel, btn);
    asel.addEventListener('change', function () {
      try { localStorage.setItem('dnBuddyAv', asel.value); } catch (e) {}
      location.href = location.pathname + '?buddy=3d&av=' + asel.value;
    });
    var js = function (src, cb) { var e = document.createElement('script'); e.src = src; e.onload = cb; e.onerror = window.DN_BUD.fail; document.head.appendChild(e); };
    js('assets/vendor/vrmkit.min.js?v=3', function () { js('assets/buddy3d.js?v=10'); });
  }
})();
