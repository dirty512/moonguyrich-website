/* Credits background tweak panel. Only shows when the address has ?tweak in it. */
(function () {
  if (!/[?&]tweak\b/.test(window.location.search)) return;
  var bg = document.querySelector('.mgr-crbg');
  if (!bg) return;
  var img = bg.querySelector('img');

  var PHOTOS = [
    ['Color-light room (current)', 'img/12-credits-background.jpg', 30],
    ['Studio, standing', 'img/05-home-contact.jpg', 35],
    ['Hallway, hoodie', 'img/13-videos-header.jpg', 35],
    ['At the MPC', 'img/ms/ms-studio.jpg', 40],
    ['Studio portrait', 'img/about-portrait.jpg', 30],
    ['Sunglasses close-up', 'img/04-home-playlist-cover.jpg', 30],
    ['Neon studio', 'img/01-home-hero-neon.jpg', 40],
    ['Interview on camera', 'img/02-home-hero-interview.jpg', 45]
  ];
  var st = { photo: 0, op: 85, fade: 35, color: false, pos: 30, fixed: true };

  var css = document.createElement('style');
  css.textContent =
    '.tw{position:fixed;right:16px;bottom:16px;z-index:200;width:300px;max-width:calc(100vw - 32px);box-sizing:border-box;padding:16px 16px 14px;' +
    'background:rgba(14,15,18,.96);border:1px solid #2A2E35;border-radius:14px;color:#EDEBE6;font:13px/1.4 Inter,system-ui,sans-serif;' +
    'box-shadow:0 20px 60px rgba(0,0,0,.5);-webkit-font-smoothing:antialiased}' +
    '.tw h3{margin:0 0 12px;font-size:11px;font-weight:500;letter-spacing:.3em;text-transform:uppercase;color:#B9A06A}' +
    '.tw label{display:block;margin:12px 0 6px;color:#A5AAB2;font-size:12px}' +
    '.tw .row{display:flex;align-items:center;gap:8px}' +
    '.tw select{flex:1;min-width:0;padding:8px;background:#050608;color:#F4F2ED;border:1px solid #3A3E45;border-radius:8px;font:inherit}' +
    '.tw button{padding:7px 11px;background:#1A1C21;color:#F4F2ED;border:1px solid #3A3E45;border-radius:8px;font:inherit;cursor:pointer}' +
    '.tw button.on{background:#F4F2ED;color:#050608;border-color:#F4F2ED}' +
    '.tw input[type=range]{flex:1;accent-color:#B9A06A}' +
    '.tw .val{width:42px;text-align:right;color:#F4F2ED;font-variant-numeric:tabular-nums}' +
    '.tw .sum{margin-top:14px;padding-top:12px;border-top:1px solid #2A2E35;color:#C3C6CC;font-size:12px}' +
    '.tw .foot{display:flex;justify-content:space-between;gap:8px;margin-top:10px}' +
    '.tw.min .body{display:none}.tw.min{width:auto}';
  document.head.appendChild(css);

  var p = document.createElement('div');
  p.className = 'tw';
  var opts = PHOTOS.map(function (ph, i) { return '<option value="' + i + '">' + (i + 1) + '. ' + ph[0] + '</option>'; }).join('');
  p.innerHTML =
    '<div class="row" style="justify-content:space-between"><h3 style="margin:0">Background tweaks</h3><button data-k="min" title="Hide or show">–</button></div>' +
    '<div class="body">' +
    '<label>Photo</label><div class="row"><button data-k="prev">◀</button><select data-k="photo">' + opts + '</select><button data-k="next">▶</button></div>' +
    '<label>How visible the photo is</label><div class="row"><input type="range" min="15" max="100" data-k="op"><span class="val" data-v="op"></span></div>' +
    '<label>Dark fade over the photo</label><div class="row"><input type="range" min="0" max="85" data-k="fade"><span class="val" data-v="fade"></span></div>' +
    '<label>Framing (top ↔ bottom of the photo)</label><div class="row"><input type="range" min="0" max="100" data-k="pos"><span class="val" data-v="pos"></span></div>' +
    '<label>Look</label><div class="row"><button data-k="bw">Black &amp; white</button><button data-k="col">Color</button></div>' +
    '<label>While scrolling</label><div class="row"><button data-k="fix">Stays put</button><button data-k="scroll">Scrolls away</button></div>' +
    '<div class="sum" data-k="sum"></div>' +
    '<div class="foot"><button data-k="reset">Reset</button><button data-k="copy">Copy my picks</button></div>' +
    '</div>';
  document.body.appendChild(p);
  var $ = function (k) { return p.querySelector('[data-k="' + k + '"]'); };

  function summary() {
    return 'Photo ' + (st.photo + 1) + ' (' + PHOTOS[st.photo][0].replace(' (current)', '') + '), visible ' + st.op + '%, fade ' + st.fade +
      '%, framing ' + st.pos + '%, ' + (st.color ? 'color' : 'black & white') + ', ' + (st.fixed ? 'stays put' : 'scrolls away');
  }
  function apply() {
    var src = PHOTOS[st.photo][1];
    if (img.getAttribute('src') !== src) img.setAttribute('src', src);
    bg.style.setProperty('--cr-op', st.op / 100);
    bg.style.setProperty('--cr-fade', st.fade / 100);
    bg.style.setProperty('--cr-gray', st.color ? 0 : 1);
    bg.style.setProperty('--cr-pos', '50% ' + st.pos + '%');
    bg.style.position = st.fixed ? 'sticky' : 'relative';
    $('photo').value = st.photo;
    ['op', 'fade', 'pos'].forEach(function (k) { $(k).value = st[k]; p.querySelector('[data-v="' + k + '"]').textContent = st[k] + '%'; });
    $('bw').classList.toggle('on', !st.color); $('col').classList.toggle('on', st.color);
    $('fix').classList.toggle('on', st.fixed); $('scroll').classList.toggle('on', !st.fixed);
    $('sum').textContent = summary();
  }
  function setPhoto(i) { st.photo = (i + PHOTOS.length) % PHOTOS.length; st.pos = PHOTOS[st.photo][2]; apply(); }

  $('photo').addEventListener('change', function () { setPhoto(+this.value); });
  $('prev').addEventListener('click', function () { setPhoto(st.photo - 1); });
  $('next').addEventListener('click', function () { setPhoto(st.photo + 1); });
  ['op', 'fade', 'pos'].forEach(function (k) { $(k).addEventListener('input', function () { st[k] = +this.value; apply(); }); });
  $('bw').addEventListener('click', function () { st.color = false; apply(); });
  $('col').addEventListener('click', function () { st.color = true; apply(); });
  $('fix').addEventListener('click', function () { st.fixed = true; apply(); });
  $('scroll').addEventListener('click', function () { st.fixed = false; apply(); });
  $('reset').addEventListener('click', function () { st = { photo: 0, op: 85, fade: 35, color: false, pos: 30, fixed: true }; apply(); });
  $('min').addEventListener('click', function () { p.classList.toggle('min'); this.textContent = p.classList.contains('min') ? '+' : '–'; });
  $('copy').addEventListener('click', function () {
    var b = this, t = summary();
    var done = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy my picks'; }, 1500); };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, function () { window.prompt('Copy this:', t); });
    else window.prompt('Copy this:', t);
  });
  apply();
})();
