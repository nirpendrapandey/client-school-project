(() => {
  'use strict';
  const body = document.body;

  /* ── Scroll Progress Bar ── */
  const progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress';
  progressBar.setAttribute('role', 'progressbar');
  progressBar.setAttribute('aria-hidden', 'true');
  body.appendChild(progressBar);

  /* ── Header Behaviour ── */
  const header = document.querySelector('.header');
  let lastScroll = 0;
  let ticking = false;

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const currentScroll = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (currentScroll / docHeight) * 100 : 0;
      progressBar.style.width = `${Math.min(progress, 100)}%`;

      if (header) {
        header.classList.toggle('is-scrolled', currentScroll > 40);
        if (currentScroll > 200 && currentScroll > lastScroll + 12) {
          header.classList.add('is-hidden');
        } else if (currentScroll < lastScroll - 8 || currentScroll < 120) {
          header.classList.remove('is-hidden');
        }
      }
      lastScroll = currentScroll;
      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ── Navigation Toggle ── */
  const navToggle = document.querySelector('[data-nav-toggle]');
  const nav       = document.querySelector('[data-nav]');
  const navOverlay = document.getElementById('nav-overlay');

  const closeNav = () => {
    if (!nav) return;
    nav.classList.remove('is-open');
    navToggle?.setAttribute('aria-expanded', 'false');
    navOverlay?.classList.remove('is-active');
    body.classList.remove('no-scroll');
  };
  const openNav = () => {
    if (!nav) return;
    nav.classList.add('is-open');
    navToggle?.setAttribute('aria-expanded', 'true');
    navOverlay?.classList.add('is-active');
    body.classList.add('no-scroll');
  };

  if (navToggle && nav) {
    navToggle.addEventListener('click', () =>
      nav.classList.contains('is-open') ? closeNav() : openNav()
    );
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeNav));
    navOverlay?.addEventListener('click', closeNav);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) closeNav();
    });
  }

  /* ── Smooth Page Transitions ── */
  document.querySelectorAll('a[href$=".html"]').forEach(link => {
    if (link.target || link.hasAttribute('download')) return;
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const href = link.href;
      body.style.opacity = '0';
      body.style.transition = 'opacity 120ms ease';
      setTimeout(() => { window.location.href = href; }, 125);
    });
  });

  /* ── Hero Slider — Ken Burns effect ── */
  const slides = document.querySelectorAll('[data-hero-slide]');
  if (slides.length > 1) {
    let active = 0;
    const setSlide = (i) => {
      slides.forEach((s, idx) => s.classList.toggle('is-active', idx === i));
    };
    setSlide(0);
    setInterval(() => {
      active = (active + 1) % slides.length;
      setSlide(active);
    }, 5500);
  }

  /* ── Reveal on Scroll (IntersectionObserver) ── */
  const revealItems = document.querySelectorAll('.reveal');
  if (revealItems.length) {
    const revealObs = new IntersectionObserver((entries) => {
      entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            entry.target.classList.add('is-visible');
          }, Math.min(index * 55, 300));
          revealObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.07, rootMargin: '0px 0px -36px 0px' });
    revealItems.forEach(item => revealObs.observe(item));
  }

  /* ── Counter Animations ── */
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length) {
    const counterObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target   = parseInt(el.dataset.count, 10);
          const suffix   = el.dataset.suffix || '';
          const duration = 1800;
          const startTime = performance.now();

          const tick = (now) => {
            const elapsed  = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased    = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.floor(eased * target) + suffix;
            if (progress < 1) requestAnimationFrame(tick);
            else el.textContent = target + suffix;
          };
          requestAnimationFrame(tick);
          counterObs.unobserve(el);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(c => counterObs.observe(c));
  }

  /* ── Active Nav State ── */
  const setCurrentNav = () => {
    const path = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav a, .bottom-nav a').forEach(a => {
      const href = a.getAttribute('href');
      const isActive = href === path || (path === '' && href === 'index.html');
      a.classList.toggle('active', isActive);
      if (isActive) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  };
  setCurrentNav();

  /* ── Button Ripple Effect ── */
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', function (e) {
      const wave = document.createElement('span');
      wave.className = 'ripple-wave';
      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      wave.style.cssText = `
        width: ${size}px;
        height: ${size}px;
        left: ${e.clientX - rect.left - size / 2}px;
        top: ${e.clientY - rect.top - size / 2}px;
      `;
      this.appendChild(wave);
      wave.addEventListener('animationend', () => wave.remove());

      /* Haptic feedback on mobile */
      if (navigator.vibrate) navigator.vibrate(8);
    });
  });

  /* ── Touch Haptic on Nav items ── */
  document.querySelectorAll('.bottom-nav a, .service-card').forEach(el => {
    el.addEventListener('click', () => {
      if (navigator.vibrate) navigator.vibrate(6);
    });
  });

  /* ── Lightbox ── */
  const lightbox     = document.getElementById('lightbox');
  const lightboxImg  = document.getElementById('lightbox-img');
  const lightboxClose= document.getElementById('lightbox-close');

  const openLightbox = (src, alt) => {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = alt || '';
    lightbox.classList.add('is-open');
    body.classList.add('no-scroll');
    lightboxClose?.focus();
  };
  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    body.classList.remove('no-scroll');
    setTimeout(() => { if (lightboxImg) lightboxImg.src = ''; }, 350);
  };

  lightboxClose?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox?.classList.contains('is-open')) closeLightbox();
  });

  document.querySelectorAll('[data-full]').forEach(btn => {
    btn.addEventListener('click', () => {
      const src = btn.dataset.full;
      const alt = btn.querySelector('img')?.alt || '';
      openLightbox(src, alt);
    });
  });

  /* ── Body fade-in on load ── */
  body.style.opacity = '0';
  window.addEventListener('load', () => {
    body.style.transition = 'opacity 300ms ease';
    body.style.opacity = '1';
  });

  /* ── Ad Modal ── */
  const adModal = document.getElementById('ad-modal');
  const adModalClose = document.getElementById('ad-modal-close');
  const adModalOverlay = document.getElementById('ad-modal-overlay');

  if (adModal) {
    // Show modal after 1.5s if not already dismissed in this session
    setTimeout(() => {
      if (!sessionStorage.getItem('adModalDismissed')) {
        adModal.classList.add('is-active');
        body.classList.add('no-scroll');
      }
    }, 1500);

    const closeAdModal = () => {
      adModal.classList.remove('is-active');
      body.classList.remove('no-scroll');
      sessionStorage.setItem('adModalDismissed', 'true');
    };

    adModalClose?.addEventListener('click', closeAdModal);
    adModalOverlay?.addEventListener('click', closeAdModal);
  }

})();
