/* Barrow Deeps engine: builds the splash page and each boss page from assets/bosses.js */
(function () {
  'use strict';
  var D = window.BD, NS = 'http://www.w3.org/2000/svg';
  var ICON = 'https://wow.zamimg.com/images/wow/icons/large/';
  var RI = 'https://www.warcrafttavern.com/wp-content/uploads/2026/03/';
  var root = document.getElementById('root'), body = document.body;
  Object.keys(D.bosses || {}).forEach(function (id) { var bb = D.bosses[id]; if (!bb.loot && window.HJL) bb.loot = window.HJL[id]; if (!bb.yt && window.HJY) bb.yt = window.HJY[id]; if (!bb.lead && window.LEADS) bb.lead = window.LEADS[id]; if (!bb.cons && window.CONS) bb.cons = window.CONS[id]; });
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var GOLD = '#e0b64a';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function ul(a) { return '<ul>' + a.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; }
  function loadIcons(scope) {
    $$('.ico', scope).forEach(function (el) {
      if (!el.dataset.i) { el.textContent = el.dataset.e; return; }
      var img = new Image(); img.alt = '';
      el.textContent = el.dataset.e;
      img.onload = function () { el.textContent = ''; el.appendChild(img); };
      img.src = ICON + el.dataset.i + '.jpg';
    });
  }
  function tabs(cur) {
    if (D.tabs) return D.tabs(cur);
    return '<nav class="raidnav" aria-label="Raids"><a class="tab" href="index.html">Raids</a><a class="tab' + (cur === 'home' ? ' on' : '') + '" href="barrow-deeps.html">Barrow Deeps</a></nav>';
  }
  /* boss list down the far left of boss pages: portrait + name */
  function bl(cur) {
    var rows = D.order.map(function (id) {
      var b = D.bosses[id];
      return '<a class="bli' + (cur === id ? ' cur' : '') + '" href="' + b.file + '"><i class="bp"><img src="assets/portraits/' + id + '.png" alt="" onerror="this.parentNode.textContent=\'' + b.e + '\'"></i><span>' + b.n + '. ' + b.short + '</span></a>';
    });
    (D.locked || []).forEach(function (l) { rows.push('<span class="bli lock" title="Behind the prison door">' + (l.img ? '<img class="bp" src="' + l.img + '" alt="" width="28" height="28" loading="lazy">' : '<i class="bp">🔒</i>') + '<span>' + l.n + '. ' + l.name + '</span><i class="lk" aria-hidden="true">🔒</i></span>'); });
    rows.sort(function (a, c) { return parseInt(a.replace(/^.*?<span>/, ''), 10) - parseInt(c.replace(/^.*?<span>/, ''), 10); });
    var yb = D.bosses[cur] && D.bosses[cur].yt, ID = function (u) { var m = u && u.match(/(?:shorts\/|v=|youtu\.be\/)([\w-]{11})/); return m && m[1]; };
    var gl = [];
    if (yb && ID(yb[0])) gl.push([yb[0], /shorts\//.test(yb[0]) ? 'Quick' : 'Guide']);
    if (yb && ID(yb[2])) gl.push([yb[2], /4BrHsKipUDY|rjgiGq1GTy8|Dhim15Tv2p4/.test(yb[2]) ? 'Full raid' : 'Full']);
    var th = function (u) { return '<img src="https://i.ytimg.com/vi/' + ID(u) + '/mqdefault.jpg" alt="" loading="lazy" decoding="async">'; };
    var kl = window.KILLS && window.KILLS[cur];
    var kill = ID(kl) ? '<button type="button" class="killv" id="killv" data-u="' + kl + '" aria-label="Play our DENNIS kill video">' + th(kl) + '<span class="kt"><b>\u25b6 Our kill</b><small>DENNIS</small></span></button>' : '';
    var gv = gl.length ? '<div class="gvh">Creator guides</div><div class="gvr">' + gl.map(function (g) { return '<button type="button" class="gvb" data-u="' + g[0] + '" aria-label="Play ' + g[1] + ' video"><i class="yti"></i><span>' + g[1] + '</span></button>'; }).join('') + '</div>' : '';
    return '<aside class="bl" aria-label="Bosses"><div class="bll">' + rows.join('') + '</div>' + (kill || gv ? '<div class="vids">' + kill + gv + '</div>' : '') + '</aside>';
  }



  /* true pause: a virtual clock. timers, animation frames, performance.now and Web Animations all stop together */
  function installPause() {
    if (window.__dnT) return;
    var rST = window.setTimeout.bind(window), rCT = window.clearTimeout.bind(window), rSI = window.setInterval.bind(window), rCI = window.clearInterval.bind(window), rRAF = window.requestAnimationFrame.bind(window), rPN = performance.now.bind(performance);
    var paused = false, off = 0, pAt = 0, uid = 1e9, T = {}, held = [];
    function vnow() { return (paused ? pAt : rPN()) - off; }
    function arm(k, e, ms) {
      e.due = vnow() + ms;
      e.h = rST(function () { if (e.iv) arm(k, e, e.iv); else delete T[k]; e.fn.apply(null, e.a); }, ms);
    }
    performance.now = vnow;
    window.requestAnimationFrame = function (cb) { return rRAF(function () { cb(vnow()); }); };
    window.setTimeout = function (fn, ms) { if (typeof fn !== 'function') return rST.apply(null, arguments); var k = ++uid, e = T[k] = { fn: fn, a: [].slice.call(arguments, 2), iv: 0 }; arm(k, e, +ms || 0); return k; };
    window.setInterval = function (fn, ms) { if (typeof fn !== 'function') return rSI.apply(null, arguments); var k = ++uid, e = T[k] = { fn: fn, a: [].slice.call(arguments, 2), iv: Math.max(1, +ms || 0) }; arm(k, e, e.iv); return k; };
    window.clearTimeout = window.clearInterval = function (k) { var e = T[k]; if (e) { rCT(e.h); delete T[k]; } else rCT(k); };
    window.__dnT = { freeze: function (on) {
      if (on && !paused) {
        paused = true; pAt = rPN();
        Object.keys(T).forEach(function (k) { var e = T[k]; rCT(e.h); e.rem = Math.max(0, e.due - vnow()); });
        held = []; try { document.getAnimations().forEach(function (a) { if (a.playState === 'running') { held.push(a); a.pause(); } }); } catch (er) {}
      } else if (!on && paused) {
        off += rPN() - pAt; paused = false;
        Object.keys(T).forEach(function (k) { var e = T[k]; arm(k, e, e.rem || 0); });
        held.forEach(function (a) { try { a.play(); } catch (er) {} }); held = [];
      }
    } };
  }

  /* new layout: boss strip along the top, compact video buttons */
  function nlparts(cur) {
    var items = [];
    D.order.forEach(function (id) {
      var b = D.bosses[id];
      items.push([b.n, '<a class="bsi' + (cur === id ? ' cur' : '') + '" href="' + b.file + '"' + (cur === id ? ' aria-current="page"' : '') + '><i class="bp"><img src="assets/portraits/' + id + '.png" alt="" onerror="this.parentNode.textContent=\'' + b.e + '\'"></i><span>' + b.n + '. ' + b.short + '</span></a>']);
    });
    (D.locked || []).forEach(function (l) { items.push([l.n, '<span class="bsi lock" title="Behind the prison door"><i class="bp">' + (l.img ? '<img src="' + l.img + '" alt="" loading="lazy">' : '\uD83D\uDD12') + '</i><span>' + l.n + '. ' + l.name + '</span></span>']); });
    items.sort(function (a, c) { return a[0] - c[0]; });
    var yb = D.bosses[cur] && D.bosses[cur].yt, ID = function (u) { var m = u && u.match(/(?:shorts\/|v=|youtu\.be\/)([\w-]{11})/); return m && m[1]; };
    var gl = [];
    if (yb && ID(yb[0])) gl.push([yb[0], /shorts\//.test(yb[0]) ? 'Quick' : 'Guide']);
    if (yb && ID(yb[2])) gl.push([yb[2], /4BrHsKipUDY|rjgiGq1GTy8|Dhim15Tv2p4/.test(yb[2]) ? 'Full raid' : 'Full']);
    var kl = window.KILLS && window.KILLS[cur];
    var kill = ID(kl) ? '<button type="button" class="killv" id="killv" data-u="' + kl + '" aria-label="Play our DENNIS kill video"><span class="kt"><b>\u25b6 Our kill</b><small>DENNIS</small></span></button>' : '';
    var gv = gl.length ? '<div class="gvh">Creator guides</div><div class="gvr">' + gl.map(function (g) { return '<button type="button" class="gvb" data-u="' + g[0] + '" aria-label="Play ' + g[1] + ' video"><i class="yti"></i><span>' + g[1] + '</span></button>'; }).join('') + '</div>' : '';
    return { strip: '<nav class="bstrip" aria-label="Bosses">' + items.map(function (x) { return x[1]; }).join('') + '</nav>', vids: kill || gv ? '<div class="vids slim nlv">' + kill + gv + '</div>' : '' };
  }

  /* loot list (Wowhead tooltips) and YouTube short link in the right panel */
  function lootHTML(b, bare) {
    if (!b.loot || !b.loot.length) return '';
    return (bare ? '' : '<h2 style="margin-top:8px">Loot</h2>') + '<div class="loot">' + b.loot.map(function (i) {
      var shard = /^Corrupted .*Shard$/.test(i[0]), nb = i[4] && !shard;
      return '<div class="lr' + (nb ? ' nb' : '') + (shard ? ' shard' : '') + '"><span class="lw"><a class="lt" href="' + (i[1] ? 'https://www.wowhead.com/forever/item=' + i[1] : 'https://www.wowhead.com/forever/search?q=' + encodeURIComponent(i[0])) + '" target="_blank" rel="noopener"' + (i[1] ? ' data-wowhead="item=' + i[1] + '&amp;domain=forever"' : '') + '>' + i[0] + '</a>' + (i[4] ? '<small class="ln">' + (nb ? '\u2605 ' : '') + i[4] + '</small>' : '') + '</span><span class="ls">' + (shard ? '' : i[2] + (i[3] > 65 ? (i[2] ? ' · ' : '') + 'ilvl ' + i[3] : '')) + '</span></div>';
    }).join('') + '</div><p class="sm" style="margin:4px 0 0">\u2605 notable drops first. Item levels include the Dec 14 loot buff. Drops still being discovered.</p>';
  }
  function consHTML(b) {
    if (!b.cons || !b.cons.length) return '';
    return '<h3 style="margin-top:14px">Situational consumables</h3><div class="loot cons">' + b.cons.map(function (i) {
      return '<div class="lr"><a class="lt" href="' + (i[1] ? 'https://www.wowhead.com/forever/item=' + i[1] : 'https://www.wowhead.com/forever/search?q=' + encodeURIComponent(i[0])) + '" target="_blank" rel="noopener"' + (i[1] ? ' data-wowhead="item=' + i[1] + '&amp;domain=forever"' : '') + '>' + i[0] + '</a><span class="ls">' + i[2] + '</span></div>'; }).join('') + '</div>';
  }
  function roleHTML(b) {
    if (!b.roles) return '';
    var ks = [['tank', 'Tank'], ['healer', 'Healer'], ['melee', 'Melee'], ['ranged', 'Ranged']];
    return '<h3 style="margin-top:14px">Your role</h3><div class="rp">' + ks.map(function (k, i) { return '<button data-r="' + k[0] + '" aria-pressed="' + (i === 0) + '">' + k[1] + '</button>'; }).join('') + '</div>' +
      ks.map(function (k, i) { return '<ul class="rl" id="rl-' + k[0] + '"' + (i ? ' hidden' : '') + '>' + b.roles[k[0]].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; }).join('');
  }
  function ytHTML(b) {
    return '';
    if (!b.yt) return '';
    return '<div class="ytw"><a class="yt" href="' + b.yt[0] + '" target="_blank" rel="noopener"><svg viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="20" rx="5" fill="#f00"/><path d="M11 5.5v9l8-4.5z" fill="#fff"/></svg><span>Youtube Short</span></a>' + (b.yt[1] ? '<small>' + b.yt[1] + '</small>' : '') + '</div>';
  }
  function loadWowhead() {
    window.whTooltips = { colorLinks: true, iconizeLinks: true, renameLinks: false, iconSize: 'small' };
    var sc = document.createElement('script'); sc.src = 'https://wow.zamimg.com/js/tooltips.js'; sc.async = true; document.head.appendChild(sc);
  }

  var MAPURL = 'https://www.warcrafttavern.com/wp-content/uploads/2026/12/barrow-deeps-satellite-map-wow-forever.webp';
  var BADGE = '<div class="dennis"><span class="lg"><img src="assets/dennis.png" alt=""></span><div class="dn"><span class="nm"><b>&lt;The DENNIS System&gt;</b></span><small><img class="hz" src="https://wow.zamimg.com/images/wow/icons/small/inv_misc_tournaments_symbol_orc.jpg" alt="" onerror="this.remove()">Horde &middot; NA &middot; PvE</small><a class="dc" href="https://discord.gg/YJ79NeX3D" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" fill="currentColor"/></svg>Join our Discord</a></div></div>';
  /* drop a file at assets/portraits/<boss id>.png and it is used automatically */
  function portrait(b, cb) {
    var src = b.img || 'assets/portraits/' + b.id + '.png', im = new Image();
    im.onload = function () { cb(src); }; im.src = src;
  }

  /* ================================================================ splash */
  function splash() {
    var all = D.order.map(function (id) { var b = D.bosses[id]; return { id: id, n: b.n, name: b.name, e: b.e, img: b.img, pos: b.pos, file: b.file, gist: b.gist }; })
      .concat(D.locked.map(function (l) { return { id: l.id, n: l.n, name: l.name, e: l.e, img: l.img, pos: l.pos, gist: l.gist, lock: true }; }))
      .sort(function (a, b) { return a.n - b.n; });
    var ovHTML = D.overview.map(function (p) { return '<p>' + p + '</p>'; }).join('');
    var badges = all.map(function (b) {
      return b.lock
        ? '<span class="bd lock" data-b="' + b.id + '" tabindex="0" title="Behind the prison door">' + '🔒 ' + b.n + '. ' + b.name + '</span>'
        : '<a class="bd" data-b="' + b.id + '" href="' + b.file + '">' + b.n + '. ' + b.name + '</a>';
    }).join('');
    var pins = all.filter(function (b) { return !b.lock; }).map(function (b) {
      var inner = b.img ? '<img src="' + b.img + '" alt="" width="32" height="32" style="border-radius:50%">' : b.e;
      var lab = '<span class="pl' + (b.pos[1] > 0.5 ? ' up' : '') + '">' + b.name + '</span>';
      var st = 'left:' + (b.pos[0] * 100) + '%;top:' + (b.pos[1] * 100) + '%';
      return b.lock
        ? '<span class="pin lock" data-b="' + b.id + '" style="' + st + '" tabindex="0" title="Behind the prison door">' + inner + lab + '</span>'
        : '<a class="pin" data-b="' + b.id + '" href="' + b.file + '" style="' + st + '" aria-label="' + b.name + '">' + inner + lab + '</a>';
    }).join('');
    root.innerHTML =
      '<div class="app map">' +
      '<aside class="toc" aria-label="Bosses"><nav>' + badges + '</nav><div class="panes" id="pane">' + ovHTML + '</div></aside>' +
      '<main>' + tabs('home') +
      '<div class="top"><div class="tl"></div><h1>The Barrow Deeps</h1><div class="tr"><span>Level 60</span><span>8 bosses + a secret one</span></div></div>' +
      '<div class="mapstage" id="mapstage" role="group" aria-label="Barrow Deeps map">' + pins + '</div>' +
      '<p class="mapnote">Click a boss to open its fight.</p>' +
      '<textarea id="edit" hidden readonly></textarea></main>' +
      '<aside class="side-r" aria-label="Getting in"><h2>Getting in</h2>' +
      '<div class="info">' + D.entrances.map(function (e) { return '<p><b>' + e[0] + '</b><br>' + e[1] + '</p>'; }).join('') + '</div>' +
      '<h2 style="margin-top:6px">The prison door</h2><div class="info"><p>The last three bosses need the Brooch of the Wardens.</p>' +
      '<ol style="margin:0;padding-left:1.2em">' + D.door.map(function (x) { return '<li style="margin:.35em 0">' + x + '</li>'; }).join('') + '</ol></div></aside>' + BADGE + '</div>';

    all.forEach(function (b) {
      if (b.img || b.lock) return;
      portrait(b, function (src) {
        var pin = $('.pin[data-b="' + b.id + '"]'); if (!pin) return;
        pin.insertAdjacentHTML('afterbegin', '<img src="' + src + '" alt="" width="32" height="32" style="border-radius:50%">');
        pin.childNodes[1].nodeType === 3 && pin.removeChild(pin.childNodes[1]);
      });
    });
    var pane = $('#pane');
    function hl(id, on) {
      $$('[data-b="' + id + '"]').forEach(function (el) { el.classList.toggle('hl', on); });
      var b = all.filter(function (x) { return x.id === id; })[0];
      pane.innerHTML = on ? '<h3>' + b.n + '. ' + b.name + '</h3><p>' + b.gist + '</p>' + (b.lock ? '' : '<p>Click to open the fight.</p>') : ovHTML;
    }
    $$('[data-b]').forEach(function (el) {
      var id = el.dataset.b;
      el.addEventListener('mouseenter', function () { hl(id, true); });
      el.addEventListener('mouseleave', function () { hl(id, false); });
      el.addEventListener('focus', function () { hl(id, true); });
      el.addEventListener('blur', function () { hl(id, false); });
    });

    /* edit mode: add ?edit to the address to drag pins and copy the new spots */
    if (/[?&]edit/.test(location.search)) {
      var ta = $('#edit'), ms = $('#mapstage'); ta.hidden = false;
      var out = function () {
        ta.value = $$('.pin', ms).map(function (p) { return p.dataset.b + ': [' + (parseFloat(p.style.left) / 100).toFixed(4) + ', ' + (parseFloat(p.style.top) / 100).toFixed(4) + ']'; }).join('\n');
      };
      out();
      $$('.pin', ms).forEach(function (p) {
        p.addEventListener('click', function (e) { e.preventDefault(); });
        p.addEventListener('pointerdown', function (e) {
          e.preventDefault(); p.setPointerCapture(e.pointerId);
          var mv = function (ev) {
            var r = ms.getBoundingClientRect();
            p.style.left = Math.max(0, Math.min(100, (ev.clientX - r.left) / r.width * 100)) + '%';
            p.style.top = Math.max(0, Math.min(100, (ev.clientY - r.top) / r.height * 100)) + '%'; out();
          };
          p.addEventListener('pointermove', mv);
          p.addEventListener('pointerup', function () { p.removeEventListener('pointermove', mv); }, { once: true });
        });
      });
    }
  }

  /* ================================================================ boss page */
  function bossPage(b) {
    var BX = b.bx != null ? b.bx : 300, BY = b.by != null ? b.by : 150;
    var RC = { tank: '#2f6fcf', heal: '#2fa866', melee: '#c9372c', range: '#7a45b8' };
    var GL = {
      tank: '<path d="M-6,-7H6V1C6,6 2,8 0,9C-2,8 -6,6 -6,1Z" fill="#fff"/>',
      heal: '<path d="M-2.5,-8H2.5V-2.5H8V2.5H2.5V8H-2.5V2.5H-8V-2.5H-2.5Z" fill="#fff"/>',
      melee: '<line x1="-6" y1="6" x2="7" y2="-7" stroke="#fff" stroke-width="3" stroke-linecap="round"/><line x1="-7" y1="-1" x2="-1" y2="5" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>',
      range: '<path d="M-3,-8Q8,0 -3,8" stroke="#fff" stroke-width="2.2" fill="none"/><line x1="-3" y1="-8" x2="-3" y2="8" stroke="#fff" stroke-width="1.2"/><line x1="-7" y1="0" x2="7" y2="0" stroke="#fff" stroke-width="1.5"/>'
    };
    var heads = [['overview', 'Overview'], ['todo', 'What to do'], ['tank', 'Tank'], ['healer', 'Healer'], ['melee', 'Melee DPS'], ['ranged', 'Ranged DPS'], ['cons', 'Consumables'], ['cheat', 'Cheat sheet']];
    if (!b.cons) heads = heads.filter(function (h) { return h[0] !== 'cons'; });
    if (!b.roles) heads = heads.filter(function (h) { return ['tank', 'healer', 'melee', 'ranged'].indexOf(h[0]) < 0; });
    var roleIcon = { tank: 'tank-role-icon.webp', healer: 'healer-role-icon.webp', melee: 'dps-role-icon.webp', ranged: 'dps-role-icon.webp' };
    var panes = {
      overview: b.overview.map(function (p) { return '<p>' + p + '</p>'; }).join(''),
      todo: b.roles ? '<p>Everyone:</p>' + ul(b.todo) + '<p style="margin-top:.8em">Pick your role above for the rest.</p>' : ul(b.todo),
      cons: consHTML(b).replace(/<h3[^>]*>.*?<\/h3>/, '<h3>Situational consumables</h3>'),
      cheat: '<dl>' + b.cheat.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + r[1] + '</dd>'; }).join('') + '</dl>'
    };
    b.roles && ['tank', 'healer', 'melee', 'ranged'].forEach(function (k) {
      var lab = { tank: 'Tank', healer: 'Healer', melee: 'Melee DPS', ranged: 'Ranged DPS' }[k];
      panes[k] = '<h3><img src="' + RI + roleIcon[k] + '" alt="">' + lab + '</h3>' + ul(b.roles[k]);
    });

    var toc = heads.map(function (h) {
      return '<button class="bd' + (['tank', 'healer', 'melee', 'ranged'].indexOf(h[0]) > -1 ? ' kid' : '') + '" data-p="' + h[0] + '" aria-pressed="false">' + h[1] + '</button>';
    }).join('');
    var paneHTML = heads.map(function (h) { return '<div class="pane" id="p-' + h[0] + '" hidden>' + panes[h[0]] + '</div>'; }).join('');
    var abil = b.abilities.map(function (a) {
      var wl = a.sp ? '<a class="sp" href="https://www.wowhead.com/forever/spell=' + a.sp + '" target="_blank" rel="noopener" data-wh-icon-added="true" data-wowhead="spell=' + a.sp + '&domain=forever" title="Wowhead tooltip">i</a>' : '<a class="sp" href="https://www.wowhead.com/forever/search?q=' + encodeURIComponent(a.name) + '" target="_blank" rel="noopener" title="Search Wowhead">?</a>';
      return '<div class="abw"><button class="ab" data-fx="' + a.fx + '"><div class="ico" data-i="' + a.i + '" data-e="' + a.e + '"></div><div><b>' + a.name + '</b><small>' + a.tag + '</small><span class="d">' + a.d + '</span></div></button></div>';
    }).join('');

    var cm = (b.meta || '').match(/(\d+) tank\D*(\d+) healer\D*(\d+) damage/) || [0, 0, 0, 0];
    function rc(k, n) { return '<span class="rc"><svg viewBox="-14 -14 28 28"><circle r="12" fill="' + RC[k] + '" stroke="' + GOLD + '" stroke-width="2.5"/><g transform="scale(.85)">' + GL[k] + '</g></svg>&times;' + n + '</span>'; }
    var comp = rc('tank', cm[1]) + rc('heal', cm[2]) + rc('melee', cm[3]);
    var s = '<defs><clipPath id="yc"><circle r="25"/></clipPath></defs>';
    function cryptArena() {
      var o = '<defs><pattern id="cs" width="40" height="26" patternUnits="userSpaceOnUse"><rect width="40" height="26" fill="#566052"/><rect x="1" y="1" width="18" height="11" rx="4" fill="#656f5f"/><rect x="21" y="1" width="18" height="11" rx="4" fill="#5d6757"/><rect x="-9" y="14" width="18" height="11" rx="4" fill="#5d6757"/><rect x="11" y="14" width="18" height="11" rx="4" fill="#6a7463"/><rect x="31" y="14" width="18" height="11" rx="4" fill="#5d6757"/></pattern>' +
        '<radialGradient id="cw" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#14363a"/><stop offset="1" stop-color="#06141a"/></radialGradient>' +
        '<radialGradient id="co" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#bfe3ee" stop-opacity="0"/></radialGradient>' +
        '<clipPath id="oc"><polygon id="octp" points=""/></clipPath></defs>';
      function oct(r) { var a = []; for (var k = 0; k < 8; k++) { var t = (k * 45 + 22.5) * Math.PI / 180; a.push((300 + Math.cos(t) * r).toFixed(1) + ',' + (150 + Math.sin(t) * r).toFixed(1)); } return a.join(' '); }
      o += '<rect x="-1500" y="-1500" width="3600" height="3400" fill="#06141a"/><rect x="-20" y="-90" width="640" height="480" fill="url(#cw)"/>';
      for (var w = 0; w < 7; w++) o += '<ellipse cx="' + (40 + w * 90) + '" cy="' + (w % 2 ? 380 : -70) + '" rx="60" ry="8" fill="none" stroke="#2b6a70" stroke-width="1" opacity=".35"/>';
      o += '<polygon points="' + oct(247) + '" fill="#2a2f2a"/><polygon points="' + oct(238) + '" fill="#6b7565"/><polygon points="' + oct(222) + '" fill="url(#cs)"/>';
      o += '<polygon points="' + oct(222) + '" fill="none" stroke="#2f372f" stroke-width="3"/>';
      o += '<ellipse cx="170" cy="40" rx="70" ry="28" fill="#6f8a3a" opacity=".18"/><ellipse cx="430" cy="260" rx="80" ry="30" fill="#6f8a3a" opacity=".18"/><ellipse cx="450" cy="40" rx="50" ry="20" fill="#6f8a3a" opacity=".13"/><ellipse cx="150" cy="250" rx="60" ry="24" fill="#6f8a3a" opacity=".15"/>';
      o += '<circle cx="300" cy="150" r="150" fill="#7d8774" stroke="#4a5247" stroke-width="3"/><circle cx="300" cy="150" r="135" fill="none" stroke="#a1ac98" stroke-width="2"/><circle cx="300" cy="150" r="104" fill="#889280" stroke="#4a5247" stroke-width="2.5"/><circle cx="300" cy="150" r="96" fill="none" stroke="#a1ac98" stroke-width="1.5"/><circle cx="300" cy="150" r="62" fill="#949e8b" stroke="#4a5247" stroke-width="2.5"/><circle cx="300" cy="150" r="30" fill="#a1ab98" stroke="#4a5247" stroke-width="2"/>';
      for (var k = 0; k < 8; k++) { var t = (k * 45 + 22.5) * Math.PI / 180, x = 300 + Math.cos(t) * 236, y = 150 + Math.sin(t) * 236, br = k === 2 || k === 5;
        o += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (br ? 11 : 15) + '" fill="#424a40" stroke="#8c967f" stroke-width="2"/><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (br ? 5 : 8) + '" fill="#59634f"/>'; }
      o += '<circle cx="300" cy="-60" r="26" fill="url(#co)"/><circle cx="300" cy="-60" r="9" fill="#f3fbff"/>';
      return o;
    }
    function iceCavern() {
      var o = '<defs><radialGradient id="ic" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#2c4a5e"/><stop offset=".75" stop-color="#1a2f40"/><stop offset="1" stop-color="#0b1620"/></radialGradient></defs>';
      o += '<rect x="-1500" y="-1500" width="3600" height="3400" fill="#070d13"/>';
      o += '<path d="M40 150 C30 20 170 -60 300 -55 C450 -60 585 10 570 150 C585 300 450 360 300 355 C150 362 25 290 40 150Z" fill="url(#ic)" stroke="#5f8aa6" stroke-width="3"/>';
      for (var k = 0; k < 34; k++) { var a = k * Math.PI * 2 / 34, rx = 262 + (k * 37 % 16), ry = 200 + (k * 29 % 14), x = 300 + Math.cos(a) * rx, y = 150 + Math.sin(a) * ry, h = 14 + (k * 53 % 18), rot = a * 180 / Math.PI + 90;
        o += '<polygon points="-6,0 0,' + (-h) + ' 6,0" transform="translate(' + x.toFixed(0) + ' ' + y.toFixed(0) + ') rotate(' + rot.toFixed(0) + ')" fill="#9fd8ef" stroke="#e8f8ff" stroke-width="1" opacity="' + (.45 + (k % 3) * .15) + '"/>'; }
      for (var j = 0; j < 22; j++) { var x2 = 70 + (j * 131) % 470, y2 = -30 + (j * 71) % 350; o += '<path d="M' + x2 + ' ' + y2 + ' l' + (8 + j % 5 * 4) + ' ' + (3 + j % 3) + ' l' + (6 + j % 4 * 3) + ' -' + (5 + j % 2 * 3) + '" stroke="#8fc3dc" stroke-width="1" fill="none" opacity=".28"/>'; }
      [[90, 60], [520, 60], [80, 250], [525, 250]].forEach(function (q, i) { o += '<g transform="translate(' + q[0] + ' ' + q[1] + ')" opacity=".55"><polygon points="0,-16 9,-2 5,14 -5,14 -9,-2" fill="#5fb6dc" stroke="#d9f3ff" stroke-width="1.2"/><circle r="3" cy="-3" fill="#e8fbff"/></g>'; });
      return o;
    }
    function furbolgHall() {
      var o = '<defs><radialGradient id="fh" cx="50%" cy="45%" r="65%"><stop offset="0" stop-color="#4a3a28"/><stop offset=".8" stop-color="#2c2218"/><stop offset="1" stop-color="#16110c"/></radialGradient><radialGradient id="tg" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffb347" stop-opacity=".55"/><stop offset="1" stop-color="#ff8a1e" stop-opacity="0"/></radialGradient></defs>';
      o += '<rect x="-1500" y="-1500" width="3600" height="3400" fill="#0d0a07"/>';
      o += '<rect x="30" y="-40" width="540" height="380" rx="40" fill="url(#fh)" stroke="#6b5233" stroke-width="3"/>';
      for (var k = 0; k < 9; k++) o += '<path d="M' + (50 + k * 62) + ' -30 Q' + (60 + k * 62) + ' 150 ' + (48 + k * 62) + ' 330" stroke="#3b2d1e" stroke-width="2" fill="none" opacity=".6"/>';
      o += '<rect x="250" y="-58" width="100" height="40" rx="6" fill="#0a0705" stroke="#8a6a3e" stroke-width="4"/><path d="M250 -18 V-58 H350 V-18" fill="none" stroke="#a07c48" stroke-width="2"/>';
      [[232, -40], [368, -40], [60, 70], [540, 70], [60, 240], [540, 240]].forEach(function (q) { o += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="34" fill="url(#tg)"/><rect x="' + (q[0] - 2) + '" y="' + (q[1] - 2) + '" width="4" height="12" fill="#5a3d20"/><path d="M' + q[0] + ' ' + (q[1] - 12) + ' q5 6 0 10 q-5 -4 0 -10" fill="#ffc14d"/>'; });
      [[110, 300], [490, 300], [140, -10], [460, -10]].forEach(function (q) { o += '<path d="M' + (q[0] - 18) + ' ' + q[1] + ' l6 -10 l6 6 l6 -12 l6 8 l6 -6 l6 14z" fill="#5d4a30" opacity=".7"/>'; });
      return o;
    }
    function webCave() {
      var o = '<defs><radialGradient id="wc" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#2b2733"/><stop offset=".8" stop-color="#17141c"/><stop offset="1" stop-color="#0a090c"/></radialGradient></defs>';
      o += '<rect x="-1500" y="-1500" width="3600" height="3400" fill="#060507"/>';
      o += '<path d="M50 150 C40 30 160 -55 300 -50 C440 -55 570 20 555 150 C570 290 440 355 300 350 C160 355 40 280 50 150Z" fill="url(#wc)" stroke="#4a4552" stroke-width="3"/>';
      function web(cx, cy, r, rot) { var w = '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + rot + ')" stroke="#cfd0dc" fill="none" opacity=".32" stroke-width="1">'; for (var i = 0; i < 7; i++) { var a = i * Math.PI / 6; w += '<line x1="0" y1="0" x2="' + (Math.cos(a) * r).toFixed(1) + '" y2="' + (Math.sin(a) * r).toFixed(1) + '"/>'; }
        for (var q = 1; q <= 4; q++) { var rr = r * q / 4, pts = []; for (var i2 = 0; i2 < 7; i2++) { var a2 = i2 * Math.PI / 6; pts.push((Math.cos(a2) * rr).toFixed(1) + ',' + (Math.sin(a2) * rr).toFixed(1)); } w += '<polyline points="' + pts.join(' ') + '"/>'; } return w + '</g>'; }
      o += web(60, -40, 120, 0) + web(545, -40, 120, 90) + web(60, 340, 110, 270) + web(545, 340, 110, 180);
      [[95, 120], [110, 200], [505, 110], [495, 205], [220, 315], [385, 318]].forEach(function (q, i) { o += '<ellipse cx="' + q[0] + '" cy="' + q[1] + '" rx="' + (9 + i % 2 * 3) + '" ry="' + (12 + i % 3 * 2) + '" fill="#d8d4c4" stroke="#8d8878" stroke-width="1.2" opacity=".5"/>'; });
      for (var k = 0; k < 12; k++) { var x = 120 + (k * 97) % 360, y = -20 + (k * 61) % 330; o += '<path d="M' + x + ' ' + y + ' q' + (20 + k % 4 * 6) + ' 8 ' + (40 + k % 3 * 10) + ' -2" stroke="#bfc0cc" stroke-width=".8" fill="none" opacity=".18"/>'; }
      return o;
    }
    function sorrowWell() {
      var o = '<defs><radialGradient id="sw1" cx="50%" cy="50%" r="55%"><stop offset="0" stop-color="#2f4a5a"/><stop offset=".85" stop-color="#1a2a35"/><stop offset="1" stop-color="#0c151c"/></radialGradient><radialGradient id="sw2" cx="50%" cy="45%" r="55%"><stop offset="0" stop-color="#5fb5d6"/><stop offset=".7" stop-color="#2a7397"/><stop offset="1" stop-color="#174a66"/></radialGradient><pattern id="swp" width="34" height="22" patternUnits="userSpaceOnUse"><rect width="34" height="22" fill="#3b4a52"/><rect x="1" y="1" width="15" height="9" rx="2" fill="#45565f"/><rect x="18" y="1" width="15" height="9" rx="2" fill="#404f58"/><rect x="9" y="12" width="15" height="9" rx="2" fill="#45565f"/></pattern></defs>';
      o += '<rect x="-1500" y="-1500" width="3600" height="3400" fill="#070c10"/>';
      o += '<circle cx="300" cy="150" r="236" fill="#1d272d" stroke="#56707f" stroke-width="3"/><circle cx="300" cy="150" r="226" fill="url(#swp)" opacity=".85"/><circle cx="300" cy="150" r="226" fill="url(#sw1)" opacity=".55"/>';
      for (var k = 0; k < 8; k++) { var t = (k * 45 + 22.5) * Math.PI / 180; o += '<circle cx="' + (300 + Math.cos(t) * 224).toFixed(0) + '" cy="' + (150 + Math.sin(t) * 224).toFixed(0) + '" r="13" fill="#2c3a42" stroke="#7d96a4" stroke-width="2"/>'; }
      o += '<circle cx="' + BX + '" cy="' + BY + '" r="44" fill="#2d3c44" stroke="#7d96a4" stroke-width="3"/><circle cx="' + BX + '" cy="' + BY + '" r="36" fill="url(#sw2)"/>';
      o += '<circle cx="' + BX + '" cy="' + BY + '" r="60" fill="none" stroke="#5fb5d6" stroke-width="1" stroke-dasharray="3 7" opacity=".4"/>';
      return o;
    }
    /* Vord'anaar Prison wing (bosses 6-8): stone floor, accent colour per boss, round cell or long hall */
    function prisonRoom() {
      var A = b.acc || '#8ab4ff', o = '<defs><radialGradient id="prg" cx="50%" cy="45%" r="62%"><stop offset="0" stop-color="#343a47"/><stop offset="1" stop-color="#10131a"/></radialGradient>' +
        '<pattern id="prf" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#262b35"/><path d="M0 .5H40M0 20.5H40M.5 0V20M20.5 20V40" stroke="#1a1e26" stroke-width="2"/></pattern>' +
        '<radialGradient id="prp" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#6b7282"/><stop offset="1" stop-color="#2c313c"/></radialGradient></defs>';
      function pil(x, y, r) { return '<circle cx="' + x + '" cy="' + (y + 4) + '" r="' + (r + 3) + '" fill="#000" opacity=".45"/><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="url(#prp)" stroke="#8a93a5" stroke-width="2"/><circle cx="' + x + '" cy="' + y + '" r="' + (r * .45) + '" fill="none" stroke="' + A + '" stroke-width="1.5" opacity=".5"/>'; }
      o += '<rect x="-1500" y="-1500" width="3600" height="3400" fill="#07080b"/>';
      if (b.room === 'hall') {
        o += '<rect x="-14" y="-80" width="628" height="464" rx="6" fill="#3a404c" stroke="#6b7486" stroke-width="3"/>';
        o += '<rect x="-4" y="-70" width="608" height="444" fill="url(#prf)"/><rect x="-4" y="-70" width="608" height="444" fill="url(#prg)" opacity=".55"/>';
        o += '<rect x="240" y="-70" width="120" height="444" fill="' + A + '" opacity=".06"/><path d="M240 -70V374M360 -70V374" stroke="' + A + '" stroke-width="1.5" opacity=".25" stroke-dasharray="3 7"/>';
        for (var y = -36; y <= 340; y += 75) o += pil(10, y, 11) + pil(590, y, 11);
        o += '<rect x="250" y="368" width="100" height="16" fill="#0b0d12"/><text x="300" y="-56" text-anchor="middle" font-size="11" font-weight="700" fill="#8a93a5" opacity=".8">BACK OF THE ROOM</text>';
      } else {
        o += '<circle cx="300" cy="150" r="240" fill="#3a404c" stroke="#6b7486" stroke-width="3"/><circle cx="300" cy="150" r="229" fill="url(#prf)"/><circle cx="300" cy="150" r="229" fill="url(#prg)" opacity=".55"/>';
        o += '<circle cx="300" cy="150" r="100" fill="none" stroke="' + A + '" stroke-width="1.5" stroke-dasharray="2 8" opacity=".35"/><circle cx="300" cy="150" r="58" fill="' + A + '" opacity=".05"/>';
        for (var k = 0; k < 12; k++) { var t = (k * 30 + 15) * Math.PI / 180; o += '<rect x="' + (300 + Math.cos(t) * 234 - 5).toFixed(0) + '" y="' + (150 + Math.sin(t) * 234 - 5).toFixed(0) + '" width="10" height="10" fill="#4c5464" stroke="#8a93a5" stroke-width="1.5" transform="rotate(' + (k * 30 + 15) + ' ' + (300 + Math.cos(t) * 234).toFixed(0) + ' ' + (150 + Math.sin(t) * 234).toFixed(0) + ')"/>'; }
        (b.pillars || []).forEach(function (p) { o += pil(p[0], p[1], p[2]); });
      }
      return o;
    }
    function bogArena() {
      var o = '<defs><radialGradient id="bw" cx="50%" cy="50%" r="70%"><stop offset="0" stop-color="#1d3a2e"/><stop offset="1" stop-color="#0a1812"/></radialGradient>' +
        '<radialGradient id="fg" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#cfe0d4" stop-opacity=".5"/><stop offset="1" stop-color="#cfe0d4" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="mud" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#4b4a2a"/><stop offset=".8" stop-color="#3a3b22"/><stop offset="1" stop-color="#262a19"/></radialGradient></defs>';
      o += '<rect x="-1500" y="-1500" width="3600" height="3400" fill="#0a1812"/><rect x="-20" y="-90" width="640" height="480" fill="url(#bw)"/>';
      o += '<circle cx="300" cy="150" r="232" fill="#13261c" opacity=".9"/><circle cx="300" cy="150" r="218" fill="url(#mud)" stroke="#6d7d4a" stroke-width="4" stroke-dasharray="14 6 4 6"/>';
      var pd = [[190, 70, 46, 20], [420, 90, 38, 16], [170, 230, 40, 18], [440, 235, 50, 20], [300, 305, 44, 14], [305, 20, 34, 12]];
      pd.forEach(function (q) { o += '<ellipse cx="' + q[0] + '" cy="' + q[1] + '" rx="' + q[2] + '" ry="' + q[3] + '" fill="#16372f" stroke="#3a6a52" stroke-width="2" opacity=".9"/><ellipse cx="' + (q[0] - q[2] * .3) + '" cy="' + (q[1] - q[3] * .3) + '" rx="' + q[2] * .35 + '" ry="' + q[3] * .3 + '" fill="#2a5c48" opacity=".6"/>'; });
      for (var k = 0; k < 26; k++) { var a = k * 2.4, r = 120 + (k * 53 % 90), x = 300 + Math.cos(a) * r, y = 150 + Math.sin(a) * r * .95;
        o += '<path d="M' + x.toFixed(0) + ' ' + y.toFixed(0) + ' l-3 -16 M' + x.toFixed(0) + ' ' + y.toFixed(0) + ' l1 -20 M' + x.toFixed(0) + ' ' + y.toFixed(0) + ' l5 -14" stroke="#7a8c4a" stroke-width="1.6" fill="none" opacity=".75"/>'; }
      [[120, 30, 120], [460, 150, 130], [210, 270, 120], [400, 20, 100], [300, 200, 110], [90, 170, 90]].forEach(function (q) { o += '<ellipse cx="' + q[0] + '" cy="' + q[1] + '" rx="' + q[2] + '" ry="' + q[2] * .38 + '" fill="url(#fg)"/>'; });
      o += '<rect x="-1500" y="-1500" width="3600" height="3400" fill="#0b1a14" opacity=".12"/>';
      return o;
    }
    function anaraArena() {
      var o = '<defs><radialGradient id="an" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#e3cf9e"/><stop offset=".7" stop-color="#cdb482"/><stop offset="1" stop-color="#a98d5f"/></radialGradient>' +
        '<radialGradient id="ag" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#6a4a98"/><stop offset="1" stop-color="#3a2a63"/></radialGradient>' +
        '<pattern id="fl2" width="30" height="20" patternUnits="userSpaceOnUse"><rect width="30" height="20" fill="#8c7a58"/><rect x="1" y="1" width="13" height="8" rx="2" fill="#a2916b"/><rect x="16" y="1" width="13" height="8" rx="2" fill="#9a8962"/><rect x="8" y="11" width="13" height="8" rx="2" fill="#a2916b"/></pattern></defs>';
      o += '<rect x="-1500" y="-1500" width="3600" height="3400" fill="#241c33"/>';
      for (var k = 0; k < 40; k++) o += '<circle cx="' + ((k * 97) % 640 - 20) + '" cy="' + ((k * 61) % 480 - 90) + '" r="' + (1 + (k % 3) * .6) + '" fill="#cdbcff" opacity="' + (.25 + (k % 4) * .12) + '"/>';
      o += '<g transform="translate(300 150) rotate(140)"><rect x="196" y="-34" width="104" height="68" fill="url(#fl2)" stroke="#5b4d36" stroke-width="3"/><path d="M226 -34 V34 M258 -34 V34 M196 0 H300" stroke="#6d5d42" stroke-width="1.5" opacity=".7"/></g>';
      o += '<circle cx="300" cy="150" r="232" fill="#8a7248"/><circle cx="300" cy="150" r="226" fill="url(#an)"/><circle cx="300" cy="150" r="226" fill="none" stroke="#6a5733" stroke-width="3"/><circle cx="300" cy="150" r="212" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 9" opacity=".45"/>';
      for (var j = 0; j < 40; j++) { var a = j * 2.7, r = 100 + (j * 37 % 110); o += '<path d="M' + (300 + Math.cos(a) * r).toFixed(0) + ' ' + (150 + Math.sin(a) * r).toFixed(0) + ' h14" stroke="#b8a070" stroke-width="1.5" opacity=".5"/>'; }
      o += '<circle cx="300" cy="150" r="92" fill="#7c6a46"/><circle cx="300" cy="150" r="88" fill="#a08c60" stroke="#4d4129" stroke-width="2"/><circle cx="300" cy="150" r="79" fill="none" stroke="#5f9e86" stroke-width="7" opacity=".85"/><circle cx="300" cy="150" r="79" fill="none" stroke="#c5ead8" stroke-width="1.5" stroke-dasharray="4 8"/>';
      o += '<circle cx="300" cy="150" r="70" fill="url(#ag)" stroke="#2a1f4a" stroke-width="2"/><circle cx="300" cy="150" r="42" fill="none" stroke="#9d86d8" stroke-width="1.2" opacity=".5"/>';
      var a0 = 62 * Math.PI / 180, a1 = -58 * Math.PI / 180, AR2 = 168, ax0 = 300 + Math.cos(a0) * AR2, ay0 = 150 + Math.sin(a0) * AR2, ax1 = 300 + Math.cos(a1) * AR2, ay1 = 150 + Math.sin(a1) * AR2, tg = [Math.sin(a1), -Math.cos(a1)], nm = [-tg[1], tg[0]];
      o += '<path d="M' + ax0.toFixed(1) + ' ' + ay0.toFixed(1) + ' A' + AR2 + ' ' + AR2 + ' 0 0 0 ' + ax1.toFixed(1) + ' ' + ay1.toFixed(1) + '" fill="none" stroke="#fff6c8" stroke-width="3" stroke-dasharray="9 7" opacity=".75"/>';
      o += '<polygon points="' + (ax1 + tg[0] * 16).toFixed(1) + ',' + (ay1 + tg[1] * 16).toFixed(1) + ' ' + (ax1 + nm[0] * 8).toFixed(1) + ',' + (ay1 + nm[1] * 8).toFixed(1) + ' ' + (ax1 - nm[0] * 8).toFixed(1) + ',' + (ay1 - nm[1] * 8).toFixed(1) + '" fill="#fff6c8" opacity=".85"/>';
      o += '<text x="' + (300 + AR2 + 22) + '" y="156" text-anchor="middle" font-size="10" font-weight="700" fill="#fff6c8" stroke="#3a2f1c" stroke-width="3" paint-order="stroke" transform="rotate(90 ' + (300 + AR2 + 22) + ' 150)">KEEP MOVING COUNTER-CLOCKWISE</text>';
      o += '<g transform="translate(300 150) rotate(140)"><text x="244" y="5" text-anchor="middle" font-size="12" font-weight="700" fill="#f3e6c0" stroke="#3a2f1c" stroke-width="3" paint-order="stroke" letter-spacing="2">RAMP</text></g>';
      o += '<circle cx="' + (300 + Math.cos(2.443) * 196).toFixed(0) + '" cy="' + (150 + Math.sin(2.443) * 196).toFixed(0) + '" r="38" fill="none" stroke="#ffe08a" stroke-width="2" stroke-dasharray="5 6" opacity=".75"/>';
      return o;
    }
    function minderelArena() {
      var o = '<defs><radialGradient id="ms" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#ecdfb4"/><stop offset=".7" stop-color="#d6c590"/><stop offset="1" stop-color="#a99a6c"/></radialGradient></defs>';
      o += '<rect x="-1500" y="-1500" width="3600" height="3400" fill="#a99a6c"/><rect x="-20" y="-90" width="640" height="480" fill="url(#ms)"/>';
      for (var k = 0; k < 70; k++) o += '<path d="M' + ((k * 83) % 640 - 20) + ' ' + ((k * 47) % 470 - 85) + ' l3 -6 M' + ((k * 83) % 640 - 17) + ' ' + ((k * 47) % 470 - 85) + ' l-2 -5" stroke="#9d8a52" stroke-width="1.2" opacity=".5"/>';
      function pond(cx, cy, rx, ry) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="#2f5f58"/><ellipse cx="' + cx + '" cy="' + (cy + 2) + '" rx="' + (rx - 8) + '" ry="' + (ry - 8) + '" fill="#5a9e92"/><ellipse cx="' + (cx - rx * .15) + '" cy="' + (cy - ry * .15) + '" rx="' + (rx * .6) + '" ry="' + (ry * .5) + '" fill="#79bdae" opacity=".7"/>'; }
      function slab(x, y, w, h, r) { return '<rect x="' + (-w / 2) + '" y="' + (-h / 2) + '" width="' + w + '" height="' + h + '" rx="9" transform="translate(' + x + ' ' + y + ') rotate(' + r + ')" fill="#eaf5f3" stroke="#a9cfd0" stroke-width="2.5"/>'; }
      o += pond(110, 225, 135, 98) + pond(505, 240, 120, 92);
      o += slab(112, 212, 132, 66, -6) + slab(40, 262, 50, 28, 12) + slab(170, 275, 44, 24, -14) + slab(60, 168, 40, 22, 8) + slab(500, 228, 124, 62, 5) + slab(560, 280, 46, 26, -10) + slab(440, 275, 40, 22, 12) + slab(548, 190, 44, 24, 6);
      o += '<text x="112" y="216" text-anchor="middle" font-size="11" font-weight="700" fill="#4f8a86" letter-spacing="2">ICE</text><text x="500" y="232" text-anchor="middle" font-size="11" font-weight="700" fill="#4f8a86" letter-spacing="2">ICE</text>';
      o += '<g transform="translate(300 72)"><path d="M-70 10 Q-40 -10 -26 -20 M70 8 Q42 -12 28 -22 M-60 30 Q-34 20 -20 14 M62 30 Q36 20 22 14 M-30 -34 Q-10 -26 -4 -22 M32 -34 Q12 -26 6 -22" stroke="#6b5a2a" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-66 8 Q-38 -8 -26 -18 M66 6 Q40 -10 28 -20" stroke="#8a9a3c" stroke-width="2.5" fill="none"/><ellipse cx="0" cy="4" rx="38" ry="30" fill="#7b5a3a" stroke="#4b3720" stroke-width="3"/><text y="14" text-anchor="middle" font-size="34">\uD83D\uDC3B</text></g>';
      o += '<text x="300" y="30" text-anchor="middle" font-size="9" font-weight="700" fill="#4b3720" stroke="#ecdfb4" stroke-width="2.5" paint-order="stroke">ALA\'RO</text>';
      return o;
    }
    function stillwindArena() {
      var o = '<defs><radialGradient id="sp" cx="50%" cy="45%" r="55%"><stop offset="0" stop-color="#f4ecd6"/><stop offset=".75" stop-color="#e5d9b8"/><stop offset="1" stop-color="#cbbb92"/></radialGradient><radialGradient id="sv" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#2a3446"/><stop offset="1" stop-color="#0f141d"/></radialGradient></defs>';
      o += '<rect x="-1500" y="-1500" width="3600" height="3400" fill="#0f141d"/><rect x="-20" y="-90" width="640" height="480" fill="url(#sv)"/>';
      [[40, 330, 90], [560, 20, 80], [20, 40, 70], [580, 330, 90]].forEach(function (q) { o += '<ellipse cx="' + q[0] + '" cy="' + q[1] + '" rx="' + q[2] + '" ry="' + q[2] * .3 + '" fill="#6d7f99" opacity=".25"/>'; });
      o += '<circle cx="300" cy="150" r="246" fill="#2d241b"/><circle cx="300" cy="150" r="236" fill="#5a4630"/><circle cx="300" cy="150" r="226" fill="#7c6444"/><circle cx="300" cy="150" r="222" fill="#c4ae80"/>';
      o += '<circle cx="300" cy="150" r="216" fill="url(#sp)"/>';
      [[200, 30, 60, 20], [420, 40, 50, 16], [130, 120, 40, 14], [470, 200, 56, 18], [330, 320, 70, 20], [180, 270, 50, 16]].forEach(function (q) { o += '<ellipse cx="' + q[0] + '" cy="' + q[1] + '" rx="' + q[2] + '" ry="' + q[3] + '" fill="#fff" opacity=".55"/>'; });
      for (var k = 0; k < 40; k++) o += '<path d="M' + (110 + (k * 53) % 380) + ' ' + (-40 + (k * 71) % 380) + ' l4 -7 M' + (113 + (k * 53) % 380) + ' ' + (-40 + (k * 71) % 380) + ' l-3 -6" stroke="#a8946a" stroke-width="1.3" opacity=".6"/>';
      [[110, 60, 1], [500, 100, -1], [150, 270, 1], [470, 290, -1]].forEach(function (q) { var x = q[0], y = q[1], d = q[2]; o += '<path d="M' + x + ' ' + y + ' l' + d * 30 + ' 14 l' + d * 30 + ' 8 l' + d * 12 + ' 16" stroke="#3a2a1e" stroke-width="7" fill="none" opacity=".25" stroke-linecap="round"/><path d="M' + x + ' ' + y + ' v-34 l' + (-d * 14) + ' -22 M' + x + ' ' + (y - 22) + ' l' + d * 16 + ' -20 M' + x + ' ' + (y - 10) + ' l' + (-d * 12) + ' -10" stroke="#4a3a2c" stroke-width="4" fill="none" stroke-linecap="round"/>'; });
      o += '<circle cx="300" cy="150" r="216" fill="none" stroke="#8d7348" stroke-width="3"/><text x="300" y="379" text-anchor="middle" font-size="10" font-weight="700" fill="#ff8a7a" letter-spacing="2" stroke="#2a1d14" stroke-width="3" paint-order="stroke">CLIFF EDGE = DEATH</text>';
      o += '<text x="300" y="-62" text-anchor="middle" font-size="12" font-weight="700" fill="#cfe6ff" stroke="#0f141d" stroke-width="3" paint-order="stroke">\u25B2 NORTH</text>';
      return o;
    }
    function hyjalRing() {
      var o = '<defs><pattern id="cob" width="34" height="22" patternUnits="userSpaceOnUse"><rect width="34" height="22" fill="#6b5a40"/>' +
        '<rect x="1" y="1" width="15" height="9" rx="3" fill="#85734f"/><rect x="18" y="1" width="15" height="9" rx="3" fill="#7a6847"/>' +
        '<rect x="-7" y="12" width="15" height="9" rx="3" fill="#7a6847"/><rect x="10" y="12" width="15" height="9" rx="3" fill="#8a7852"/><rect x="27" y="12" width="15" height="9" rx="3" fill="#7a6847"/></pattern>' +
        '<pattern id="cob2" width="26" height="17" patternUnits="userSpaceOnUse"><rect width="26" height="17" fill="#2b2519"/><rect x="1" y="1" width="11" height="7" rx="2" fill="#3a3222"/><rect x="14" y="1" width="11" height="7" rx="2" fill="#352d1e"/><rect x="7" y="9" width="11" height="7" rx="2" fill="#3a3222"/></pattern>' +
        '<radialGradient id="fl" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".75" stop-color="#000" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient>' +
        '<clipPath id="fc"><circle cx="300" cy="150" r="205"/></clipPath></defs>';
      o += '<rect x="-1500" y="-1500" width="3600" height="3400" fill="url(#cob2)"/><rect x="-1500" y="-1500" width="3600" height="3400" fill="#000" opacity=".25"/>';
      o += '<circle cx="300" cy="150" r="238" fill="#4b3f2b"/><circle cx="300" cy="150" r="232" fill="#8a7852"/><circle cx="300" cy="150" r="206" fill="#6a5b40"/>';
      o += '<circle cx="300" cy="150" r="219" fill="none" stroke="#3c6f66" stroke-width="16" opacity=".9"/><circle cx="300" cy="150" r="219" fill="none" stroke="#8fd1b8" stroke-width="2" stroke-dasharray="3 9" opacity=".7"/>';
      for (var k = 0; k < 16; k++) { var a = k / 16 * 6.2832, x = 300 + Math.cos(a) * 219, y = 150 + Math.sin(a) * 219, d = a * 57.2958;
        o += '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + (d + 90).toFixed(1) + ')"><ellipse rx="13" ry="8" fill="#1e3f3b" stroke="#a8d8c0" stroke-width="1.5"/><ellipse rx="7" ry="4" fill="none" stroke="#7fc7ac" stroke-width="1.5"/><circle r="1.8" fill="#d6f2e0"/></g>'; }
      o += '<g clip-path="url(#fc)"><rect x="90" y="-60" width="420" height="420" fill="url(#cob)"/>';
      o += '<path d="M120 60 L190 105 L220 80 M430 250 L380 215 L395 175 M250 330 L270 280 L320 270 M150 230 L205 210 M400 60 L360 100" fill="none" stroke="#2d2418" stroke-width="1.6" opacity=".7"/>';
      o += '<circle cx="300" cy="150" r="205" fill="url(#fl)"/></g>';
      o += '<circle cx="300" cy="150" r="206" fill="none" stroke="#3a2f1f" stroke-width="3"/><circle cx="300" cy="150" r="130" fill="none" stroke="#9c8a62" stroke-width="1.5" stroke-dasharray="2 7" opacity=".55"/><circle cx="300" cy="150" r="48" fill="none" stroke="#9c8a62" stroke-width="1.5" opacity=".4"/>';
      return o;
    }
    var MPz = b.map, MV = function (q) { return { x: 300 + (q[0] - MPz.ox) * MPz.k, y: 150 + (q[1] - MPz.oy) * MPz.k }; };
    if (MPz) {
      var mW = (MPz.reg[2] - MPz.reg[0]) / MPz.fw, mH = mW * 846 / 1024, tl = MV([MPz.reg[0] - MPz.frac[0] * mW, MPz.reg[1] - MPz.frac[1] * mH]), rg = MV([MPz.reg[0], MPz.reg[1]]);
      s += '<clipPath id="mapclip"><rect x="' + rg.x + '" y="' + rg.y + '" width="' + (MPz.reg[2] - MPz.reg[0]) * MPz.k + '" height="' + (MPz.reg[3] - MPz.reg[1]) * MPz.k + '"/></clipPath>' +
        '<image href="' + MAPURL + '" x="' + tl.x + '" y="' + tl.y + '" width="' + mW * MPz.k + '" height="' + mH * MPz.k + '" preserveAspectRatio="none" clip-path="url(#mapclip)"/>' +
        '<rect x="' + rg.x + '" y="' + rg.y + '" width="' + (MPz.reg[2] - MPz.reg[0]) * MPz.k + '" height="' + (MPz.reg[3] - MPz.reg[1]) * MPz.k + '" fill="none" stroke="' + GOLD + '" stroke-width="2"/>';
    }
    if (b.bg) s += (b.bg === 'stillwind' ? stillwindArena() : b.bg === 'minderel' ? minderelArena() : b.bg === 'anara' ? anaraArena() : b.bg === 'bog' ? bogArena() : b.bg === 'crypt' ? cryptArena() : b.bg === 'cavern' ? iceCavern() : b.bg === 'furbolg' ? furbolgHall() : b.bg === 'webs' ? webCave() : b.bg === 'well' ? sorrowWell() : b.bg === 'prison' ? prisonRoom() : hyjalRing());
    if (b.wall) s += '<rect x="' + (b.wall - 14) + '" y="-40" width="14" height="400" fill="#26343f"/><line x1="' + b.wall + '" y1="-40" x2="' + b.wall + '" y2="360" stroke="#5b7384" stroke-width="2"/>';
    s += '<g id="puddles"></g><g id="crys"></g><g id="route"></g>';
    (b.rings || []).forEach(function (r) {
      s += '<circle id="' + r.id + '" cx="300" cy="150" r="' + r.r + '" fill="' + r.fill + '" stroke="' + r.col + '" stroke-width="2.5"' + (r.dash ? ' stroke-dasharray="7 6"' : '') + ' opacity="0"/>';
      if (r.label) s += '<text id="' + r.id + 'l" x="385" y="62" fill="#fff" font-size="15" font-weight="600" stroke="#0a131c" stroke-width="3" paint-order="stroke">' + r.label + '</text>';
    });
    s += '<g id="lines"></g><g id="mobs"></g><g id="boss">';
    s += b.img
      ? '<image href="' + b.img + '" x="-28" y="-28" width="56" height="56" clip-path="url(#yc)"/><circle r="27" fill="none" stroke="' + GOLD + '" stroke-width="3.5"/>'
      : '<circle r="27" fill="' + b.col + '" stroke="' + GOLD + '" stroke-width="3.5"/><text y="9" text-anchor="middle" font-size="26">' + b.e + '</text>';
    s += '<g id="bface"><path d="M33,-8 L45,0 L33,8 Z" fill="' + GOLD + '" stroke="#000" stroke-width="1.5" opacity=".9"/></g>';
    s += '</g><g id="pers"></g><g id="players"></g><g id="fx"></g>';


    var NEW = /[?&]layout=old/.test(location.search) ? false : (/[?&]layout=new/.test(location.search) || D.name === 'The Barrow Deeps');
    if (NEW) installPause();
    var AUTO = !NEW || /[?&](play|autoplay)=1/.test(location.search), COVER_START = null, NAV = function () {};
    function nlHTML() {
      var NP = nlparts(b.id), R = b.tl ? b.tl.markers : b.steps, used = {};
      function abHTML(a) {
        var wl = a.sp ? '<a class="sp" href="https://www.wowhead.com/forever/spell=' + a.sp + '" target="_blank" rel="noopener" data-wh-icon-added="true" data-wowhead="spell=' + a.sp + '&domain=forever" title="Wowhead tooltip">i</a>' : '<a class="sp" href="https://www.wowhead.com/forever/search?q=' + encodeURIComponent(a.name) + '" target="_blank" rel="noopener" title="Search Wowhead">?</a>';
        return '<div class="abw"><button class="ab" data-fx="' + a.fx + '"><div class="ico" data-i="' + a.i + '" data-e="' + a.e + '"></div><div><b>' + a.name + '</b><small>' + a.tag + '</small><span class="d">' + a.d + '</span></div></button>' + wl + '</div>';
      }
      function mmss(t) { t = Math.round(t); return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); }
      var rows = R.map(function (st, k) {
        var act = (!b.tl && st.active) || [];
        act.forEach(function (f) { used[f] = 1; });
        var cards = b.abilities.filter(function (a) { return act.indexOf(a.fx) > -1; }).map(abHTML).join('');
        return '<div class="sr' + (cards ? '' : ' nob') + '" data-k="' + k + '"><button type="button" class="srh"><i class="sn">' + (k + 1) + '</i><span class="srt"><b>' + st.n + '</b><small>' + (st.t || '') + '</small></span>' + (b.tl ? '<em>' + mmss(st.at) + '</em>' : '') + '</button><div class="srb">' + cards + '</div></div>';
      }).join('');
      var rest = b.abilities.filter(function (a) { return !used[a.fx]; });
      if (rest.length) rows += '<div class="sr xr"><button type="button" class="srh"><i class="sn">+</i><span class="srt"><b>' + (b.tl ? 'Abilities' : 'Other abilities') + '</b><small>Tap one to see it play</small></span></button><div class="srb">' + rest.map(abHTML).join('') + '</div></div>';
      function sec(id, title, body, open) { return '<section class="acc' + (open ? ' open' : '') + '" id="sec-' + id + '"><button type="button" class="acch" aria-expanded="' + !!open + '"><span>' + title + '</span><i></i></button><div class="accb">' + body + '</div></section>'; }
      var ov = '<div class="flat"><button type="button" class="bfb" id="briefBtn" title="Pull brief: read it out before the pull (B)"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4" fill="none" stroke="currentColor" stroke-width="2"/></svg>Pull brief</button><p class="lead">' + (b.lead || b.gist) + '</p><h3>What to do</h3>' + ul(b.todo) + roleHTML(b) + consHTML(b) + '</div>';
      var lt = lootHTML(b, true);
      var cover = '<div class="cover" id="cover"' + (AUTO ? ' hidden' : '') + '><img class="cvp" src="' + (b.img || 'assets/portraits/' + b.id + '.png') + '" alt="" onerror="this.remove()"><h2>' + b.name + '</h2><p>' + (b.gist || '') + '</p><button type="button" class="cvgo" id="cvGo">\u25B6 Play the walkthrough</button><button type="button" class="cvsum" id="cvSum">View summary</button></div>';
      return '<div class="app nl"><div class="hdr">' + tabs(b.id) + NP.strip + '</div>' +
        '<main><div class="top"><div class="tl">' + comp + '</div><h1>' + b.name + '</h1><div class="tr">' + (b.kind ? '<span>' + b.kind + '</span>' : '') + (b.area ? '<span>' + b.area + ' area</span>' : '') + (b.time ? '<span>' + b.time + '</span>' : '') + '</div></div>' +
        '<div class="stage" id="stage"><svg id="arenaSvg" viewBox="-20 -90 640 480" role="img" aria-label="Arena diagram for ' + b.name + '">' + s + '</svg>' +
        '<div class="prog" id="prog"><span></span><i><b></b></i><em></em></div><p id="stepText"></p>' + chgChip() +
        '<div class="stctl"><button type="button" class="stb" id="abBtn" aria-pressed="true" title="Show or hide steps (A)">Steps</button><button type="button" class="stb" id="bf2Btn" title="Pull brief (B)">Brief</button>' +
        '<button type="button" class="stb fsb" id="fsBtn" aria-label="Full screen" title="Full screen (F)"></button></div>' + cover + '<div class="cover endc" id="endc" hidden><h2>Walkthrough complete</h2><div class="endb"><button type="button" class="cvgo" id="endRe">\u21BB Replay</button><button type="button" class="cvgo alt" id="endSum">View summary</button></div></div></div>' +
        '<div class="ctl"><ul class="steps cbar" id="stepBtns"></ul></div></main>' +
        '<aside class="side-r nr" aria-label="Walkthrough">' + sec('ov', 'Overview', ov, !AUTO) + sec('steps', 'Steps', '<div id="abils">' + rows + '</div>', AUTO) + (lt ? sec('loot', 'Loot', lt, false) : '') + NP.vids + BADGE + '</aside></div>';
    }
    root.innerHTML = NEW ? nlHTML() :
      '<div class="app hasbl">' + bl(b.id) +
      (true
        ? '<aside class="toc" aria-label="Fight notes"><div class="flat"><button type="button" class="bfb" id="briefBtn" title="Pull brief: read it out before the pull (B)"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4" fill="none" stroke="currentColor" stroke-width="2"/></svg>Pull brief</button><h3>Overview</h3><p class="lead">' + (b.lead || b.gist) + '</p><h3>What to do</h3>' + ul(b.todo) + roleHTML(b) + consHTML(b) + '</div></aside>'
        : '<aside class="toc" aria-label="Contents"><nav>' + toc + '</nav><div class="panes">' + paneHTML + '</div></aside>') +
      '<main>' + tabs(b.id) +
      '<div class="top"><div class="tl">' + comp + '</div><h1>' + b.name + '</h1><div class="tr">' + (b.kind ? '<span>' + b.kind + '</span>' : '') + (b.area ? '<span>' + b.area + ' area</span>' : '') + (b.time ? '<span>' + b.time + '</span>' : '') + '</div></div>' +
      '<div class="stage" id="stage"><svg id="arenaSvg" viewBox="-20 -90 640 480" role="img" aria-label="Arena diagram for ' + b.name + '">' + s + '</svg>' +
      '<div class="prog" id="prog"><span></span><i><b></b></i><em></em></div><p id="stepText"></p>' +
      chgChip() +
      '<div class="stctl"><button type="button" class="stb" id="abBtn" aria-pressed="true" title="Show or hide abilities (A)">Abilities</button><button type="button" class="stb" id="bf2Btn" title="Pull brief (B)">Brief</button>' +
      '<button type="button" class="stb fsb" id="fsBtn" aria-label="Full screen" title="Full screen (F)"></button></div></div>' +
      '<ul class="steps" id="stepBtns"></ul></main>' +
      '<aside class="side-r" aria-label="Abilities"><h2>Abilities</h2><div id="abils">' + abil + '</div>' + lootHTML(b) + ytHTML(b) + '</aside>' + BADGE + '</div>';
    loadWowhead();
    function fitVid() {
      var v = $('.vids'), l = $('.bll'); if (!v || !l) return;
      v.classList.remove('slim'); var dn = $('.dennis'), lim = dn ? dn.getBoundingClientRect().top - 6 : window.innerHeight - 8; if (v.getBoundingClientRect().bottom > lim) v.classList.add('slim');
    }
    fitVid(); window.addEventListener('resize', fitVid);
    function openVid(e, url) {
      if (e && (e.ctrlKey || e.metaKey || e.shiftKey)) return;
      if (e) e.preventDefault();
      var u = url || (b.yt && b.yt[0]), m = u && u.match(/(?:shorts\/|v=|youtu\.be\/)([\w-]{11})/); if (!m) return;
      var tall = /shorts\//.test(u), ov = document.createElement('div'); ov.className = 'ytm';
      ov.innerHTML = '<div class="ytb' + (tall ? ' tall' : '') + '"><iframe src="https://www.youtube.com/embed/' + m[1] + '?autoplay=1&rel=0&playsinline=1" title="Boss guide video" allow="autoplay; accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>' +
        '<div class="ytc"><a href="' + u + '" target="_blank" rel="noopener">Open on YouTube</a><button type="button" aria-label="Close">\u2715 Close</button></div>';
      document.body.appendChild(ov);
      function close() { document.removeEventListener('keydown', key); ov.remove(); }
      function key(k) { if (k.key === 'Escape') close(); }
      document.addEventListener('keydown', key);
      ov.addEventListener('click', function (ev) { if (ev.target === ov || ev.target.tagName === 'BUTTON') close(); });
      $('button', ov).focus();
    }
    $$('.vids button[data-u]').forEach(function (bt) { bt.addEventListener('click', function (e) { openVid(e, bt.dataset.u); }); });

    /* ---------- full-screen stage: the arena fills the window, steps stay below, abilities float on the right ---------- */
    var FS = false, fsBtn = $('#fsBtn'), abBtn = $('#abBtn');
    var IC_MAX = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
    var IC_MIN = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 2v4H2M10 2v4h4M6 14v-4H2M10 14v-4h4" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
    function setFS(on) {
      FS = on; document.body.classList.toggle('stfull', on);
      fsBtn.innerHTML = on ? IC_MIN : IC_MAX; fsBtn.setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen'); fsBtn.title = on ? 'Exit full screen (F or Esc)' : 'Full screen (F)';
      if (on && window.innerWidth < 760) setAb(false); else if (on) setAb(true);
      try {
        if (on && !document.fullscreenElement && document.documentElement.requestFullscreen) { var p = document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(function () {}); }
        if (!on && document.fullscreenElement && document.exitFullscreen) { var q = document.exitFullscreen(); if (q && q.catch) q.catch(function () {}); }
      } catch (er) {}
      setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 60);
    }
    function setAb(on) { document.body.classList.toggle('noab', !on); abBtn.setAttribute('aria-pressed', on ? 'true' : 'false'); }
    fsBtn.innerHTML = IC_MAX;
    fsBtn.addEventListener('click', function () { setFS(!FS); });
    abBtn.addEventListener('click', function () { setAb(document.body.classList.contains('noab')); });
    document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement && FS) setFS(false); });

    /* ---------- recent changes: Blizzard's hotfixes for this fight (assets/changes.js), newest first ---------- */
    function chgList() {
      var C = window.CHANGES; if (!C) return [];
      var raid = C.raid && C.raid[D.name === 'The Barrow Deeps' ? 'barrow' : 'hyjal'] || {}, mine = (C.boss && C.boss[b.id]) || [], by = {};
      mine.forEach(function (d) { (by[d[0]] = by[d[0]] || { b: [], r: [] }).b = d[1]; });
      Object.keys(raid).forEach(function (k) { (by[k] = by[k] || { b: [], r: [] }).r = raid[k]; });
      return Object.keys(by).sort().reverse().map(function (k) { return { d: k, b: by[k].b, r: by[k].r }; });
    }
    function chgDate(k, long) { var m = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][+k.slice(5, 7) - 1]; return (long ? m : m.slice(0, 3)) + ' ' + (+k.slice(8, 10)); }
    function chgChip() { var L = chgList(); return L.length ? '<button type="button" class="chg" id="chgBtn" title="Recent changes: Blizzard\'s nerfs and fixes for this fight (C)"><i></i>Changes · ' + chgDate(L[0].d) + '</button>' : ''; }
    function openChanges() {
      if ($('.brief')) return;
      var L = chgList(), C = window.CHANGES || {}; if (!L.length) return;
      var ov = document.createElement('div'); ov.className = 'brief'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', b.name + ' recent changes');
      ov.innerHTML = '<div class="bfc chgc"><div class="bfh"><div><small>Recent changes</small><h2>' + esc(b.name) + '</h2><p>Blizzard\'s hotfixes since the raid opened on Dec 9, newest first. "−20%" means 20% less than before.</p></div>' +
        '<div class="bfa"><button type="button" data-a="copy">Copy for Discord</button><button type="button" data-a="close" aria-label="Close">✕</button></div></div>' +
        '<div class="chgl">' + L.map(function (x, i) {
          return '<section' + (i ? '' : ' class="new"') + '><h3>' + chgDate(x.d, true) + (i ? '' : '<em>Newest</em>') + '</h3><ul>' +
            x.b.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + x.r.map(function (l) { return '<li class="rw"><b>Whole raid:</b> ' + esc(l) + '</li>'; }).join('') + '</ul></section>';
        }).join('') + '</div>' +
        '<p class="chgs">From <a href="' + (C.src || '#') + '" target="_blank" rel="noopener">Blizzard\'s WoW: Forever hotfix notes</a>. The numbers on this page already include these changes.</p></div>';
      document.body.appendChild(ov);
      function close() { document.removeEventListener('keydown', key, true); ov.remove(); var cb = $('#chgBtn'); if (cb) cb.focus(); }
      function key(k) { if (k.key === 'Escape') { k.stopPropagation(); close(); } }
      document.addEventListener('keydown', key, true);
      ov.addEventListener('click', function (ev) {
        var a = ev.target.closest && ev.target.closest('button[data-a]');
        if (ev.target === ov || (a && a.dataset.a === 'close')) { close(); return; }
        if (!a || a.dataset.a !== 'copy') return;
        var txt = '**' + b.name + ': recent changes**\n' + L.map(function (x) { return '__' + chgDate(x.d, true) + '__\n' + x.b.concat(x.r.map(function (l) { return 'Whole raid: ' + l; })).map(function (l) { return '- ' + l; }).join('\n'); }).join('\n');
        var done = function () { a.textContent = 'Copied!'; setTimeout(function () { a.textContent = 'Copy for Discord'; }, 1600); };
        function fallback() { var t = document.createElement('textarea'); t.value = txt; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (er) {} t.remove(); }
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fallback); else fallback();
      });
      $('button[data-a="close"]', ov).focus();
    }

    /* ---------- pull brief: a big read-out card for the raid leader, and a quick review for everyone ---------- */
    function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
    function plain(t) { var d = document.createElement('div'); d.innerHTML = t; return d.textContent; }
    function openBrief() {
      if ($('.brief')) return;
      var lines = (window.BRIEF && window.BRIEF[b.id]) || b.todo || [], cheat = b.cheat || [], roles = b.roles, cons = b.cons || [];
      var ov = document.createElement('div'); ov.className = 'brief'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', b.name + ' pull brief');
      var h = '<div class="bfc"><div class="bfh"><div><small>Pull brief</small><h2>' + esc(b.name) + '</h2>' + (b.meta || b.time ? '<p>' + esc([b.meta, b.time].filter(Boolean).join(' · ')) + '</p>' : '') + '</div>' +
        '<div class="bfa"><button type="button" data-a="copy">Copy for Discord</button><button type="button" data-a="watch">▶ Watch it</button><button type="button" data-a="close" aria-label="Close">✕</button></div></div>' +
        '<div class="bfg"><section class="bfr"><h3>Read to the raid</h3><ol>' + lines.map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ol></section>' +
        '<section class="bfw"><h3>' + (b.roles ? 'When this happens' : 'Key abilities') + '</h3><dl>' + cheat.map(function (c) { return '<dt>' + c[0] + '</dt><dd>' + c[1] + '</dd>'; }).join('') + '</dl></section></div>' +
        (roles ? '<div class="bfroles">' + [['tank', 'Tanks'], ['healer', 'Healers'], ['melee', 'Melee'], ['ranged', 'Ranged']].map(function (k) { return '<section><h4>' + k[1] + '</h4><ul>' + roles[k[0]].slice(0, 3).map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></section>'; }).join('') + '</div>' : '') +
        (cons.length ? '<p class="bfcons"><b>Bring:</b> ' + cons.map(function (c) { return esc(c[0]); }).join(', ') + '</p>' : '') + '</div>';
      ov.innerHTML = h; document.body.appendChild(ov);
      function close() { document.removeEventListener('keydown', key, true); ov.remove(); var bb = $('#briefBtn'); if (bb && !FS) bb.focus(); }
      function key(k) { if (k.key === 'Escape') { k.stopPropagation(); close(); } }
      document.addEventListener('keydown', key, true);
      ov.addEventListener('click', function (ev) {
        var a = ev.target.closest && ev.target.closest('button[data-a]');
        if (ev.target === ov || (a && a.dataset.a === 'close')) { close(); return; }
        if (!a) return;
        if (a.dataset.a === 'copy') {
          var txt = '**' + b.name + ': pull brief**\n' + lines.map(function (l, i) { return (i + 1) + '. ' + plain(l); }).join('\n');
          var done = function () { a.textContent = 'Copied!'; setTimeout(function () { a.textContent = 'Copy for Discord'; }, 1600); };
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function () { fallback(); });
          else fallback();
          function fallback() { var t = document.createElement('textarea'); t.value = txt; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (er) {} t.remove(); }
        }
        if (a.dataset.a === 'watch') { close(); if (!FS) setFS(true); var pbn = $('#stepBtns .play button'); if (pbn && pbn.getAttribute('aria-pressed') !== 'true') pbn.click(); }
      });
      $('button[data-a="close"]', ov).focus();
    }
    $('#briefBtn').addEventListener('click', openBrief);
    $('#bf2Btn').addEventListener('click', openBrief);
    if ($('#chgBtn')) $('#chgBtn').addEventListener('click', openChanges);
    document.addEventListener('keydown', function (k) {
      if (k.ctrlKey || k.metaKey || k.altKey || /INPUT|TEXTAREA|SELECT/.test((k.target || {}).tagName || '')) return;
      if ($('.brief') || $('.ytm')) return;
      var c = k.key.toLowerCase();
      if (c === 'f') { k.preventDefault(); setFS(!FS); }
      else if (c === 'b') { k.preventDefault(); openBrief(); }
      else if (c === 'c') { k.preventDefault(); openChanges(); }
      else if (c === 'a' && FS) { k.preventDefault(); setAb(document.body.classList.contains('noab')); }
      else if (k.key === 'Escape' && FS) setFS(false);
    });
    var ya = $('.yt'); if (ya) ya.addEventListener('click', openVid);
    loadIcons(root);

    /* contents */
    var bds = $$('.bd'), pns = $$('.pane');
    function openPane(id) {
      bds.forEach(function (x) { var on = x.dataset.p === id; x.classList.toggle('cur', on); x.setAttribute('aria-pressed', on); });
      pns.forEach(function (p) { p.hidden = p.id !== 'p-' + id; });
    }
    bds.forEach(function (x) { x.addEventListener('click', function () { openPane(x.dataset.p); }); });
    if (bds.length) openPane('overview');
    $$('.rp button').forEach(function (x) { x.addEventListener('click', function () {
      $$('.rp button').forEach(function (y) { y.setAttribute('aria-pressed', y === x); });
      $$('.rl').forEach(function (u) { u.hidden = u.id !== 'rl-' + x.dataset.r; });
    }); });

    /* arena state */
    portrait(b, function (src) {
      if (b.img) return;
      var g = document.getElementById('boss');
      g.innerHTML = '<image href="' + src + '" x="-28" y="-28" width="56" height="56" clip-path="url(#yc)"/><circle r="27" fill="none" stroke="' + GOLD + '" stroke-width="3.5"/><g id="bface"><path d="M33,-8 L45,0 L33,8 Z" fill="' + GOLD + '" stroke="#000" stroke-width="1.5" opacity=".9"/></g>';
    });
    var svg = $('#arenaSvg'), stage = $('#stage');
    function mk(tag, at, parent) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); (parent || svg).appendChild(e); return e; }
    var P = $('#players'), LN = $('#lines'), MB = $('#mobs'), FX = $('#fx'), PUD = $('#puddles'), bossG = $('#boss');
    var bs = { x: BX, y: BY, tx: BX, ty: BY }, face = 0, activeT = 0, curAt = 0, inited = false, ROUTE = $('#route'), CR = $('#crys');
    var units = b.units.map(function (u) {
      var o = {}; for (var k in u) o[k] = u[k];
      o.g = mk('g', {}, P); o.g.innerHTML = '<circle r="13" fill="' + RC[u.k] + '" stroke="' + GOLD + '" stroke-width="3"/>' + GL[u.k];
      o.l = mk('line', { stroke: GOLD, 'stroke-width': 2, 'stroke-dasharray': '5 5' }, LN);
      o.x = o.tx = BX; o.y = o.ty = BY + 40; return o;
    });
    /* grouping: tanks always show; healers/melee/ranged collapse into one icon with a count unless a step says spread */
    var curMode = 'behind', gseen = {}, gcount = {};
    var DEFM = {
      behind: { melee: [-90, 50], heal: [-125, 112], range: [-55, 135] },
      front: { melee: [100, 72], heal: [80, 112], range: [90, 140] },
      far: { melee: [-90, 50], heal: [180, 255], range: [0, 255] }
    };
    var SPR = [];
    for (var si = 0; si < 18; si++) { var rg = si % 3; SPR.push([125 + Math.floor(si / 3) * 54 + (rg === 1 ? 27 : 0), [90, 140, 185][rg]]); }
    if (b.group) {
      units.forEach(function (u) { if (u.k !== 'tank') gcount[u.k] = (gcount[u.k] || 0) + 1; });
      units.forEach(function (u) {
        if (u.k === 'tank') return;
        u.g.style.transition = 'opacity .35s';
        if (!gseen[u.k]) {
          gseen[u.k] = 1; u.lead = 1;
          var bt = mk('text', { x: 15, y: -9, 'font-size': 13, 'font-weight': 700, fill: '#fff', stroke: '#000', 'stroke-width': 3, 'paint-order': 'stroke' }, u.g);
          bt.textContent = '\u00d7' + gcount[u.k]; if (!b.counts) bt.style.display = 'none'; u.bd = bt; bt.style.transition = 'opacity .35s';
        }
      });
    }
    function gpos(u) {
      if (curMode === 'spread' && b.sprPos) { var j2 = 0; for (var q2 = 0; q2 < units.length && units[q2] !== u; q2++) if (units[q2].k !== 'tank') j2++; var sp2 = b.sprPos[j2 % b.sprPos.length]; return [Math.atan2(sp2[1] - BY, sp2[0] - BX) * 180 / Math.PI, Math.hypot(sp2[0] - BX, sp2[1] - BY)]; }
      if (curMode === 'spread') { var j = 0; for (var q = 0; q < units.length && units[q] !== u; q++) if (units[q].k !== 'tank') j++; return SPR[j % SPR.length]; }
      var m = (b.gmodes && b.gmodes[curMode]) || DEFM[curMode] || DEFM.behind;
      return m[u.k] || DEFM.behind[u.k];
    }
    function showGroups() {
      if (!b.group) return;
      units.forEach(function (u) {
        if (u.k === 'tank') return;
        var sp = curMode === 'spread';
        u.g.style.opacity = (sp || u.lead) ? 1 : 0;
        if (u.bd) u.bd.style.opacity = (!sp && u.lead) ? 1 : 0;
      });
    }
    var mobs = {};
    (b.mobs || []).forEach(function (m) {
      var o = { def: m, vis: 0, x: BX, y: BY, tx: BX, ty: BY };
      o.g = mk('g', { opacity: 0 }, MB); o.g.style.transition = 'opacity .4s';
      o.g.innerHTML = '<circle r="' + m.size + '" fill="#0a131c" stroke="' + m.col + '" stroke-width="3"/><text y="' + (m.size * 0.33) + '" text-anchor="middle" font-size="' + (m.size * 1.05) + '">' + m.e + '</text>' + (m.tag ? '<circle cx="' + (m.size * .8) + '" cy="' + (-m.size * .8) + '" r="7" fill="' + GOLD + '" stroke="#000" stroke-width="1.5"/><text x="' + (m.size * .8) + '" y="' + (-m.size * .8 + 3.5) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#111">' + m.tag + '</text>' : '');
      mobs[m.id] = o;
    });
    var rings = (b.rings || []).map(function (r) { return { d: r, el: $('#' + r.id), lb: $('#' + r.id + 'l') }; });

    var BF = $('#bface');
    /* shared with the 3D stage test (assets/stage3d.js): it reads these positions every frame */
    window.DN_STAGE = { b: b, units: units, bs: bs, mobs: mobs, svg: svg, stage: stage, tank: function () { return units[activeT]; } };
    function fxEvt(k, u, ex) { var dd = { k: k, i: u ? units.indexOf(u) : -1 }; for (var q in ex || {}) dd[q] = ex[q]; try { document.dispatchEvent(new CustomEvent('dn:fx', { detail: dd })); } catch (er) {} }   /* tells the 3D stage when a hit or a dispel lands */
    /* role swaps (3D only, bosses with swapRoles): a chess piece turns into its role's character while the step has that role doing something */
    function roleOn(u, mode) { if (b.swapRoles && u) fxEvt('role', u, { on: 1, mode: mode }); }
    function roleOff(u) { if (b.swapRoles && u) fxEvt('role', u, { on: 0 }); }
    function rolesOn(k, mode) { units.forEach(function (u) { if (u.k === k) roleOn(u, mode); }); }
    function draw() {
      bossG.setAttribute('transform', 'translate(' + bs.x + ' ' + bs.y + ')');
      if (!BF || !BF.isConnected) BF = $('#bface');
      if (BF) { var ft = units[activeT]; if (ft && ft.k === 'tank' && !b.noface) { BF.style.display = ''; BF.setAttribute('transform', 'rotate(' + (Math.atan2(ft.y - bs.y, ft.x - bs.x) * 180 / Math.PI) + ')'); } else BF.style.display = 'none'; }
      rings.forEach(function (r) {
        r.el.setAttribute('cx', bs.x); r.el.setAttribute('cy', bs.y);
        if (r.lb) { r.lb.setAttribute('x', bs.x + r.d.r * 0.7); r.lb.setAttribute('y', bs.y - r.d.r * 0.73); }
      });
      units.forEach(function (u) {
        u.g.setAttribute('transform', 'translate(' + u.x + ' ' + u.y + ')');
        u.l.setAttribute('x1', bs.x); u.l.setAttribute('y1', bs.y); u.l.setAttribute('x2', u.x); u.l.setAttribute('y2', u.y);
      });
      for (var id in mobs) mobs[id].g.setAttribute('transform', 'translate(' + mobs[id].x + ' ' + mobs[id].y + ')');
    }
    var raf = 0;
    function tween() {
      var f0 = [bs.x, bs.y], fu = units.map(function (u) { return [u.x, u.y]; }), fm = {};
      for (var id in mobs) fm[id] = [mobs[id].x, mobs[id].y];
      var t0 = null, DUR = reduce ? 1 : 900;
      cancelAnimationFrame(raf);
      function f(ts) {
        if (t0 === null) t0 = ts;
        var t = Math.min(1, (ts - t0) / DUR), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        bs.x = f0[0] + (bs.tx - f0[0]) * e; bs.y = f0[1] + (bs.ty - f0[1]) * e;
        units.forEach(function (u, i) { if (u.hold) return; u.x = fu[i][0] + (u.tx - fu[i][0]) * e; u.y = fu[i][1] + (u.ty - fu[i][1]) * e; });   /* hold: the Khalith chase is moving them */
        for (var id in mobs) { var m = mobs[id]; if (m.hold) continue; m.x = fm[id][0] + (m.tx - fm[id][0]) * e; m.y = fm[id][1] + (m.ty - fm[id][1]) * e; }
        draw(); if (t < 1) raf = requestAnimationFrame(f);
      }
      raf = requestAnimationFrame(f);
    }

    /* ---------- ability animations ---------- */
    var timers = [], stacksT = [0, 0], lastSpike = null, pwrU = [], stoppers = [], rumbl = [], cur = 0, persist = [], PERS = $('#pers'), kiteEls = [];
    function stopKite() { kiteEls.forEach(function (e) { if (e.parentNode) e.parentNode.removeChild(e); }); kiteEls = []; }
    var SH = mk('circle', { cx: 300, cy: 150, r: 36, fill: 'rgba(160,200,255,.12)', stroke: '#8fd3ff', 'stroke-width': 3, 'stroke-dasharray': '6 4', opacity: 0 }, PERS); SH.style.transition = 'opacity .4s';
    var SHT = mk('text', { x: 300, y: 206, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#8fd3ff', stroke: '#000', 'stroke-width': 3, 'paint-order': 'stroke', opacity: 0 }, PERS); SHT.textContent = '-99% DAMAGE'; SHT.style.transition = 'opacity .4s'; window.DN_STAGE.sh = SH;
    function keepEl(el, kind) { persist.push({ s: cur, el: el, kind: kind }); return el; }
    function dropPersist(from) { persist = persist.filter(function (q) { if (q.s >= from) { if (q.el.parentNode) q.el.parentNode.removeChild(q.el); return false; } return true; }); }
    function nPersist(kind) { return persist.filter(function (q) { return q.kind === kind; }).length; }
    function E(tag, at) { var e = mk(tag, at, FX); e.style.transformBox = 'fill-box'; e.style.transformOrigin = 'center'; return e; }
    function go(el, kf, o) {
      o = o || {}; o.fill = 'both'; if (reduce) { o.duration = 1; o.delay = 0; }
      var a = el.animate(kf, o); a.onfinish = function () { if (el.parentNode) el.parentNode.removeChild(el); }; return a;
    }
    function bossMove(x0, y0, x1, y1, t) {
      var d = Math.hypot(x1 - x0, y1 - y0); if (d < 14) return;
      var g = E('g', {}), an = Math.atan2(y1 - y0, x1 - x0), ex = x1 - Math.cos(an) * 30, ey = y1 - Math.sin(an) * 30;
      mk('line', { x1: x0, y1: y0, x2: ex, y2: ey, stroke: GOLD, 'stroke-width': 3, 'stroke-dasharray': '7 6', 'stroke-linecap': 'round' }, g);
      mk('path', { d: 'M0,-8 L13,0 L0,8 Z', fill: GOLD, transform: 'translate(' + ex + ' ' + ey + ') rotate(' + an * 180 / Math.PI + ')' }, g);
      mk('circle', { cx: x0, cy: y0, r: 27, fill: 'none', stroke: GOLD, 'stroke-width': 2, 'stroke-dasharray': '4 5', opacity: .7 }, g);
      if (t) { var lt = mk('text', { x: (x0 + x1) / 2, y: Math.max(-70, Math.min(y0, y1) - 38), 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: GOLD, stroke: '#000', 'stroke-width': 3, 'paint-order': 'stroke' }, g); lt.textContent = t; }
      go(g, [{ opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 1, offset: .75 }, { opacity: 0 }], { duration: 3600 });
    }
    function specCast(txt, ms, col, chan) {
      var g = E('g', {}), x = bs.x - 55, y = bs.y - 104;
      mk('rect', { x: x - 2, y: y - 2, width: 114, height: 16, rx: 5, fill: 'rgba(0,0,0,.78)', stroke: col, 'stroke-width': 1.5 }, g);
      var f = mk('rect', { x: x, y: y, width: 110, height: 12, rx: 3.5, fill: col, opacity: .9 }, g); f.style.transformBox = 'fill-box'; f.style.transformOrigin = 'left center';
      var t = mk('text', { x: x + 55, y: y + 9.5, 'text-anchor': 'middle', 'font-size': 9, 'font-weight': 700, fill: '#fff', stroke: '#000', 'stroke-width': 2.4, 'paint-order': 'stroke' }, g); t.textContent = txt;
      f.animate(chan ? [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }] : [{ transform: 'scaleX(0.02)' }, { transform: 'scaleX(1)' }], { duration: reduce ? 1 : ms, easing: 'linear', fill: 'both' });
      go(g, [{ opacity: 1 }, { opacity: 1, offset: .9 }, { opacity: 0 }], { duration: (reduce ? 1 : ms) + 450 });
    }
    function later(fn, ms) { timers.push(setTimeout(fn, reduce ? 0 : ms)); }
    var starN = 0, pushN = 0;
    function fxClear() { timers.forEach(clearTimeout); timers = []; stoppers.forEach(function (f) { f(); }); stoppers = []; rumbl = []; FX.innerHTML = ''; starN = 0; pushN = 0; }
    function nonTank() { return units.filter(function (u) { return u.k !== 'tank'; }); }
    function tgt() { var a = nonTank(); return a[Math.floor(Math.random() * a.length)]; }
    function pickN(n) { var a = nonTank().slice(), o = []; while (n-- && a.length) o.push(a.splice(Math.floor(Math.random() * a.length), 1)[0]); return o; }
    function rotRaid(deg) {
      var a = deg * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a);
      var cx = b.gabs ? BX : bs.x, cy = b.gabs ? BY : bs.y;
      units.forEach(function (u) { if (u.k === 'tank' && !b.gabs) return; var dx = u.x - cx, dy = u.y - cy; u.tx = cx + dx * c - dy * sn; u.ty = cy + dx * sn + dy * c; });
      if (b.gabs && Math.hypot(bs.x - cx, bs.y - cy) > 10) { var bx0 = bs.x - cx, by0 = bs.y - cy; bs.tx = cx + bx0 * c - by0 * sn; bs.ty = cy + bx0 * sn + by0 * c; }
      tween();
    }
    function flee(x0, y0, d, hold, pred) {
      var o0 = units.map(function (q) { return [q.x, q.y]; });
      units.forEach(function (q) { if (!pred(q)) return; var dd = Math.hypot(q.x - x0, q.y - y0) || 1; q.tx = q.x + (q.x - x0) / dd * d; q.ty = q.y + (q.y - y0) / dd * d; });
      tween();
      if (hold) later(function () { units.forEach(function (q, i) { if (pred(q)) { q.tx = o0[i][0]; q.ty = o0[i][1]; } }); tween(); }, hold);
    }
    function mp(id) { var m = mobs[id]; return m && m.vis ? m : bs; }
    function tx(x, y, str, col) {
      var t = E('text', { x: x, y: y, fill: col || '#fff', 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', stroke: '#000', 'stroke-width': 3, 'paint-order': 'stroke' });
      t.textContent = str; return t;
    }
    function rise(t, d) { go(t, [{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-28px)', opacity: 0 }], { duration: d || 2000 }); }
    function pulseRing(x, y, r0, r1, col, fill, dur) {
      var c = E('circle', { cx: x, cy: y, r: r1, fill: fill || 'none', stroke: col, 'stroke-width': 3 });
      go(c, [{ transform: 'scale(' + (r0 / r1) + ')', opacity: .95 }, { transform: 'scale(1)', opacity: 0 }], { duration: dur || 900 });
    }
    function tankUnit() { if (MPz) return units[activeT]; var t = units.filter(function (u) { return u.k === 'tank'; }); return t.sort(function (a, c) { return a.x - c.x; })[0]; }
    function zig(x1, y1, x2, y2) {
      var n = 7, pts = [x1 + ',' + y1], dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1;
      for (var i = 1; i < n; i++) { var o = (Math.random() - .5) * 22; pts.push((x1 + dx * i / n - dy / L * o) + ',' + (y1 + dy * i / n + dx / L * o)); }
      pts.push(x2 + ',' + y2); return pts.join(' ');
    }
    function arrange() {
      units.forEach(function (u, i) {
        var a = u.a, r = u.r;
        if (u.k === 'tank') { var act = i === activeT; a = act ? 0 : -108; r = act ? 33 : 42; }
        else if (b.group) { var gp = gpos(u); a = gp[0]; r = gp[1]; }
        var an = (a + face) * Math.PI / 180; u.tx = bs.tx + Math.cos(an) * r; u.ty = bs.ty + Math.sin(an) * r;
      });
    }
    function tankFade() { units.forEach(function (u, i) { if (u.k === 'tank') u.g.style.opacity = i === activeT ? 1 : .55; }); }
    function swapTanks(withLabel) {
      activeT = 1 - activeT;
      if (MPz) arrange();
      else { var tt = units.filter(function (u) { return u.k === 'tank'; }); if (tt.length > 1) { var sx = tt[0].tx, sy = tt[0].ty; tt[0].tx = tt[1].tx; tt[0].ty = tt[1].ty; tt[1].tx = sx; tt[1].ty = sy; } }
      tankFade(); tween();
      if (withLabel) { var t = units[activeT]; say(t, 'Taunting!'); pulseRing(t.tx, t.ty, 6, 36, '#ffd36a', 'rgba(255,211,106,.2)', 900); }
    }
    function moveTo(idx) {
      if (!MPz.route[idx]) return;
      var q = MV(MPz.route[idx]), cc = MV(MPz.c); bs.tx = q.x; bs.ty = q.y; face = Math.atan2(q.y - cc.y, q.x - cc.x) * 180 / Math.PI; curAt = idx; arrange(); tween();
    }
    function lab(n, str, col) { return tx(bs.x + (bs.x > 330 ? -92 : 92), bs.y - 16 + n * 17, str, col); }
    function aggroDrop() {
      var t = tankUnit();
      go(E('line', { x1: bs.x, y1: bs.y, x2: t.x, y2: t.y, stroke: '#ffb347', 'stroke-width': 3, 'stroke-dasharray': '6 4' }), [{ opacity: 1 }, { opacity: 1, offset: .4 }, { opacity: 0 }], { duration: 900 });
      rise(lab(1, 'AGGRO DROP', '#ffb347'), 1400);
    }
    function geodeSVG(x, y) {
      var o = '<circle cx="' + x + '" cy="' + y + '" r="20" fill="rgba(181,140,255,.08)" stroke="#b58cff" stroke-width="1" stroke-dasharray="2 4" opacity=".7"/><g data-geo="1">';
      [[-5, 3, 9, -14], [3, 4, 12, 8], [8, 2, 7, 26]].forEach(function (c) { var bx = x + c[0], by = y + c[1], h = c[2], t = c[3] * Math.PI / 180;
        o += '<polygon points="' + (bx - 3) + ',' + by + ' ' + (bx + Math.sin(t) * h) + ',' + (by - Math.cos(t) * h) + ' ' + (bx + 3) + ',' + by + '" fill="#9b6be0" stroke="#e6ccff" stroke-width=".8"/>'; });
      return o + '</g>';
    }
    function crystalSVG(x, y) {
      var pts = []; for (var i = 0; i < 8; i++) { var an = i * Math.PI / 4 - Math.PI / 2, rr = i % 2 ? 6 : 17; pts.push((x + Math.cos(an) * rr) + ',' + (y + Math.sin(an) * rr)); }
      return '<g data-crys="' + x + ',' + y + '"><circle cx="' + x + '" cy="' + y + '" r="26" fill="rgba(190,110,255,.25)" stroke="#c78bff" stroke-width="2"/><polygon class="crysp" points="' + pts.join(' ') + '" fill="#a35cff" stroke="#e6ccff" stroke-width="1.5"/></g>';
    }
    function routeSVG() {
      var R = MPz.route.map(MV), o = '';
      for (var i = 0; i < R.length - 1; i++) {
        var a = R[i], c = R[i + 1], dx = c.x - a.x, dy = c.y - a.y, L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L;
        var x1 = a.x + ux * 14, y1 = a.y + uy * 14, x2 = c.x - ux * 18, y2 = c.y - uy * 18;
        o += '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + GOLD + '" stroke-width="2.5" stroke-dasharray="7 5"/>' +
          '<polygon points="' + (x2 + ux * 8) + ',' + (y2 + uy * 8) + ' ' + (x2 - uy * 5) + ',' + (y2 + ux * 5) + ' ' + (x2 + uy * 5) + ',' + (y2 - ux * 5) + '" fill="' + GOLD + '"/>';
      }
      R.forEach(function (p, i) { o += '<circle cx="' + p.x + '" cy="' + p.y + '" r="10" fill="#0a131c" stroke="' + GOLD + '" stroke-width="2.5"/><text x="' + p.x + '" y="' + (p.y + 4.5) + '" text-anchor="middle" font-size="13" font-weight="800" fill="#ffd36a">' + (i + 1) + '</text>'; });
      return o;
    }
    /* chat bubbles over a role: only for calls that matter ("Taunting!", "Dispel me!") */
    var bubs = [];
    function say(u, text) {
      if (!u) return;
      if (b.swapRoles) roleOn(u, u.k === 'tank' ? 'attack' : u.k === 'heal' ? 'cast' : 'attack');   /* a callout means that role is acting: swap its character in */
      var now = Date.now(), w = Math.max(44, text.length * 5.1 + 14), ux = u.tx != null ? u.tx : u.x, uy = u.ty != null ? u.ty : u.y;
      var x = Math.max(-10 + w / 2, Math.min(610 - w / 2, ux)), y = uy - 20;
      bubs = bubs.filter(function (q) { return q.t > now; });
      if (bubs.some(function (q) { return q.txt === text; })) return;
      for (var tries = 0; tries < 6; tries++) {
        var hit = bubs.some(function (q) { return Math.abs(q.x - x) < (q.w + w) / 2 + 4 && Math.abs(q.y - y) < 17; });
        if (!hit) break; y -= 18;
      }
      bubs.push({ x: x, y: y, w: w, t: now + 2600, txt: text });
      var g = E('g', {}), col = RC[u.k] || '#888', tail = Math.max(x - w / 2 + 10, Math.min(x + w / 2 - 10, ux));
      mk('polygon', { points: (tail - 4) + ',' + (y - 1) + ' ' + (tail + 4) + ',' + (y - 1) + ' ' + ux + ',' + (uy - 14), fill: '#fff', stroke: col, 'stroke-width': 1.5 }, g);
      mk('rect', { x: x - w / 2, y: y - 15, width: w, height: 15, rx: 7.5, fill: '#fff', stroke: col, 'stroke-width': 2 }, g);
      mk('polygon', { points: (tail - 4) + ',' + (y - 2) + ' ' + (tail + 4) + ',' + (y - 2) + ' ' + (tail) + ',' + (y + 4), fill: '#fff' }, g);
      var t = mk('text', { x: x, y: y - 4, 'text-anchor': 'middle', 'font-size': 9, 'font-weight': 700, fill: '#111' }, g); t.textContent = text;
      go(g, [{ opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 1, offset: .85 }, { opacity: 0 }], { duration: 2600 });
    }
    function roleUnit(role) {
      if (role === 'tank') return units[activeT];
      if (role === 'otank') return units[1 - activeT];
      var a = units.filter(function (u) { return u.k === role; }); return a[Math.floor(Math.random() * a.length)];
    }
    function sayRole(role, text, ms) { later(function () { say(roleUnit(role), text); }, ms || 0); }
    function castBar(txt, col, ms, cx, cy, at) {   /* at: whose head it floats over in 3D (the boss unless an add's id is given) */
      var X = cx != null ? cx : bs.x, Y = cy != null ? cy : bs.y, x = X - 55, y = Y - 56, els = [];
      var lt = tx(X, y - 6, txt, '#fff'); lt.setAttribute('data-at', at || 'boss'); els.push(lt);
      els.push(E('rect', { x: x, y: y, width: 110, height: 9, rx: 2, fill: '#10161e', stroke: '#000', 'data-at': at || 'boss' }));
      var f = E('rect', { x: x, y: y, width: 110, height: 9, rx: 2, fill: col }); f.style.transformOrigin = 'left center'; els.push(f);
      var a = f.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: reduce ? 1 : ms, fill: 'both' });
      later(function () { els.forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); }); }, ms + 250);
    }
    /* small helpers for the prison bosses: a label that holds still, and a mark that rides on a player */
    function noteAt(x, y, s, c, d) { var t = tx(Math.max(70, Math.min(530, x)), y, s, c); go(t, [{ opacity: 0 }, { opacity: 1, offset: .08 }, { opacity: 1, offset: .88 }, { opacity: 0 }], { duration: d || 2600 }); return t; }
    var follow = [], folRaf = 0;
    function folTick() {
      folRaf = 0; follow = follow.filter(function (f) { return f.e.parentNode; });
      follow.forEach(function (f) { if (f.c) { f.e.setAttribute('cx', f.u.x); f.e.setAttribute('cy', f.u.y); } else { f.e.setAttribute('x', f.u.x); f.e.setAttribute('y', f.u.y + f.dy); } });
      if (follow.length) folRaf = requestAnimationFrame(folTick);
    }
    function onUnit(u, tag, at) {
      var e = document.createElementNS(NS, tag), f = { e: e, u: u, c: tag === 'circle', dy: 0 };
      for (var k in at) { if (!f.c && k === 'y') { f.dy = +at[k]; continue; } e.setAttribute(k, at[k]); }
      if (!f.c) e.setAttribute('data-at', 'u' + units.indexOf(u));   /* in 3D it floats over that player's head */
      if (f.c) { e.setAttribute('cx', u.x); e.setAttribute('cy', u.y); } else { e.setAttribute('x', u.x); e.setAttribute('y', u.y + f.dy); }
      PERS.appendChild(e); follow.push(f); if (!folRaf) folRaf = requestAnimationFrame(folTick);
      stoppers.push(function () { if (e.parentNode) e.parentNode.removeChild(e); });
      return e;
    }
    function offUnit(e) { if (e && e.parentNode) e.parentNode.removeChild(e); }
    function goHome(list) { list.forEach(function (u) { if (u.hx != null) { u.tx = u.hx; u.ty = u.hy; } }); tween(); }
    var F = {
      /* Chillhowl (timers from kill logs: Rime Slam 0:09 then every 10s, spikes 0:12 then every 10s,
         boulder 0:16 then every 24s, Frigid Squall 0:30-0:46 then every 51s, Smash 11s after the pull starts) */
      rime: function () {
        var t = units[activeT]; stacksT[activeT] = (stacksT[activeT] || 0) % 12 + 1; var n = stacksT[activeT];
        castBar('RIME SLAM', '#9fd4ff', 1000);
        later(function () {
          fxEvt('bighit', t);
          go(E('circle', { cx: t.x, cy: t.y, r: 18, fill: 'none', stroke: '#9fd4ff', 'stroke-width': 4 }), [{ transform: 'scale(.6)', opacity: 1 }, { transform: 'scale(2.4)', opacity: 0 }], { duration: 800, iterations: 2 });
          rise(tx(t.x + 26, t.y - 14, 'Bitter Cold x' + n, n >= 8 ? '#ffb347' : '#cfeaff'), 2200);
          if (n >= 8) say(t, 'Swap me! ' + n + ' stacks');
        }, 1000);
      },
      /* two stalagmites race underground to two players, then erupt 5 yards wide */
      stalagmite: function () {
        var ts = pickN(2); lastSpike = ts[0];
        ts.forEach(function (u, i) {
          var x = u.x, y = u.y;
          later(function () { say(u, i ? 'Spike on me!' : 'Spike on me! Away from the group'); }, i * 200);
          go(E('line', { x1: bs.x, y1: bs.y, x2: x, y2: y, stroke: '#5fc3e8', 'stroke-width': 2.5, 'stroke-dasharray': '2 7', 'stroke-linecap': 'round' }), [{ opacity: 0 }, { opacity: .9, offset: .15 }, { opacity: .9, offset: .7 }, { opacity: 0 }], { duration: 1900 });
          go(E('circle', { cx: bs.x, cy: bs.y, r: 6, fill: '#cfe9f5', stroke: '#5fc3e8', 'stroke-width': 2 }), [{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + (x - bs.x) + 'px,' + (y - bs.y) + 'px)', opacity: 1 }], { duration: 1300, easing: 'ease-in' });
          go(E('circle', { cx: x, cy: y, r: 30, fill: 'rgba(229,101,90,.12)', stroke: '#e5655a', 'stroke-width': 2, 'stroke-dasharray': '4 4' }), [{ opacity: 0 }, { opacity: 1, offset: .3 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 2000 });
          later(function () {
            for (var k = 0; k < 6; k++) {
              var a = k * 1.0472, px = x + (k ? Math.cos(a) * 16 : 0), py = y + (k ? Math.sin(a) * 16 : 0);
              var p = E('polygon', { points: (px - 6) + ',' + py + ' ' + px + ',' + (py - 32) + ' ' + (px + 6) + ',' + py, fill: '#cfe9f5', stroke: '#5fc3e8' }); p.style.transformOrigin = 'bottom center';
              go(p, [{ transform: 'scaleY(0)', opacity: 1 }, { transform: 'scaleY(1)', opacity: 1, offset: .25 }, { transform: 'scaleY(1)', opacity: 1, offset: .75 }, { opacity: 0 }], { duration: 1200 });
            }
            var near = units.filter(function (q) { return q !== u && Math.hypot(q.x - x, q.y - y) < 30; });
            near.forEach(function (q) { pulseRing(q.x, q.y, 4, 26, '#ff5a5a', 'rgba(255,90,90,.35)', 1200); rise(tx(q.x, q.y - 16, '✖ too close', '#ff5a5a'), 1800); });
            if (!i) rise(tx(x, y - 40, near.length ? 'Hit 2 players' : '5 yd: only one hit', near.length ? '#ff5a5a' : '#6bd08a'), 2000);
          }, 1300);
        });
      },
      /* boulder: 1.5s cast at a player's spot. Wait for the cast to finish, then step off it */
      snowlder: function (same) {
        var u = (same && lastSpike) || tgt(), x = u.x, y = u.y, dx = x - bs.x, dy = y - bs.y, L = Math.hypot(dx, dy) || 1;
        castBar('SNOWLDER TOSS', '#e8f6ff', 1500);
        say(u, same ? 'Boulder on me too!' : 'Boulder on me!');
        go(E('circle', { cx: x, cy: y, r: 30, fill: 'rgba(255,255,255,.12)', stroke: '#fff', 'stroke-width': 2, 'stroke-dasharray': '4 4' }), [{ opacity: 0, transform: 'scale(1.4)' }, { opacity: 1, transform: 'scale(1)', offset: .2 }, { opacity: 1, offset: .85 }, { opacity: 0 }], { duration: 2700 });
        later(function () { u.tx = x - dy / L * 40; u.ty = y + dx / L * 40; tween(); say(u, 'Cast done, stepping off'); }, 1500);
        go(E('circle', { cx: bs.x, cy: bs.y, r: 10, fill: '#fff', stroke: '#9fd4ff', 'stroke-width': 2 }), [{ transform: 'translate(0,0)', opacity: 0 }, { transform: 'translate(' + dx / 2 + 'px,' + (dy / 2 - 70) + 'px)', opacity: 1, offset: .5 }, { transform: 'translate(' + dx + 'px,' + dy + 'px)', opacity: 1 }], { duration: 1100, delay: 1500, easing: 'ease-in' });
        later(function () {
          go(E('circle', { cx: x, cy: y, r: 30, fill: 'rgba(255,255,255,.55)' }), [{ opacity: .9, transform: 'scale(.3)' }, { opacity: 0, transform: 'scale(1)' }], { duration: 600 });
          var hit = units.filter(function (q) { return Math.hypot(q.x - x, q.y - y) < 30; });
          rise(tx(x, y - 38, hit.length ? 'Hit + knocked back' : 'Dodged', hit.length ? '#ff5a5a' : '#6bd08a'), 1900);
        }, 2600);
      },
      swapDemo: function () {
        stacksT[activeT] = 8; stacksT[1 - activeT] = 4;
        F.rime();
        later(function () { swapTanks(true); }, 2600);
        later(function () { F.rime(); }, 4200);
      },
      squall: function () {
        specCast('FRIGID SQUALL', 10000, '#9fd4ff', true);
        for (var i = 0; i < 7; i++) (function (i) { later(function () {
          go(E('circle', { cx: bs.x, cy: bs.y, r: 210, fill: 'none', stroke: '#bfe6f5', 'stroke-width': 3 }), [{ transform: 'scale(1)', opacity: .8 }, { transform: 'scale(.12)', opacity: 0 }], { duration: 1500 });
        }, i * 1400); })(i);
        /* dragged in first, then everyone (tanks too) fights the pull outward */
        function rad(f, out) { units.forEach(function (u, k) { var a = Math.atan2(u.y - bs.y, u.x - bs.x), r = f(u, k); if (out && b.away) a = b.away(a * 180 / Math.PI, k) * Math.PI / 180; u.tx = bs.x + Math.cos(a) * r; u.ty = bs.y + Math.sin(a) * r; }); tween(); }
        later(function () { rad(function (u) { return Math.max(26, Math.hypot(u.x - bs.x, u.y - bs.y) * .72); }); }, 300);
        later(function () { rad(function (u, k) { return 92 + (k % 3) * 10; }, 1); }, 2600);
        later(function () { rad(function (u, k) { return 120 + (k % 3) * 12; }, 1); }, 5000);
        later(function () { rad(function (u, k) { return 140 + (k % 3) * 16; }, 1); rise(tx(bs.x, bs.y + 150, 'Out of 20 yd before it ends', '#6bd08a'), 2400); }, 7400);
      },
      blizzard: function () {
        for (var w = 0; w < 3; w++) (function (w) { later(function () {
          go(E('circle', { cx: bs.x, cy: bs.y, r: 210, fill: 'rgba(150,220,255,.2)' }), [{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }], { duration: 1600, iterations: 2 });
          for (var i = 0; i < 40; i++) {
            var a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * 205;
            go(E('circle', { cx: bs.x + Math.cos(a) * r, cy: bs.y + Math.sin(a) * r, r: 1.5 + Math.random() * 2, fill: '#fff' }),
              [{ transform: 'translate(0,-30px)', opacity: 0 }, { opacity: .9, offset: .3 }, { transform: 'translate(-26px,60px)', opacity: 0 }], { duration: 1400 + Math.random() * 1200, delay: Math.random() * 800, iterations: 2 });
          }
        }, w * 3300); })(w);
      },
      smash: function () {
        castBar('FURIOUS SMASH', '#f08a3c', 1000); fxEvt('slam');
        later(function () {
          go(E('circle', { cx: bs.x, cy: bs.y, r: 120, fill: 'rgba(240,138,60,.35)', stroke: '#f08a3c', 'stroke-width': 4 }), [{ transform: 'scale(.05)', opacity: 1 }, { transform: 'scale(1)', opacity: .9, offset: .6 }, { transform: 'scale(1)', opacity: 0 }], { duration: 900 });
          shake(); later(F.snowdrift, 450);
          var hit = units.filter(function (q) { return Math.hypot(q.x - bs.x, q.y - bs.y) < 120; });
          rise(tx(bs.x, bs.y - 132, hit.length ? hit.length + ' inside 20 yd' : 'Clean: all out', hit.length ? '#ff5a5a' : '#6bd08a'), 2200);
        }, 1000);
        /* Snowdrift also lands under a few players as he hits: they step off */
        later(function () {
          pickN(3).forEach(function (u) {
            var x = u.x, y = u.y;
            go(E('circle', { cx: x, cy: y, r: 22, fill: 'rgba(122,206,240,.45)', stroke: '#7acef0', 'stroke-dasharray': '4 4' }), [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1)', offset: .1 }, { opacity: 1, offset: .9 }, { opacity: 0 }], { duration: 6000 });
            say(u, 'Snow under me, moving');
            var a = Math.atan2(y - bs.y, x - bs.x) + .5; u.tx = x + Math.cos(a) * 34; u.ty = y + Math.sin(a) * 34;
          });
          later(tween, 500);
        }, 1700);
      },
      snowdrift: function () {
        (b.puddles || []).forEach(function (p) {
          go(E('circle', { cx: p[0], cy: p[1], r: p[2], fill: 'rgba(122,206,240,.45)', stroke: '#7acef0', 'stroke-dasharray': '4 4' }), [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1)', offset: .1 }, { opacity: 1, offset: .9 }, { opacity: 0 }], { duration: 5000 });
        });
      },

      /* Amethrax (one-minute loop from kill logs: Geode Pulse :08 and :20, Attunement :20, Crystal Breaker :41 :50 :60, Expulsion, then a new crystal) */
      pulse: function () {
        [0, 1].forEach(function (i) {
          later(function () { castBar('GEODE PULSE', '#b58cff', 1900); }, i * 4200);
          later(function () {
            pulseRing(bs.x, bs.y, 20, 240, '#b58cff', 'rgba(160,100,230,.2)', 1000); fxEvt('pulse');
            go(E('circle', { cx: bs.x, cy: bs.y, r: 260, fill: 'rgba(150,90,230,.16)' }), [{ opacity: 0 }, { opacity: 1, offset: .3 }, { opacity: 0 }], { duration: 900 });
            rise(tx(bs.x, bs.y - 40, 'Geode Pulse ' + (i + 1) + ': raid + 5s DoT'), 1800);
            if (MPz && MPz.geodes) MPz.geodes.forEach(function (g, j) {
              var c = MV(g); pulseRing(c.x, c.y, 4, 22, '#d6a8ff', 'rgba(181,140,255,.35)', 900);
              units.forEach(function (u) { if (Math.hypot(u.x - c.x, u.y - c.y) < 22) { pulseRing(u.x, u.y, 4, 22, '#ff5a5a', 'rgba(255,90,90,.3)', 900); rise(tx(u.x, u.y - 16, '\u2716 next to a geode', '#ff5a5a'), 1700); } });
              if (!i && !j) rise(tx(c.x, c.y - 26, 'Geodes burst too', '#e6ccff'), 2000);
            });
          }, i * 4200 + 1900);
        });
      },
      attune: function () {
        castBar('AMETHYST ATTUNEMENT', '#c78bff', 3000);
        later(function () { rise(tx(bs.x, bs.y - 40, 'Warning: punches, then a crystal', '#e6ccff'), 2200); }, 3000);
      },
      breaker: function () {
        var L = 80;
        [0, 1, 2].forEach(function (n) {
          var t0 = 1000 + n * 3200;
          later(function () { castBar('CRYSTAL BREAKER', '#e5655a', 1000); }, t0 - 1000);
          later(function () {
            var t = tankUnit(), a = Math.atan2(t.y - bs.y, t.x - bs.x), w = 0.6; fxEvt('bighit', t);
            var p = E('polygon', { points: bs.x + ',' + bs.y + ' ' + (bs.x + Math.cos(a - w) * L) + ',' + (bs.y + Math.sin(a - w) * L) + ' ' + (bs.x + Math.cos(a + w) * L) + ',' + (bs.y + Math.sin(a + w) * L), fill: 'rgba(229,101,90,.45)', stroke: '#ff9b92', 'stroke-width': 2 });
            go(p, [{ opacity: 0 }, { opacity: 1, offset: .25 }, { opacity: 0 }], { duration: 750 });
            pulseRing(t.x, t.y, 8, 34, '#fff', 'none', 500);
            rise(lab(0, 'Punch ' + (n + 1), '#ffffff'), 1300);
            if (n) rise(lab(2, 'JAGGED WOUNDS', '#ff9bd0'), 1600);
          }, t0);
          later(aggroDrop, t0 + 250);
          later(function () { swapTanks(true); }, t0 + 1000);
        });
        later(function () { var t = units[activeT]; pulseRing(t.x, t.y, 8, 40, '#ffd0cb', 'rgba(255,208,203,.2)', 900); rise(tx(t.x, t.y + 30, 'POP DEFENSIVE', '#ffd0cb'), 1900); say(t, 'Defensive up!'); }, 1000 + 3200 * 2 - 1600);
      },
      taunt: function () { swapTanks(true); },
      expel: function () {
        castBar('AMETHYST EXPULSION', '#b277ff', 3000);
        later(function () {
          for (var i = 0; i < 6; i++) {
            var an = i * 1.047 + .4, L = 170;
            go(E('line', { x1: bs.x, y1: bs.y, x2: bs.x + Math.cos(an) * L, y2: bs.y + Math.sin(an) * L, stroke: '#eadcff', 'stroke-width': 2 }), [{ opacity: 0 }, { opacity: .9, offset: .2 }, { opacity: 0 }], { duration: 900 });
          }
          var g = document.createElementNS(NS, 'g'); g.innerHTML = crystalSVG(bs.x, bs.y); CR.appendChild(g);
          g.style.transformBox = 'fill-box'; g.style.transformOrigin = 'center';
          g.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1)' }], { duration: reduce ? 1 : 500, fill: 'both' });
          rise(tx(bs.x, bs.y - 40, 'New crystal under him', '#e6ccff'), 2000);
        }, 3050);
        later(function () { var nx = curAt + 1; if (MPz.route[nx]) { rise(tx(bs.x, bs.y - 64, 'Move to ' + (nx + 1), '#ffd36a'), 2000); moveTo(nx); } }, 4900);
      },
      unstable: function () {
        var x = MPz ? bs.x : 392, y = MPz ? bs.y : 92;
        go(E('circle', { cx: x, cy: y, r: 42, fill: 'rgba(190,90,255,.22)', stroke: '#c47bff', 'stroke-width': 2, 'stroke-dasharray': '5 5' }), [{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .85 }, { opacity: 0 }], { duration: 3200 });
        [[0, 0, 30], [-10, 6, 20], [11, 7, 22]].forEach(function (c) {
          var p = E('polygon', { points: (x + c[0] - 7) + ',' + (y + c[1] + 8) + ' ' + (x + c[0]) + ',' + (y + c[1] - c[2]) + ' ' + (x + c[0] + 7) + ',' + (y + c[1] + 8), fill: '#b277ff', stroke: '#e6ccff' });
          p.style.transformOrigin = 'bottom center';
          go(p, [{ transform: 'scaleY(0)', opacity: 1 }, { transform: 'scaleY(1)', opacity: 1, offset: .15 }, { opacity: 1, offset: .85 }, { opacity: 0 }], { duration: 3200 });
        });
        rise(tx(x, y - 50, '470 a second near it: walk away'), 2400);
      },

      /* Khalith: Arrax is tanked in the middle and never moves; Khalith is kited (Fixate 1s cast, 20s, recast at once) */
      pierce: function () {
        castBar('DREADFUL PIERCE', '#e5655a', 2000); sayRole('heal', 'Shield on the tank!', 300); roleOn(units[0], 'block'); rolesOn('heal', 'cast');
        later(function () {
          var t = units[0]; say(t, 'Defensive up!'); fxEvt('pierce', t);
          var l = E('line', { x1: bs.x, y1: bs.y, x2: t.x, y2: t.y, stroke: '#e5655a', 'stroke-width': 5, 'stroke-linecap': 'round' });
          go(l, [{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 0 }], { duration: 700 });
          pulseRing(t.x, t.y, 6, 30, '#e5655a', 'rgba(229,101,90,.3)', 700);
          rise(tx(t.x + 34, t.y - 8, '~6,600', '#ff9b92'), 1700);
        }, 2000);
      },
      blight: function () {
        castBar('RUINOUS BLIGHT', '#8fe07a', 1500);
        later(function () {
          fxEvt('blight'); rolesOn('heal', 'cast');
          units.forEach(function (u) {
            go(E('circle', { cx: u.x, cy: u.y, r: 21, fill: 'rgba(120,210,90,.4)', stroke: '#8fe07a', 'stroke-width': 2 }), [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: .2 }, { opacity: 1, offset: .7 }, { opacity: 0 }], { duration: 3200 });
          });
          rise(tx(bs.x, bs.y - 44, '1,600 + poison for 15s', '#b6f2a4'), 2200);
          later(function () {
            units.filter(function (u) { return u.k !== 'heal'; }).slice(0, 6).forEach(function (u, i) { later(function () { pulseRing(u.x, u.y, 4, 24, '#ffffff', 'rgba(255,255,255,.25)', 600); fxEvt('cleanse', u); }, i * 220); });
            rise(tx(bs.x, bs.y - 44, 'Cleansed', '#6bd08a'), 1800);
          }, 1800);
        }, 1500);
      },
      slowK: function () {
        var k = mp('khalith'); pulseRing(k.x, k.y, 6, 30, '#7ecbff', 'rgba(126,203,255,.25)', 900);
        rise(tx(k.x, k.y - 26, 'Slowed', '#9fd8ff'), 1900); sayRole('melee', 'Slow is on her!', 200);
      },
      fixate: function (m) { khalithKite({ lap: 8200, cont: m === 'cont' }); },
      fixate2: function (m) { khalithKite({ lap: 8200, switchAt: 5200, cont: m === 'cont' }); },
      caught: function (m) { khalithKite({ lap: 8200, slowDrop: 2600, cont: m === 'cont' }); },
      together: function () {
        var k = mp('khalith');
        [0, 900].forEach(function (d) { later(function () { pulseRing(bs.x, bs.y, 10, 60, '#ffd36a', 'none', 900); pulseRing(k.x, k.y, 8, 40, '#ffd36a', 'none', 900); }, d); });
        go(E('line', { x1: bs.x, y1: bs.y, x2: k.x, y2: k.y, stroke: '#ffd36a', 'stroke-width': 2, 'stroke-dasharray': '4 5' }), [{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 3600 });
        rise(tx((bs.x + k.x) / 2, (bs.y + k.y) / 2 - 18, 'Life Mate: shared health', '#ffd36a'), 2600);
        later(function () { rise(tx(bs.x, bs.y - 50, 'One dies first = the other enrages', '#ff9b92'), 2400); }, 2200);
      },
      /* kept for the ability card: what Coiled Gallows does to a caught player */
      webs: function () { castBar('COILED GALLOWS', '#cfd8dc', 3000); later(function () { cocoon(tgt()); }, 3000); },

      /* Tangleclaw: Chain Lightning 3s cast every ~5s; two random totems at a time; all four at about 30% */
      chain: function () {
        castBar('CHAIN LIGHTNING', '#9fd8ff', 3000); fxEvt('cast'); later(function () { F.chainHit(); }, 3000);
      },
      chainHit: function () {
        var t = tgt(); say(t, 'Chain on me! Stay clear!');
        var pl = E('polyline', { points: zig(bs.x, bs.y, t.x, t.y), fill: 'none', stroke: '#bfe6ff', 'stroke-width': 3, 'stroke-linejoin': 'round' });
        go(pl, [{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: .2, offset: .3 }, { opacity: 1, offset: .45 }, { opacity: 0 }], { duration: 900 });
        pulseRing(t.x, t.y, 6, 30, '#9fd8ff', 'rgba(159,216,255,.15)', 1000);
        var near = units.filter(function (q) { return q !== t && Math.hypot(q.x - t.x, q.y - t.y) < 30; });
        rise(tx(t.x, t.y - 22, near.length ? 'Jumped to ' + near.length + ' more' : '5 yd apart: no jump', near.length ? '#ff5a5a' : '#6bd08a'), 1800);
      },
      flame: function () {
        var m = mp('fire');
        [56, 66, 78].forEach(function (r, i) { later(function () {
          pulseRing(m.x, m.y, 12, r, '#f08a3c', 'rgba(240,138,60,.3)', 900);
          rise(tx(m.x, m.y - r - 6, i ? '+20%' : 'Flame Nova (raid)', '#ffc58f'), 1300);
        }, i * 1100); });
      },
      wind: function () {
        var t = units[0]; say(t, 'Defensive up!');
        for (var i = 0; i < 8; i++) (function (i) { later(function () {
          var dx = (Math.random() - .5) * 20, dy = (Math.random() - .5) * 20;
          go(E('line', { x1: t.x - 12 + dx, y1: t.y - 12 + dy, x2: t.x + 12 + dx, y2: t.y + 12 + dy, stroke: '#e5655a', 'stroke-width': 3, 'stroke-linecap': 'round' }), [{ opacity: 1 }, { opacity: 0 }], { duration: 260 });
        }, i * (230 - i * 18)); })(i);
        rise(tx(t.x + 40, t.y - 14, '+10% attack speed a hit', '#ffd0cb'), 1900);
      },
      bubble: function () {
        var hs = units.filter(function (q) { return q.k === 'heal'; }), t = hs[0] || tgt(); say(t, 'Trapped! Break the bubble!');
        go(E('circle', { cx: t.x, cy: t.y, r: 21, fill: 'rgba(80,160,255,.38)', stroke: '#6fb4ff', 'stroke-width': 3 }), [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: .12 }, { opacity: 1, offset: .88 }, { opacity: 0 }], { duration: 3600 });
        later(function () {
          units.filter(function (q) { return q.k === 'melee' || q.k === 'range'; }).slice(0, 4).forEach(function (q, i) { later(function () {
            go(E('line', { x1: q.x, y1: q.y, x2: t.x, y2: t.y, stroke: '#ffd36a', 'stroke-width': 2 }), [{ opacity: .9 }, { opacity: 0 }], { duration: 500 });
          }, i * 260); });
          sayRole('melee', 'Freeing you!', 0);
        }, 900);
        later(function () { pulseRing(t.x, t.y, 10, 34, '#bcdcff', 'none', 700); rise(tx(t.x, t.y - 26, 'Free!', '#bcdcff'), 2200); }, 3300);
      },
      earth: function () {
        var m = mp('earth'), t = units[activeT];
        for (var i = 0; i < 4; i++) {
          var a = i * 1.5708 + .5, sx = Math.cos(a) * 26, sy = Math.sin(a) * 26, ex = t.x - m.x + Math.cos(a) * 16, ey = t.y - m.y + Math.sin(a) * 16;
          var c = E('circle', { cx: m.x, cy: m.y, r: 7, fill: '#b08d5a', stroke: '#5a4524', 'stroke-width': 2 });
          c.animate([{ transform: 'translate(0,0)', opacity: 0 }, { transform: 'translate(' + sx + 'px,' + sy + 'px)', opacity: 1, offset: .25 }, { transform: 'translate(' + ex + 'px,' + ey + 'px)', opacity: 1 }], { duration: reduce ? 1 : 2200, fill: 'both' });
          rumbl.push(c);
        }
        sayRole('tank', 'Got the Rumblers!', 1800);
        rise(tx(m.x - 20, m.y + 34, '4 Rumblers: tank holds them', '#e6d2ae'), 2200);
      },
      down: function (id) {
        var m = mobs[id]; if (!m || !m.vis) return;
        pulseRing(m.x, m.y, 10, 34, '#6bd08a', 'rgba(107,208,138,.25)', 800);
        rise(tx(m.x, m.y - 24, '✔ ' + id.charAt(0).toUpperCase() + id.slice(1) + ' down', '#6bd08a'), 1900);
        m.vis = 0; m.g.style.opacity = 0;
        if (id === 'earth') { rumbl.forEach(function (c) { var a = c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards' }); a.onfinish = function () { if (c.parentNode) c.parentNode.removeChild(c); }; }); rumbl = []; rise(tx(m.x, m.y + 34, 'Rumblers despawn', '#e6d2ae'), 1900); }
      },
      resurge: function () {
        castBar('TOTEMIC RESURGENCE', '#ffe08a', 2000);
        later(function () {
          var ids = Object.keys(mobs);
          (ids.length ? ids : [null]).forEach(function (id) {
            var m = id ? mobs[id] : bs, c = id ? mobs[id].def.col : '#fff';
            pulseRing(m.x, m.y, 12, 66, c, 'none', 1100);
            later(function () { pulseRing(m.x, m.y, 12, 66, c, 'none', 1100); }, 600);
          });
          rise(tx(bs.x, bs.y - 40, 'All four, healed to full: cooldowns!', '#ffe08a'), 2200);
        }, 2000);
      },

      /* Well of Sorrow (from kill logs: Power Overwhelming 0:14 then every 30s, Press 0:17 then every 19s,
         Flood 0:25 then every 28s, 3 Tears at 0:31 then every 40s, enrage 5:00 since Dec 16) */
      power: function () {
        castBar('POWER OVERWHELMING', '#b277ff', 3000);
        later(function () {
          var pool = units.filter(function (q) { return q.k === 'range' || q.k === 'heal'; });
          pwrU = []; while (pwrU.length < 3 && pool.length) pwrU.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
          pwrU.forEach(function (u, i) { later(function () { say(u, i === 1 ? 'Power on me! Stepping out' : i === 2 ? 'Power on me too, spreading' : 'Power on me! Moving away'); }, i * 250); });
          spreadOut(pwrU, 58);
          later(function () {
            var clean = true;
            pwrU.forEach(function (u) {
              go(E('circle', { cx: u.x, cy: u.y, r: 17, fill: 'rgba(190,110,255,.5)', stroke: '#d9a6ff', 'stroke-width': 3 }), [{ opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 1, offset: .9 }, { opacity: 0 }], { duration: 5400 });
              [0, 1, 2].forEach(function (j) { later(function () {
                pulseRing(u.x, u.y, 10, 48, '#c58bff', 'rgba(190,110,255,' + (.1 + j * .08) + ')', 1000);
                rise(tx(u.x, u.y - 22, 'x' + (j + 1), '#e9d0ff'), 1200);
                units.forEach(function (q) { if (q !== u && Math.hypot(q.x - u.x, q.y - u.y) < 48) { clean = false; pulseRing(q.x, q.y, 4, 22, '#ff5a5a', 'rgba(255,90,90,.3)', 800); rise(tx(q.x, q.y - 16, '✖ inside 8 yd', '#ff5a5a'), 1500); } });
              }, j * 1700); });
            });
            later(function () { if (clean) rise(tx(bs.x, bs.y + 96, 'Nobody inside 8 yards of a carrier', '#6bd08a'), 2200); }, 3700);
            rise(tx(bs.x, bs.y + 74, 'Free casts and +3% haste a stack', '#e9d0ff'), 2400);
          }, 1100);
        }, 3000);
      },
      tears: function () {
        castBar('SUMMON CORRUPTED TEAR', '#8fe07a', 1500);
        var pools = b.puddles || [], hs = units.filter(function (q) { return q.k === 'heal'; }), t = units[0];
        later(function () {
          pools.forEach(function (p, i) {
            var h = hs[i % hs.length] || t, mx = (h.x + bs.x) / 2, my = (h.y + bs.y) / 2;
            go(E('circle', { cx: bs.x, cy: bs.y, r: 10, fill: '#8fe07a', stroke: '#2c6b25', 'stroke-width': 2 }), [{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + (mx - bs.x) + 'px,' + (my - bs.y) + 'px)', opacity: 1, offset: .35 }, { transform: 'translate(' + (p[0] - bs.x) + 'px,' + (p[1] - bs.y) + 'px)', opacity: 1, offset: .85 }, { transform: 'translate(' + (p[0] - bs.x) + 'px,' + (p[1] - bs.y) + 'px)', opacity: 0 }], { duration: 3600, delay: i * 200 });
            later(function () {
              pulseRing(p[0], p[1], 6, p[2] + 8, '#8fe07a', 'none', 700);
              go(E('circle', { cx: p[0], cy: p[1], r: p[2], fill: 'rgba(110,210,90,.45)', stroke: '#8fe07a', 'stroke-width': 2 }), [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1)', offset: .05 }, { opacity: 1, offset: .95 }, { opacity: 0 }], { duration: 9000 });
              rise(tx(p[0], p[1] - p[2] - 6, 'Pool ' + (i + 1), '#c4f5b8'), 1800);
            }, 3200 + i * 200);
          });
          sayRole('heal', 'Tears on me!', 600); later(function () { say(t, 'Taunting the Tears!'); }, 1100);
        }, 1500);
      },
      poolClear: function () {
        var pools = b.puddles || [], cs = pwrU.length ? pwrU : units.filter(function (q) { return q.k === 'range' || q.k === 'heal'; }).slice(0, 3);
        cs.forEach(function (u) { go(E('circle', { cx: u.x, cy: u.y, r: 17, fill: 'rgba(190,110,255,.5)', stroke: '#d9a6ff', 'stroke-width': 3 }), [{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 0 }], { duration: 1400 }); });
        sayRole('heal', 'Clear your stacks now!', 300);
        later(function () { cs.forEach(function (u, i) { var p = pools[i % pools.length]; u.hx = u.tx; u.hy = u.ty; u.tx = p[0]; u.ty = p[1]; }); tween(); }, 1200);
        later(function () { cs.forEach(function (u) { pulseRing(u.x, u.y, 8, 34, '#8fe07a', 'rgba(110,210,90,.3)', 900); rise(tx(u.x, u.y - 24, 'Cleared, immune 30s', '#c4f5b8'), 2200); }); }, 2300);
        later(function () { cs.forEach(function (u) { u.tx = u.hx; u.ty = u.hy; }); tween(); }, 4800);
      },
      flood: function () {
        castBar('MERCILESS FLOOD', '#6fb4ff', 2000);
        later(function () {
          var r = E('rect', { x: -120, y: -40, width: 150, height: 420, fill: 'rgba(80,160,255,.4)' });
          go(r, [{ transform: 'translateX(0)', opacity: .95 }, { transform: 'translateX(700px)', opacity: .95, offset: .85 }, { opacity: 0 }], { duration: 1600 });
          rise(tx(bs.x, bs.y - 40, 'Raid-wide, no dodging it', '#bcdcff'), 2000);
        }, 2000);
      },
      press: function () {
        var t = units[0]; fxEvt('bighit', t);
        pulseRing(t.x, t.y, 6, 36, '#e5655a', 'rgba(229,101,90,.3)', 600);
        pulseRing(t.x, t.y, 6, 24, '#fff', 'none', 450);
        rise(tx(t.x + 40, t.y - 10, 'Hydraulic Press', '#ffd0cb'), 1700);
      },
      swell: function () {
        sayRole('melee', 'Staying in melee range!', 200);
        units.forEach(function (u, i) { later(function () { pulseRing(u.x, u.y, 5, 30, '#6fb4ff', 'rgba(80,160,255,.25)', 600); }, (i % 4) * 300); });
        rise(tx(bs.x, bs.y - 40, 'Violent Swell: whole raid', '#bcdcff'), 1800);
      }
,
      /* ---------- Del'lynar Songwood ---------- */
      cascade: function () {
        ['img1', 'img2', 'img3', 'img4'].forEach(function (id, j) {
          var m = mobs[id]; if (!m || !m.vis) return;
          [0, 1, 2].forEach(function (k) { later(function () { pulseRing(m.x, m.y, 14, 48, '#8ab4ff', 'rgba(138,180,255,.2)', 900); }, 300 + k * 2000 + j * 120); });
        });
        later(function () { noteAt(300, 290, '8 yards from every image', '#cfe0ff', 3000); }, 500);
        later(function () { var m = mobs.img1; if (m) noteAt(m.x + 10, m.y - 56, 'Can\'t be hurt', '#cfe0ff', 2400); }, 2600);
      },
      orb: function (g) {
        g = g || 1;
        var t = units[0], soak = units.filter(function (u) { return u.sg === g; }), old = units.filter(function (u) { return u.sg && u.sg !== g; });
        castBar('ARCANE ORB', '#8ab4ff', 3500); fxEvt('chan', null, { who: 'boss', dur: 3.5 });
        if (g === 2) old.forEach(function (u, i) {
          var c = onUnit(u, 'circle', { r: 19, fill: 'rgba(170,120,255,.35)', stroke: '#c39bff', 'stroke-width': 2.5, 'stroke-dasharray': '4 3' });
          later(function () { offUnit(c); }, 4200);
          if (i === 0) later(function () { say(u, 'Vulnerable, skipping this one'); }, 500);
        });
        later(function () { noteAt(bs.x, bs.y + 136, 'Group ' + g + ' soaks this one', '#cfe0ff', 2600); }, 300);
        var ax = bs.x, ay = bs.y, dx = t.x - ax, dy = t.y - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
        later(function () {
          soak.forEach(function (u, i) { u.hx = u.tx; u.hy = u.ty; var off = (i - (soak.length - 1) / 2) * 25; u.tx = ax + dx * .52 + nx * off; u.ty = ay + dy * .52 + ny * off; });
          tween(); if (soak[0]) say(soak[0], 'Group ' + g + ', soaking');
        }, 900);
        later(function () {
          var o = E('g', { 'data-ball': ax + ',' + ay + ',18,7,#8ab4ff' }), n = 4;
          mk('circle', { cx: ax, cy: ay, r: 15, fill: 'rgba(138,180,255,.35)' }, o);
          mk('circle', { cx: ax, cy: ay, r: 10, fill: '#8ab4ff', stroke: '#eef4ff', 'stroke-width': 2 }, o);
          var ct = mk('text', { x: ax, y: ay + 4.5, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: '#0a1430' }, o); ct.textContent = n;
          go(o, [{ transform: 'translate(0,0)' }, { transform: 'translate(' + dx + 'px,' + dy + 'px)' }], { duration: reduce ? 1 : 2600, easing: 'linear' });
          soak.forEach(function (u, i) { later(function () {
            n = Math.max(1, n - 1); ct.textContent = n;
            pulseRing(u.x, u.y, 6, 26, '#8ab4ff', 'rgba(138,180,255,.35)', 700); fxEvt('shock', null, { x: u.x, y: u.y, col: '#8ab4ff', r: 22 });
            if (i === 0) rise(tx(u.x - 70, u.y + 4, '-1 charge each', '#cfe0ff'), 1800);
          }, 1150 + i * 170); });
          later(function () {
            fxEvt('shock', null, { x: t.x, y: t.y, col: '#8ab4ff', r: 40 }); pulseRing(t.x, t.y, 6, 34, '#8ab4ff', 'rgba(138,180,255,.4)', 700);
            units.forEach(function (u) { pulseRing(u.x, u.y, 4, 20, '#8ab4ff', 'rgba(138,180,255,.25)', 700); });
            noteAt(t.x, t.y + 34, n + ' charge left: ' + n + ' hit on the raid', '#cfe0ff', 2600);
          }, 2650);
        }, 3500);
        later(function () {
          soak.forEach(function (u, i) { var c = onUnit(u, 'circle', { r: 19, fill: 'rgba(170,120,255,.35)', stroke: '#c39bff', 'stroke-width': 2.5, 'stroke-dasharray': '4 3' }); later(function () { offUnit(c); }, 3200); });
          noteAt(ax, ay - 122, 'Soakers: Arcane Vulnerability, 30s', '#e0ccff', 3000);
        }, 6800);
        later(function () { goHome(soak); }, 8600);
      },
      vuln: function () {
        var cs = units.filter(function (u) { return u.sg === 1; });
        cs.forEach(function (u) { var c = onUnit(u, 'circle', { r: 19, fill: 'rgba(170,120,255,.35)', stroke: '#c39bff', 'stroke-width': 2.5, 'stroke-dasharray': '4 3' }); later(function () { offUnit(c); }, 3600); });
        noteAt(bs.x, bs.y - 122, '+500% orb damage for 30s: skip the next orb', '#e0ccff', 3400);
      },
      rune: function () {
        var pool = units.filter(function (u) { return u.k === 'range' || u.k === 'heal'; }), u = pool[Math.floor(Math.random() * pool.length)];
        var tx0 = u.x < 300 ? 180 : 420, ty0 = 172;
        var mk0 = onUnit(u, 'circle', { r: 30, fill: 'rgba(138,180,255,.2)', stroke: '#8ab4ff', 'stroke-width': 2.5, 'stroke-dasharray': '5 4' });
        later(function () { say(u, 'Tempest on me, moving out'); fxEvt('aura', u, { col: '#8ab4ff', dur: 7.2 }); }, 200);
        u.hx = u.tx; u.hy = u.ty;
        later(function () { u.tx = tx0; u.ty = ty0; tween(); }, 800);
        later(function () {
          [0, 1, 2, 3, 4].forEach(function (k) { later(function () { pulseRing(tx0, ty0, 8, 30, '#cfe0ff', 'none', 800); }, k * 1100); });
          noteAt(tx0, ty0 + 50, 'Alone for 12 seconds', '#cfe0ff', 3200);
        }, 1800);
        later(function () { offUnit(mk0); goHome([u]); }, 7600);
      },
      advance: function () {
        var W = { b: [300, -52], img1: [215, -42], img2: [385, -42], img3: [138, -4], img4: [462, -4] }, ids = ['img1', 'img2', 'img3', 'img4'];
        later(function () { noteAt(300, 250, 'Wait in the middle', '#cfe0ff', 1800); }, 100);
        later(function () {
          pulseRing(bs.x, bs.y, 30, 6, '#8ab4ff', 'rgba(138,180,255,.3)', 500); fxEvt('blink', null, { ids: ['boss'].concat(ids), dur: 1 });
          bs.tx = W.b[0]; bs.ty = W.b[1];
          ids.forEach(function (id) { var m = mobs[id]; if (m) { pulseRing(m.x, m.y, 20, 4, '#8ab4ff', 'none', 500); m.tx = W[id][0]; m.ty = W[id][1]; } });
          PUD.innerHTML = ''; tween();
        }, 1500);
        later(function () {
          var all = [W.b, W.img1, W.img2, W.img3, W.img4], bad = 0;
          all.forEach(function (p) { pulseRing(p[0], p[1], 10, 60, '#8ab4ff', 'rgba(138,180,255,.3)', 900); fxEvt('shock', null, { x: p[0], y: p[1], col: '#8ab4ff', r: 66 }); });
          units.forEach(function (u) { if (all.some(function (p) { return Math.hypot(u.x - p[0], u.y - p[1]) < 60; })) bad++; });
          noteAt(300, 52, bad ? bad + ' caught in the blast' : '10-yard blast: nobody close', bad ? '#ff5a5a' : '#6bd08a', 2200);
        }, 2600);
        later(function () {
          [W.b, W.img1, W.img2, W.img3, W.img4].forEach(function (p) { go(E('circle', { cx: p[0], cy: p[1] + 26, r: 34, fill: 'rgba(120,160,255,.38)', stroke: '#8ab4ff', 'stroke-width': 2, 'stroke-dasharray': '4 4' }), [{ opacity: 0 }, { opacity: 1, offset: .08 }, { opacity: 1, offset: .9 }, { opacity: 0 }], { duration: 6500 }); });
          noteAt(300, 86, 'Overflowing Mana pools: 6 seconds', '#cfe0ff', 2600);
        }, 3600);
        later(function () {
          units.forEach(function (u) { u.tx = 300 + (u.x - 300) * .9; u.ty = 292 + (u.y - 150) * .6; });
          tween(); sayRole('melee', 'Far wall, together!', 100);
        }, 4200);
        later(function () { noteAt(300, 214, 'Far wall, as a group', '#cfe0ff', 2600); }, 5200);
      },
      timestop: function () {
        var hs = units.filter(function (u) { return u.k === 'heal'; });
        sayRole('heal', 'Topping everyone up!', 200);
        [0, 1, 2].forEach(function (k) { later(function () { hs.forEach(function (h) { units.forEach(function (u) { if (u !== h) go(E('line', { x1: h.x, y1: h.y, x2: u.x, y2: u.y, stroke: '#6bd08a', 'stroke-width': 1.5, 'data-beam': '24,24' }), [{ opacity: .7 }, { opacity: 0 }], { duration: 800 }); }); }); }, 300 + k * 800); });
        later(function () { noteAt(300, 300, 'Everyone to full before 10%', '#c9f2d2', 2200); }, 300);
        later(function () {
          go(E('rect', { x: -20, y: -90, width: 640, height: 480, fill: '#9fb4ff' }), [{ opacity: 0 }, { opacity: .2, offset: .04 }, { opacity: .2, offset: .96 }, { opacity: 0 }], { duration: 7800 }); fxEvt('freeze', null, { dur: 7.8 });
          units.forEach(function (u) { var c = onUnit(u, 'text', { y: -17, 'text-anchor': 'middle', 'font-size': 13 }); c.textContent = '\u23F1\uFE0F'; later(function () { offUnit(c); }, 7800); });
          var n = tx(300, 300, 'STUNNED 12', '#e6ecff'); n.setAttribute('font-size', 18); go(n, [{ opacity: 0 }, { opacity: 1, offset: .04 }, { opacity: 1, offset: .96 }, { opacity: 0 }], { duration: 7800 });
          for (var s = 11; s >= 0; s--) (function (s) { later(function () { n.textContent = 'STUNNED ' + s; }, (12 - s) * 600); })(s);
        }, 2800);
        later(function () {
          castBar('OPEN PORTAL', '#8ab4ff', 4500); fxEvt('chan', null, { who: 'boss', dur: 4.5 }); fxEvt('portal', null, { x: 300, y: -46, dur: 5 });
          var pt = E('ellipse', { cx: 300, cy: -46, rx: 28, ry: 13, fill: 'rgba(138,180,255,.25)', stroke: '#8ab4ff', 'stroke-width': 3, 'stroke-dasharray': '6 4' });
          go(pt, [{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1)', offset: .2 }, { opacity: 1, offset: .8 }, { opacity: 0, transform: 'scale(.1)' }], { duration: 5000 });
          later(function () { noteAt(300, -70, 'Nothing comes through', '#cfe0ff', 2200); }, 4200);
        }, 3600);
        later(function () { noteAt(300, 300, 'Stun ends: fight over', '#6bd08a', 3600); }, 10800);
      },

      /* ---------- Ravus and Darlissa (Ravus is the boss icon, Darlissa the second circle) ---------- */
      link: function () {
        var d = mobs.darlissa;
        go(E('line', { x1: bs.x + 30, y1: bs.y, x2: d.x - 28, y2: d.y, stroke: '#ff6fb5', 'stroke-width': 2.5, 'stroke-dasharray': '6 5' }), [{ opacity: 0 }, { opacity: .9, offset: .1 }, { opacity: .9, offset: .88 }, { opacity: 0 }], { duration: 6800 });
        noteAt((bs.x + d.x) / 2, bs.y - 8, 'Shared health, 30+ yards apart', '#ffc2e0', 6600);
        units.filter(function (u) { return u.park; }).forEach(function (u, i) { later(function () {
          var c = onUnit(u, 'circle', { r: 22, fill: 'none', stroke: '#ff6fb5', 'stroke-width': 2.5, 'stroke-dasharray': '4 4' }); later(function () { offUnit(c); }, 5200);
          noteAt(u.x, u.y - 30, 'Parked: farthest from ' + (u.park === 'ravus' ? 'Ravus' : 'Darlissa'), '#ffc2e0', 5000);
        }, 1200 + i * 500); });
      },
      ravish: function () {
        var d = mobs.darlissa, ts = units.filter(function (u) { return u.k === 'tank'; });
        castBar('RAVISH', '#ff8a8a', 2000);
        castBar('RAVISH', '#ff8a8a', 2000, d.x, d.y, 'darlissa');
        later(function () {
          [[bs, ts[0]], [d, ts[1]]].forEach(function (p, j) {
            var s = p[0], t = p[1]; if (!t) return; if (j) fxEvt('mobhit', t, { id: 'darlissa' }); else fxEvt('bighit', t);
            go(E('line', { x1: s.x, y1: s.y, x2: t.x, y2: t.y, stroke: '#ff8a8a', 'stroke-width': 5 }), [{ opacity: 1 }, { opacity: 0 }], { duration: 600 });
            pulseRing(t.x, t.y, 6, 36, '#ff5a5a', 'rgba(255,90,90,.3)', 700);
            rise(tx(t.x, t.y + 34, '~6,300', '#ffd0cb'), 1800);
          });
          noteAt(300, 70, 'Kills anyone but a tank. Only tanks in front', '#ffd0cb', 3000);
        }, 2000);
      },
      bang: function () {
        var cand = units.filter(function (u) { return u.k !== 'tank' && !u.park; }), a = cand.splice(Math.floor(Math.random() * cand.length), 1)[0], c = cand[Math.floor(Math.random() * cand.length)];
        var cs = [a, c].sort(function (p, q) { return p.x - q.x; }), spots = [[30, -60], [570, -60]], marks = [];
        cs.forEach(function (u, i) {
          u.hx = u.tx; u.hy = u.ty;
          marks.push(onUnit(u, 'circle', { r: 90, fill: 'rgba(255,154,60,.08)', stroke: '#ff9a3c', 'stroke-width': 2, 'stroke-dasharray': '6 5' }));
          var ct = onUnit(u, 'text', { y: -18, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: '#ffcf9a', stroke: '#000', 'stroke-width': 3, 'paint-order': 'stroke' }); ct.textContent = '6'; marks.push(ct);
          for (var s = 5; s >= 1; s--) (function (s) { later(function () { ct.textContent = s; }, (6 - s) * 600); })(s);
          later(function () { say(u, i ? 'Bang on me too, out' : 'Bang on me! Running out'); }, 200 + i * 300); fxEvt('aura', u, { col: '#ff9a3c', dur: 3.6 });
          later(function () { u.tx = spots[i][0]; u.ty = spots[i][1]; tween(); }, 700);
        });
        later(function () {
          marks.forEach(offUnit);
          spots.forEach(function (p) {
            pulseRing(p[0], p[1], 10, 90, '#ff9a3c', 'rgba(255,154,60,.3)', 900); fxEvt('shock', null, { x: p[0], y: p[1], col: '#ff9a3c', r: 96 });
            keepEl(mk('circle', { cx: p[0], cy: p[1], r: 30, fill: 'rgba(176,76,255,.35)', stroke: '#c78bff', 'stroke-width': 2, 'stroke-dasharray': '4 4' }, PERS), 'pool');
          });
          var bad = units.filter(function (u) { return cs.indexOf(u) < 0 && spots.some(function (p) { return Math.hypot(u.x - p[0], u.y - p[1]) < 90; }); }).length;
          noteAt(300, 40, bad ? bad + ' caught in the blast' : '15 yards: nobody caught', bad ? '#ff5a5a' : '#6bd08a', 2400);
        }, 3600);
        later(function () { noteAt(300, 60, 'Pools stay: about 860 a second', '#e0ccff', 2600); }, 4700);
        later(function () { goHome(cs); }, 5600);
      },
      charm: function () {
        var d = mobs.darlissa, pr = units.filter(function (u) { return u.park; }), rs = units.filter(function (u) { return u.k === 'range' && !u.park; }), hs = [];
        later(function () { noteAt(300, 40, 'Charmed: the player farthest from each boss', '#ffc2e0', 2600); }, 200);
        pr.forEach(function (u, i) {
          var boss = u.park === 'ravus' ? bs : d, dx = boss.x - u.x, dy = boss.y - u.y;
          u.hx = u.tx; u.hy = u.ty;
          later(function () {
            go(E('line', { x1: boss.x, y1: boss.y, x2: u.x, y2: u.y, stroke: '#ff6fb5', 'stroke-width': 2, 'stroke-dasharray': '3 5' }), [{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 0 }], { duration: 1600 });
            var h = onUnit(u, 'text', { y: -17, 'text-anchor': 'middle', 'font-size': 14 }); h.textContent = '\uD83D\uDC98'; hs[i] = h; fxEvt('tint', u, { col: '#ff6fb5', dur: 6.5 });
          }, 400 + i * 250);
          later(function () { u.tx = u.x + dx * .18; u.ty = u.y + dy * .18; tween(); }, 1600 + i * 200);
          later(function () { u.tx = u.hx + dx * .32; u.ty = u.hy + dy * .32; tween(); rise(tx(u.tx, u.ty - 26, 'Attacking the raid', '#ffc2e0'), 1600); }, 2600 + i * 200);
          later(function () {
            var r = rs[i % rs.length] || units[2];
            go(E('line', { x1: r.x, y1: r.y, x2: u.x, y2: u.y, stroke: '#6bd08a', 'stroke-width': 3, 'data-beam': '26,14' }), [{ opacity: 1 }, { opacity: 0 }], { duration: 700 }); fxEvt('aura', u, { col: '#6bd08a', dur: 2.4 });
            var ro = onUnit(u, 'circle', { r: 19, fill: 'rgba(107,208,138,.2)', stroke: '#6bd08a', 'stroke-width': 3, 'stroke-dasharray': '3 3' }); later(function () { offUnit(ro); }, 2400);
            noteAt(u.x, u.y + 34, 'Rooted', '#6bd08a', 2000);
          }, 3700 + i * 400);
          later(function () { offUnit(hs[i]); fxEvt('tint', u, { dur: 0 }); pulseRing(u.x, u.y, 6, 30, '#6bd08a', 'rgba(107,208,138,.3)', 800); noteAt(u.x, u.y - 30, 'Free at half health', '#c9f2d2', 2000); }, 6400 + i * 300);
        });
        later(function () {
          [bs, d].forEach(function (s) { go(E('circle', { cx: s.x, cy: s.y, r: 90, fill: 'rgba(255,111,181,.08)', stroke: '#ff6fb5', 'stroke-width': 2, 'stroke-dasharray': '5 5' }), [{ opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 1, offset: .88 }, { opacity: 0 }], { duration: 3600 }); });
          noteAt(300, 100, '15 yards from a boss: Heartbreak kills them', '#ffc2e0', 3400);
        }, 4300);
        later(function () { noteAt(300, 236, 'No DoTs on charmed players', '#ffc2e0', 2600); }, 6000);
        later(function () { goHome(pr); }, 8600);
      },
      nova: function () {
        var d = mobs.darlissa;
        castBar('PASSION NOVA', '#c86bff', 2000); fxEvt('chan', null, { who: 'boss', dur: 2 });
        later(function () { castBar('PASSION NOVA', '#c86bff', 2000, d.x, d.y, 'darlissa'); fxEvt('chan', null, { who: 'darlissa', dur: 2 }); }, 1500);
        function boom(s) {
          go(E('circle', { cx: s.x, cy: s.y, r: 180, fill: 'rgba(200,107,255,.16)', stroke: '#c86bff', 'stroke-width': 3 }), [{ transform: 'scale(.15)', opacity: .95 }, { transform: 'scale(1)', opacity: .9, offset: .45 }, { transform: 'scale(1)', opacity: 0 }], { duration: 1800 });
          units.forEach(function (u) { if (Math.hypot(u.x - s.x, u.y - s.y) < 180) pulseRing(u.x, u.y, 4, 22, '#c86bff', 'rgba(200,107,255,.35)', 700); }); fxEvt('shock', null, { x: s.x, y: s.y, col: '#c86bff', r: 190 });
          rise(tx(s.x, s.y + 172, '30 yards', '#e7c2ff'), 1800);
        }
        later(function () { boom(bs); }, 2000);
        later(function () { boom(d); }, 3500);
        later(function () { noteAt(300, 240, 'About 2,000 Shadow. Heal through it', '#e7c2ff', 2800); }, 4000);
      },
      moveup: function () {
        var extra = [[170, -62], [430, -62], [300, -58], [92, -34], [508, -34]];
        if (nPersist('pool') < 5) extra.forEach(function (p) { keepEl(mk('circle', { cx: p[0], cy: p[1], r: 30, fill: 'rgba(176,76,255,.35)', stroke: '#c78bff', 'stroke-width': 2, 'stroke-dasharray': '4 4' }, PERS), 'pool'); });
        noteAt(300, -14, 'Pools fill the back', '#e0ccff', 3000);
        later(function () { noteAt(300, 128, 'Walk both bosses forward together', GOLD, 3000); }, 900);
        later(function () { units.filter(function (u) { return u.park; }).forEach(function (u) { pulseRing(u.x, u.y, 6, 26, '#ff6fb5', 'none', 800); noteAt(u.x, u.y - 30, 'Still farthest', '#ffc2e0', 2400); }); }, 2600);
      },

      /* ---------- Umbrinoth (Pit Lord, fire) ---------- */
      umsetup: function () {
        units.forEach(function (u, i) { later(function () { pulseRing(u.x, u.y, 4, 22, '#ff6a28', 'rgba(255,106,40,.3)', 800); }, i * 80); });
        later(function () { noteAt(300, -24, 'Fire Resistance + Greater Fire Protection', '#ffd0b0', 3000); }, 300);
        later(function () { noteAt(300, 236, 'Mage or druid: curses. Priest or paladin: magic', '#ffd0b0', 3000); }, 1800);
      },
      umslash: function () {
        var t = units[0], fr = units.filter(function (u) { return u.k !== 'tank' && Math.hypot(u.x - bs.x, u.y - bs.y) < 90; });
        castBar('INFERNAL SLASH', '#ff6a28', 1400); fxEvt('chan', null, { who: 'boss', dur: 1.4 });
        later(function () {
          go(E('path', { d: 'M ' + bs.x + ' ' + bs.y + ' L ' + (bs.x - 150) + ' ' + (bs.y + 190) + ' L ' + (bs.x + 150) + ' ' + (bs.y + 190) + ' Z', fill: 'rgba(255,106,40,.22)', stroke: '#ff6a28', 'stroke-width': 3 }), [{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 0 }], { duration: 1500 });
          fr.forEach(function (u) { pulseRing(u.x, u.y, 4, 24, '#ff6a28', 'rgba(255,106,40,.4)', 700); fxEvt('bighit', u); });
          noteAt(300, 20, '8,435 Fire, split by ' + Math.max(fr.length, 5) + '+ players', '#ffd0b0', 2600);
        }, 1400);
        later(function () { noteAt(300, 236, 'Hit: next Slash +50% for 20s', '#ff9a6a', 2600); }, 2800);
      },
      umrain: function () {
        castBar('RAIN OF CHAOS', '#ff8a2a', 1000);
        var sp = units.filter(function (u) { return u.k !== 'tank'; }).slice(0, 5);
        sp.forEach(function (u, i) { later(function () {
          var c = go(E('circle', { cx: u.x, cy: u.y, r: 34, fill: 'rgba(255,90,20,.28)', stroke: '#ff6a28', 'stroke-width': 2, 'stroke-dasharray': '4 4' }), [{ opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 1, offset: .9 }, { opacity: 0 }], { duration: 3600 });
          say(u, 'Moving out'); u.hx = u.tx; u.hy = u.ty; u.tx = u.x + (u.x < 300 ? -46 : 46); u.ty = u.y + 20; tween();
        }, 700 + i * 120); });
        later(function () { noteAt(300, 20, '422 Fire every 0.5s for 6s: walk out', '#ffd0b0', 2800); goHome(sp); }, 2600);
      },
      ummarks: function () {
        var c = units.filter(function (u) { return u.k !== 'tank' && u.k !== 'heal'; }), a = c[0], b = c[c.length - 1];
        castBar('MARKS OF THE LEGION', '#c86bff', 1200);
        later(function () {
          var ct = onUnit(a, 'text', { y: -18, 'text-anchor': 'middle', 'font-size': 14, fill: '#e0b0ff', stroke: '#000', 'stroke-width': 3, 'paint-order': 'stroke' }); ct.textContent = '\u2620';
          var cf = onUnit(b, 'text', { y: -18, 'text-anchor': 'middle', 'font-size': 14, fill: '#ffb070', stroke: '#000', 'stroke-width': 3, 'paint-order': 'stroke' }); cf.textContent = '\uD83D\uDD25';
          a.hx = a.tx; a.hy = a.ty; b.hx = b.tx; b.hy = b.ty;
          say(a, 'Doom! 5 yards out'); say(b, 'Chaos! To the corner');
          a.tx = a.x < 300 ? 40 : 560; a.ty = 250; b.tx = b.x < 300 ? 560 : 40; b.ty = 270; tween();
          later(function () { fxEvt('aura', a, { col: '#c86bff', dur: 3 }); noteAt(a.tx, a.ty - 30, 'Curse removal now', '#e0b0ff', 2600); }, 1400);
          later(function () { noteAt(b.tx, b.ty - 30, 'Dispel it', '#ffb070', 2600); }, 2200);
          later(function () { offUnit(ct); offUnit(cf); pulseRing(a.x, a.y, 4, 26, '#6bd08a', 'rgba(107,208,138,.3)', 800); }, 4200);
          later(function () {
            var p = [b.tx, b.ty]; pulseRing(p[0], p[1], 6, 50, '#ff6a28', 'rgba(255,106,40,.35)', 900);
            keepEl(mk('circle', { cx: p[0], cy: p[1], r: 30, fill: 'rgba(255,80,20,.35)', stroke: '#ff6a28', 'stroke-width': 2, 'stroke-dasharray': '4 4' }, PERS), 'pool');
            noteAt(p[0], p[1] - 40, 'Infernal spawns here (Hellfire 10 yd)', '#ffb070', 2800);
          }, 7000);
          later(function () { goHome([a, b]); }, 9800);
        }, 1200);
      },
      umimps: function () {
        castBar('NETHER TEAR', '#c86bff', 1200);
        later(function () { pulseRing(300, 20, 6, 60, '#c86bff', 'rgba(200,107,255,.3)', 1200); noteAt(300, -24, 'Portal: about 12 Fel Imps', '#e0b0ff', 2800); }, 1200);
        later(function () { noteAt(300, 236, 'AoE them next to the boss', '#ffd0b0', 2800); }, 3800);
        later(function () { [[200, 30], [300, 10], [400, 30]].forEach(function (p) { pulseRing(p[0], p[1], 6, 50, '#ff6a28', 'rgba(255,106,40,.3)', 700); }); noteAt(300, 70, 'Each imp blasts 10 yards when it dies', '#ff9a6a', 2800); }, 6200);
      },
      umguard: function () {
        var k = units.filter(function (u) { return u.k === 'range'; })[0];
        castBar('ENRAGED FELGUARD', '#b84dff', 1000);
        later(function () { say(k, 'Kiting it'); k.hx = k.tx; k.hy = k.ty; k.tx = 520; k.ty = 230; tween(); noteAt(300, 20, 'Nobody tanks it. One ranged kites', '#e0b0ff', 3000); }, 1000);
        later(function () { noteAt(300, 236, 'Others stun and kill it. It heals itself', '#e0b0ff', 3000); }, 4200);
        later(function () { goHome([k]); }, 8200);
      },
      umhunt: function () {
        castBar('FEL INFUSION', '#4dd0a0', 1000);
        later(function () { go(E('line', { x1: bs.x, y1: bs.y, x2: 300, y2: 40, stroke: '#4dd0a0', 'stroke-width': 3, 'stroke-dasharray': '5 5' }), [{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 0 }], { duration: 6000 }); noteAt(300, 20, 'Four Felhunters linked to him', '#c9f2d2', 3000); }, 900);
        later(function () { noteAt(300, 236, 'Pull them together and AoE', '#c9f2d2', 3000); }, 4200);
      },
      umcave: function () {
        castBar('CAVE IN', '#c8a070', 4000);
        later(function () { units.forEach(function (u) { fxEvt('stun', u, { dur: 2 }); pulseRing(u.x, u.y, 4, 24, '#c8a070', 'rgba(200,160,112,.3)', 700); }); noteAt(300, 20, 'Everyone stunned 2s: pre-heal', '#ffe0b0', 2800); }, 4000);
        later(function () { noteAt(300, 236, 'Berserk at about 8:30: keep the pace', '#ff9a6a', 3000); }, 6400);
      },

      /* ---------- Sonya Darkhallow (tank north of her, raid south) ---------- */
      setup: function () {
        units.forEach(function (u, i) { later(function () { pulseRing(u.x, u.y, 4, 22, '#9b7bff', 'rgba(155,123,255,.3)', 800); }, i * 90); });
        later(function () { noteAt(300, -24, 'Shadow Protection + Concentration Aura', '#e0d4ff', 3000); }, 300);
        later(function () {
          var t = units[activeT], dx = t.x - bs.x, dy = t.y - bs.y, L = Math.hypot(dx, dy) || 1; t.hx = t.tx; t.hy = t.ty;
          fxEvt('bighit', t); pulseRing(t.x, t.y, 6, 30, '#ffb347', 'rgba(255,179,71,.3)', 700); t.tx = t.x + dx / L * 44; t.ty = t.y + dy / L * 44; tween();
          noteAt(300, 236, 'Kick knocks the tank back: keep her off walls', '#ffd9a0', 2800);
          later(function () { goHome([t]); }, 2400);
        }, 2600);
      },
      sstrike: function () {
        var t = units[activeT], t2 = units[1 - activeT], a0 = units[0].a * Math.PI / 180, r0 = units[0].r;
        castBar('SHADOW STRIKE', '#9b7bff', 500);
        later(function () {
          fxEvt('bighit', t);
          go(E('line', { x1: bs.x, y1: bs.y, x2: t.x, y2: t.y, stroke: '#b9a2ff', 'stroke-width': 5 }), [{ opacity: 1 }, { opacity: 0 }], { duration: 500 });
          pulseRing(t.x, t.y, 6, 34, '#9b7bff', 'rgba(155,123,255,.35)', 700);
          rise(tx(t.x + 90, t.y + 4, '~1,700 + bleed', '#e0d4ff'), 2000);
        }, 500);
        later(function () { var dx = t.x - bs.x, dy = t.y - bs.y, L = Math.hypot(dx, dy) || 1; pulseRing(t.x, t.y, 6, 30, '#ffb347', 'rgba(255,179,71,.3)', 700); t.tx = t.x + dx / L * 44; t.ty = t.y + dy / L * 44; tween(); }, 1100);
        later(function () { noteAt(t.x + 120, t.y + 6, '-95% armor, -25% speed', '#e0d4ff', 2600); }, 1900);
        later(function () {
          var ox = t2.tx, oy = t2.ty; t2.tx = bs.x + Math.cos(a0) * r0; t2.ty = bs.y + Math.sin(a0) * r0; t.tx = ox; t.ty = oy; activeT = 1 - activeT; tween();
          say(t2, 'Taunting!'); pulseRing(t2.x, t2.y, 6, 36, '#ffd36a', 'rgba(255,211,106,.2)', 900);
          later(function () { noteAt(ox - 20, oy - 28, 'Wait for the debuff to drop', '#e0d4ff', 2600); }, 1200);
        }, 2800);
      },
      fan: function () {
        pulseRing(bs.x, bs.y, 30, 6, '#c8c8d8', 'none', 400); fxEvt('blink', null, { ids: ['boss'], dur: 0.45 });
        later(function () { pulseRing(bs.x, bs.y, 6, 30, '#c8c8d8', 'rgba(200,200,216,.3)', 400); castBar('FAN OF KNIVES', '#c8c8d8', 700); }, 450);
        later(function () {
          for (var k = 0; k < 20; k++) { var a = k * Math.PI / 10, cx = Math.cos(a), cy = Math.sin(a);
            go(E('line', { x1: bs.x + cx * 30, y1: bs.y + cy * 30, x2: bs.x + cx * 42, y2: bs.y + cy * 42, stroke: '#e6e6f0', 'stroke-width': 2.5, 'stroke-linecap': 'round' }), [{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + cx * 200 + 'px,' + cy * 200 + 'px)', opacity: 0 }], { duration: 800 }); }
          units.forEach(function (u) { later(function () { pulseRing(u.x, u.y, 4, 22, '#e6e6f0', 'rgba(230,230,240,.3)', 600); }, 250); }); fxEvt('spin', null, { x: bs.x, y: bs.y });
          noteAt(300, 20, '~2,100 to everyone nearby', '#e6e6f0', 2200);
        }, 1150);
        [0, 1, 2, 3].forEach(function (k) { later(function () { units.forEach(function (u) { pulseRing(u.x, u.y, 3, 16, '#ff5a5a', 'rgba(255,90,90,.25)', 500); }); }, 3200 + k * 1000); });
        later(function () { noteAt(300, 20, 'Bleed: ~1,050 every 3s for 15s', '#ffc0c0', 3200); }, 3400);
      },
      shadows: function () {
        castBar('ENVELOPING SHADOWS', '#7a5cff', 3000); fxEvt('chan', null, { who: 'boss', dur: 3 });
        var rs = units.filter(function (u) { return u.k === 'range'; }), spots = [[82, 168], [518, 168], [488, 262]];
        later(function () { rs.forEach(function (u, i) { u.hx = u.tx; u.hy = u.ty; u.tx = spots[i][0]; u.ty = spots[i][1]; }); tween(); if (rs[0]) say(rs[0], 'Baiting at the wall'); }, 600);
        later(function () {
          go(E('rect', { x: -20, y: -90, width: 640, height: 480, fill: '#14082c' }), [{ opacity: 0 }, { opacity: .38, offset: .06 }, { opacity: .38, offset: .94 }, { opacity: 0 }], { duration: 8600 }); fxEvt('dark', null, { dur: 8.6 });
          [0, 1, 2, 3, 4].forEach(function (k) { later(function () { units.forEach(function (u) { pulseRing(u.x, u.y, 3, 18, '#9b7bff', 'rgba(155,123,255,.3)', 600); }); }, k * 1500); });
          noteAt(300, 20, 'Deepening Shadows: ~140 a second on everyone', '#e0d4ff', 3200);
        }, 3000);
        rs.forEach(function (u, i) { later(function () {
          var p = spots[i], ox = p[0] < 300 ? -18 : 18, fig = tx(p[0] + ox, p[1] + 5, '\uD83D\uDDE1\uFE0F', '#fff'); fxEvt('ambush', u, { x: p[0], y: p[1] });
          go(fig, [{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 0 }], { duration: 900 });
          later(function () {
            pulseRing(p[0], p[1], 6, 36, '#9b7bff', 'rgba(155,123,255,.4)', 800); fxEvt('shock', null, { x: p[0], y: p[1], col: '#9b7bff', r: 40 });
            keepEl(mk('circle', { cx: p[0], cy: p[1], r: 26, fill: 'rgba(60,20,110,.6)', stroke: '#9b7bff', 'stroke-width': 2, 'stroke-dasharray': '4 4' }, PERS), 'spool');
            var dx = 300 - p[0], dy = 150 - p[1], L = Math.hypot(dx, dy) || 1; u.tx = p[0] + dx / L * 44; u.ty = p[1] + dy / L * 44; tween();
            rise(tx(u.tx, u.ty - 22, '~2,950 + knockback', '#e0d4ff'), 1800);
          }, 400);
        }, 4300 + i * 1900); });
        later(function () { noteAt(300, 20, 'Pools stay at the wall, out of the way', '#e0d4ff', 2600); }, 9900);
        later(function () { goHome(rs); }, 11200);
      },
      raven: function () {
        var e1 = mobs.eff1, e2 = mobs.eff2, P = (b.pillars || [])[2] || [170, 232, 18], u = units[7] || tgt(), run = true;
        var mx = (e1.x + e2.x) / 2, my = (e1.y + e2.y) / 2, vx = P[0] - mx, vy = P[1] - my, VL = Math.hypot(vx, vy) || 1, hx = P[0] + vx / VL * 33, hy = P[1] + vy / VL * 33;
        var mkR = onUnit(u, 'text', { y: -17, 'text-anchor': 'middle', 'font-size': 14 }); mkR.textContent = '\uD83D\uDC26';
        var bm = [e1, e2].map(function () { return E('line', { stroke: '#d65cff', 'stroke-width': 3, opacity: .9, 'data-beam': '34,24' }); });
        function clip(e) {   /* where the beam from effigy e towards the player first meets the pillar, if it does */
          var dx = u.x - e.x, dy = u.y - e.y, fx = e.x - P[0], fy = e.y - P[1], A = dx * dx + dy * dy, B = 2 * (fx * dx + fy * dy), C = fx * fx + fy * fy - P[2] * P[2], D = B * B - 4 * A * C;
          if (D < 0 || !A) return null; var t = (-B - Math.sqrt(D)) / (2 * A); return t > 0 && t < 1 ? [e.x + dx * t, e.y + dy * t] : null;
        }
        (function lp() {
          if (!run) return; var blocked = 0;
          [e1, e2].forEach(function (e, j) { var c = clip(e), L = bm[j]; if (c) blocked++; L.setAttribute('x1', e.x); L.setAttribute('y1', e.y); L.setAttribute('x2', c ? c[0] : u.x); L.setAttribute('y2', c ? c[1] : u.y); L.setAttribute('stroke', c ? '#7d8aa0' : '#d65cff'); });
          requestAnimationFrame(lp);
        })();
        stoppers.push(function () { run = false; });
        later(function () { say(u, 'Raven on me! Pillar'); }, 200); fxEvt('aura', u, { col: '#d65cff', dur: 5.8 });
        u.hx = u.tx; u.hy = u.ty;
        later(function () { u.tx = hx; u.ty = hy; tween(); }, 1100);
        later(function () { noteAt(300, -24, 'Behind a pillar: line of sight broken', '#c9f2d2', 3000); }, 2300);
        later(function () { run = false; bm.forEach(function (l) { if (l.parentNode) l.parentNode.removeChild(l); }); offUnit(mkR); goHome([u]); }, 6000);
      },
      trap: function () {
        var u = units.filter(function (q) { return q.k === 'heal'; })[1] || tgt();
        var c = onUnit(u, 'circle', { r: 20, fill: 'rgba(126,224,255,.18)', stroke: '#7ee0ff', 'stroke-width': 2.5, 'stroke-dasharray': '5 4' });
        pulseRing(u.x, u.y, 6, 30, '#7ee0ff', 'none', 700); fxEvt('aura', u, { col: '#7ee0ff', dur: 3.4 });
        noteAt(u.x, u.y - 28, 'Trap of Night: rooted 6s', '#bfefff', 3000);
        later(function () { offUnit(c); }, 3400);
      },
      avatar: function () {
        var av = mobs.avatar;
        var st = tx(bs.x + 36, bs.y - 22, '\uD83D\uDCAB', '#fff'); go(st, [{ opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 1, offset: .85 }, { opacity: 0 }], { duration: 3600 });
        noteAt(bs.x - 110, bs.y - 6, 'Stunned 5s', '#e0d4ff', 3000); fxEvt('stun', null, { dur: 3.6 });
        later(function () { if (av) { pulseRing(av.x, av.y, 10, 60, '#b84dff', 'rgba(184,77,255,.25)', 900); } say(units[1], 'Got the Avatar!'); }, 400);
        later(function () {
          units.filter(function (u) { return u.k === 'melee'; }).forEach(function (u, i) { later(function () { pulseRing(u.x, u.y, 4, 24, '#ffb347', 'rgba(255,179,71,.35)', 700); if (av) fxEvt('shock', null, { x: av.x + (u.x - av.x) * .4, y: av.y + (u.y - av.y) * .4, col: '#ffb347', r: 34 }); }, i * 250); });
          if (av) noteAt(av.x + 110, av.y + 5, 'Melee, Sappers, cooldowns', '#ffd9a0', 2800);
        }, 1400);
        later(function () { ['sp1', 'sp2'].forEach(function (id) { var m = mobs[id]; if (m && m.vis) noteAt(m.x, m.y - 22, 'Spirit: don\'t attack', '#c9d2e0', 2600); }); }, 2200);
        var n = 2;
        [0, 1, 2, 3, 4].forEach(function (k) { later(function () {
          if (!av) return;
          var near = units.slice().sort(function (p, q) { return Math.hypot(p.x - av.x, p.y - av.y) - Math.hypot(q.x - av.x, q.y - av.y); });
          for (var j = 0; j < n; j++) (function (u, j) {
            var o = E('circle', { cx: av.x, cy: av.y, r: 5.5, fill: '#b84dff', stroke: '#f0d6ff', 'stroke-width': 1.5, 'data-ball': av.x + ',' + av.y + ',34,4,#c070ff' });
            go(o, [{ transform: 'translate(0,0)' }, { transform: 'translate(' + (u.x - av.x) + 'px,' + (u.y - av.y) + 'px)' }], { duration: 600, delay: j * 60 });
            later(function () { pulseRing(u.x, u.y, 3, 16, '#b84dff', 'rgba(184,77,255,.3)', 500); }, 600 + j * 60);
          })(near[j % near.length], j);
          n = Math.min(19, n + 2);
        }, 3000 + k * 1500); });
        later(function () { noteAt(300, -24, 'Shadow Spheres: nearest player, 2 at first, up to 19', '#e0ccff', 3600); }, 3300);
      },
      assimilate: function () {
        var av = mobs.avatar;
        if (av && av.vis) {
          later(function () { pulseRing(av.x, av.y, 8, 40, '#ff5a5a', 'rgba(255,90,90,.3)', 700); noteAt(av.x + 40, av.y - 40, 'Avatar dead', '#ffd0cb', 1800); }, 300);
          later(function () { fxEvt('blink', null, { ids: ['avatar'], dur: 1.2 }); av.tx = bs.x; av.ty = bs.y; tween(); }, 1000);
          later(function () { av.g.style.opacity = 0; av.vis = 0; pulseRing(bs.x, bs.y, 8, 50, '#b84dff', 'rgba(184,77,255,.35)', 800); }, 1950);
        }
        later(function () { SH.style.opacity = 0; SHT.style.opacity = 0; noteAt(bs.x - 125, bs.y, 'Assimilate: shield gone', '#e0d4ff', 2400); }, 2100);
        later(function () {
          units.forEach(function (u) { var a = u.a * Math.PI / 180; u.tx = bs.x + Math.cos(a) * u.r; u.ty = bs.y + Math.sin(a) * u.r; }); tween();
        }, 2600);
        later(function () {
          var dps = units.filter(function (u) { return u.k === 'melee' || u.k === 'range'; });
          [0, 1, 2, 3].forEach(function (k) { later(function () { dps.forEach(function (u) { go(E('line', { x1: u.x, y1: u.y, x2: bs.x, y2: bs.y, stroke: u.k === 'range' ? '#c39bff' : '#ffb3a0', 'stroke-width': 2, 'data-beam': '24,36' }), [{ opacity: .9 }, { opacity: 0 }], { duration: 500 }); }); pulseRing(bs.x, bs.y, 10, 34, '#fff', 'none', 500); }, k * 700); });
          var pg = document.getElementById('prog');
          if (pg) for (var p = 19; p >= 0; p--) (function (p) { later(function () { pg.querySelector('b').style.width = p + '%'; pg.querySelector('em').textContent = p + '%'; }, (19 - p) * 150); })(p);
          later(function () { noteAt(300, 20, 'Burn the last 20%', '#6bd08a', 2600); }, 300);
        }, 3600);
      }
    };
    function okXY(x, y) { return b.inside ? b.inside(x, y) : (x > -10 && x < 610 && y > -80 && y < 380); }
    function spreadOut(cs, D) {
      var fixed = units.filter(function (q) { return cs.indexOf(q) < 0; }).map(function (q) { return [q.tx, q.ty]; });
      cs.forEach(function (u) {
        var a0 = Math.atan2(u.ty - bs.y, u.tx - bs.x), r0 = Math.hypot(u.tx - bs.x, u.ty - bs.y), best = null, das = [0, .25, -.25, .5, -.5, .8, -.8, 1.1, -1.1];
        for (var dr = 26; dr <= 150 && !best; dr += 8) for (var j = 0; j < das.length; j++) {
          var a = a0 + das[j], x = bs.x + Math.cos(a) * (r0 + dr * (j ? .6 : 1)), y = bs.y + Math.sin(a) * (r0 + dr * (j ? .6 : 1));
          if (!okXY(x, y)) continue;
          if (fixed.some(function (p) { return Math.hypot(p[0] - x, p[1] - y) < D; })) continue;
          best = [x, y]; break;
        }
        if (!best) { best = [u.tx, u.ty]; }
        u.tx = best[0]; u.ty = best[1]; fixed.push(best);
      });
      tween();
    }
    /* Coiled Gallows cocoon on one player, broken out by the raid */
    function cocoon(u) {
      var x = u.x, y = u.y + 2;
      say(u, 'Webbed! Free me!'); fxEvt('cocoon', u);
      go(E('circle', { cx: x, cy: y, r: 22, fill: 'rgba(235,235,235,.35)', stroke: '#e6eef2', 'stroke-width': 2.5 }), [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1)', offset: .1 }, { opacity: 1, offset: .9 }, { opacity: 0 }], { duration: 3400 });
      [0, 60, 120].forEach(function (d) { var r = d * Math.PI / 180, dx = Math.cos(r) * 22, dy = Math.sin(r) * 22;
        go(E('line', { x1: x - dx, y1: y - dy, x2: x + dx, y2: y + dy, stroke: '#e6eef2', 'stroke-width': 1.5 }), [{ opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 1, offset: .9 }, { opacity: 0 }], { duration: 3400 }); });
      later(function () {
        units.filter(function (q) { return q !== u && q.k !== 'tank' && q.k !== 'heal'; }).slice(0, 4).forEach(function (q, i) { later(function () {
          go(E('line', { x1: q.x, y1: q.y, x2: x, y2: y, stroke: '#ffd36a', 'stroke-width': 2 }), [{ opacity: .9 }, { opacity: 0 }], { duration: 450 });
        }, i * 230); });
        sayRole('range', 'Breaking you out!', 0);
      }, 700);
      later(function () {
        pulseRing(x, y, 10, 34, '#fff', 'none', 700); rise(tx(x, y - 28, 'Free', '#e6eef2'), 1700); fxEvt('free', u);
        /* the web stays on the floor: walk around it */
        var w = E('g', {}); mk('circle', { cx: x, cy: y, r: 26, fill: 'rgba(235,235,235,.12)', stroke: '#cfd8dc', 'stroke-dasharray': '3 4' }, w);
        for (var k = 0; k < 4; k++) { var a = k * Math.PI / 4; mk('line', { x1: x - Math.cos(a) * 26, y1: y - Math.sin(a) * 26, x2: x + Math.cos(a) * 26, y2: y + Math.sin(a) * 26, stroke: '#cfd8dc', 'stroke-width': 1, opacity: .6 }, w); }
        rise(tx(x, y + 44, 'Web stays: walk around it', '#cfd8dc'), 2400);
      }, 3300);
    }
    /* Fixate: the runner circles Arrax through the melee; slowed Khalith chases on a dashed tether.
       o.switchAt: Fixate ends and jumps to someone new. o.slowDrop: the slow falls off and she catches the runner. */
    /* Khalith's Fixate, all fight. kiteU: whoever she is chasing right now. Steps marked keepFix carry the chase on
       (o.cont: no fresh start). In the fight Fixate lasts 20s and she recasts it at once (1s) on someone new, also as
       soon as Coiled Gallows has cocooned her target. The animation runs a shorter channel (FIXCH) that stands for 20s. */
    var kiteU = null, fixLeft = 0, fixCast = 0, FIXCH = 12000;
    function homeOf(q) { var a = q.a * Math.PI / 180; return [bs.tx + Math.cos(a) * q.r, bs.ty + Math.sin(a) * q.r]; }
    function khalithKite(o) {
      var k = mobs.khalith; if (!k || !k.vis) return;
      var R = 70, w = 2 * Math.PI / (o.lap || 8200), on = true, last = null, t = 0, caught = false, gallows = false, dropped = false, walkers = [], held = [];
      var u = (o.cont && kiteU) || units.filter(function (q) { return q.fixated; })[0] || tgt(), ang = Math.atan2(u.y - bs.y, u.x - bs.x), inside = false;
      kiteU = u; roleOn(u, 'run');
      function hold(q) { q.hold = true; if (held.indexOf(q) < 0) held.push(q); }
      var fxg = mk('g', {}, FX), teth = mk('line', { stroke: '#f08a3c', 'stroke-width': 3, 'stroke-dasharray': '7 5', 'stroke-linecap': 'round' }, fxg);
      var tgtR = mk('circle', { r: 18, fill: 'none', stroke: '#f08a3c', 'stroke-width': 2.5 }, fxg);
      var reach = mk('circle', { r: 24, fill: 'rgba(240,138,60,.10)', stroke: '#f08a3c', 'stroke-width': 1.5, 'stroke-dasharray': '3 4' }, fxg), gapShown = false, LAG = .82;
      var tl = mk('text', { 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 800, fill: '#ffc58f', stroke: '#000', 'stroke-width': 3, 'paint-order': 'stroke' }, fxg); tl.textContent = 'FIXATE';
      var path = mk('circle', { cx: bs.x, cy: bs.y, r: R, fill: 'none', stroke: '#f08a3c', 'stroke-width': 1.5, 'stroke-dasharray': '3 6', opacity: .55 }, fxg);
      var arw = mk('path', { d: 'M-6,-6 L6,0 L-6,6', fill: 'none', stroke: '#f08a3c', 'stroke-width': 2.5 }, fxg);
      /* the Fixate bar over Khalith: the channel drains (it stands for the 20s), or it fills for the 1s cast on a new target */
      var chg = mk('g', {}, fxg);
      var chT = mk('text', { 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#ffc58f', stroke: '#000', 'stroke-width': 3, 'paint-order': 'stroke', 'data-at': 'khalith' }, chg);
      var chB = mk('rect', { width: 110, height: 9, rx: 2, fill: '#10161e', stroke: '#000', 'data-at': 'khalith' }, chg);
      var chF = mk('rect', { width: 110, height: 9, rx: 2, fill: '#f08a3c' }, chg); chF.style.transformBox = 'fill-box'; chF.style.transformOrigin = 'left center';
      stoppers.push(function () { on = false; k.hold = false; held.forEach(function (q) { q.hold = false; }); fixCast = cast; });
      /* cast: ms left on the 1s Fixate cast. first: nobody is fixated yet, so nobody moves until it lands */
      var cast = 0, first = false, act = true;
      if (o.switchAt) fixLeft = fixLeft > 0 ? Math.min(fixLeft, o.switchAt) : o.switchAt;   /* never refill the bar */
      if (o.cont && fixCast > 0) { cast = fixCast; fixCast = 0; }
      else if (!(o.cont && fixLeft > 0)) { cast = 1000; first = true; act = false; }
      function startCast(msg) { cast = 1000; rise(tx(k.x, k.y - 70, msg || '20s up: recast at once', '#ffc58f'), 2000); }
      function endCast() {
        if (!first) {
          var old = u, cand = units.filter(function (q) { return q !== old && q.k !== 'tank' && q.k !== 'melee' && Math.hypot(q.x - k.x, q.y - k.y) > 90; });
          var nu = cand[Math.floor(Math.random() * cand.length)] || tgt();
          if (caught) {   /* the old target stays wrapped; once freed they walk back to their spot */
            later(function () { var hm = homeOf(old); walkers.push({ u: old, x: hm[0], y: hm[1] }); }, 3400);
            sayRole('melee', 'Slow is back on her!', 200);
          } else { var hm = homeOf(old); walkers.push({ u: old, x: hm[0], y: hm[1] }); say(old, 'Off me, back to my spot'); }
          roleOff(old); u = nu; kiteU = nu; roleOn(u, 'run'); ang = Math.atan2(u.y - bs.y, u.x - bs.x); inside = false;
        }
        say(u, first ? 'Fixated! Circling Arrax' : 'Fixated! My turn to circle');
        first = false; act = true; caught = false; gallows = false; dropped = false; fixLeft = FIXCH; hold(u);
        teth.style.opacity = 1; tl.style.opacity = 1;
      }
      if (o.slowDrop) later(function () { dropped = true; rise(tx(k.x, k.y - 30, 'SLOW DROPPED!', '#ff5a5a'), 2000); say(u, 'She is fast! Slow her!'); }, o.slowDrop);
      requestAnimationFrame(frame); hold(k); if (act) hold(u);
      function frame(ts) {
        if (!on) { if (fxg.parentNode) fxg.parentNode.removeChild(fxg); return; }
        if (last === null) last = ts; var dt = Math.min(48, ts - last); last = ts; t += dt;
        var vr = R * w;
        if (cast > 0) { cast -= dt; if (cast <= 0) { cast = 0; endCast(); } }
        else if (act && !dropped && !caught) { fixLeft -= dt; if (fixLeft <= 0) { fixLeft = 0; startCast(); } }
        if (act && !caught) {
          var cx = bs.x + Math.cos(ang) * R, cy = bs.y + Math.sin(ang) * R, d = Math.hypot(cx - u.x, cy - u.y);
          if (!inside && d > 4) { var sp = vr * 1.4 * dt; u.x += (cx - u.x) / d * Math.min(sp, d); u.y += (cy - u.y) / d * Math.min(sp, d); ang += w * dt * .35; }
          else { inside = true; ang += w * dt; u.x = bs.x + Math.cos(ang) * R; u.y = bs.y + Math.sin(ang) * R; }
          u.tx = u.x; u.ty = u.y;
        }
        walkers = walkers.filter(function (q) { var dx = q.x - q.u.x, dy = q.y - q.u.y, dd = Math.hypot(dx, dy); hold(q.u); if (dd < 2) { q.u.x = q.x; q.u.y = q.y; q.u.tx = q.x; q.u.ty = q.y; q.u.hold = false; return false; } var s = Math.min(dd, .07 * dt); q.u.x += dx / dd * s; q.u.y += dy / dd * s; q.u.tx = q.u.x; q.u.ty = q.u.y; return true; });
        /* slowed, she trails about 9 yards behind on the inside of the loop: always just out of reach */
        if (act && !caught && !dropped) {
          var ta = (inside ? ang : Math.atan2(u.y - bs.y, u.x - bs.x)) - LAG, px = bs.x + Math.cos(ta) * (R - 6), py = bs.y + Math.sin(ta) * (R - 6);
          var qx = px - k.x, qy = py - k.y, qd = Math.hypot(qx, qy), qs = vr * 1.25 * dt;
          if (qd > .5) { k.x += qx / qd * Math.min(qs, qd); k.y += qy / qd * Math.min(qs, qd); }
          if (!gapShown && inside && t > 2600) { gapShown = true; rise(tx((k.x + u.x) / 2, (k.y + u.y) / 2 + 20, 'Just out of her reach', '#6bd08a'), 2400); }
        } else if (act && !caught) {
          var kx = u.x - k.x, ky = u.y - k.y, kd = Math.hypot(kx, ky), ks = vr * 1.7 * dt;
          if (kd > 17) { var mv = Math.min(ks, kd - 16); k.x += kx / kd * mv; k.y += ky / kd * mv; kd -= mv; }   /* check again after moving, so slower screens still see the catch */
          if (kd <= 17) {
            caught = true; gallows = true; teth.style.opacity = 0; tl.style.opacity = 0; rolesOn('melee', 'attack');
            castBar('COILED GALLOWS', '#cfd8dc', 3000, k.x, k.y, 'khalith');
            later(function () { if (!on) return; cocoon(u); gallows = false; startCast('Cocooned: she recasts at once'); }, 3000);   /* cocooned: she recasts Fixate at once */
          }
        }
        reach.setAttribute('cx', k.x); reach.setAttribute('cy', k.y);
        k.tx = k.x; k.ty = k.y;
        units.forEach(function (m) { if (m.k === 'melee' && Math.hypot(m.x - k.x, m.y - k.y) < 34) say(m, 'Cleaving both!'); });
        var showT = act && !caught;
        teth.style.opacity = showT ? 1 : 0; tl.style.opacity = showT ? 1 : 0; tgtR.style.opacity = act ? 1 : 0; path.style.opacity = act ? .55 : 0;
        teth.setAttribute('x1', k.x); teth.setAttribute('y1', k.y); teth.setAttribute('x2', u.x); teth.setAttribute('y2', u.y);
        tgtR.setAttribute('cx', u.x); tgtR.setAttribute('cy', u.y);
        tl.setAttribute('x', (k.x + u.x) / 2); tl.setAttribute('y', (k.y + u.y) / 2 - 6);
        var aa = ang + .55, ax = bs.x + Math.cos(aa) * R, ay = bs.y + Math.sin(aa) * R;
        arw.setAttribute('transform', 'translate(' + ax + ' ' + ay + ') rotate(' + ((aa + Math.PI / 2) * 180 / Math.PI) + ')'); arw.style.opacity = inside && act && !caught ? .9 : 0;
        /* the bar: hidden while she casts Coiled Gallows */
        chg.style.opacity = gallows ? 0 : 1;
        var castOn = cast > 0;
        chT.textContent = castOn ? 'FIXATE  (1s cast)' : 'FIXATE  (20s)';
        chF.setAttribute('fill', castOn ? '#ffc58f' : '#f08a3c');
        chF.style.transform = 'scaleX(' + Math.max(0, Math.min(1, castOn ? 1 - cast / 1000 : fixLeft / FIXCH)).toFixed(3) + ')';
        chT.setAttribute('x', k.x); chT.setAttribute('y', k.y - 52);
        chB.setAttribute('x', k.x - 55); chB.setAttribute('y', k.y - 46); chF.setAttribute('x', k.x - 55); chF.setAttribute('y', k.y - 46);
        draw(); requestAnimationFrame(frame);
      }
    }


    var CALLS = {
      squall: [['range', 'Running out!', 2700], ['heal', 'Running out!', 2900], ['tank', 'Running out too!', 3100]],
      blizzard: [['heal', 'Group heal!', 900]],
      smash: [['heal', 'Group heal!', 1900], ['tank', 'Moving him to clean floor!', 3600]],
      pulse: [['heal', 'Raid heal incoming!', 1200]],
      expel: [['melee', 'Moving with the boss!', 5000]],
      unstable: [['melee', 'Walking out of it!', 300], ['range', 'Walking out of it!', 500]],
      blight: [['heal', 'Cleansing the poison!', 3200]],
      flame: [['range', 'Fire Totem first!', 300]],
      earth: [['range', 'Totem, not the adds!', 900]],
      resurge: [['melee', 'Cooldowns!', 2300], ['range', 'Cooldowns!', 2400], ['heal', 'Cooldowns!', 2500]],
      flood: [['heal', 'Topping everyone up!', 300]]
    };
    Object.keys(CALLS).forEach(function (k) {
      var f = F[k]; if (!f) return;
      F[k] = function () { f(); CALLS[k].forEach(function (c) { sayRole(c[0], c[1], c[2]); }); };
    });
    /* generic ability fx driven by data (used by Hyjal): spec kinds ring, raid, tank, marks, pool, cone, adds, pull, line, fear, txt */
    function gen(s) {
      return function fxrun() {
        if (s.cast && s.k === 'cyc' && !s.go) { specCast(s.t, s.cast, '#e8c15a', false); later(function () { s.go = 1; fxrun(); s.go = 0; }, s.cast); return; }
        var tg = [];
        function fire(list) { tg = list || tg; (s.sy || []).forEach(function (y) { var who = y[0], ms = y[2] || 0;
          if (who === 'mark') tg.slice(0, 1).forEach(function (u, i) { later(function () { say(u, y[1]); }, ms + i * 150); });
          else if (who === 'mark1') later(function () { say(tg[0] || roleUnit('range'), y[1]); }, ms);
          else sayRole(who, y[1], ms); }); }
        var col = s.col || '#ffd36a', k = s.k, R6 = (s.r || 0) * 6, RED2 = '#ff5a5a', GRN = '#6bd08a';
        if (s.cast && s.k !== 'cyc') specCast(s.t, s.cast, s.chan ? '#ffb060' : '#e8c15a', s.chan);
        function flash(x, y, r, c, ms) { go(E('circle', { cx: x, cy: y, r: r, fill: c, stroke: 'none' }), [{ opacity: .45 }, { opacity: .3, offset: .5 }, { opacity: 0 }], { duration: ms || 1800 }); }
        function lbl(x, y, t) { if (t && !(s.cast && t.indexOf(s.t) === 0)) rise(tx(x, y, t, col), 1900); }
        function verdict(list) {
          if (!s.chk) return;
          var ok = s.ok || ['tank'], bad = list.filter(function (u) { return ok.indexOf(u.k) < 0; });
          bad.forEach(function (u) { pulseRing(u.x, u.y, 4, 28, RED2, 'rgba(255,90,90,.35)', 1300); rise(tx(u.x, u.y - 16, '✖', RED2), 1900); });
          later(function () { rise(tx(bs.x, bs.y - 84, bad.length ? 'FAIL: ' + bad.length + ' hit' : (s.okt || 'Clean'), bad.length ? RED2 : GRN), 2600); }, 350);
        }
        function inR(x, y, r) { return units.filter(function (u) { return Math.hypot(u.x - x, u.y - y) <= r; }); }
        if (k === 'ring') { pulseRing(bs.x, bs.y, 14, R6, col, 'none', 1000); flash(bs.x, bs.y, R6, col); lbl(bs.x, bs.y - 40, s.t); verdict(inR(bs.x, bs.y, R6)); if (s.swap) later(function () { swapTanks(true); }, 1000); }
        else if (k === 'raid') { pulseRing(bs.x, bs.y, 20, 230, col, 'none', 1100); units.forEach(function (u) { pulseRing(u.x, u.y, 4, 22, col, 'none', 900); }); lbl(bs.x, bs.y - 40, s.t); }
        else if (k === 'tank') { var t = units[activeT]; pulseRing(t.x, t.y, 6, 36, col, col + '55', 700); lbl(t.x + 30, t.y - 16, s.t); if (s.swap) later(function () { swapTanks(true); }, 1100); }
        else if (k === 'marks') { var mk2 = pickN(s.n || 3); fire(mk2); mk2.forEach(function (u, i) { later(function () { pulseRing(u.x, u.y, 4, 30, col, 'none', 800); lbl(u.x, u.y - 24, s.t); if (s.r) later(function () { pulseRing(u.x, u.y, 8, R6, col, col + '33', 900); flash(u.x, u.y, R6, col, 1200); }, 1300); }, i * 250); });
          if (s.chk) later(function () { var hit = units.filter(function (u) { return mk2.indexOf(u) < 0 && mk2.some(function (m) { return Math.hypot(u.x - m.x, u.y - m.y) <= R6; }); }); verdict(hit); }, 1500); }
        else if (k === 'pool') { var ps;
          if (s.at) ps = s.at.map(function (q) { return { x: q[0], y: q[1] }; });
          else if (s.front) { var ftk = units[activeT], fa = Math.atan2(ftk.y - bs.y, ftk.x - bs.x), fn = s.n || 2; ps = []; for (var fi = 0; fi < fn; fi++) { var fan = fa + (fi - (fn - 1) / 2) * .55, fd = 62 + fi * 10; ps.push({ x: bs.x + Math.cos(fan) * fd, y: bs.y + Math.sin(fan) * fd }); } }
          else ps = pickN(s.n || 3);
          fire(s.at || s.front ? pickN(1) : ps); ps.forEach(function (u, i) { later(function () { if (s.keep) { var pc = mk('circle', { cx: u.x, cy: u.y, r: R6 || 24, fill: col + '40', stroke: col, 'stroke-width': 2, 'stroke-dasharray': '4 4' }, PERS); keepEl(pc, 'pool'); } flash(u.x, u.y, R6 || 24, col, 4200); pulseRing(u.x, u.y, 6, R6 || 24, col, 'none', 700); if (!i) lbl(u.x, u.y - 30, s.t); }, i * 250); });
          if (s.chk) { var hit2 = []; units.forEach(function (u) { if (ps.some(function (m) { return Math.hypot(u.x - m.x, u.y - m.y) <= (R6 || 24); })) hit2.push(u); }); verdict(hit2); } }
        else if (k === 'cone') { var tk = units[activeT], a = Math.atan2(tk.y - bs.y, tk.x - bs.x), L = (s.L || 22) * 6, w = .5;
          var pts = bs.x + ',' + bs.y + ' ' + (bs.x + Math.cos(a - w) * L) + ',' + (bs.y + Math.sin(a - w) * L) + ' ' + (bs.x + Math.cos(a + w) * L) + ',' + (bs.y + Math.sin(a + w) * L);
          go(E('polygon', { points: pts, fill: col, 'fill-opacity': .4, stroke: col, 'stroke-width': 2 }), [{ opacity: 0 }, { opacity: 1, offset: .25 }, { opacity: 0 }], { duration: 1400 }); lbl(bs.x, bs.y - 40, s.t);
          s.chk = true; verdict(units.filter(function (u) { var d = Math.hypot(u.x - bs.x, u.y - bs.y), an = Math.atan2(u.y - bs.y, u.x - bs.x), df = Math.abs(Math.atan2(Math.sin(an - a), Math.cos(an - a))); return d <= L && df <= w; })); }
        else if (k === 'adds') { var n = s.n || 3; for (var i = 0; i < n; i++) (function (i) { var an = s.dir != null ? (s.dir + (i - (n - 1) / 2) * 16) * Math.PI / 180 : (i / n) * 6.28 + .6, x = bs.x + Math.cos(an) * (s.D || 190), y = bs.y + Math.sin(an) * (s.D ? s.D : 130);
          var e = s.ic ? E('g', {}) : E('text', { x: x, y: y + 7, 'text-anchor': 'middle', 'font-size': 22 });
          if (s.ic) { mk('circle', { cx: x, cy: y, r: 15, fill: '#16301c', stroke: '#8fd36a', 'stroke-width': 2 }, e); var t0 = mk('text', { x: x, y: y + 7, 'text-anchor': 'middle', 'font-size': 20 }, e); t0.textContent = s.e || '👾'; mk('image', { href: 'https://wow.zamimg.com/images/wow/icons/medium/' + s.ic + '.jpg', x: x - 13, y: y - 13, width: 26, height: 26, onerror: 'this.remove()' }, e); } else e.textContent = s.e || '👾';
          go(e, [{ transform: 'translate(0,0)', opacity: 0 }, { transform: 'translate(0,0)', opacity: 1, offset: .15 }, { transform: 'translate(' + (bs.x - x) * .8 + 'px,' + (bs.y - y) * .8 + 'px)', opacity: 1, offset: .8 }, { transform: 'translate(' + (bs.x - x) * .8 + 'px,' + (bs.y - y) * .8 + 'px)', opacity: 0 }], { duration: 2800, delay: i * 200 }); })(i); lbl(bs.x, bs.y - 40, s.t); }
        else if (k === 'runout') {
          /* marked players walk out (one direction or straight away), it goes off there, then they walk back */
          var ro = pickN(s.n || 3); fire(ro); var RR = R6 || 30;
          ro.forEach(function (u, i) {
            var an = s.dir != null ? (s.dir + (i - (ro.length - 1) / 2) * (s.fan || 20)) * Math.PI / 180 : Math.atan2(u.y - bs.y, u.x - bs.x) + (i - (ro.length - 1) / 2) * .42, D = s.D || 200;
            var dx = Math.max(-5, Math.min(605, bs.x + Math.cos(an) * D)), dy = Math.max(-70, Math.min(370, bs.y + Math.sin(an) * D));
            later(function () {
              pulseRing(u.x, u.y, 4, 28, col, 'none', 700);
              var tok = E('g', {}); mk('circle', { cx: u.x, cy: u.y, r: 13, fill: (RC[u.k] || '#888'), stroke: col, 'stroke-width': 3 }, tok);
              var tt = mk('text', { x: u.x, y: u.y + 5, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 800, fill: '#fff' }, tok); tt.textContent = '!';
              var mv = [{ transform: 'translate(0px,0px)' }, { transform: 'translate(' + (dx - u.x) + 'px,' + (dy - u.y) + 'px)', offset: .4 }, { transform: 'translate(' + (dx - u.x) + 'px,' + (dy - u.y) + 'px)', offset: .7 }, { transform: s.back === false ? 'translate(' + (dx - u.x) + 'px,' + (dy - u.y) + 'px)' : 'translate(0px,0px)', opacity: s.back === false ? 0 : 1 }];
              tok.animate(mv, { duration: reduce ? 1 : 4200, fill: 'both', easing: 'ease-in-out' }); later(function () { if (tok.parentNode) tok.parentNode.removeChild(tok); }, 4300);
              later(function () {
                pulseRing(dx, dy, 8, RR, col, col + '40', 900); flash(dx, dy, RR, col, 1600);
                if (s.keep) keepEl(mk('circle', { cx: dx, cy: dy, r: s.keepR || RR, fill: col + '40', stroke: col, 'stroke-width': 2, 'stroke-dasharray': '4 4' }, PERS), 'pool');
                if (s.disp) { var hl = units.filter(function (q) { return q.k === 'heal'; })[0]; if (hl) go(E('line', { x1: hl.x, y1: hl.y, x2: dx, y2: dy, stroke: '#8fd3ff', 'stroke-width': 3 }), [{ opacity: 1 }, { opacity: 0 }], { duration: 700 }); }
                if (!i) lbl(dx, dy - RR - 8 < -60 ? dy + RR + 18 : dy - RR - 8, s.t2 || 'Clear of the raid');
              }, reduce ? 0 : 1750);
            }, i * 200);
          });
          lbl(bs.x, bs.y - 44, s.t);
        }
        else if (k === 'knock') {
          var kt = units[activeT], ka = Math.atan2(kt.y - bs.y, kt.x - bs.x), kx = kt.x, ky = kt.y;
          pulseRing(kt.x, kt.y, 6, 30, col, col + '44', 700); lbl(kt.x, kt.y - 30, s.t);
          kt.tx = kt.x + Math.cos(ka) * 95; kt.ty = kt.y + Math.sin(ka) * 95; tween(); say(kt, 'Knocked back!');
          var ot = units[1 - activeT]; later(function () { say(ot, 'Taunting!'); pulseRing(ot.x, ot.y, 6, 30, '#8fd3ff', 'none', 700); }, 600);
          later(function () { kt.tx = kx; kt.ty = ky; tween(); say(kt, 'Back! Taunting!'); }, 2600);
        }
        else if (k === 'charge') {
          var ct = tgt(), cx0 = bs.x, cy0 = bs.y, cdx = ct.x - bs.x, cdy = ct.y - bs.y, cd = Math.hypot(cdx, cdy) || 1;
          say(ct, 'He is charging me!'); bossMove(cx0, cy0, ct.x - cdx / cd * 20, ct.y - cdy / cd * 20, s.t);
          later(function () { bs.tx = ct.x - cdx / cd * 20; bs.ty = ct.y - cdy / cd * 20; tween(); }, 500);
          later(function () { pulseRing(bs.tx, bs.ty, 10, R6 || 60, col, col + '33', 900); flash(bs.tx, bs.ty, R6 || 60, col, 1200);
            var ch = units.filter(function (q) { return q !== ct && Math.hypot(q.x - bs.tx, q.y - bs.ty) < (R6 || 60); }); if (s.chk) verdict(ch); }, 1500);
          later(function () { bs.tx = cx0; bs.ty = cy0; tween(); }, 3300);
        }
        else if (k === 'pull') { for (var j = 0; j < 3; j++) (function (j) { later(function () { go(E('circle', { cx: bs.x, cy: bs.y, r: R6, fill: 'none', stroke: col, 'stroke-width': 3 }), [{ transform: 'scale(1)', opacity: .8 }, { transform: 'scale(.12)', opacity: 0 }], { duration: 1500 }); }, j * 450); })(j); lbl(bs.x, bs.y - 40, s.t); }
        else if (k === 'line') { var lp = pickN(s.n || 1); fire(lp); lp.forEach(function (u, i) { later(function () { var pl = E('polyline', { points: zig(bs.x, bs.y, u.x, u.y), fill: 'none', stroke: col, 'stroke-width': 3 }); go(pl, [{ opacity: 1 }, { opacity: 0 }], { duration: 700 }); pulseRing(u.x, u.y, 4, 26, col, 'none', 600); }, i * 350); }); lbl(bs.x, bs.y - 40, s.t); }
        else if (k === 'fear') { nonTank().forEach(function (u) { pulseRing(u.x, u.y, 4, 24, col, 'none', 800); }); lbl(bs.x, bs.y - 40, s.t); }
        else if (k === 'drop') {
          var dpk = pickN(s.n || 2), sBase = nPersist('star'); fire(dpk);
          dpk.forEach(function (u, i) {
            var si = sBase + i, sa = [150, 120, 90, 60, 30, 0, -30, -60][si % 8] * Math.PI / 180, sR = 196, sx = (b.gabs ? BX : bs.x) + Math.cos(sa) * sR, sy2 = (b.gabs ? BY : bs.y) + Math.sin(sa) * sR, t0 = i * 3100;
            later(function () {
              pulseRing(u.x, u.y, 4, 30, col, 'none', 800); lbl(u.x, u.y - 24, s.t);
              var tok = E('circle', { cx: u.x, cy: u.y, r: 16, fill: col + '55', stroke: col, 'stroke-width': 3 });
              tok.animate([{ transform: 'translate(0px,0px)' }, { transform: 'translate(' + (sx - u.x) + 'px,' + (sy2 - u.y) + 'px)' }], { duration: reduce ? 1 : 1300, delay: reduce ? 0 : 300, fill: 'both', easing: 'ease-in-out' });
              later(function () {
                var hl = units.filter(function (q) { return q.k === 'heal'; })[0];
                if (hl) { var bm = E('line', { x1: hl.x, y1: hl.y, x2: sx, y2: sy2, stroke: '#8fd3ff', 'stroke-width': 3 }); go(bm, [{ opacity: 1 }, { opacity: 0 }], { duration: 700 }); }
                if (tok.parentNode) tok.parentNode.removeChild(tok);
                var st = keepEl(mk('g', {}, PERS), 'star'); mk('circle', { cx: sx, cy: sy2, r: 46, fill: col + '30', stroke: col, 'stroke-width': 2.5, 'stroke-dasharray': '6 5' }, st);
                if (s.vd) { mk('circle', { cx: sx, cy: sy2, r: 15, fill: '#120a24', stroke: col, 'stroke-width': 3 }, st); mk('circle', { cx: sx, cy: sy2, r: 7, fill: 'none', stroke: col, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, st); }
                else { var tt = mk('text', { x: sx, y: sy2 + 9, 'text-anchor': 'middle', 'font-size': 28, fill: col, stroke: '#000', 'stroke-width': 1 }, st); tt.textContent = '\u2605'; }
                st.style.transformBox = 'fill-box'; st.style.transformOrigin = 'center'; st.animate([{ transform: 'scale(.92)' }, { transform: 'scale(1.08)' }, { transform: 'scale(.92)' }], { duration: 1300, iterations: Infinity });
                lbl(sx, sy2 - 52, s.vd ? 'VOID: pulls you in' : 'STAR: stay away');
              }, 1800);
              if (!b.tl) later(function () { rotRaid(-34); lbl(bs.x, bs.y - 64, 'Raid slides counter-clockwise'); }, 2600);
            }, t0);
          });
        }
        else if (k === 'fall') {
          var cen = function (a) { if (!a.length) return [bs.x, bs.y + 100]; var sx2 = 0, sy3 = 0; a.forEach(function (q) { sx2 += q.x; sy3 += q.y; }); return [sx2 / a.length, sy3 / a.length]; };
          var cs = [cen(units.filter(function (q) { return q.k === 'melee'; })), cen(units.filter(function (q) { return q.k === 'range' || q.k === 'heal'; }))];
          cs.forEach(function (c) { go(E('circle', { cx: c[0], cy: c[1], r: 44, fill: 'rgba(255,255,255,.08)', stroke: '#fff', 'stroke-width': 2.5, 'stroke-dasharray': '6 5' }), [{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 2700 }); lbl(c[0], c[1] - 50, 'Starfall lands here'); });
          fire();
          if (!s.stay && !b.tl) later(function () { rotRaid(-42); lbl(bs.x, bs.y - 64, 'Both stacks move together'); }, 900);
          later(function () {
            cs.forEach(function (c) { flash(c[0], c[1], 44, '#fff', 900); pulseRing(c[0], c[1], 6, 48, '#fff', 'rgba(255,255,255,.3)', 800); });
            if (s.stay) { nonTank().forEach(function (q) { cs.forEach(function (c) { if (Math.hypot(q.x - c[0], q.y - c[1]) < 48) pulseRing(q.x, q.y, 4, 28, RED2, 'rgba(255,90,90,.35)', 1300); }); }); rise(tx(bs.x, bs.y - 84, 'FAIL: stood still', RED2), 2600); }
            else rise(tx(bs.x, bs.y - 84, 'Clean: empty ground', GRN), 2600);
          }, 2100);
        }
        else if (k === 'push') {
          var pn = ++pushN, o0 = units.map(function (q) { return [q.x, q.y]; });
          pulseRing(bs.x, bs.y, 20, 250, col, 'none', 900); lbl(bs.x, bs.y - 50, 'Push ' + pn + '/3');
          units.forEach(function (q) { if (q.k === 'tank') return; var d = Math.hypot(q.x - bs.x, q.y - bs.y) || 1; q.tx = q.x + (q.x - bs.x) / d * 55; q.ty = q.y + (q.y - bs.y) / d * 55; });
          tween();
          later(function () { units.forEach(function (q, i) { if (q.k !== 'tank') { q.tx = o0[i][0]; q.ty = o0[i][1]; } }); tween(); }, 1200);
          fire();
        }
        else if (k === 'bear') {
          var BX0 = 300, BY0 = 72, heals = units.filter(function (q) { return q.k === 'heal'; });
          var sh = E('circle', { cx: bs.x, cy: bs.y, r: 36, fill: 'rgba(160,200,255,.12)', stroke: '#8fd3ff', 'stroke-width': 3, 'stroke-dasharray': '6 4' });
          sh.animate([{ opacity: 1 }, { opacity: 1, offset: .86 }, { opacity: 0 }], { duration: 5600, fill: 'both' });
          var sht = tx(bs.x, bs.y + 56, '-99% DAMAGE', '#8fd3ff'); sht.animate([{ opacity: 1 }, { opacity: 1, offset: .86 }, { opacity: 0 }], { duration: 5600, fill: 'both' });
          var bar = E('g', {}); mk('rect', { x: 255, y: 104, width: 90, height: 9, rx: 4, fill: '#0b1620', stroke: '#6bd08a', 'stroke-width': 1.5 }, bar);
          var fl = mk('rect', { x: 256, y: 105, width: 88, height: 7, rx: 3, fill: '#6bd08a' }, bar); fl.style.transformBox = 'fill-box'; fl.style.transformOrigin = 'left center';
          fl.animate([{ transform: 'scaleX(.04)' }, { transform: 'scaleX(1)' }], { duration: reduce ? 1 : 4600, delay: reduce ? 0 : 300, fill: 'both', easing: 'linear' });
          [0, 1100, 2200, 3300].forEach(function (t0) { later(function () { heals.forEach(function (q) { var ln = E('line', { x1: q.x, y1: q.y, x2: BX0, y2: BY0 + 18, stroke: '#6bd08a', 'stroke-width': 2.5 }); go(ln, [{ opacity: .9 }, { opacity: 0 }], { duration: 800 }); }); pulseRing(BX0, BY0, 8, 36, '#6bd08a', 'none', 800); }, t0); });
          lbl(BX0, 22, "Heal Ala'ro to full");
          later(function () { pulseRing(bs.x, bs.y, 10, 70, '#8fd3ff', 'rgba(143,211,255,.3)', 900); flash(bs.x, bs.y, 40, '#8fd3ff', 1200); rise(tx(bs.x, bs.y - 50, 'Shield down: target him', GRN), 2600); }, 5000);
          fire();
        }
        else if (k === 'beam') {
          var ax = s.at[0], ay = s.at[1];
          go(E('circle', { cx: ax, cy: ay, r: 52, fill: 'rgba(255,220,120,.3)', stroke: col, 'stroke-width': 3 }), [{ opacity: 0 }, { opacity: 1, offset: .3 }, { opacity: 0 }], { duration: 2400 });
          lbl(ax, ay - 40, 'Lunar Beam');
          fire(); flee(ax, ay, 70, 2600, function (q) { return Math.hypot(q.x - ax, q.y - ay) < 90 && (q.k === 'melee' || q.k === 'tank'); });
        }
        else if (k === 'rage') {
          var rx = s.at[0], ry = s.at[1];
          nonTank().slice(0, 6).forEach(function (q, i) { var ln = E('line', { x1: rx, y1: ry, x2: q.x + 30, y2: q.y + 20, stroke: col, 'stroke-width': 4, 'stroke-dasharray': '8 5' }); go(ln, [{ opacity: .9 }, { opacity: .9, offset: .8 }, { opacity: 0 }], { duration: 3400, delay: i * 80 }); });
          pulseRing(rx, ry, 10, 60, col, 'none', 900); lbl(rx, ry - 40, 'Lunar Rage');
          fire(); flee(rx, ry, 95, 3400, function () { return true; });
        }
        else if (k === 'focus') {
          var ws = units.filter(function (q) { return q.k === s.who; }).slice(0, 4);
          s.at.forEach(function (pt, j) {
            ws.forEach(function (q, i) { var ln = E('line', { x1: q.x, y1: q.y, x2: pt[0], y2: pt[1], stroke: col, 'stroke-width': 2.5, 'stroke-dasharray': '6 5' }); go(ln, [{ opacity: 0 }, { opacity: .9, offset: .2 }, { opacity: .9, offset: .8 }, { opacity: 0 }], { duration: 2600, delay: j * 2600 + i * 90 }); });
            later(function () { pulseRing(pt[0], pt[1], 6, 30, col, 'none', 900); lbl(pt[0], pt[1] - 26, s.t); }, j * 2600);
          });
          fire();
        }
        else if (k === 'kite') {
          var path = s.path || [[215, 172], [262, 192], [340, 192], [392, 172], [404, 128], [352, 106], [250, 106], [200, 128], [215, 172]];
          function kf(off) { return path.map(function (q) { return { transform: 'translate(' + (q[0] + off) + 'px,' + q[1] + 'px)' }; }); }
          var dg = E('g', {}); mk('circle', { r: 17, fill: '#3a2410', stroke: '#f08a3c', 'stroke-width': 3 }, dg); var dt = mk('text', { y: 7, 'text-anchor': 'middle', 'font-size': 20 }, dg); dt.textContent = '\uD83D\uDC3B';
          var st2 = mk('text', { y: -24, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#ffe08a', stroke: '#000', 'stroke-width': 2.5, 'paint-order': 'stroke' }, dg); st2.textContent = '\u26A1 STUN'; st2.animate([{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }], { duration: 1600, iterations: Infinity });
          var kg = E('g', {}); kiteEls = [dg, kg]; mk('circle', { r: 11, fill: '#6bbf59', stroke: '#ffd36a', 'stroke-width': 3 }, kg); var kt = mk('text', { y: -17, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700, fill: '#fff', stroke: '#000', 'stroke-width': 2.5, 'paint-order': 'stroke' }, kg); kt.textContent = 'Hunter kites';
          dg.style.transformOrigin = '0 0'; kg.style.transformOrigin = '0 0';
          var A1 = { duration: reduce ? 1 : 7000, iterations: Infinity, easing: 'linear' };
          dg.animate(kf(0), A1); kg.animate(kf(0), { duration: A1.duration, iterations: Infinity, easing: 'linear', iterationStart: .14 });
          lbl(300, 222, 'Untankable. Kite + stun');
          fire();
        }
        else if (k === 'cyc') {
          var tgp = tgt(), an2 = Math.atan2(tgp.y - bs.y, tgp.x - bs.x), W = .42, L2 = 230;
          var pts = [[bs.x, bs.y], [bs.x + Math.cos(an2 - W) * L2, bs.y + Math.sin(an2 - W) * L2], [bs.x + Math.cos(an2 + W) * L2, bs.y + Math.sin(an2 + W) * L2]].map(function (q) { return q[0] + ',' + q[1]; }).join(' ');
          go(E('polygon', { points: pts, fill: 'rgba(159,216,232,.22)', stroke: '#9fd8e8', 'stroke-width': 2, 'stroke-dasharray': '6 5' }), [{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 3000 });
          var cy = E('text', { x: 0, y: 0, 'text-anchor': 'middle', 'font-size': 30 }); cy.textContent = '\uD83C\uDF00';
          go(cy, [{ transform: 'translate(' + bs.x + 'px,' + bs.y + 'px)', opacity: 1 }, { transform: 'translate(' + (bs.x + Math.cos(an2) * L2) + 'px,' + (bs.y + Math.sin(an2) * L2) + 'px)', opacity: 1, offset: .55 }, { transform: 'translate(' + bs.x + 'px,' + bs.y + 'px)', opacity: 0 }], { duration: 3000, delay: 400 });
          lbl(bs.x, bs.y - 44, 'Cyclone goes where he faces');
          var hit = units.filter(function (q) { var d = Math.atan2(q.y - bs.y, q.x - bs.x) - an2; d = Math.atan2(Math.sin(d), Math.cos(d)); return Math.abs(d) < W && Math.hypot(q.x - bs.x, q.y - bs.y) < L2 && q.k !== 'tank'; });
          later(function () { hit.forEach(function (q) { pulseRing(q.x, q.y, 4, 26, RED2, 'rgba(255,90,90,.35)', 1200); }); }, 1100);
          fire();
        }
        else if (k === 'trap') {
          var tp = pickN(s.n || 3); fire(tp);
          tp.forEach(function (u, i) {
            later(function () {
              var ar = E('line', { x1: bs.x, y1: bs.y, x2: u.x, y2: u.y, stroke: '#7ee0ff', 'stroke-width': 3 }); go(ar, [{ opacity: 1 }, { opacity: 0 }], { duration: 500 });
              var tg2 = keepEl(mk('g', {}, PERS), 'trap'); mk('circle', { cx: u.x, cy: u.y, r: 30, fill: 'rgba(126,224,255,.2)', stroke: '#7ee0ff', 'stroke-width': 2.5, 'stroke-dasharray': '5 4' }, tg2);
              var tt = mk('text', { x: u.x, y: u.y + 6, 'text-anchor': 'middle', 'font-size': 18 }, tg2); tt.textContent = '\u2744';
              u.tx = u.x + 44; u.ty = u.y + 14; tween();
              later(function () { pulseRing(u.x - 44, u.y - 14, 6, 34, '#7ee0ff', 'rgba(126,224,255,.35)', 900); rise(tx(u.x - 44, u.y - 44, 'Armed', '#7ee0ff'), 1800); }, 3000);
            }, i * 450);
          });
          lbl(bs.x, bs.y - 44, 'Freezing Arrow: traps stay all fight');
        }
        else if (k === 'mshot') {
          var rs = units.filter(function (q) { return q.k === 'range'; }), tp2 = rs[Math.floor(Math.random() * rs.length)] || tgt();
          var an3 = Math.atan2(tp2.y - bs.y, tp2.x - bs.x), W3 = .38, L3 = 250;
          var pg = E('polygon', { points: [[bs.x, bs.y], [bs.x + Math.cos(an3 - W3) * L3, bs.y + Math.sin(an3 - W3) * L3], [bs.x + Math.cos(an3 + W3) * L3, bs.y + Math.sin(an3 + W3) * L3]].map(function (q) { return q[0] + ',' + q[1]; }).join(' '), fill: 'rgba(255,170,80,.24)', stroke: '#ffb060', 'stroke-width': 2, 'stroke-dasharray': '6 5' });
          go(pg, [{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .9 }, { opacity: 0 }], { duration: 4200 });
          lbl(bs.x, bs.y - 44, 'Multi-Shot channel');
          function inCone(q) { var d = Math.atan2(q.y - bs.y, q.x - bs.x) - an3; d = Math.atan2(Math.sin(d), Math.cos(d)); return Math.abs(d) < W3 + .12 && Math.hypot(q.x - bs.x, q.y - bs.y) < L3 && q.k !== 'tank'; }
          fire();
          if (!s.stay) later(function () { units.forEach(function (q) { if (inCone(q)) { q.tx = bs.x - (q.x - bs.x) * .85; q.ty = bs.y - (q.y - bs.y) * .85; } }); tween(); lbl(bs.x, bs.y - 66, 'Ranged run THROUGH him'); }, 900);
          later(function () {
            [-.2, 0, .2].forEach(function (o, i) { var ln = E('line', { x1: bs.x, y1: bs.y, x2: bs.x + Math.cos(an3 + o) * L3, y2: bs.y + Math.sin(an3 + o) * L3, stroke: '#ffb060', 'stroke-width': 3 }); go(ln, [{ opacity: 1 }, { opacity: 0 }], { duration: 600, delay: i * 120 }); });
            var bad = units.filter(inCone);
            bad.forEach(function (q) { pulseRing(q.x, q.y, 4, 28, RED2, 'rgba(255,90,90,.35)', 1300); rise(tx(q.x, q.y - 16, '\u2716', RED2), 1900); });
            rise(tx(bs.x, bs.y - 84, bad.length ? 'FAIL: ' + bad.length + ' hit' : 'Clean: nobody hit', bad.length ? RED2 : GRN), 2600);
          }, 3700);
        }
        else if (k === 'wind') {
          for (var wi = 0; wi < 16; wi++) { var wx = -10 + wi * 40 + (wi % 2) * 14, wl = E('line', { x1: wx, y1: -90, x2: wx - 6, y2: -50, stroke: 'rgba(255,255,255,.75)', 'stroke-width': 2.5 }); go(wl, [{ transform: 'translateY(0px)', opacity: 0 }, { transform: 'translateY(60px)', opacity: .9, offset: .15 }, { transform: 'translateY(440px)', opacity: .9, offset: .85 }, { transform: 'translateY(480px)', opacity: 0 }], { duration: 1500, delay: (wi % 5) * 260, iterations: 2 }); }
          lbl(300, -54, '\u2193 WIND from the NORTH \u2193');
          fire();
          var DY = 38; function dr(dy) { units.forEach(function (q) { if (q.k === 'tank') return; q.ty = q.y + dy; q.tx = q.x; }); tween(); }
          if (!s.ok) [300, 1200, 2100].forEach(function (t) { later(function () { dr(DY); }, t); }); else later(function () { lbl(bs.x, bs.y + 80, 'Run NORTH against it'); }, 400);
          later(function () { dr(110); lbl(bs.x, bs.y - 60, 'Big push'); }, 3300);
          later(function () {
            var out = nonTank().filter(function (q) { return Math.hypot(q.x - 300, q.y - 150) > 214; });
            out.forEach(function (q) { pulseRing(q.x, q.y, 4, 30, RED2, 'rgba(255,90,90,.4)', 1400); rise(tx(q.x, q.y - 16, '\u2716 FELL', RED2), 2000); q.g.style.opacity = .25; });
            rise(tx(bs.x, bs.y - 84, out.length ? 'DEAD: pushed off the cliff' : 'Safe: stayed on the plateau', out.length ? RED2 : GRN), 2800);
          }, 4500);
        }
        else if (k === 'bird') {
          var bd = E('text', { x: 0, y: 0, 'text-anchor': 'middle', 'font-size': 34 }); bd.textContent = '\uD83E\uDD85';
          go(bd, [{ transform: 'translate(-30px,60px)', opacity: 0 }, { transform: 'translate(-10px,70px)', opacity: 1, offset: .1 }, { transform: 'translate(170px,150px)', opacity: 1, offset: .75 }, { transform: 'translate(190px,150px)', opacity: 0 }], { duration: 1800 });
          lbl(60, 40, 'Bird');
          fire();
          later(function () { pulseRing(170, 150, 10, 200, '#cfe6ff', 'none', 900); lbl(bs.x, bs.y - 60, 'Heavy pushback'); flee(170, 150, 110, 0, function (q) { return q.k !== 'tank'; }); }, 1500);
          later(function () { var out = nonTank().filter(function (q) { return Math.hypot(q.x - 300, q.y - 150) > 214; }); rise(tx(bs.x, bs.y - 84, out.length ? 'DEAD: off the edge' : 'Stay off the edge', out.length ? RED2 : GRN), 2600); }, 2800);
        }
        else if (k === 'sdown') {
          pulseRing(bs.x, bs.y, 10, 80, '#8fd3ff', 'rgba(143,211,255,.3)', 900); flash(bs.x, bs.y, 40, '#8fd3ff', 1200); lbl(bs.x, bs.y - 50, 'Shield down: target him');
          later(function () { SH.style.opacity = 0; SHT.style.opacity = 0; }, 500); fire();
        }
        else { pulseRing(bs.x, bs.y, 10, 60, col, 'none', 800); lbl(bs.x, bs.y - 40, s.t); }
        if (['runout', 'knock', 'charge', 'marks', 'pool', 'line', 'drop', 'fall', 'push', 'bear', 'beam', 'rage', 'focus', 'kite', 'cyc', 'trap', 'mshot', 'wind', 'bird', 'sdown'].indexOf(k) < 0) fire();
      };
    }
    if (b.fxspec) for (var fk in b.fxspec) F[fk] = gen(b.fxspec[fk]);
    function shake() {
      if (reduce) return;
      stage.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-5px,3px)' }, { transform: 'translate(5px,-3px)' }, { transform: 'translate(-3px,-2px)' }, { transform: 'translate(0,0)' }], { duration: 350, delay: 350 });
    }

    /* ---------- steps ---------- */
    var steps = b.steps, btns = $('#stepBtns'), txt = $('#stepText'), cards = $$('.ab');
    function mark(l) { cards.forEach(function (c) { c.classList.toggle('on', l.indexOf(c.dataset.fx) > -1); }); }
    function show(k) {
      var st = steps[k]; cur = k; fxClear(); dropPersist(k);
      (function () { var pg = $('#prog'); if (st.prog) { pg.style.display = 'flex'; pg.querySelector('span').textContent = st.prog[0]; pg.querySelector('em').textContent = st.prog[1] + '%'; setTimeout(function () { pg.querySelector('b').style.width = st.prog[1] + '%'; }, 30); } else pg.style.display = 'none'; })();
      SH.setAttribute('cx', st.bx != null ? st.bx : BX); SH.setAttribute('cy', st.by != null ? st.by : BY); SH.style.opacity = st.shield ? 1 : 0; SHT.style.opacity = st.shield ? 1 : 0;
      if (b.shy != null) { SHT.setAttribute('x', st.bx != null ? st.bx : BX); SHT.setAttribute('y', (st.by != null ? st.by : BY) + b.shy); }
      if (st.heal) { var hbx = st.heal[0], hby = st.heal[1]; (function hb() { units.filter(function (q) { return q.k === 'heal'; }).forEach(function (q) { var ln = E('line', { x1: q.x, y1: q.y, x2: hbx, y2: hby + 18, stroke: '#6bd08a', 'stroke-width': 2.5 }); go(ln, [{ opacity: .85 }, { opacity: 0 }], { duration: 900 }); }); pulseRing(hbx, hby, 8, 34, '#6bd08a', 'none', 800); later(hb, 1800); })(); }
      var obx = bs.x, oby = bs.y;
      bs.tx = st.bx != null ? st.bx : BX; bs.ty = st.by != null ? st.by : BY;
      if (inited && !MPz) bossMove(obx, oby, bs.tx, bs.ty, st.bmove);
      activeT = st.tank || 0; curAt = st.at || 0;
      if (MPz && st.at != null) {
        var q = MV(MPz.route[st.at]), cc = MV(MPz.c); bs.tx = q.x; bs.ty = q.y;
        face = Math.atan2(q.y - cc.y, q.x - cc.x) * 180 / Math.PI;
      }
      if (MPz && !inited) { bs.x = bs.tx; bs.y = bs.ty; units.forEach(function (u) { u.x = bs.tx; u.y = bs.ty; }); }
      inited = true;
      if (MPz) {
        ROUTE.innerHTML = st.route ? routeSVG() : '';
        CR.innerHTML = (MPz.geodes || []).map(function (g) { var c = MV(g); return geodeSVG(c.x, c.y); }).join('') + (st.crystals || []).map(function (i) { var c = MV(MPz.route[i]); return crystalSVG(c.x, c.y); }).join('');
      }
      curMode = st.mode || 'behind';
      units.forEach(function (u, i) {
        var aa = st.ang ? st.ang(u, i) : u.a, r = st.rad ? st.rad(u, i) : u.r;
        var ox = bs.tx, oy = bs.ty;
        if (b.group && u.k !== 'tank') { var gp = gpos(u); aa = gp[0]; r = gp[1]; if (b.gabs) { ox = BX; oy = BY; } }
        var a = (aa + (MPz ? face : 0)) * Math.PI / 180;
        u.tx = ox + Math.cos(a) * r; u.ty = oy + Math.sin(a) * r; u.l.style.opacity = st.lines ? .8 : 0;
        if (st.keepFix && u === kiteU) { u.tx = u.x; u.ty = u.y; }
      });
      if (MPz) { arrange(); tankFade(); }
      showGroups();
      rings.forEach(function (r) {
        var v = st.rings && st.rings[r.d.id];
        r.el.style.opacity = v ? 1 : 0;
        if (r.lb) r.lb.style.opacity = v ? 1 : 0;
        r.el.setAttribute('stroke', v === 'hot' ? r.d.hot : r.d.col);
        r.el.setAttribute('fill', v === 'hot' ? r.d.hotFill : r.d.fill);
      });
      for (var id in mobs) {
        var m = mobs[id], p = st.mobs && st.mobs[id];
        if (p) { if (!m.vis) { m.x = p[0]; m.y = p[1]; (function (px, py, c) { later(function () { pulseRing(px, py, 6, 30, c, 'none', 700); }, 250); })(p[0], p[1], m.def.col); } m.tx = p[0]; m.ty = p[1]; if (st.keepFix && id === 'khalith' && m.vis) { m.tx = m.x; m.ty = m.y; } m.vis = 1; } else m.vis = 0;
        m.g.style.opacity = m.vis;
      }
      var ps = st.pud === true ? (b.puddles || []) : (st.pud || []), pst = b.pudStyle || { fill: 'rgba(122,206,240,.4)', stroke: '#7acef0' };
      PUD.innerHTML = ps.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '" fill="' + pst.fill + '" stroke="' + pst.stroke + '" stroke-dasharray="4 4"/>'; }).join('');
      txt.textContent = st.t; mark(st.active || []);
      try { document.dispatchEvent(new CustomEvent('dn:step', { detail: { k: k } })); } catch (er) {}
      $$('#stepBtns li:not(.play) button').forEach(function (x, j) { x.setAttribute('aria-pressed', j === k); });
      rowOn(k); segFill(k);
      tween();
      (st.fx || []).forEach(function (p) { later(function () { if (F[p[0]]) F[p[0]](p[2]); }, p[1] + 950); });
    }
    var pli = document.createElement('li'), pb = document.createElement('button'), loop = 0;
    var T_PLAY = NEW ? '\u25B6 Play' : 'Play cycle', T_PAUSE = NEW ? '\u23F8 Pause' : 'Playing', T_RES = NEW ? '\u25B6 Play' : 'Resume', T_REP = NEW ? '\u21BB Replay' : 'Replay';
    pli.className = 'play'; pb.textContent = T_PLAY; pb.setAttribute('aria-pressed', 'false'); pli.appendChild(pb); btns.appendChild(pli);
    if (NEW) {
      [['pv', '\u25C0', 'Previous step', -1], ['nx', '\u25B6', 'Next step', 1]].forEach(function (q) {
        var l = document.createElement('li'), t = document.createElement('button'); l.className = 'play ' + q[0]; t.type = 'button'; t.textContent = q[1]; t.title = q[2]; t.setAttribute('aria-label', q[2]);
        t.addEventListener('click', function () { NAV(q[3]); }); l.appendChild(t); btns.appendChild(l);
      });
      /* hide the cover and open the Steps list as soon as the walkthrough runs */
      btns.addEventListener('click', function (e) { if (pb.getAttribute('aria-pressed') === 'true') { var cv = $('#cover'); if (cv) cv.hidden = true; var ec0 = $('#endc'); if (ec0) ec0.hidden = true; openSec('steps'); } });
      $$('.acch').forEach(function (h) { h.addEventListener('click', function () { var sc = h.parentNode; if (sc.classList.contains('open')) { sc.classList.remove('open'); h.setAttribute('aria-expanded', 'false'); } else openSec(sc.id.slice(4)); }); });
      $$('.sr').forEach(function (r) { $('.srh', r).addEventListener('click', function () {
        if (r.classList.contains('xr')) { r.classList.toggle('x'); return; }
        var bt = $$('#stepBtns li:not(.play) button')[+r.dataset.k]; if (bt) bt.click(); }); });
      var bsc = $('.bstrip .bsi.cur'); if (bsc) { var bst = bsc.parentNode; bst.scrollLeft = Math.max(0, bsc.offsetLeft - (bst.clientWidth - bsc.offsetWidth) / 2 - bst.offsetLeft); }
      var cvEl = $('#cover');
      $('#cvGo').addEventListener('click', function () { cvEl.hidden = true; openSec('steps'); if (COVER_START) { COVER_START(); COVER_START = null; } });
      $('#cvSum').addEventListener('click', function () { cvEl.hidden = true; openBrief(); });
      $('#endSum').addEventListener('click', function () { openBrief(); });
      $('#endRe').addEventListener('click', function () { $('#endc').hidden = true; openSec('steps'); REPLAY(); });
    }
    var frozen = false;
    /* cycle finished: hold the arena and offer Replay or the pull brief */
    var REPLAY = function () {};
    function onEnd() {
      if (!NEW) return;
      setTimeout(function () { var ec = $('#endc'); if (ec) { ec.hidden = false; setFrozen(true); } }, 150);
    }
    function setFrozen(f) { frozen = f; if (window.__dnT) window.__dnT.freeze(f); }
    function openSec(id) { $$('.acc').forEach(function (a) { var on = a.id === 'sec-' + id; a.classList.toggle('open', on); $('.acch', a).setAttribute('aria-expanded', on ? 'true' : 'false'); }); }
    function segFill(k) {
      $$('#stepBtns li:not(.play) button').forEach(function (x, j) {
        var f = $('.sf', x); if (!f) return;
        f.style.transition = 'none'; f.style.width = j < k ? '100%' : '0';
        if (j === k && cycling) { void f.offsetWidth; f.style.transition = 'width ' + stepDur(steps[k]) + 'ms linear'; f.style.width = '100%'; }
      });
    }
    function rowOn(k) {
      var rs = $$('.sr[data-k]'); if (!rs.length) return;
      rs.forEach(function (r) { var on = +r.dataset.k === k; r.classList.toggle('cur', on); r.classList.toggle('x', on && !r.classList.contains('nob')); });
      var r = rs[k], sc = $('#sec-steps .accb'); if (r && sc) sc.scrollTop = Math.max(0, r.offsetTop - 6);
    }
    function timelineMode() {
      var TL = b.tl, EV = TL.events.map(function (e, i) { e.i = i; return e; }).sort(function (a, c) { return a.t - c.t; }), MK = TL.markers;
      var clock = 0, evi = 0, tmr = 0, playing = false, phI = -1, healT = 0, kiteI = -2, curMk = -1, gens = {}, kgen = null, ended = false;
      var bbar = mk('g', {}, PERS); if (!TL.prog) bbar.style.display = 'none'; mk('rect', { x: 255, y: 104, width: 90, height: 9, rx: 4, fill: '#0b1620', stroke: '#6bd08a', 'stroke-width': 1.5 }, bbar);
      var bfill = mk('rect', { x: 256, y: 105, width: 88, height: 7, rx: 3, fill: '#6bd08a' }, bbar); bfill.style.transformBox = 'fill-box'; bfill.style.transformOrigin = 'left center';
      var bpct = mk('text', { x: 350, y: 112, 'font-size': 9, 'font-weight': 700, fill: '#c9f2d2', stroke: '#000', 'stroke-width': 2.5, 'paint-order': 'stroke' }, bbar);
      var pgEl = $('#prog'), tr = document.createElement('div'); tr.className = 'tlbar';
      tr.innerHTML = '<i></i>' + MK.map(function (m) { return '<u style="left:' + (m.at / TL.dur * 100) + '%"></u>'; }).join('');
      btns.parentNode.insertBefore(tr, btns);
      REPLAY = function () { play(); };
      NAV = function (d) { var i = Math.max(0, Math.min(MK.length - 1, curMk + d)); seek(MK[i].at); play(); };
      var bar = tr.querySelector('i');
      tr.addEventListener('click', function (e) { var r = tr.getBoundingClientRect(); seek((e.clientX - r.left) / r.width * TL.dur); play(); });
      MK.forEach(function (m, k) { var li = document.createElement('li'), bt = document.createElement('button'); bt.textContent = NEW ? String(k + 1) : (k + 1) + '. ' + m.n; if (NEW) { bt.title = m.n; bt.setAttribute('aria-label', m.n); } bt.setAttribute('aria-pressed', 'false'); bt.addEventListener('click', function () { seek(m.at); play(); }); li.appendChild(bt); btns.appendChild(li); });
      function interp(t) { var P = TL.prog, v; if (!P) return 0; v = P[0][1]; for (var i = 0; i < P.length - 1; i++) if (t >= P[i][0] && t <= P[i + 1][0]) v = P[i][1] + (P[i + 1][1] - P[i][1]) * (t - P[i][0]) / (P[i + 1][0] - P[i][0]); if (t > P[P.length - 1][0]) v = P[P.length - 1][1]; return Math.round(v); }
      function place(ph, instant) {
        var obx = bs.x, oby = bs.y, nbx = ph.bx != null ? ph.bx : BX, nby = ph.by != null ? ph.by : BY;
        curMode = ph.gm; bs.tx = nbx; bs.ty = nby; if (TL.pud) { var pst = b.pudStyle || {}; PUD.innerHTML = (b.puddles || []).map(function (q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] + '" fill="' + pst.fill + '" stroke="' + pst.stroke + '" stroke-dasharray="4 4"/>'; }).join(''); }
        if (ph.tank != null) activeT = ph.tank;
        units.forEach(function (u, i) {
          var aa = u.a, r = u.r, ox = nbx, oy = nby;
          if (ph.tk && u.k === 'tank' && ph.tk[i]) { aa = Math.atan2(ph.tk[i][1] - nby, ph.tk[i][0] - nbx) * 180 / Math.PI; r = Math.hypot(ph.tk[i][0] - nbx, ph.tk[i][1] - nby); }
          if (b.group && u.k !== 'tank') { var gp = gpos(u); aa = gp[0]; r = gp[1]; if (b.gabs) { ox = BX; oy = BY; } }
          var a = aa * Math.PI / 180; u.tx = ox + Math.cos(a) * r; u.ty = oy + Math.sin(a) * r; u.l.style.opacity = 0;
        });
        showGroups();
        if (instant) { units.forEach(function (u) { u.x = u.tx; u.y = u.ty; }); bs.x = nbx; bs.y = nby; draw(); } else { bossMove(obx, oby, nbx, nby, ph.bmove); tween(); }
      }
      function healTick() { units.filter(function (q) { return q.k === 'heal'; }).forEach(function (q) { var ln = E('line', { x1: q.x, y1: q.y, x2: 300, y2: 90, stroke: '#6bd08a', 'stroke-width': 2.5 }); go(ln, [{ opacity: .85 }, { opacity: 0 }], { duration: 900 }); }); pulseRing(300, 72, 8, 34, '#6bd08a', 'none', 800); }
      function startHeal() { if (!healT) { healTick(); healT = setInterval(healTick, 1800); } }
      function stopHeal() { if (healT) clearInterval(healT); healT = 0; }
      function sync(t, instant) {
        var pi = 0; TL.phases.forEach(function (p, i) { if (p.from <= t) pi = i; });
        if (pi !== phI) { phI = pi; place(TL.phases[pi], instant); }
        var chg = false;
        (TL.mobs || []).forEach(function (d) {
          var m = mobs[d.id]; if (!m) return; var on = t >= d.from && t < d.to;
          if (on && !m.vis) { m.x = m.tx = d.pos[0]; m.y = m.ty = d.pos[1]; m.vis = 1; m.g.style.opacity = 1; chg = true; if (!instant) pulseRing(d.pos[0], d.pos[1], 4, 26, '#6bd08a', 'none', 800); }
          else if (!on && m.vis) { m.vis = 0; m.g.style.opacity = 0; chg = true; if (!instant) { pulseRing(m.x, m.y, 4, 26, '#ff5a5a', 'rgba(255,90,90,.35)', 900); rise(tx(m.x, m.y - 14, '✖', '#ff5a5a'), 1500); } }
        });
        if (chg || instant) draw();
        var v = interp(t); if (!TL.prog) { pgEl.style.display = 'none'; } else pgEl.style.display = 'flex'; pgEl.querySelector('span').textContent = 'Bear'; pgEl.querySelector('em').textContent = v + '%'; pgEl.querySelector('b').style.width = v + '%';
        bfill.style.transform = 'scaleX(' + Math.max(.03, v / 100) + ')'; bpct.textContent = v + '%';
        var sh = t < TL.shieldEnd; SH.style.opacity = sh ? 1 : 0; SHT.style.opacity = sh ? 1 : 0;
        if (playing && t < TL.healEnd) startHeal(); else stopHeal();
        var ki = -1; (TL.kite || []).forEach(function (w, i) { if (t >= w[0] && t < w[1]) ki = i; });
        if (ki !== kiteI) { stopKite(); kiteI = ki; if (ki >= 0 && playing) { if (!kgen) kgen = gen(TL.kiteSpec); kgen(); } }
        var mi = 0; MK.forEach(function (m, i) { if (m.at <= t) mi = i; });
        if (mi !== curMk) { curMk = mi; txt.textContent = MK[mi].t; $$('#stepBtns li:not(.play) button').forEach(function (x, j) { x.setAttribute('aria-pressed', j === mi); }); rowOn(mi); }
        bar.style.width = (t / TL.dur * 100) + '%';
      }
      function fireEv(ev) { if (ev.fx) { var g = gens[ev.i] || (gens[ev.i] = gen(ev.fx)); g(); } if (ev.say) sayRole(ev.say[0], ev.say[1], 0); }
      function tick() { clock += .1 * (TL.speed || 1); while (evi < EV.length && EV[evi].t <= clock) fireEv(EV[evi++]); sync(clock, false); if (clock >= TL.dur) { pause(); ended = true; pb.textContent = T_REP; onEnd(); } }
      function play() { if (NEW) setFrozen(false); if (playing) return; if (ended || clock >= TL.dur - .05) seek(0); playing = true; ended = false; pb.textContent = T_PAUSE; pb.setAttribute('aria-pressed', 'true'); kiteI = -2; tmr = setInterval(tick, 100); sync(clock, false); }
      function pause() { playing = false; clearInterval(tmr); stopHeal(); stopKite(); kiteI = -2; pb.textContent = T_RES; pb.setAttribute('aria-pressed', 'false'); }
      function seek(t) {
        t = Math.max(0, Math.min(TL.dur, t)); fxClear(); dropPersist(0); stopKite(); stopHeal(); activeT = 0; ended = false;
        mobs && Object.keys(mobs).forEach(function (id) { mobs[id].vis = 0; mobs[id].g.style.opacity = 0; });
        clock = t; evi = 0; while (evi < EV.length && EV[evi].t <= t) evi++; phI = -1; kiteI = -2; sync(t, true);
      }
      pb.addEventListener('click', function () { if (playing) { pause(); if (NEW) setFrozen(true); } else play(); });
      cards.forEach(function (c) { c.addEventListener('click', function () { if (playing) pause(); fxClear(); mark([c.dataset.fx]); if (F[c.dataset.fx]) F[c.dataset.fx](); }); });
      seek(0); if (AUTO) play(); else COVER_START = play;
    }
    if (b.tl) { timelineMode(); return; }
    /* Barrow steps run slower: each step waits for its last effect plus time to read it */
    function stepDur(st) { if (st.dur) return st.dur; if (D.name !== 'The Barrow Deeps') return 5600; var m = 0; (st.fx || []).forEach(function (p) { m = Math.max(m, p[1]); }); return Math.max(9000, m + 7500); }
    var cycling = false;
    function stopCycle() { if (NEW) setFrozen(false); cycling = false; if (loop) clearTimeout(loop); loop = 0; pb.textContent = T_PLAY; pb.setAttribute('aria-pressed', 'false'); }
    var done = false;
    function playCycle(from) {
      stopCycle(); done = false; cycling = true; pb.textContent = T_PAUSE; pb.setAttribute('aria-pressed', 'true'); show(from || 0);
      var adv = function () {
        if (cur + 1 >= steps.length) { done = true; stopCycle(); if (NEW) pb.textContent = T_REP; try { document.dispatchEvent(new CustomEvent('dn:end')); } catch (er) {} onEnd(); return; }   /* plays once, no repeat */
        show(cur + 1); tick();
      };
      var tick = function () { loop = setTimeout(adv, stepDur(steps[cur])); }; tick();
    }
    steps.forEach(function (st, k) {
      var li = document.createElement('li'), bt = document.createElement('button');
      bt.textContent = NEW ? String(k + 1) : (k + 1) + '. ' + st.n; if (NEW) { bt.insertAdjacentHTML('beforeend', '<i class="sf"></i>'); bt.title = st.n; bt.setAttribute('aria-label', st.n); } bt.setAttribute('aria-pressed', 'false');
      bt.addEventListener('click', function () { if (NEW) playCycle(k); else { stopCycle(); show(k); } });
      li.appendChild(bt); btns.appendChild(li);
    });
    REPLAY = function () { playCycle(0); };
    NAV = function (d) { var i = Math.max(0, Math.min(steps.length - 1, cur + d)); if (NEW) playCycle(i); else { stopCycle(); show(i); } };
    pb.addEventListener('click', function () {
      if (NEW && loop && !frozen) { setFrozen(true); pb.textContent = T_RES; pb.setAttribute('aria-pressed', 'false'); }
      else if (NEW && loop && frozen) { setFrozen(false); pb.textContent = T_PAUSE; pb.setAttribute('aria-pressed', 'true'); }
      else if (loop) stopCycle(); else playCycle(NEW && !done && cur > 0 ? cur : 0);
    });
    cards.forEach(function (c) { c.addEventListener('click', function () { stopCycle(); fxClear(); dropPersist(cur); mark([c.dataset.fx]); if (F[c.dataset.fx]) F[c.dataset.fx](); }); });
    if (AUTO) playCycle(); else { show(0); COVER_START = function () { playCycle(); }; }
  }

  if (body.dataset.page === 'splash') splash(); else bossPage(D.bosses[body.dataset.boss]);
})();

(function () {
  /* press ripple on buttons: tiny tactile feedback */
  document.addEventListener('pointerdown', function (e) {
    var t = e.target.closest && e.target.closest('.tab,.bd:not(.lock),.steps button'); if (!t) return;
    var r = t.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2, el = document.createElement('span');
    el.className = 'rip'; el.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px';
    t.appendChild(el); setTimeout(function () { el.remove(); }, 520);
  }, { passive: true });
})();
