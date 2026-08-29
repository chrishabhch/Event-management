document.addEventListener('DOMContentLoaded', () => {

  /* ============ Sticky nav on scroll ============ */
  const nav = document.getElementById('siteNav');
  const onScroll = () => {
    if (window.scrollY > 40) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ============ Mobile menu ============ */
  const hamburger = document.getElementById('hamburger');
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    nav.classList.toggle('menu-open');
  });
  document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      nav.classList.remove('menu-open');
    });
  });

  /* ============ Spotlight cursor (desktop only) ============ */
  const spotlight = document.getElementById('spotlightCursor');
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    window.addEventListener('mousemove', (e) => {
      spotlight.style.left = e.clientX + 'px';
      spotlight.style.top = e.clientY + 'px';
      spotlight.classList.add('active');
    });
    document.addEventListener('mouseleave', () => spotlight.classList.remove('active'));
  }

  /* ============ Scroll reveal ============ */
  const revealEls = document.querySelectorAll('[data-reveal]');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(el => revealObserver.observe(el));

  /* ============ Count-up stats ============ */
  const counters = document.querySelectorAll('.stat-num');
  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.getAttribute('data-count'), 10);
      const duration = 1400;
      const start = performance.now();
      const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target);
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      countObserver.unobserve(el);
    });
  }, { threshold: 0.4 });
  counters.forEach(el => countObserver.observe(el));

  /* ============ Testimonial carousel ============ */
  const track = document.getElementById('testiTrack');
  const dotsWrap = document.getElementById('testiDots');
  const slides = track ? track.children.length : 0;
  let current = 0;
  let autoTimer;

  if (track) {
    for (let i = 0; i < slides; i++) {
      const dot = document.createElement('span');
      if (i === 0) dot.classList.add('active');
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
    }

    function goTo(i) {
      current = (i + slides) % slides;
      track.style.transform = `translateX(-${current * 100}%)`;
      [...dotsWrap.children].forEach((d, idx) => d.classList.toggle('active', idx === current));
    }

    document.getElementById('testiNext').addEventListener('click', () => { goTo(current + 1); restartAuto(); });
    document.getElementById('testiPrev').addEventListener('click', () => { goTo(current - 1); restartAuto(); });

    function startAuto() { autoTimer = setInterval(() => goTo(current + 1), 6000); }
    function restartAuto() { clearInterval(autoTimer); startAuto(); }
    startAuto();

    const wrap = document.querySelector('.testimonial-wrap');
    wrap.addEventListener('mouseenter', () => clearInterval(autoTimer));
    wrap.addEventListener('mouseleave', startAuto);
  }

  /* ============ Contact form (client-side only) ============ */
  const contactForm = document.getElementById('contactForm');
  const formNote = document.getElementById('formNote');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      formNote.textContent = 'Thanks — a producer will reach out within one business day.';
      contactForm.reset();
    });
  }

  const newsletterForm = document.getElementById('newsletterForm');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = newsletterForm.querySelector('button');
      const original = btn.textContent;
      btn.textContent = '✓';
      newsletterForm.reset();
      setTimeout(() => { btn.textContent = original; }, 2000);
    });
  }

  /* ============ Confetti burst on "Plan Your Event" ============ */
  const planBtn = document.getElementById('planBtn');
  const confettiLayer = document.getElementById('confettiLayer');
  const confettiColors = ['#D4AF37', '#FF5D73', '#3EC6B4', '#F5EFE6'];
  if (planBtn) {
    planBtn.addEventListener('click', (e) => {
      burstConfetti(e.clientX, e.clientY);
    });
  }
  function burstConfetti(x, y) {
    for (let i = 0; i < 40; i++) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.style.left = x + (Math.random() * 200 - 100) + 'px';
      piece.style.top = y + 'px';
      piece.style.background = confettiColors[Math.floor(Math.random() * confettiColors.length)];
      piece.style.animationDelay = (Math.random() * 0.2) + 's';
      piece.style.animationDuration = (2 + Math.random() * 1.2) + 's';
      piece.style.transform = `rotate(${Math.random() * 360}deg)`;
      confettiLayer.appendChild(piece);
      setTimeout(() => piece.remove(), 3800);
    }
  }

  /* ============ Hero particle / bokeh canvas ============ */
  const canvas = document.getElementById('particleCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    let w, h;

    function resize() {
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    const colors = ['rgba(212,175,55,0.55)', 'rgba(255,93,115,0.45)', 'rgba(62,198,180,0.4)', 'rgba(245,239,230,0.35)'];

    function makeParticle() {
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 2.5 + 1,
        speedY: Math.random() * 0.35 + 0.08,
        drift: Math.random() * 0.4 - 0.2,
        color: colors[Math.floor(Math.random() * colors.length)],
        twinkle: Math.random() * Math.PI * 2
      };
    }

    const count = Math.min(80, Math.floor((w * h) / 14000));
    for (let i = 0; i < count; i++) particles.push(makeParticle());

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function animate() {
      ctx.clearRect(0, 0, w, h);
      particles.forEach(p => {
        p.twinkle += 0.02;
        const alpha = 0.5 + Math.sin(p.twinkle) * 0.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = alpha;
        ctx.fill();
        ctx.globalAlpha = 1;

        if (!reduceMotion) {
          p.y -= p.speedY;
          p.x += p.drift;
          if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
          if (p.x < -10) p.x = w + 10;
          if (p.x > w + 10) p.x = -10;
        }
      });
      requestAnimationFrame(animate);
    }
    animate();
  }

  /* ============ Smooth anchor scrolling offset for fixed nav ============ */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId.length <= 1) return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      const offset = 90;
      const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

});
