/**
 * ARIA & DIRGA WEDDING — main.js
 * Features:
 *  - Scroll-reveal animation
 *  - Sticky header
 *  - Countdown timer
 *  - Copy to clipboard
 *  - RSVP form submission (mock)
 *  - Guestbook add message
 *  - Gallery lightbox
 *  - Music toggle (audio play/pause)
 *  - Mobile menu
 *  - Bottom nav active state
 */

'use strict';

/* ===================================================
   UTILITY
   =================================================== */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];


/* ===================================================
   SCROLL REVEAL
   =================================================== */
(function initReveal() {
  const els = $$('[data-reveal]');
  if (!els.length) return;

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  els.forEach(el => io.observe(el));
})();


/* ===================================================
   STICKY HEADER
   =================================================== */
(function initHeader() {
  const header = $('#site-header');
  if (!header) return;

  const toggle = () => {
    header.classList.toggle('scrolled', window.scrollY > 60);
  };
  window.addEventListener('scroll', toggle, { passive: true });
  toggle();
})();


/* ===================================================
   MOBILE MENU
   =================================================== */
(function initMobileMenu() {
  const openBtn  = $('#btn-menu-toggle');
  const closeBtn = $('#btn-menu-close');
  const menu     = $('#mobile-menu');
  if (!openBtn || !menu) return;

  const links = $$('a', menu);

  const open  = () => { menu.classList.add('open'); document.body.style.overflow = 'hidden'; };
  const close = () => { menu.classList.remove('open'); document.body.style.overflow = ''; };

  openBtn.addEventListener('click', open);
  if (closeBtn) closeBtn.addEventListener('click', close);
  links.forEach(a => a.addEventListener('click', close));

  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();


/* ===================================================
   COUNTDOWN TIMER
   =================================================== */
(function initCountdown() {
  const weddingDate = new Date('2024-09-22T08:00:00');

  const numEls = {
    days:    $('#countdown-days'),
    hours:   $('#countdown-hours'),
    minutes: $('#countdown-minutes'),
    seconds: $('#countdown-seconds'),
  };

  if (!numEls.days) return;

  function pad(n) { return String(Math.max(0, n)).padStart(2, '0'); }

  function tick() {
    const now  = new Date();
    const diff = weddingDate - now;

    if (diff <= 0) {
      $$('.countdown-item').forEach(el => { el.querySelector('.countdown-number').textContent = '00'; });
      return;
    }

    const d = Math.floor(diff / 864e5);
    const h = Math.floor((diff % 864e5) / 36e5);
    const m = Math.floor((diff % 36e5) / 6e4);
    const s = Math.floor((diff % 6e4) / 1e3);

    numEls.days.textContent    = pad(d);
    numEls.hours.textContent   = pad(h);
    numEls.minutes.textContent = pad(m);
    numEls.seconds.textContent = pad(s);
  }

  tick();
  setInterval(tick, 1000);
})();


/* ===================================================
   COPY TO CLIPBOARD (BANK ACCOUNTS)
   =================================================== */
(function initCopyButtons() {
  $$('.btn-copy').forEach(btn => {
    btn.addEventListener('click', () => {
      const number = btn.closest('.gift-card').querySelector('.gift-card-number').textContent.replace(/\s/g, '');

      if (!navigator.clipboard) {
        // Fallback
        const ta = document.createElement('textarea');
        ta.value = number;
        ta.style.cssText = 'position:fixed;opacity:0';
        document.body.append(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      } else {
        navigator.clipboard.writeText(number).catch(() => {});
      }

      const orig = btn.textContent;
      btn.textContent = '✓ Tersalin';
      btn.classList.add('copied');
      setTimeout(() => {
        btn.textContent = orig;
        btn.classList.remove('copied');
      }, 2200);
    });
  });
})();


/* ===================================================
   RSVP FORM (MOCK SUBMIT)
   =================================================== */
(function initRsvpForm() {
  const form = $('#rsvp-form');
  if (!form) return;

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('.btn-submit');
    btn.disabled = true;
    btn.textContent = 'Mengirim…';

    // Simulate network request
    await new Promise(r => setTimeout(r, 1200));

    btn.textContent = '✓ Terima Kasih!';
    btn.classList.add('success');
    form.reset();

    setTimeout(() => {
      btn.textContent = 'Kirim Konfirmasi';
      btn.classList.remove('success');
      btn.disabled = false;
    }, 4000);
  });
})();


/* ===================================================
   GUESTBOOK
   =================================================== */
(function initGuestbook() {
  const form       = $('#guestbook-form');
  const nameInput  = $('#guest-name-input');
  const msgInput   = $('#guest-msg-input');
  const list       = $('#guestbook-list');
  if (!form || !list) return;

  const defaultMessages = [
    { name: 'Tante Ratna', msg: '"Wilujeng Aria & Dirga, mugi janten kulawarga anu sakinah mawaddah warahmah. Aamiin."' },
    { name: 'Kang Asep',   msg: '"Mugi sing lungsur-langsar acarana, barokah sadayana."' },
    { name: 'Teh Maya',    msg: '"Geulis pisan Aria, wilujeng nya!"' },
    { name: 'Aa Rizky',    msg: '"Semoga langgeng ya dan selalu dilimpahi keberkahan. Maaf tidak bisa hadir."' },
  ];

  function createMsgEl({ name, msg }) {
    const div = document.createElement('div');
    div.className = 'guest-msg';
    div.innerHTML = `<p class="guest-name">${escHtml(name)}</p>
                     <p class="guest-text">${escHtml(msg)}</p>`;
    return div;
  }

  function escHtml(str) {
    return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  // Render defaults
  defaultMessages.forEach(m => list.append(createMsgEl(m)));

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = nameInput.value.trim();
    const msg  = msgInput.value.trim();
    if (!name || !msg) return;

    const el = createMsgEl({ name, msg: `"${msg}"` });
    el.style.opacity = '0';
    el.style.transform = 'translateY(16px)';
    list.append(el);
    list.scrollTo({ top: list.scrollHeight, behavior: 'smooth' });

    requestAnimationFrame(() => {
      el.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
      el.style.opacity = '1';
      el.style.transform = 'none';
    });

    form.reset();
  });
})();


/* ===================================================
   GALLERY LIGHTBOX
   =================================================== */
(function initLightbox() {
  const lightbox  = $('#lightbox');
  const lbImg     = $('#lightbox-img');
  const lbClose   = $('#lightbox-close');
  const galleryItems = $$('.gallery-item');
  if (!lightbox || !lbImg) return;

  const open = src => {
    lbImg.src = src;
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  };
  const close = () => {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
    lbImg.src = '';
  };

  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      const img = item.querySelector('img');
      if (img) open(img.src);
    });
  });

  if (lbClose) lbClose.addEventListener('click', close);
  lightbox.addEventListener('click', e => { if (e.target === lightbox) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();


/* ===================================================
   MUSIC TOGGLE (Audio element required in HTML)
   =================================================== */
(function initMusic() {
  const btn   = $('#music-fab');
  const audio = $('#bg-audio');
  if (!btn) return;

  let playing = false;

  btn.addEventListener('click', () => {
    playing = !playing;
    if (audio) {
      if (playing) { audio.play().catch(() => {}); }
      else         { audio.pause(); }
    }
    btn.classList.toggle('playing', playing);
    btn.setAttribute('aria-label', playing ? 'Pause musik' : 'Putar musik');
    btn.querySelector('.material-symbols-outlined').textContent = playing ? 'music_off' : 'music_note';
  });
})();


/* ===================================================
   BOTTOM NAV ACTIVE STATE
   =================================================== */
(function initBottomNav() {
  const navItems = $$('.bottom-nav-item');
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      navItems.forEach(i => i.classList.remove('active'));
      item.classList.add('active');
    });
  });
})();


/* ===================================================
   SMOOTH SCROLL for anchor links
   =================================================== */
(function initSmoothScroll() {
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = 80; // header height
    window.scrollTo({ top: target.offsetTop - offset, behavior: 'smooth' });
  });
})();
