/* S Pinter Youth Project homepage: interactions and motion.
   Built from the Claude design canvas. A tiny "DCLogic" helper below
   stands in for the canvas runtime: setState() re-applies renderVals()
   to elements marked with data-* attributes in index.html. */
class DCLogic {
  constructor(props) { this.props = props || {}; this.state = {}; }
  setState(patch, cb) {
    Object.assign(this.state, typeof patch === 'function' ? patch(this.state) : patch);
    this.render();
    if (cb) cb();
  }
  render() {
    const v = this.renderVals();
    document.querySelectorAll('[data-class]').forEach((el) => {
      if (el.__base === undefined) el.__base = el.className.replace(/\b(is-top|is-scrolled|bursting)\b/g, '').trim();
      const extra = v[el.dataset.class];
      el.className = (el.__base + ' ' + (extra || '')).trim();
    });
    document.querySelectorAll('[data-text]').forEach((el) => { el.textContent = v[el.dataset.text]; });
    document.querySelectorAll('[data-if]').forEach((el) => { el.hidden = !v[el.dataset.if]; });
    document.querySelectorAll('*').forEach((el) => {
      for (const a of el.attributes) {
        if (a.name.startsWith('data-attr-')) el.setAttribute(a.name.slice(10), String(v[a.value]));
        else if (a.name.startsWith('data-style-')) el.style.setProperty(a.name.slice(11), v[a.value]);
      }
    });
  }
  mount() {
    document.querySelectorAll('[data-on-click]').forEach((el) => {
      el.addEventListener('click', (e) => { const fn = this.renderVals()[el.dataset.onClick]; if (fn) fn(e); });
    });
    document.querySelectorAll('[data-on-input]').forEach((el) => {
      el.addEventListener('input', (e) => { const fn = this.renderVals()[el.dataset.onInput]; if (fn) fn(e); });
    });
    this.render();
    if (this.componentDidMount) this.componentDidMount();
  }
}

class Component extends DCLogic {
  constructor(props) {
    super(props);
    // A Donate link can carry ?amount=50&freq=monthly from another page.
    let amount = 50, monthly = false;
    try {
      const q = new URLSearchParams(window.location.search);
      const n = parseInt(q.get('amount'), 10);
      if (n > 0 && n < 100000) amount = n;
      monthly = q.get('freq') === 'monthly';
    } catch (e) { /* old browser: keep defaults */ }
    this.state = { amount, monthly, menuOpen: false, scrolled: false };
    this.onScroll = this.onScroll.bind(this);
    this.burst = this.burst.bind(this);
  }
  renderVals() {
    const { amount, monthly, menuOpen } = this.state;
    const v = {
      menuOpen,
      toggleMenu: () => this.setState({ menuOpen: !menuOpen }),
      isOnce: !monthly, isMonthly: monthly,
      pickOnce: () => this.setState({ monthly: false }),
      pickMonthly: () => this.setState({ monthly: true }),
      onceBg: monthly ? 'transparent' : '#FFFFFF', onceInk: monthly ? '#FFFFFF' : '#4A0D2E',
      monthlyBg: monthly ? '#FFFFFF' : 'transparent', monthlyInk: monthly ? '#4A0D2E' : '#FFFFFF',
      giveLabel: 'Give £' + amount + (monthly ? ' a month' : ''),
      giveHref: 'donate.html?amount=' + amount + (monthly ? '&freq=monthly' : '') + '#give',
      isOther: [10, 50, 250].indexOf(amount) < 0,
      otherValue: [10, 50, 250].indexOf(amount) < 0 ? String(amount) : '',
      setOther: (e) => {
        const n = Math.round(parseFloat(e.target.value));
        if (n > 0 && n < 100000) this.setState({ amount: n });
      }
    };
    [10, 50, 250].forEach((n) => {
      const on = amount === n;
      v['is' + n] = on;
      v['pick' + n] = () => this.setState({ amount: n });
      v['bg' + n] = on ? '#FFFFFF' : '#87305F';
      v['ink' + n] = on ? '#6F1746' : '#FFFFFF';
    });
    v.headCls = this.state.scrolled ? 'is-scrolled' : 'is-top';
    v.burstCls = this.state.burst ? 'bursting' : '';
    v.burst = this.burst;
    return v;
  }
  componentDidMount() {
    window.addEventListener('scroll', this.onScroll, { passive: true }); this.onScroll();
    // The kids walk out by themselves only on the first page of a visit.
    // Clicking the logo still sends them out on any page.
    let walked = false;
    try { walked = sessionStorage.getItem('spyp-kids-walked') === '1'; sessionStorage.setItem('spyp-kids-walked', '1'); } catch (e) { /* storage blocked: walk every time */ }
    if (!walked) this.tripT = setTimeout(() => this.kidsTrip(), 900);

    this.drawT = setTimeout(() => this.setupDraw(), 120);
  }
  setupDraw() {
    if (!window.IntersectionObserver) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const root = document.querySelector('.dd-light');
    if (!root) return;
    const svgs = Array.from(root.querySelectorAll('svg')).filter((svg) => !svg.closest('header') && !svg.closest('.dd-walker') && !svg.classList.contains('dd-spark') && !svg.closest('.dd-logo'));
    const groups = [];
    svgs.forEach((svg) => {
      const paths = Array.from(svg.querySelectorAll('path, circle, ellipse, line, polyline')).filter((p) => {
        const cs = getComputedStyle(p);
        return cs.stroke && cs.stroke !== 'none' && (cs.fill === 'none' || cs.fill === 'rgba(0, 0, 0, 0)' || p.getAttribute('fill') === 'none');
      });
      if (!paths.length) return;
      const big = svg.getBoundingClientRect().width > 300;
      paths.forEach((p) => {
        let len = 1;
        const ns = p.getAttribute('vector-effect') === 'non-scaling-stroke' || getComputedStyle(p).vectorEffect === 'non-scaling-stroke';
        if (ns && p.getTotalLength && p.getScreenCTM) {
          const total = p.getTotalLength(), m = p.getScreenCTM(), n = 80; let prev = null; len = 0;
          for (let k = 0; k <= n; k++) {
            const pt = p.getPointAtLength(total * k / n);
            const x = m.a * pt.x + m.c * pt.y + m.e, y = m.b * pt.x + m.d * pt.y + m.f;
            if (prev) len += Math.hypot(x - prev[0], y - prev[1]);
            prev = [x, y];
          }
          len = Math.ceil(len + 4);
        } else {
          p.setAttribute('pathLength', '1');
        }
        p.style.strokeDasharray = len + ' ' + (len * 2);
        p.style.strokeDashoffset = String(len);
        p.style.opacity = '0';
        p.addEventListener('transitionend', (ev) => {
          if (ev.propertyName !== 'stroke-dashoffset') return;
          p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; p.style.transition = '';
          if (!ns) p.removeAttribute('pathLength');
        });
      });
      svg.__ddDraw = { paths, dur: big ? 2.6 : 1.6 };
      groups.push(svg);
    });
    if (!groups.length) return;
    this.drawObs = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const svg = en.target, d = svg.__ddDraw;
        this.drawObs.unobserve(svg);
        if (!d) return;
        d.paths.forEach((p, k) => {
          const delay = 0.2 + k * 0.28;
          p.style.transition = 'stroke-dashoffset ' + d.dur + 's cubic-bezier(.45,.05,.35,1) ' + delay + 's, opacity .01s linear ' + delay + 's';
          requestAnimationFrame(() => requestAnimationFrame(() => { p.style.strokeDashoffset = '0'; p.style.opacity = '1'; }));
        });
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0 });
    groups.forEach((g) => this.drawObs.observe(g));
  }
  kidsTrip() {
    if (this.tripping) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const kids = [document.querySelector('.dd-logo-girl'), document.querySelector('.dd-logo-boy')];
    if (!kids[0] || !kids[1] || !kids[0].animate) return;
    this.tripping = true;
    const W = window.innerWidth, H = Math.min(window.innerHeight, 900);
    const runs = [];
    kids.forEach((el, i) => {
      const pic = el.querySelector('.dd-kid-pic'), walker = el.querySelector('.dd-walker');
      const r = el.getBoundingClientRect();
      const S = { x: r.left + r.width / 2, y: r.bottom };
      const sc = Math.max(1.6, 100 / r.height);
      const lane = i ? 0 : 1;
      const ground = H - 18 - lane * 6, mid = Math.max(S.y + 200, H * 0.46);
      const frames = []; let t = 0;
      const add = (dt, x, y, s, rot, ease, flip) => { t += dt; frames.push({ t, x, y, s, rot: rot || 0, ease, flip: flip ? -1 : 1 }); };
      const up = 'cubic-bezier(.25,.75,.5,1)', down = 'cubic-bezier(.5,0,.75,.25)';
      frames.push({ t: 0, x: S.x, y: S.y, s: 1, rot: 0, ease: 'ease-out', flip: 1 });
      add(0.18, S.x, S.y + 4, 1.1, 0, 'ease-out');
      const L1x = W * (0.12 + lane * 0.07), L2x = W * (0.86 - lane * 0.07), L4x = W * (0.3 + lane * 0.09);
      add(0.5, (S.x + L1x) / 2 + 40, Math.max(20, S.y - 60), sc * 0.8, i ? -180 : 0, up);
      add(0.6, L1x, ground, sc, i ? -360 : 0, down);
      add(0.001, L1x, ground, sc, 0, 'linear');
      const walkStart = t;
      const walk = (x0, x1, y, flip) => {
        const n = Math.max(4, Math.round(Math.abs(x1 - x0) / 95));
        for (let k = 1; k <= n; k++) {
          add(0.18, x0 + (x1 - x0) * (k - 0.5) / n, y - 3, sc, 0, 'ease-in-out', flip);
          add(0.18, x0 + (x1 - x0) * k / n, y, sc, 0, 'ease-in-out', flip);
        }
      };
      add(0.25, L1x, ground, sc, 0, 'linear');
      walk(L1x, L2x, ground);
      add(0.5, L2x + 15, mid - 120, sc, 0, up);
      add(0.5, L2x, mid, sc, 0, down, true);
      walk(L2x, L4x, mid, true);
      add(0.2, L4x, mid, sc, 0, 'linear', true);
      const walkEnd = t;
      add(0.55, (L4x + S.x) / 2, Math.max(16, S.y - 110), sc * 0.9, 0, up);
      add(0.5, S.x, S.y - 6, 1.15, 0, down);
      add(0.16, S.x, S.y + 3, 1, 0, 'ease-out');
      add(0.14, S.x, S.y, 1, 0, 'ease-out');
      const total = t;
      const kf = frames.map((f) => ({
        offset: f.t / total,
        transform: 'translate(' + (f.x - S.x).toFixed(1) + 'px,' + (f.y - S.y).toFixed(1) + 'px) rotate(' + f.rot + 'deg) scale(' + (f.s * f.flip).toFixed(3) + ',' + f.s.toFixed(3) + ')',
        easing: 'linear'
      }));
      for (let k = 1; k < kf.length; k++) kf[k - 1].easing = frames[k].ease;
      const opt = { duration: total * 1000, delay: i * 350, fill: 'none' };
      const a = walkStart / total, b = walkEnd / total, e = 0.0005;
      runs.push(el.animate(kf, opt));
      if (pic && walker) {
        runs.push(pic.animate([{ offset: 0, opacity: 1 }, { offset: a, opacity: 1 }, { offset: a + e, opacity: 0 }, { offset: b, opacity: 0 }, { offset: b + e, opacity: 1 }, { offset: 1, opacity: 1 }], opt));
        runs.push(walker.animate([{ offset: 0, opacity: 0 }, { offset: a, opacity: 0 }, { offset: a + e, opacity: 1 }, { offset: b, opacity: 1 }, { offset: b + e, opacity: 0 }, { offset: 1, opacity: 0 }], opt));
      }
    });
    Promise.all(runs.map((x) => x.finished)).then(() => { this.tripping = false; }, () => { this.tripping = false; });
  }

  componentWillUnmount() { clearTimeout(this.tripT); clearTimeout(this.drawT); if (this.drawObs) this.drawObs.disconnect(); window.removeEventListener('scroll', this.onScroll); }
  burst() {
    this.kidsTrip();
    clearTimeout(this.burstT);
    this.setState({ burst: false }, () => requestAnimationFrame(() => this.setState({ burst: true })));
    this.burstT = setTimeout(() => this.setState({ burst: false }), 900);
  }
  onScroll() {
    const y = window.scrollY || document.documentElement.scrollTop || 0;
    const scrolled = y > 60;
    if (!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      document.documentElement.style.setProperty('--dd-bgy', (y * 0.4).toFixed(1) + 'px');
    }
    if (scrolled !== this.state.scrolled) this.setState({ scrolled });
  }
}

document.addEventListener('DOMContentLoaded', () => { new Component().mount(); });
