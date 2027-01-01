/* Something to do while the game gets ready (Kyle, 2026-12-31: "make it cute",
   "all terrible scale and all"): Marshmallow hops over camping gear with Truman
   behind him, on the start screen until Start is pressed. (Not on the loading
   picture: it was tried there, and a phone is too busy then to answer a tap.) The game's HUD places it (hud.gd, "The wait").
   Drawn and played in a worker, so it keeps moving while the engine starts. A tap
   still has to come through the page: when the page is held up, everything waits
   for it, so nobody is caught by a hop that never arrived.
   Without a worker it runs on the page. If it can't run at all, the game doesn't
   notice. */
(function () {
  'use strict';
  function game(say) {
    var W = 640, H = 200, G = 164, X = 176, INK = '#2b1a12', TAU = Math.PI * 2;
    var c, w = 1, h = 1, d = 1, font = 'sans-serif';
    var mode = 'idle', t = 0, run = 0, y = 0, vy = 0, held = 0, sq = 0, speed = 0, dist = 0, bonus = 0, best = 0, record = false, since = 0, next = 0, blink = 2, pace = 1, camp = false, campAt = 0, key = 'Tap';
    var things = [], flies = [], dust = [], flyAt = 0, lastBeat = 0;
    function rnd(n) { var x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); }
    function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
    function path(pts, close) { c.beginPath(); pts.forEach(function (p, i) { c[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); if (close !== false) c.closePath(); }
    function ink(fill, lw) { if (fill) { c.fillStyle = fill; c.fill(); } c.strokeStyle = INK; c.lineWidth = lw || 2.5; c.lineJoin = c.lineCap = 'round'; c.stroke(); }
    function round(x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
    function oval(x, y, a, b, r) { c.beginPath(); c.ellipse(x, y, a, b, r || 0, 0, TAU); }
    function dot(x, y, r, col) { oval(x, y, r, r); c.fillStyle = col; c.fill(); }

    /* Camping gear, each drawn standing on 0,0. [half width, height] is what he bumps into. */
    var GEAR = {
      acorn: [15, 34, function () { oval(0, -13, 13, 14); ink('#b9793a'); c.beginPath(); c.moveTo(-17, -20); c.quadraticCurveTo(0, -44, 17, -20); c.closePath(); ink('#6e4524'); path([[0, -33], [3, -40]], false); ink(); }],
      cone: [17, 42, function () { oval(0, -20, 16, 21); ink('#7a4a28'); c.lineWidth = 2; for (var i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-14 + i, -10 - i * 8); c.quadraticCurveTo(0, -2 - i * 8, 14 - i, -10 - i * 8); c.stroke(); } }],
      tent: [25, 34, function () { path([[-28, 0], [0, -36], [28, 0]]); ink('#ee7a2f'); path([[-9, 0], [0, -24], [9, 0]]); ink('#6b2f12', 2); }],
      mug: [20, 40, function () { c.beginPath(); c.arc(19, -20, 9, -1.4, 1.4); c.strokeStyle = INK; c.lineWidth = 8; c.stroke(); c.strokeStyle = '#6fa8d6'; c.lineWidth = 4; c.stroke(); round(-18, -38, 36, 38, 6); ink('#4f8fc4'); oval(0, -37, 16, 4); ink('#4a2a18', 2); c.globalAlpha = .5; c.beginPath(); for (var i = -1; i < 2; i += 2) { c.moveTo(i * 6, -46); c.quadraticCurveTo(i * 6 + 5 * Math.sin(t * 3 + i), -52, i * 6, -58); } c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke(); c.globalAlpha = 1; }],
      boot: [22, 46, function () { path([[-18, -46], [6, -46], [7, -22], [24, -14], [26, -3], [-18, -3]]); ink('#9a5b2e'); round(-20, -6, 47, 7, 3); ink('#4b3224'); c.strokeStyle = '#ffe9b8'; c.lineWidth = 2; for (var i = 0; i < 3; i++) { path([[-4, -38 + i * 8], [7, -36 + i * 8]], false); c.stroke(); } }],
      lantern: [15, 46, function () { c.beginPath(); c.arc(0, -40, 11, Math.PI, 0); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); round(-12, -34, 24, 28, 7); ink('#ffd76a'); dot(0, -19, 5 + Math.sin(t * 9), '#fff6d0'); round(-14, -8, 28, 8, 3); ink('#4a5a63'); round(-11, -39, 22, 7, 3); ink('#4a5a63'); }],
      smore: [22, 36, function () { round(-21, -9, 42, 9, 3); ink('#d79a4e'); round(-18, -16, 36, 8, 3); ink('#5b3118'); round(-16, -28, 32, 13, 6); ink('#fff6e6'); round(-21, -37, 42, 9, 3); ink('#d79a4e'); dot(-5, -22, 1.8, INK); dot(5, -22, 1.8, INK); c.beginPath(); c.arc(0, -20, 2.5, 0, Math.PI); ink(null, 1.8); }],
      fire: [20, 30, function () { var f = Math.sin(t * 14) * 3; path([[-15, -4], [-11, -24 - f], [-4, -16], [1, -40 + f], [8, -17], [13, -26 + f], [16, -4]]); ink('#ff8a2b'); path([[-7, -4], [-1, -21 - f], [8, -4]]); c.fillStyle = '#ffe07a'; c.fill(); round(-20, -8, 40, 8, 4); ink('#6b4325'); }],
      cooler: [27, 34, function () { round(-26, -26, 52, 26, 4); ink('#d8382f'); round(-28, -35, 56, 11, 4); ink('#f4f1ea'); round(-7, -17, 14, 5, 2); ink('#fff', 1.8); }]
    };
    function bird(x, y0) { var f = Math.sin(t * 13) * 12; c.save(); c.translate(x, y0); path([[14, 0], [28, -4], [27, 5]]); ink('#2f63b8', 2); oval(0, 0, 17, 10); ink('#3f7fd6'); c.beginPath(); c.moveTo(-4, -3); c.quadraticCurveTo(6, -14 - f, 16, -9 - f); c.quadraticCurveTo(12, 1, 5, 3); c.closePath(); ink('#2f63b8', 2); path([[-15, -2], [-25, 1], [-15, 4]]); ink('#ffc04d', 2); dot(-9, -3, 2.2, INK); c.restore(); }

    function mallow() {
      var up = y > 0, s = 1 + Math.max(-.28, Math.min(.24, up ? vy / 2600 : -sq)), look = mode === 'licked' ? 'o' : up ? 'wow' : 'happy';
      if (mode === 'idle') s = 1 + Math.sin(t * 2.4) * .025;
      c.fillStyle = 'rgba(10,8,20,.35)'; oval(X, G + 2, 20 - Math.min(9, y / 14), 4); c.fill();
      c.save(); c.translate(X, G - y); if (mode === 'run' && !up) c.rotate(Math.sin(run * 16) * .06); if (mode === 'licked') c.rotate(Math.min(.35, since * 2)); c.scale(1 / Math.sqrt(s), s);
      round(-17, -39, 34, 39, 9); c.fillStyle = '#fff8ec'; c.fill(); c.save(); c.clip(); c.fillStyle = '#e2a660'; c.fillRect(-20, -42, 40, 9); c.fillStyle = '#b9712f'; c.fillRect(-20, -42, 40, 5); c.fillStyle = 'rgba(150,120,190,.22)'; c.fillRect(-18, -40, 7, 42); c.restore(); round(-17, -39, 34, 39, 9); ink();
      var shut = blink < .12 && mode !== 'licked';
      [-1, 10].forEach(function (e) { if (shut) { path([[e - 3, -22], [e + 3, -22]], false); ink(null, 2); } else { oval(e, -22, 2.7, look === 'happy' ? 3.8 : 4.6); c.fillStyle = INK; c.fill(); dot(e + 1, -23.5, 1.1, '#fff'); } });
      c.globalAlpha = .55; dot(-6, -15, 3, '#ff9c9c'); dot(15, -15, 2.4, '#ff9c9c'); c.globalAlpha = 1;
      if (look === 'happy') { c.beginPath(); c.arc(4.5, -16, 3.6, .1, Math.PI - .1); ink('#7a2f2a', 1.8); } else { oval(4.5, -13, 2.6, look === 'o' ? 4 : 3.2); ink('#7a2f2a', 1.6); }
      c.restore();
    }
    function truman() {
      var near = mode === 'licked' ? Math.min(1, since * 3) : 0, x = mode === 'idle' ? 92 : 74 + 9 * Math.sin(run * 1.3) + near * 52, go = mode === 'run', bob = go ? Math.abs(Math.sin(run * 10)) * 6 : 0;
      c.fillStyle = 'rgba(10,8,20,.35)'; oval(x, G + 2, 34, 5); c.fill();
      c.save(); c.translate(x, G - bob);
      var wag = Math.sin(t * (mode === 'run' ? 16 : 11)) * 9;
      c.beginPath(); c.moveTo(-27, -30); c.quadraticCurveTo(-41, -34, -42 + wag * .3, -48 + Math.abs(wag) * .4); c.strokeStyle = INK; c.lineWidth = 10; c.lineCap = 'round'; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke();
      [[-20, 0], [-11, 2.2], [13, 1], [22, 3.2]].forEach(function (l) { var a = go ? Math.sin(run * 20 + l[1]) * 9 : 0; path([[l[0], -18], [l[0] + a, bob - 3]], false); c.strokeStyle = INK; c.lineWidth = 11; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 6; c.stroke(); });
      round(-31, -40, 60, 26, 13); c.fillStyle = '#fff'; c.fill(); c.save(); c.clip(); oval(-15, -36, 17, 13); c.fillStyle = '#26232c'; c.fill(); c.restore(); round(-31, -40, 60, 26, 13); ink();
      var hx = 30 + near * 4, hy = -50 + (go ? Math.sin(run * 10) * 2 : 0);
      c.save(); c.translate(hx, hy);
      if (mode !== 'idle' || Math.sin(t * .9) > 0) { c.beginPath(); var L = 9 + near * 13 * (.6 + .4 * Math.sin(since * 16)); c.moveTo(8, 9); c.quadraticCurveTo(10 + near * 16, 12 + (1 - near) * L, 13 + near * L, 9 + (1 - near) * L); c.strokeStyle = INK; c.lineWidth = 9; c.stroke(); c.strokeStyle = '#ff8fa3'; c.lineWidth = 5; c.stroke(); }
      oval(0, 0, 17, 16); ink('#26232c'); path([[-1, -14], [5, -14], [9, 0], [2, 4]]); c.fillStyle = '#fff'; c.fill(); oval(14, 6, 12, 8); ink('#fff'); oval(24, 2, 4, 3.4); c.fillStyle = INK; c.fill();
      dot(5, -3, 3.1, '#5a3417'); dot(6, -4.2, 1.2, '#fff');
      c.save(); c.translate(-10, -8); c.rotate((go ? Math.sin(run * 20) * .35 : 0) + .25); round(-7, -2, 13, 29, 7); ink('#26232c'); c.restore();
      c.restore();
      path([[14, -36], [27, -34]], false); c.strokeStyle = INK; c.lineWidth = 7; c.stroke(); c.strokeStyle = '#c8402f'; c.lineWidth = 3.5; c.stroke();
      c.restore();
      if (near) for (var i = 0; i < 3; i++) { var p = (since * .8 + i / 3) % 1; c.globalAlpha = 1 - p; heart(X + 22 + i * 13, G - 48 - p * 34, 5); c.globalAlpha = 1; }
    }
    function heart(x, y0, r) { c.beginPath(); c.moveTo(x, y0 + r); c.bezierCurveTo(x - r * 2, y0 - r * .6, x - r * .7, y0 - r * 1.7, x, y0 - r * .5); c.bezierCurveTo(x + r * .7, y0 - r * 1.7, x + r * 2, y0 - r * .6, x, y0 + r); c.fillStyle = '#ff7a8c'; c.fill(); }

    function camping() {
      var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0f1b45'); g.addColorStop(.75, '#27406b'); g.addColorStop(1, '#2f5a55'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (var i = 0; i < 34; i++) { c.globalAlpha = .35 + .4 * Math.abs(Math.sin(t * 1.3 + i)); dot(rnd(i) * W, rnd(i + 50) * 92, .8 + rnd(i + 3) * .9, '#fff3d6'); } c.globalAlpha = 1;
      c.save(); oval(560, 38, 17, 17); c.fillStyle = '#ffeec2'; c.fill(); oval(552, 33, 15, 15); c.fillStyle = '#142250'; c.fill(); c.restore();
      [[.12, '#16305a', 78, 30, 95], [.3, '#143a3f', 92, 44, 128]].forEach(function (r, n) {
        for (var i = -1; i < 12; i++) { var step = r[2], off = (dist * r[0]) % step, k = i + Math.floor(dist * r[0] / step), x = i * step - off + rnd(k + n * 40) * 24, tall = r[4] * (.7 + .5 * rnd(k + 9 + n * 40)), wd = r[3];
          c.fillStyle = r[1]; c.beginPath(); for (var j = 0; j < 3; j++) { var top = G - tall + j * tall * .22, b = G - tall * .52 + j * tall * .24; c.moveTo(x, top); c.lineTo(x + wd * (.5 + j * .22), b); c.lineTo(x - wd * (.5 + j * .22), b); c.closePath(); } c.rect(x - 4, G - tall * .3, 8, tall * .3); c.fill(); } });
      c.beginPath(); for (var x = 0; x <= W; x += 8) { var yy = 14 + 9 * Math.abs(Math.sin((x + dist * .3) / 105)); c[x ? 'lineTo' : 'moveTo'](x, 24 - yy + 12); } c.strokeStyle = 'rgba(20,14,20,.8)'; c.lineWidth = 1.6; c.stroke();
      var st = 34, o2 = (dist * .3) % st; for (i = 0; i < 21; i++) { x = i * st - o2; yy = 14 + 9 * Math.abs(Math.sin((x + dist * .3) / 105)); c.globalAlpha = .25; dot(x, 28 + 12 - yy, 8, '#ffd76a'); c.globalAlpha = 1; dot(x, 28 + 12 - yy, 3.2, '#ffe9a3'); }
      c.fillStyle = '#7d5533'; c.fillRect(0, G - 3, W, H - G + 3); c.fillStyle = '#5f9a45'; c.fillRect(0, G - 5, W, 8); path([[0, G - 5], [W, G - 5]], false); ink(null, 2.5);
      for (i = 0; i < 17; i++) { var s2 = 42, k2 = i + Math.floor(dist / s2); x = i * s2 - dist % s2 + rnd(k2) * 26; if (rnd(k2 + 5) > .45) { path([[x - 4, G - 4], [x - 6, G - 12], [x, G - 5], [x + 2, G - 14], [x + 5, G - 4]]); c.fillStyle = '#7fbf57'; c.fill(); } else { oval(x, G + 14 + rnd(k2 + 2) * 12, 5, 3); c.fillStyle = '#a98055'; c.fill(); } }
    }
    function words(s, x, y0, size, align, fill) { c.font = size + 'px ' + font; c.textAlign = align; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = size * .24; c.strokeText(s, x, y0); c.fillStyle = fill || '#fff3dc'; c.fillText(s, x, y0); }
    function score() { return Math.floor(dist / 24) + bonus; }

    function draw() {
      c.setTransform(d * w / W, 0, 0, d * h / H, 0, 0); camping();
      things.forEach(function (o) { c.save(); if (o.kind === 'bird') bird(o.x, G - o.up); else { c.fillStyle = 'rgba(10,8,20,.35)'; oval(o.x, G + 2, GEAR[o.kind][0] + 5, 4); c.fill(); c.translate(o.x, G); GEAR[o.kind][2](); } c.restore(); });
      flies.forEach(function (f) { var yy = G - f.up + Math.sin(t * 4 + f.x) * 3; c.globalAlpha = .3; dot(f.x, yy, 11, '#e9ff8a'); c.globalAlpha = 1; dot(f.x, yy, 4, '#f6ffb0'); });
      truman(); dust.forEach(function (p) { c.globalAlpha = p.a; dot(p.x, p.y, p.r, '#d9bd93'); }); c.globalAlpha = 1; mallow();
      if (mode !== 'idle') { words(String(score()), W - 14, 62, 24, 'right'); if (best) words('Best ' + best, W - 14, 84, 13, 'right', '#ffd9a0'); }
      if (mode === 'idle') words(key + ' to hop!', W * .66, 88, 30, 'center');
      if (mode === 'licked') { words(record ? 'Licked! New best!' : 'Licked!', W * .62, 78, 30, 'center'); if (since > .7) words(key + ' to hop again', W * .62, 108, 18, 'center', '#ffd9a0'); }
      if (camp) { var u = Math.min(1, (t - campAt) * 4); words('Camp is ready!', 16, 62 - (1 - u) * 30, 20, 'left', '#c9f29a'); }
    }
    function step(dt) {
      t += dt; blink -= dt; if (blink < 0) blink = 1.5 + Math.random() * 3; sq *= Math.exp(-dt * 11);
      dust.forEach(function (p) { p.x -= speed * dt * .6; p.y -= 14 * dt; p.a -= dt * 2; }); dust = dust.filter(function (p) { return p.a > 0; });
      if (mode === 'licked') since += dt;
      if (mode !== 'run' && y <= 0) return;
      if (y > 0 || vy > 0) { vy -= (held > 0 && vy > 0 ? 1150 : 1900) * dt; held -= dt; y += vy * dt; if (y <= 0) { y = 0; vy = 0; sq = .3; for (var i = 0; i < 5; i++) dust.push({ x: X - 14 + i * 7, y: G - 2, r: 2 + Math.random() * 3, a: .8 }); } }
      if (mode !== 'run') return;
      run += dt; speed = Math.min(430, 235 + run * 4.2); dist += speed * dt; next -= speed * dt;
      if (next <= 0) {
        if (dist > 4200 && Math.random() < .18) things.push({ kind: 'bird', x: W + 40, up: 92 });
        else { var easy = dist < 1500, k = pick(easy ? ['acorn', 'tent', 'mug', 'smore', 'cone'] : Object.keys(GEAR)); things.push({ kind: k, x: W + 40 }); if (dist > 3000 && Math.random() < .25) things.push({ kind: 'acorn', x: W + 40 + GEAR[k][0] + 18 }); }
        next = speed * (1.05 + Math.random() * .9);
        if (Math.random() < .4) flies.push({ x: W + 40 + next * .5, up: 60 + Math.random() * 40 });
      }
      things.forEach(function (o) { o.x -= speed * dt * (o.kind === 'bird' ? 1.15 : 1); }); flies.forEach(function (f) { f.x -= speed * dt; });
      things = things.filter(function (o) { return o.x > -60; });
      flies = flies.filter(function (f) { if (Math.abs(f.x - X) < 24 && Math.abs(f.up - y - 20) < 30) { bonus += 10; return false; } return f.x > -20; });
      for (var j = 0; j < things.length; j++) { var o = things[j], hit = o.kind === 'bird' ? Math.abs(o.x - X) < 26 && y + 36 > o.up - 6 && y < o.up + 6 : Math.abs(o.x - X) < GEAR[o.kind][0] + 9 && y < GEAR[o.kind][1] - 7;
        if (hit) { mode = 'licked'; since = 0; vy = Math.min(vy, 0); record = score() > best; if (record) { best = score(); say({ best: best }); } say({ mode: mode }); break; } }
    }
    function hop() {
      if (mode === 'idle' || (mode === 'licked' && since > .45)) { mode = 'run'; run = 0; dist = 0; bonus = 0; things = []; flies = []; next = 420; y = 0; vy = 0; say({ mode: mode }); }
      if (mode === 'run' && y < 7 && vy <= 0) { y = Math.max(y, .1); vy = 560; held = .2; sq = 0; }
    }
    var last = 0, clock = function () { return performance.now(); };
    return {
      size: function (a, b, e) { w = a; h = b; d = e; c.canvas.width = Math.max(1, a * e); c.canvas.height = Math.max(1, b * e); draw(); },
      begin: function (ctx, f, b, k) { c = ctx; if (f) font = f; best = b || 0; if (k) key = k; lastBeat = last = clock(); },
      frame: function (alone) {                                   // alone: on the page itself, with no beat to miss
        var now = clock(), dt = Math.min(.05, (now - last) / 1000); last = now;
        var want = alone || now - lastBeat < 260 ? 1 : 0; pace += (want - pace) * Math.min(1, dt * (want ? 5 : 30)); if (pace < .02) pace = 0;
        if (mode === 'run') { var n = dt * pace; while (n > 0) { step(Math.min(n, .017)); n -= .017; } if (pace < .5) { t += dt * .5; } } else step(dt);
        draw();
      },
      tell: function (m) { lastBeat = clock(); if (m.hop) hop(); if (m.up) held = 0; if (m.key) key = m.key; if (m.camp !== undefined) { if (m.camp && !camp) campAt = t; camp = m.camp; } },
      look: function () { return { mode: mode, camp: camp, score: score(), y: y, pace: pace, t: t, near: things.filter(function (o) { return o.x > X - 20; }).map(function (o) { return [o.kind, Math.round(o.x - X), o.kind === 'bird' ? 0 : GEAR[o.kind][0]]; })[0] || null, speed: speed }; }
    };
  }
  function worker() {
    var g = game(function (m) { postMessage(m); }), on = false, going = false, up = false;
    var next = self.requestAnimationFrame ? self.requestAnimationFrame.bind(self) : function (f) { setTimeout(f, 16); };
    function frame() { if (!on) { going = false; return; } g.frame(false); next(frame); }
    function wake() { if (up && on && !going) { going = true; next(frame); } }
    onmessage = function (e) {
      var m = e.data;
      if (m.canvas) { var go = function (f) { g.begin(m.canvas.getContext('2d'), f, m.best, m.key); g.size(m.w, m.h, m.d); up = true; wake(); };
        if (m.font && self.FontFace) { var f = new FontFace('Lilita One', m.font); f.load().then(function () { self.fonts.add(f); go("'Lilita One', sans-serif"); }, function () { go(); }); } else go(); return; }
      if (!up) { if (m.on !== undefined) on = m.on; return; }
      if (m.w) g.size(m.w, m.h, m.d);
      if (m.on !== undefined) { on = m.on; wake(); }
      g.tell(m); if (m.look) postMessage({ look: g.look() });
    };
  }

  var BEST = 'ota-hop-best', box = null, cv, job = null, g = null, mode = 'idle', overAt = 0, shown = false, ready = false, placed = null, beat = 0, down = false, seen = null;
  function best() { try { return +localStorage.getItem(BEST) || 0; } catch (e) { return 0; } }
  function heard(m) { if (m.best) try { localStorage.setItem(BEST, m.best); } catch (e) {} if (m.mode) { mode = m.mode; overAt = performance.now(); } if (m.look) seen = m.look; }
  function tell(m) { if (m.hop) used = true; if (job) job.postMessage(m); else if (g) { if (m.w) g.size(m.w, m.h, m.d); g.tell(m); if (m.look) seen = g.look(); } }
  function where() {                                              // css pixels: the HUD's place, or over the loading bar
    var W = innerWidth, H = innerHeight;
    if (placed) return [placed[0] * W, placed[1] * H, placed[2] * W, placed[3] * H];
    var w = Math.min(W * .92, 600, H * .46 * 3.2), h = w / 3.2; return [(W - w) / 2, H * .845 - h, w, h];
  }
  var was = '';
  function lay() {
    if (!box) return; var r = where(), k = r.map(Math.round).join(); if (k === was) return; was = k;
    box.style.left = r[0] + 'px'; box.style.top = r[1] + 'px'; box.style.width = r[2] + 'px'; box.style.height = r[3] + 'px';
    tell({ w: r[2], h: r[3], d: Math.min(devicePixelRatio || 1, 2) });
  }
  function make() {
    if (box) return true;
    try {
      box = document.createElement('div'); cv = document.createElement('canvas'); box.id = 'ota-waiting'; box.setAttribute('role', 'button'); box.tabIndex = 0; box.setAttribute('aria-label', 'Mini game: tap to make Marshmallow hop');
      box.style.cssText = 'position:fixed;z-index:2147482000;cursor:pointer;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;border-radius:14px;overflow:hidden;box-shadow:0 0 0 3px #fff3dc,0 0 0 5px #2b1a12,0 6px 18px rgba(0,0,0,.4)';
      box.attachShadow({ mode: 'open' }).appendChild(cv);        // out of Godot's sight: it takes the first canvas it finds
      cv.style.cssText = 'display:block;width:100%;height:100%';
      var r = where(), dd = Math.min(devicePixelRatio || 1, 2), key = matchMedia('(pointer: coarse)').matches ? 'Tap' : 'Space';
      was = ''; document.documentElement.appendChild(box);
      if (cv.transferControlToOffscreen && window.Worker) {
        job = new Worker(URL.createObjectURL(new Blob([game.toString() + '(' + worker.toString() + ')()'], { type: 'text/javascript' })));
        job.onmessage = function (e) { heard(e.data); }; job.onerror = function () { stop(); dead = true; };
        var off = cv.transferControlToOffscreen(), f = window.OTA_FONT && Uint8Array.from(atob(window.OTA_FONT), function (x) { return x.charCodeAt(0); }).buffer;
        job.postMessage({ canvas: off, w: r[2], h: r[3], d: dd, font: f, best: best(), key: key }, [off]);
      } else {
        g = game(heard); g.begin(cv.getContext('2d'), window.OTA_FONT ? "'Lilita One', sans-serif" : '', best(), key); g.size(r[2], r[3], dd);
        (function frame() { if (!g) return; if (shown) g.frame(true); requestAnimationFrame(frame); })();
      }
      box.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); down = true; tell({ hop: true, key: e.pointerType === 'touch' ? 'Tap' : undefined }); });
      ['touchstart', 'touchend', 'mousedown', 'click'].forEach(function (n) { box.addEventListener(n, function (e) { e.stopPropagation(); if (e.cancelable) e.preventDefault(); }, { passive: false }); });
      box.addEventListener('click', function (e) { if (e.detail === 0) window.otaWait.hop(); });     // a screen reader's press: no pointer came before it
      beat = setInterval(function () { lay(); if (shown) tell({ beat: true }); }, 80);
      mode = 'idle'; lay(); return true;
    } catch (e) { stop(); dead = true; return false; }
  }
  var dead = false, used = false;                                 // used: somebody has played it
  function stop() { clearInterval(beat); if (job) job.terminate(); job = null; g = null; if (box) box.remove(); box = null; shown = false; used = false; mode = 'idle'; }
  function show(v) { if (v && (dead || !make())) return false; if (!box || v === shown) return shown; shown = v; box.style.display = v ? 'block' : 'none'; tell({ on: v }); return shown; }
  addEventListener('pointerup', function () { if (down) { down = false; tell({ up: true }); } }, true);
  addEventListener('pointercancel', function () { down = false; tell({ up: true }); }, true);
  /* Space, W and up hop here while it shows. Enter goes on to the game: Start. */
  var KEYS = { Space: 1, ArrowUp: 1, KeyW: 1 };
  addEventListener('keydown', function (e) { if (!shown || !(KEYS[e.code] || e.code === 'Enter' && document.activeElement === box)) return; e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) tell({ hop: true, key: 'Space' }); }, true);
  addEventListener('keyup', function (e) { if (!shown || !(KEYS[e.code] || e.code === 'Enter' && document.activeElement === box)) return; e.stopImmediatePropagation(); tell({ up: true }); }, true);

  /* For the game (hud.gd). Fractions of the window, so nothing here knows its units. */
  window.otaWait = {
    place: function (x, y, w, h) { placed = [x, y, w, h]; lay(); },
    show: show,
    on: function () { return shown; },
    camp: function (v) { ready = v; tell({ camp: v }); },
    hop: function (key) { tell({ hop: true, key: key }); setTimeout(function () { tell({ up: true }); }, 130); },
    used: function () { return used; },
    ready: function () { return ready; },                      // camp is: Start can be pressed
    busy: function () { return shown && (mode === 'run' || (mode === 'licked' && performance.now() - overAt < 900)); },
    end: stop,
    look: function () { tell({ look: true }); return seen; }
  };
})();
