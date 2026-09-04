// ============================================================
// BACK & FORTH PADEL CLUB GALAXY — shared behaviour
// ============================================================

document.addEventListener('DOMContentLoaded', () => {

  /* header: condense + shadow after scrolling past the hero area */
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* floating back-to-top button */
  const toTop = document.createElement('button');
  toTop.className = 'to-top';
  toTop.setAttribute('aria-label', 'Kembali ke atas');
  toTop.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 19V5M5 12l7-7 7 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  document.body.appendChild(toTop);
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  window.addEventListener('scroll', () => {
    toTop.classList.toggle('show', window.scrollY > 500);
  }, { passive: true });

  /* staggered scroll-reveal for card grids and key blocks */
  const revealTargets = document.querySelectorAll(
    '.grid .card, .grid .value-card, .about-media, .cta-banner, .event-row, .stat-band .stat, .feature-strip .feature'
  );
  if (revealTargets.length && 'IntersectionObserver' in window) {
    revealTargets.forEach((el, i) => {
      el.classList.add('reveal');
      el.style.transitionDelay = `${(i % 6) * 60}ms`;
    });
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    revealTargets.forEach(el => io.observe(el));
  }

  /* mobile nav toggle */
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }));
  }

  /* courts filter (courts.html) */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const courtCards = document.querySelectorAll('.court-card');
  if (filterBtns.length && courtCards.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const type = btn.dataset.filter;
        courtCards.forEach(card => {
          const match = type === 'all' || card.dataset.type === type;
          card.classList.toggle('hidden', !match);
        });
      });
    });
  }

  /* programs filter (programs.html) */
  const progBtns = document.querySelectorAll('.prog-filter-btn');
  const progCards = document.querySelectorAll('.program-card');
  if (progBtns.length && progCards.length) {
    progBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        progBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const type = btn.dataset.filter;
        progCards.forEach(card => {
          const match = type === 'all' || card.dataset.type === type;
          card.classList.toggle('hidden', !match);
        });
      });
    });
  }

  /* booking flow (booking.html) */
  const bookingForm = document.getElementById('booking-flow');
  if (bookingForm) {
    const steps = Array.from(document.querySelectorAll('.book-step'));
    const stepIndicators = Array.from(document.querySelectorAll('.step'));
    let current = 0;
    let selection = { court: null, courtLabel: '', date: null, time: null };

    function render() {
      steps.forEach((s, i) => s.style.display = i === current ? 'block' : 'none');
      stepIndicators.forEach((s, i) => {
        s.classList.toggle('active', i === current);
        s.classList.toggle('done', i < current);
      });
      if (current === 3) buildSummary();
      window.scrollTo({ top: bookingForm.offsetTop - 110, behavior: 'smooth' });
    }

    document.querySelectorAll('[data-pick="court"]').forEach(el => {
      el.addEventListener('click', () => {
        document.querySelectorAll('[data-pick="court"]').forEach(o => o.classList.remove('selected'));
        el.classList.add('selected');
        selection.court = el.dataset.value;
        selection.courtLabel = el.querySelector('strong').textContent;
      });
    });
    document.querySelectorAll('[data-pick="time"]').forEach(el => {
      el.addEventListener('click', () => {
        document.querySelectorAll('[data-pick="time"]').forEach(o => o.classList.remove('selected'));
        el.classList.add('selected');
        selection.time = el.textContent.trim();
      });
    });
    const dateInput = document.getElementById('booking-date');
    if (dateInput) dateInput.addEventListener('change', e => selection.date = e.target.value);

    document.querySelectorAll('[data-next]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (current === 0 && !selection.court) { alert('Silakan pilih lapangan terlebih dahulu.'); return; }
        if (current === 1 && (!selection.date || !selection.time)) { alert('Silakan pilih tanggal dan jam.'); return; }
        current = Math.min(current + 1, steps.length - 1);
        render();
      });
    });
    document.querySelectorAll('[data-back]').forEach(btn => {
      btn.addEventListener('click', () => { current = Math.max(current - 1, 0); render(); });
    });

    function buildSummary() {
      const box = document.getElementById('booking-summary');
      if (!box) return;
      const name = document.getElementById('cust-name')?.value || '-';
      box.innerHTML = `
        <div class="summary-row"><span>Lapangan</span><strong>${selection.courtLabel || '-'}</strong></div>
        <div class="summary-row"><span>Tanggal</span><strong>${selection.date || '-'}</strong></div>
        <div class="summary-row"><span>Jam</span><strong>${selection.time || '-'}</strong></div>
        <div class="summary-row"><span>Atas nama</span><strong>${name}</strong></div>
        <div class="summary-row total"><span>Total</span><strong>Rp 150.000</strong></div>
      `;
    }

    bookingForm.addEventListener('submit', e => {
      e.preventDefault();
      current = 4;
      render();
    });

    render();
  }

  /* contact form (contact.html) */
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', e => {
      e.preventDefault();
      const box = document.getElementById('contact-success');
      contactForm.style.display = 'none';
      if (box) box.style.display = 'block';
    });
  }

});
