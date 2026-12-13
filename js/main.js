/* Web Animation Portfolio - Steven Hidalgo. Navigation, demos, canvas drawing and the click game. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- wireframe rows (SVG) ---------- */
  var rows = $('#wfRows');
  if (rows) {
    var NS = 'http://www.w3.org/2000/svg', out = '';
    for (var i = 0; i < 6; i++) {
      var y = 242 + i * 52;
      out += '<rect x="0" y="' + y + '" width="350" height="46" rx="6" style="fill:var(--card);stroke:var(--line)"/>' +
             '<rect x="362" y="' + y + '" width="358" height="46" rx="6" style="fill:var(--card);stroke:var(--line)"/>' +
             '<text x="12" y="' + (y + 20) + '" style="font-size:12px;font-weight:700">Week ' + (i + 1) + ' demo</text>' +
             '<text x="12" y="' + (y + 36) + '" style="font-size:10.5px">live animation</text>' +
             '<text x="374" y="' + (y + 20) + '" style="font-size:12px;font-weight:700">Code and notes</text>' +
             '<text x="374" y="' + (y + 36) + '" style="font-size:10.5px">excerpt, caption, what it taught me</text>';
    }
    rows.innerHTML = out;
  }

  /* ---------- navigation ---------- */
  var nav = $('#nav'), menuBtn = $('#menuBtn'), toTop = $('#toTop'), progress = $('#progress');
  var ids = ['home', 'design', 'week1', 'week2', 'week3', 'week4', 'week5', 'week6', 'reflection'];
  var links = $$('#nav a');
  var navH = 60;
  function setMenu(open) { nav.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', open); }
  menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[data-go]') : null;
    if (a) {
      e.preventDefault();
      goTo(a.getAttribute('data-go'));
      setMenu(false);
    } else if (!e.target.closest('#nav') && !e.target.closest('#menuBtn')) { setMenu(false); }
  });
  function goTo(id) {
    var el = document.getElementById(id);
    if (!el) return;
    var top = id === 'home' ? 0 : el.getBoundingClientRect().top + window.pageYOffset - navH + 1;
    window.scrollTo({ top: top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    try { history.replaceState(null, '', '#' + id); } catch (err) {}
  }
  function onScroll() {
    var y = window.pageYOffset, h = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (h > 0 ? Math.min(100, y / h * 100) : 0) + '%';
    toTop.classList.toggle('show', y > 25);
    var cur = 'home';
    ids.forEach(function (id) {
      var el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= navH + 80) cur = id;
    });
    links.forEach(function (l) { l.classList.toggle('active', l.getAttribute('data-go') === cur); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  toTop.addEventListener('click', function () { goTo('home'); });
  var start = (location.hash || '').slice(1);
  if (start && ids.indexOf(start) > 0) setTimeout(function () { goTo(start); }, 50);
  onScroll();

  /* ---------- motion toggle ---------- */
  var motionBtn = $('#motionBtn'), motionOff = false;
  function setMotion(off) {
    motionOff = off;
    document.body.classList.toggle('motion-off', off);
    motionBtn.textContent = 'Motion: ' + (off ? 'paused' : 'on');
    motionBtn.setAttribute('aria-pressed', off);
  }
  motionBtn.addEventListener('click', function () { setMotion(!motionOff); });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) setMotion(true);

  /* ---------- background music (starts only after a click) ---------- */
  var bgm = $('#bgm'), musicBtn = $('#musicBtn');
  bgm.volume = 0.4;
  function musicUI() { var on = !bgm.paused; musicBtn.innerHTML = '&#9835; Music: ' + (on ? 'on' : 'off'); musicBtn.setAttribute('aria-pressed', on); }
  musicBtn.addEventListener('click', function () {
    if (bgm.paused) { var p = bgm.play(); if (p && p.catch) p.catch(function () {}); } else { bgm.pause(); }
  });
  bgm.addEventListener('play', musicUI); bgm.addEventListener('pause', musicUI);

  /* ---------- Week 1: replay ---------- */
  $('#replay1').addEventListener('click', function () {
    $$('#w1balls img').forEach(function (img) { img.style.animation = 'none'; void img.offsetWidth; img.style.animation = ''; });
  });

  /* ---------- Week 3: popup form ---------- */
  var myBtn = $('#myBtn'), myForm = $('#myForm');
  function openForm() { myForm.style.display = 'block'; }
  function closeMe() { myForm.style.display = 'none'; }
  myBtn.addEventListener('click', openForm, false);
  $('#closeX').addEventListener('click', closeMe);

  /* ---------- Week 4: slide-out menu demo ---------- */
  var md = $('#menuDemo');
  md.querySelector('.burger').addEventListener('click', function () { md.classList.add('open'); });
  md.querySelector('.mx').addEventListener('click', function () { md.classList.remove('open'); });

  /* ---------- Week 5: canvas drawing ---------- */
  var c5 = $('#w5canvas'), ctx5 = c5.getContext('2d');
  var imgs = ['ball1', 'ball2', 'ball3'].map(function (n) { var im = new Image(); im.src = 'assets/' + n + '.png'; return im; });
  var themes = [['#ffffff', '#a3c2c2', '#6a9a6a'], ['#fff6e5', '#f2b58a', '#a24c1c'], ['#eef2ff', '#8da2ff', '#233a9c'], ['#ffffff', '#f6a8d6', '#8a1f66']];
  var tIdx = 0;
  function draw5() {
    var t = themes[tIdx], ctx = ctx5;
    var grd = ctx.createLinearGradient(0, 0, 1000, 300);
    grd.addColorStop(0, t[0]); grd.addColorStop(1, t[1]);
    ctx.fillStyle = grd; ctx.fillRect(0, 0, 1000, 300);
    // scaled images
    if (imgs[0].complete) {
      ctx.drawImage(imgs[0], 60, 70, 200, 200);
      ctx.drawImage(imgs[1], 520, 130, 150, 150);
      ctx.drawImage(imgs[2], 690, 160, 110, 110);
    }
    // shadowed title
    ctx.save();
    ctx.font = 'italic bold 56px Arial, sans-serif';
    ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowOffsetX = 4; ctx.shadowOffsetY = 4; ctx.shadowBlur = 4;
    ctx.fillStyle = t[2];
    ctx.fillText('Animation in Motion', 200, 130);
    ctx.restore();
    // rotated text
    ctx.save();
    ctx.translate(950, 40); ctx.rotate(Math.PI / 2);
    ctx.font = 'bold 34px Arial, sans-serif'; ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowOffsetX = 2; ctx.shadowOffsetY = 2;
    ctx.fillText('Ride On!', 0, 0);
    ctx.restore();
    // line paths
    ctx.save();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    [[820, 80], [880, 80]].forEach(function (p) {
      ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + 30, p[1] - 22); ctx.lineTo(p[0] + 60, p[1] + 14); ctx.stroke();
    });
    ctx.restore();
  }
  imgs.forEach(function (im) { im.addEventListener('load', draw5); });
  draw5();
  $('#redraw5').addEventListener('click', function () { tIdx = (tIdx + 1) % themes.length; draw5(); });

  /* ---------- Week 6: click game ---------- */
  var cv = $('#game'), g = cv.getContext('2d'), gstatus = $('#gstatus');
  var W = cv.width, H = cv.height, balls = [], gOver = false, score = 0, visible = true, last = 0;
  var audioCtx = null;
  function getColor() { return 'hsl(' + Math.floor(Math.random() * 360) + ',65%,58%)'; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pop() {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      var o = audioCtx.createOscillator(), gain = audioCtx.createGain(), t = audioCtx.currentTime;
      o.type = 'triangle'; o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(110, t + 0.12);
      gain.gain.setValueAtTime(0.35, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      o.connect(gain); gain.connect(audioCtx.destination); o.start(t); o.stop(t + 0.15);
    } catch (e) {}
  }
  function Ball() {
    this.radius = rnd(22, 52);
    this.x = rnd(this.radius, W - this.radius);
    this.y = rnd(this.radius, H - this.radius);
    var s = function () { return (Math.random() < .5 ? -1 : 1) * rnd(70, 190); };
    this.vX = s(); this.vY = s();
    this.color = getColor();
  }
  Ball.prototype.update = function (dt) {
    this.x += this.vX * dt;
    if (this.x <= this.radius || this.x >= W - this.radius) {
      this.vX = -this.vX; this.x = Math.max(this.radius, Math.min(W - this.radius, this.x)); this.color = getColor();
    }
    this.y += this.vY * dt;
    if (this.y <= this.radius || this.y >= H - this.radius) {
      this.vY = -this.vY; this.y = Math.max(this.radius, Math.min(H - this.radius, this.y)); this.color = getColor();
    }
  };
  Ball.prototype.draw = function () {
    g.beginPath(); g.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    g.fillStyle = this.color; g.fill();
    g.lineWidth = 2; g.strokeStyle = 'rgba(40,40,60,.55)'; g.stroke();
  };
  function newGame() {
    balls = []; for (var i = 0; i < 5; i++) balls.push(new Ball());
    gOver = false; score = 0; updateStatus();
  }
  function updateStatus() {
    gstatus.textContent = gOver ? 'Game over. Score = ' + score : 'Balls left: ' + balls.length;
  }
  function frame(ts) {
    var dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
    g.fillStyle = '#ffccd8'; g.fillRect(0, 0, W, H);
    if (!motionOff && !gOver && visible) balls.forEach(function (b) { b.update(dt); });
    balls.forEach(function (b) { b.draw(); });
    if (gOver) {
      g.textAlign = 'center'; g.font = '84px Arial, sans-serif';
      g.fillStyle = '#009688'; g.fillText('GAME OVER', W / 2, H / 2 - 10);
      g.font = '60px Arial, sans-serif'; g.fillStyle = '#ff0000'; g.fillText('Score = ' + score, W / 2, H / 2 + 70);
    }
    requestAnimationFrame(frame);
  }
  function getMousePos(e) {
    var r = cv.getBoundingClientRect();
    return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
  }
  cv.addEventListener('pointerdown', function (e) {
    if (gOver) return;
    var p = getMousePos(e);
    for (var i = balls.length - 1; i >= 0; i--) {
      var b = balls[i], dx = p.x - b.x, dy = p.y - b.y;
      if (dx * dx + dy * dy <= b.radius * b.radius) {
        pop(); balls.splice(i, 1); score++;
        if (balls.length <= 0) gOver = true;
        updateStatus();
        break;
      }
    }
  });
  $('#restart').addEventListener('click', newGame);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(cv);
  }
  newGame();
  requestAnimationFrame(frame);
})();
