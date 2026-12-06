/* ViarnTech — site interactions */
(function () {
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Self-healing log: cycles through example scenarios ---------- */
  var log = document.getElementById('healLog');
  if (log) {
    var d = function (t) { return '<span class="d">' + t + '</span>  '; };
    var scenarios = [
      [
        d('14:02:11') + '[Jenkins] build #1287 started on main',
        d('14:03:48') + '<span class="r">✗ FAILED</span> test: payments.spec.ts',
        d('14:03:49') + '<span class="y">◆ agent</span> reading logs and recent commits…',
        d('14:03:55') + '<span class="y">◆ root cause</span> API client upgraded, timeout default 30s → 5s',
        d('14:04:02') + '<span class="y">◆ fix</span> explicit timeout in config/http.ts (branch heal/1287)',
        d('14:06:40') + '<span class="g">✓ PASSED</span> 412 tests · PR #318 opened for review'
      ],
      [
        d('02:17:04') + '[Kubernetes] payments-api pod in CrashLoopBackOff',
        d('02:17:06') + '<span class="y">◆ agent</span> reading pod events and last 200 log lines…',
        d('02:17:09') + '<span class="y">◆ root cause</span> OOMKilled: memory limit 256Mi, peak 410Mi',
        d('02:17:12') + '<span class="y">◆ fix</span> limit raised to 512Mi (policy: auto-fix)',
        d('02:17:58') + '<span class="g">✓ HEALTHY</span> 3/3 replicas ready · Slack notified'
      ],
      [
        d('09:41:20') + '[PostgreSQL] connections 498/500 on orders-db',
        d('09:41:21') + '<span class="y">◆ agent</span> checking pg_stat_activity…',
        d('09:41:23') + '<span class="y">◆ root cause</span> 312 idle sessions from report-worker',
        d('09:41:25') + '<span class="y">◆ fix</span> idle sessions cleared · pool recycled',
        d('09:41:30') + '<span class="g">✓ RECOVERED</span> 118/500 connections · ticket raised for report-worker'
      ],
      [
        d('17:05:02') + '[Argo CD] app checkout-web OutOfSync / Degraded',
        d('17:05:04') + '<span class="y">◆ agent</span> comparing live state with Git…',
        d('17:05:07') + '<span class="y">◆ root cause</span> commit a91f2c set an invalid image tag',
        d('17:05:09') + '<span class="y">◆ fix</span> revert proposed · waiting for approval in Teams',
        d('17:06:31') + '<span class="g">✓ SYNCED</span> approved by on-call · app Healthy'
      ]
    ];
    var si = 0, li = 0;
    var render = function (all) { var s = scenarios[si]; log.innerHTML = (all ? s : s.slice(0, li)).join('\n'); };
    var step = function () {
      li++; render();
      if (li < scenarios[si].length) setTimeout(step, 850);
      else setTimeout(function () { si = (si + 1) % scenarios.length; li = 0; step(); }, 3800);
    };
    render(true);
    if (!reduceMotion) setTimeout(function () { li = 0; step(); }, 2500);
  }

  /* ---------- Plug in / plug out connectors ---------- */
  var plugs = document.querySelectorAll('.plug');
  var plugCount = document.getElementById('plugCount');
  if (plugs.length && plugCount) {
    var countPlugs = function () { plugCount.textContent = document.querySelectorAll('.plug[aria-pressed="true"]').length; };
    Array.prototype.forEach.call(plugs, function (p) {
      p.addEventListener('click', function () { p.setAttribute('aria-pressed', p.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); countPlugs(); });
    });
    countPlugs();
  }

  /* ---------- Hero: rotating word ---------- */
  var rot = document.getElementById('rotWord');
  if (rot && !reduceMotion) {
    var words = ['self-healing', 'AI-agent', 'cloud-hosted', 'smart HRMS', 'secure'];
    var wi = 0;
    setInterval(function () {
      rot.classList.add('out');
      setTimeout(function () {
        wi = (wi + 1) % words.length;
        rot.textContent = words[wi];
        rot.classList.remove('out');
      }, 350);
    }, 2600);
  }

  /* ---------- Hero image slider (auto-advances, pauses on hover/focus) ---------- */
  var slider = document.getElementById('heroSlider');
  if (slider) {
    var slides = slider.querySelectorAll('.slide'), dots = slider.querySelectorAll('.dot');
    var cur = 0, timerS = null;
    var show = function (n) {
      cur = (n + slides.length) % slides.length;
      for (var k = 0; k < slides.length; k++) {
        var on = k === cur;
        slides[k].classList.toggle('is-on', on);
        slides[k].setAttribute('aria-hidden', on ? 'false' : 'true');
        slides[k].tabIndex = on ? 0 : -1;
        if (dots[k]) { dots[k].classList.toggle('is-on', on); dots[k].setAttribute('aria-pressed', on ? 'true' : 'false'); }
      }
    };
    var play = function () { if (reduceMotion) return; clearInterval(timerS); timerS = setInterval(function () { show(cur + 1); }, 4500); };
    var pause = function () { clearInterval(timerS); };
    Array.prototype.forEach.call(dots, function (d, k) { d.addEventListener('click', function () { show(k); play(); }); });
    slider.addEventListener('mouseenter', pause); slider.addEventListener('mouseleave', play);
    slider.addEventListener('focusin', pause); slider.addEventListener('focusout', play);
    show(0); play();
  }

  /* ---------- Statement: words light up as you scroll ---------- */
  var st = document.getElementById('statement');
  if (st) {
    st.innerHTML = st.textContent.trim().split(/\s+/).map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' ');
    var ws = st.querySelectorAll('.w');
    var lightUp = function () {
      var r = st.getBoundingClientRect(), vh = window.innerHeight;
      var p = reduceMotion ? 1 : Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
      var n = Math.round(p * ws.length);
      for (var k = 0; k < ws.length; k++) ws[k].classList.toggle('lit', k < n);
    };
    window.addEventListener('scroll', lightUp, { passive: true });
    window.addEventListener('resize', lightUp);
    lightUp();
  }

  /* ---------- Nav ---------- */
  var nav = document.querySelector('.nav');
  function onScroll() { if (nav) nav.classList.toggle('scrolled', window.scrollY > 10); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  var btn = document.getElementById('menuBtn'), links = document.getElementById('navLinks');
  if (btn && links) {
    btn.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.textContent = open ? 'Close' : 'Menu';
    });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { links.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.textContent = 'Menu'; }
    });
  }

  /* ---------- Active section highlight ("you are here") ---------- */
  var navAnchors = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[href^="#"]'));
  var sections = navAnchors.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); }).filter(Boolean);
  function setActive(id) {
    navAnchors.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
  }
  function flashHeading(id) {
    var sec = document.getElementById(id); if (!sec) return;
    var head = sec.querySelector('.sec-head, .about-grid, .contact-grid'); if (!head) return;
    head.classList.remove('here'); void head.offsetWidth; head.classList.add('here');
  }
  navAnchors.forEach(function (a) {
    a.addEventListener('click', function () { var id = a.getAttribute('href').slice(1); setActive(id); flashHeading(id); });
  });
  if ('IntersectionObserver' in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) setActive(en.target.id); });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
    window.addEventListener('scroll', function () { if (window.scrollY < 200) setActive(''); }, { passive: true });
  }

  /* ---------- Glassy glow: sweep blocks as they scroll into view ---------- */
  var GLOW = '.prod-card, .cell, .cloud-col, .values > div, .hosting';
  var glowBlocks = document.querySelectorAll(GLOW);
  if ('IntersectionObserver' in window && glowBlocks.length && !reduceMotion) {
    var glowSeen = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target; glowSeen.unobserve(el);
        setTimeout(function () { el.classList.add('sweep'); setTimeout(function () { el.classList.remove('sweep'); }, 1600); }, 120 * (Array.prototype.indexOf.call(el.parentNode.children, el) % 6));
      });
    }, { threshold: 0.45 });
    Array.prototype.forEach.call(glowBlocks, function (el) { glowSeen.observe(el); });
  }
  /* Light up every block in a section when you jump to it from the menu */
  function lightSection(id) {
    var sec = document.getElementById(id); if (!sec) return;
    var els = sec.querySelectorAll(GLOW);
    Array.prototype.forEach.call(els, function (el) { el.classList.add('lit'); });
    setTimeout(function () { Array.prototype.forEach.call(els, function (el) { el.classList.remove('lit'); }); }, 1800);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a && a.getAttribute('href').length > 1) setTimeout(function () { lightSection(a.getAttribute('href').slice(1)); }, 450);
  });
  if (location.hash.length > 1) setTimeout(function () { lightSection(location.hash.slice(1)); }, 600);

  /* ---------- Contact form ----------
     Sends to the formEndpoint set in config.js. Empty means demo mode. */
  var FORM_ENDPOINT = (window.VIARN_CONFIG && window.VIARN_CONFIG.formEndpoint) || '';
  var form = document.getElementById('contactForm'), status = document.getElementById('formStatus');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.elements.name.value.trim(), email = form.elements.email.value.trim();
      status.className = 'form-status';
      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        status.textContent = 'Please enter your name and a valid work email.';
        status.classList.add('err'); return;
      }
      if (!FORM_ENDPOINT) {
        status.textContent = 'Thanks, ' + name + '. This is a demo form, so the message was not sent yet.';
        status.classList.add('ok'); form.reset(); return;
      }
      var payload = {
        name: name, email: email,
        company: form.elements.company.value.trim(),
        interest: form.elements.service.value,
        details: form.elements.message.value.trim(),
        source: 'Contact form', page: location.href,
        website: form.elements.website.value  /* honeypot: real people leave it empty */
      };
      var submitBtn = form.querySelector('button[type=submit]');
      submitBtn.disabled = true; status.textContent = 'Sending…';
      fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(payload) })
        .then(function (r) {
          if (!r.ok) throw new Error();
          status.textContent = 'Thanks, ' + name + '. We will reply within one business day.';
          status.classList.add('ok'); form.reset();
        })
        .catch(function () {
          status.textContent = 'The message could not be sent. Please try again in a minute.';
          status.classList.add('err');
        })
        .then(function () { submitBtn.disabled = false; });
    });
  }

  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
