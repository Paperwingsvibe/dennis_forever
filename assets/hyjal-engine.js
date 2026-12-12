/* Hyjal Summit engine: raid splash + boss pages from assets/hyjal.js */
(function () {
  'use strict';
  var H = window.HJ, root = document.getElementById('root'), body = document.body;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  var BADGE = '<div class="dennis"><span class="lg"><img src="assets/dennis.png" alt=""></span><div class="dn"><span class="nm"><b>&lt;The DENNIS System&gt;</b></span><small><img class="hz" src="https://wow.zamimg.com/images/wow/icons/small/inv_misc_tournaments_symbol_orc.jpg" alt="" onerror="this.remove()">Horde &middot; NA &middot; PvE</small><a class="dc" href="https://discord.gg/YJ79NeX3D" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" fill="currentColor"/></svg>Join our Discord</a></div></div>';
  var MAP = "url('" + H.map + "')";
  function boss(id) { return H.bosses[id]; }
  function tabs(cur) {
    var o = ['<a class="tab" href="index.html">Raids</a>', '<a class="tab' + (cur === 'home' ? ' on' : '') + '" href="hyjal.html">Hyjal Summit</a>'];
    return '<nav class="raidnav" aria-label="Raids">' + o.join('') + '</nav>';
  }
  function list(cur, link) {
    var out = [], last = '';
    H.order.forEach(function (id) {
      var b = boss(id);
      out.push('<' + (link ? 'a href="hyjal-' + id + '.html"' : 'span') + ' class="bd hb' + (cur === id ? ' cur' : '') + '" data-b="' + id + '"' + (link ? '' : ' tabindex="0"') + '>' + b.n + '. ' + b.short + '</' + (link ? 'a' : 'span') + '>');
    });
    return out.join('');
  }
  function pinHTML(id, st) {
    var b = boss(id), p = st || b.pos;
    return '<a class="pin" data-b="' + id + '" href="hyjal-' + id + '.html" style="left:' + (p[0] * 100) + '%;top:' + (p[1] * 100) + '%" aria-label="' + b.name + '">' + b.e + '<span class="pl' + (p[1] > 0.5 ? ' up' : '') + '">' + b.short + '</span></a>';
  }
  function splash() {
    var ov = H.overview.map(function (p) { return '<p>' + p + '</p>'; }).join('');
    var pins = H.order.map(function (id) { return pinHTML(id); }).join('');
    root.innerHTML = '<div class="app map hj">' +
      '<aside class="toc"><nav>' + list('', true) + '</nav><div class="panes" id="pane">' + ov + '</div></aside>' +
      '<main>' + tabs('home') + '<div class="top"><div class="tl"></div><h1>Hyjal Summit</h1><div class="tr"><span>Level 60</span><span>20 players · 13 bosses</span></div></div>' +
      '<div class="mapstage" id="mapstage" role="group" aria-label="Hyjal Summit map">' + pins + '</div>' +
      '<p class="mapnote">Click a boss to open its fight. Pins are approximate.</p><textarea id="edit" hidden readonly></textarea></main>' +
      '<aside class="side-r"><h2>Getting in</h2><div class="info">' + H.entrances.map(function (e) { return '<p><b>' + e[0] + '</b><br>' + e[1] + '</p>'; }).join('') + '</div>' +
      '<h2 style="margin-top:6px">Wings</h2><div class="info">' + ['R', 'U', 'V', 'S'].map(function (w) { return '<p><b>' + H.wings[w] + '</b> · ' + H.wingNote[w] + '</p>'; }).join('') + '</div></aside>' + BADGE + '</div>';
    var pane = $('#pane');
    function hl(id, on) {
      $$('[data-b="' + id + '"]').forEach(function (el) { el.classList.toggle('hl', on); });
      var b = boss(id);
      pane.innerHTML = on ? '<h3>' + b.n + '. ' + b.name + '</h3><p>' + b.gist + '</p><p>' + H.wings[b.wing] + '</p>' : ov;
    }
    $$('[data-b]').forEach(function (el) {
      var id = el.dataset.b;
      ['mouseenter', 'focus'].forEach(function (e) { el.addEventListener(e, function () { hl(id, true); }); });
      ['mouseleave', 'blur'].forEach(function (e) { el.addEventListener(e, function () { hl(id, false); }); });
    });
    if (/[?&]edit/.test(location.search)) {
      var ta = $('#edit'), ms = $('#mapstage'); ta.hidden = false;
      var out = function () { ta.value = $$('.pin', ms).map(function (p) { return p.dataset.b + ': [' + (parseFloat(p.style.left) / 100).toFixed(4) + ', ' + (parseFloat(p.style.top) / 100).toFixed(4) + ']'; }).join('\n'); };
      out();
      $$('.pin', ms).forEach(function (p) {
        p.addEventListener('click', function (e) { e.preventDefault(); });
        p.addEventListener('pointerdown', function (e) {
          e.preventDefault(); p.setPointerCapture(e.pointerId);
          var mv = function (ev) { var r = ms.getBoundingClientRect(); p.style.left = Math.max(0, Math.min(100, (ev.clientX - r.left) / r.width * 100)) + '%'; p.style.top = Math.max(0, Math.min(100, (ev.clientY - r.top) / r.height * 100)) + '%'; out(); };
          p.addEventListener('pointermove', mv);
          p.addEventListener('pointerup', function () { p.removeEventListener('pointermove', mv); }, { once: true });
        });
      });
    }
  }
  function bossPage(id) {
    var b = boss(id), S = 2.4, W = 1, p = b.pos;
    function off(v) { var o = (0.5 - v * S) / (1 - S); return Math.max(0, Math.min(1, o)); }
    var ox = off(p[0]), oy = off(p[1]);
    var px = p[0] * S + (1 - S) * ox, py = p[1] * S + (1 - S) * oy;
    var abil = b.abilities.map(function (a) {
      return '<button class="ab"><div class="ico">' + a[2] + '</div><div><b>' + a[0] + '</b><span class="d">' + a[1] + '</span></div></button>';
    }).join('');
    root.innerHTML = '<div class="app hj hjb">' +
      '<aside class="toc"><nav>' + list(id, true) + '</nav></aside>' +
      '<main>' + tabs('boss') + '<div class="top"><div class="tl"><span class="tag">' + H.wings[b.wing] + '</span></div><h1>' + b.name + '</h1><div class="tr"><span>Boss ' + b.n + ' of 13</span></div></div>' +
      '<div class="stage hjstage" style="background:#000 ' + MAP + ' ' + (ox * 100) + '% ' + (oy * 100) + '%/' + (S * 100) + '% auto no-repeat">' +
      '<span class="pin hjpin" style="left:' + (px * 100) + '%;top:' + (py * 100) + '%">' + b.e + '</span><p class="hjg">' + b.gist + '</p></div></main>' +
      '<aside class="side-r"><h2>Tips</h2><div class="info"><ul class="tips">' + b.tips.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul></div>' +
      '<h2 style="margin-top:6px">Abilities</h2><div id="abils">' + abil + '</div></aside>' + BADGE + '</div>';
    $$('.ab').forEach(function (a) { a.addEventListener('click', function () { a.classList.toggle('on'); }); });
  }
  if (body.dataset.page === 'hsplash') splash(); else if (body.dataset.boss) bossPage(body.dataset.boss);
})();
