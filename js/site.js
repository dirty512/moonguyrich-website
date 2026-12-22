(function () {
  /* ---------- phone menu ---------- */
  var burger = document.querySelector('.burger');
  if (burger) {
    var setOpen = function (open) {
      document.documentElement.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    burger.addEventListener('click', function () { setOpen(!document.documentElement.classList.contains('menu-open')); });
    document.querySelectorAll('.menu a').forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  }

  /* ---------- contact form: come back to the thank-you page ---------- */
  var next = document.querySelector('input[name="_next"]');
  if (next) next.value = new URL('thanks.html', window.location.href).href;

  /* ---------- homepage: click a song in the list and it plays in the player ---------- */
  var ytFrame = document.getElementById('mgr-yt'), plList = document.querySelector('.mgr-pl-list');
  if (ytFrame && plList) {
    var PL = 'PLHXbv9U8qnd0', ytPlayer = null, ytReady = false;
    var plLinks = [].slice.call(plList.querySelectorAll('a[data-v]'));
    var plBtn = document.getElementById('mgr-pl-play');
    var npTitle = document.getElementById('mgr-np-title'), npSub = document.getElementById('mgr-np-sub');
    var npLabel = document.getElementById('mgr-np-label'), plCover = document.getElementById('mgr-cover'),
        plFeat = ytFrame.closest ? ytFrame.closest('.mgr-feature') : ytFrame.parentNode, plArrow = document.getElementById('mgr-cover-arrow'), plCol = plList.closest ? plList.closest('.mgr-playlist-col') : null;
    var plStart = function () { plFeat.classList.add('is-started'); };
    var plPoint = function () {   /* arrow points at the list: right when side by side, down when stacked */
      if (!plArrow || !plCol) return;
      var stacked = plCol.getBoundingClientRect().top > plFeat.getBoundingClientRect().bottom - 10;
      plArrow.classList.toggle('is-down', stacked); plFeat.classList.toggle('is-stacked', stacked);
    };
    plPoint(); window.addEventListener('resize', plPoint);
    var plMark = function (vid) {
      plLinks.forEach(function (a) {
        var on = a.getAttribute('data-v') === vid;
        a.classList.toggle('is-playing', on);
        if (!on) return;
        if (npLabel) npLabel.textContent = 'NOW PLAYING';
        if (npTitle) npTitle.textContent = a.getAttribute('data-t');
        if (npSub) npSub.textContent = a.getAttribute('data-a');
        var li = a.parentNode, top = li.offsetTop;
        if (top < plList.scrollTop || top + li.offsetHeight > plList.scrollTop + plList.clientHeight) plList.scrollTop = Math.max(0, top - 8);
      });
    };
    var plState = function (e) {
      if (plBtn) plBtn.classList.toggle('is-playing', e.data === 1 || e.data === 3);
      if (e.data === 1) plStart();
      try { var d = ytPlayer.getVideoData(); if (d && d.video_id) plMark(d.video_id); } catch (err) {}
    };
    var plPlay = function (a) {
      plStart();
      var vid = a.getAttribute('data-v'), list = null;
      try { list = ytPlayer.getPlaylist(); } catch (err) {}
      var i = list ? list.indexOf(vid) : -1;
      if (i >= 0) ytPlayer.playVideoAt(i);
      else ytPlayer.loadPlaylist({ list: PL, listType: 'playlist', index: +a.getAttribute('data-i') });
      plMark(vid);
      var r = ytFrame.getBoundingClientRect();
      if (r.top < 0 || r.bottom > window.innerHeight) ytFrame.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    plList.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a[data-v]') : null;
      if (!a || !ytReady) return;      /* before the player is ready the link opens the song on YouTube */
      e.preventDefault(); plPlay(a);
    });
    if (plBtn) plBtn.addEventListener('click', function (e) {
      if (!ytReady) return;
      e.preventDefault();
      var st = ytPlayer.getPlayerState();
      if (st === 1 || st === 3) ytPlayer.pauseVideo(); else { plStart(); ytPlayer.playVideo(); }
    });
    if (plCover) plCover.addEventListener('click', function (e) {
      if (!ytReady) return;      /* before the player is ready this opens the playlist on YouTube Music */
      e.preventDefault(); plStart(); ytPlayer.playVideo();
    });
    window.onYouTubeIframeAPIReady = function () {
      ytPlayer = new YT.Player(ytFrame, { host: 'https://www.youtube-nocookie.com',
        events: { onReady: function () { ytReady = true; }, onStateChange: plState } });
    };
    var ytTag = document.createElement('script'); ytTag.src = 'https://www.youtube.com/iframe_api'; ytTag.async = true;
    document.head.appendChild(ytTag);
  }

  /* ---------- homepage: the name locks at the top, shrinks, and the page fades out under it ---------- */
  var hmName = document.querySelector('.mgr-homewrap > .mgr-hero-text'), hmBody = document.querySelector('.mgr-homebody'),
      hmHero = document.querySelector('.mgr-homewrap > .mgr-hero');
  if (hmName && hmBody && hmHero) {
    var hmMeta = hmName.querySelector('.mgr-hero-meta'), hmH1 = hmName.querySelector('h1');
    var hmQueued = false, hmH = 0, hmMetaH = 0, hmS = 1;
    var hmSize = function () {
      hmH = hmName.offsetHeight;
      hmName.style.marginTop = (-hmH) + 'px';
      hmMetaH = hmMeta ? hmMeta.offsetHeight + (parseFloat(getComputedStyle(hmMeta).marginBottom) || 0) : 0;
      hmS = window.innerWidth >= 760 ? 0.7 : 0.85;   /* size of the name once it locks, centered */
      document.documentElement.style.setProperty('--hn-h', Math.round((hmH - hmMetaH) * hmS + 16) + 'px');
    };
    var hmFade = function () {
      hmQueued = false;
      if (getComputedStyle(hmName).position !== 'sticky') {
        hmName.style.transform = ''; if (hmMeta) hmMeta.style.opacity = '';
        hmBody.style.removeProperty('--hm-ft'); return;
      }
      var p = Math.min(1, Math.max(0, (hmH - hmHero.getBoundingClientRect().bottom) / 160));
      var sc = 1 - (1 - hmS) * p;
      hmName.style.transform = p ? 'translateY(' + (-(hmMetaH * sc - 12) * p).toFixed(1) + 'px) scale(' + sc.toFixed(4) + ')' : '';
      if (hmMeta) hmMeta.style.opacity = p ? String(1 - p) : '';
      hmBody.style.setProperty('--hm-ft', Math.round(hmName.getBoundingClientRect().bottom - hmBody.getBoundingClientRect().top) + 'px');
    };
    var hmKick = function () { if (!hmQueued) { hmQueued = true; requestAnimationFrame(hmFade); } };
    window.addEventListener('scroll', hmKick, { passive: true });
    window.addEventListener('resize', function () { hmSize(); hmKick(); });
    hmSize(); hmFade();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { hmSize(); hmKick(); });
  }

  /* ---------- credits: the list fades out as it scrolls up under the title ---------- */
  var crTop = document.querySelector('.mgr-crwrap > .mgr-ptop'), crList = document.querySelector('.mgr-crlist');
  if (crTop && crList) {
    var crQueued = false;
    var crFade = function () {
      crQueued = false;
      if (getComputedStyle(crTop).position !== 'sticky') { crList.style.removeProperty('--cr-ft'); return; }
      var ft = crTop.getBoundingClientRect().bottom - crList.getBoundingClientRect().top;
      crList.style.setProperty('--cr-ft', Math.round(ft) + 'px');
    };
    var crKick = function () { if (!crQueued) { crQueued = true; requestAnimationFrame(crFade); } };
    window.addEventListener('scroll', crKick, { passive: true });
    window.addEventListener('resize', crKick);
    crFade();
  }

  /* ---------- rocket cursor (desktop mouse only) ---------- */
  function rocket(accent) {
    var mm = function (q) { return window.matchMedia ? window.matchMedia(q) : null; };
    var fine = mm('(hover: hover) and (pointer: fine)');
    var rm = mm('(prefers-reduced-motion: reduce)');
    if (!accent || !fine || !fine.matches || (rm && rm.matches) || window.innerHeight > 2200) return;
    var c = document.createElement('canvas');
    c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;pointer-events:none;z-index:60';
    document.body.appendChild(c);
    var ctx = c.getContext('2d');
    var hx = accent.replace('#', '');
    var ar = parseInt(hx.slice(0, 2), 16), ag = parseInt(hx.slice(2, 4), 16), ab = parseInt(hx.slice(4, 6), 16);
    var parts = [], thrust = 0, ang = 0, scale = 1.15, emit = 0, scrollAcc = 0, lastScroll = null;
    var vis = false, hover = false, mx = -100, my = -100, pmx = -100, pmy = -100;
    var W = 0, H = 0, D = 1, raf = null, lt = null;
    document.documentElement.classList.add('rocket-on');
    function size() {
      var w = window.innerWidth, h = window.innerHeight, d = Math.min(window.devicePixelRatio || 1, 2);
      if (w * h * d * d > 8e6) d = Math.sqrt(8e6 / (w * h));
      c.width = Math.round(w * d); c.height = Math.round(h * d);
      c.style.width = w + 'px'; c.style.height = h + 'px';
      W = w; H = h; D = d; kick();
    }
    function kick() { if (!raf) { lt = null; raf = requestAnimationFrame(tick); } }
    window.addEventListener('resize', size);
    window.addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      if (!vis) { pmx = mx; pmy = my; vis = true; }
      var t = e.target && e.target.closest ? e.target.closest('a, button, [role="button"], input, select, textarea, label') : null;
      hover = !!t; kick();
    }, { passive: true });
    window.addEventListener('mouseout', function (e) { if (!e.relatedTarget) { vis = false; kick(); } });
    window.addEventListener('scroll', function () {
      var y = window.scrollY || 0;
      if (lastScroll !== null) scrollAcc += y - lastScroll;
      lastScroll = y; kick();
    }, { passive: true });
    function tick(t) {
      raf = null;
      var dt = lt ? Math.min(0.05, (t - lt) / 1000) : 1 / 60; lt = t;
      var f = dt * 60;
      var mvx = mx - pmx, mvy = my - pmy; pmx = mx; pmy = my;
      var sd = scrollAcc; scrollAcc = 0;
      var want = Math.min(1, Math.hypot(mvx, mvy) * 0.035 + Math.abs(sd) * 0.05);
      thrust += (want - thrust) * Math.min(1, 0.25 * f);
      var tilt = Math.max(-0.55, Math.min(0.55, mvx * 0.045));
      ang += (tilt - ang) * Math.min(1, 0.18 * f);
      scale += ((hover ? 1.45 : 1.15) - scale) * Math.min(1, 0.2 * f);
      var s = scale, sin = Math.sin(ang), cos = Math.cos(ang);
      var tailX = mx - sin * 30 * s, tailY = my + cos * 30 * s;
      if (vis) {
        emit += thrust * 4.5 * f;
        while (emit >= 1 && parts.length < 220) {
          emit -= 1;
          var sp = 1.4 + thrust * 4.5 + Math.random() * 1.2, jit = (Math.random() - 0.5) * 0.7;
          var life = 0.45 + Math.random() * 0.75;
          parts.push({ x: tailX + (Math.random() - 0.5) * 4, y: tailY, vx: -Math.sin(ang + jit) * sp, vy: Math.cos(ang + jit) * sp + sd * 0.04, life: life, max: life, r: 1.4 + Math.random() * 2.2 });
        }
      } else { emit = 0; }
      ctx.setTransform(D, 0, 0, D, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      var keep = [];
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.life -= dt; if (p.life <= 0) continue;
        p.x += p.vx * f; p.y += p.vy * f;
        p.vx *= Math.pow(0.95, f); p.vy *= Math.pow(0.95, f); p.vy -= 0.02 * f;
        var k = p.life / p.max, rad = p.r * (1 + (1 - k) * 2.2), col;
        if (k > 0.72) col = 'rgba(255,244,222,' + (k * 0.95).toFixed(3) + ')';
        else if (k > 0.38) col = 'rgba(' + ar + ',' + ag + ',' + ab + ',' + (k * 0.85).toFixed(3) + ')';
        else col = 'rgba(150,152,158,' + (k * 0.55).toFixed(3) + ')';
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, Math.PI * 2); ctx.fill();
        keep.push(p);
      }
      parts = keep;
      ctx.globalCompositeOperation = 'source-over';
      if (vis) {
        ctx.save(); ctx.translate(mx, my); ctx.rotate(ang); ctx.scale(s, s);
        var L = 4 + thrust * 22 + (thrust > 0.02 ? Math.random() * 5 * thrust : 0);
        if (L > 4.5) {
          var gr = ctx.createLinearGradient(0, 27, 0, 27 + L);
          gr.addColorStop(0, 'rgba(255,248,230,0.95)');
          gr.addColorStop(0.35, 'rgba(' + ar + ',' + ag + ',' + ab + ',0.9)');
          gr.addColorStop(1, 'rgba(' + ar + ',' + ag + ',' + ab + ',0)');
          ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(-4, 27); ctx.quadraticCurveTo(0, 27 + L * 1.25, 4, 27); ctx.closePath(); ctx.fill();
        }
        ctx.fillStyle = 'rgba(' + ar + ',' + ag + ',' + ab + ',1)';
        ctx.beginPath(); ctx.moveTo(-6.5, 14); ctx.lineTo(-12, 27); ctx.lineTo(-6.5, 24); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(6.5, 14); ctx.lineTo(12, 27); ctx.lineTo(6.5, 24); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#F4F2ED'; ctx.strokeStyle = 'rgba(5,6,8,0.55)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(9.5, 8, 7, 25); ctx.lineTo(-7, 25); ctx.quadraticCurveTo(-9.5, 8, 0, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#6E737B'; ctx.fillRect(-4.5, 25, 9, 2.5);
        ctx.fillStyle = hover ? 'rgba(' + ar + ',' + ag + ',' + ab + ',1)' : '#050608';
        ctx.beginPath(); ctx.arc(0, 11.5, 2.9, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(' + ar + ',' + ag + ',' + ab + ',1)'; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.restore();
      }
      var moving = thrust > 0.01 || Math.abs(ang - tilt) > 0.002 || Math.abs(scale - (hover ? 1.45 : 1.15)) > 0.002;
      if (parts.length || moving) raf = requestAnimationFrame(tick);
    }
    size();
  }

  rocket(document.body.getAttribute('data-rocket'));
})();
