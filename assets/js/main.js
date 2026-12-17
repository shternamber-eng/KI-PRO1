/* KI-PRO Synagogue Furniture — Main JavaScript */

// --- Navigation scroll effect ---
const nav        = document.getElementById('nav');
const navToggle  = document.getElementById('navToggle');
const navLinks   = document.getElementById('navLinks');

navLinks && navLinks
  .querySelectorAll('a[href*="yeshiva-dormitory-project"], a[href*="donor-dedication.html"]')
  .forEach(link => link.closest('li')?.remove());

if (nav) {
  window.addEventListener('scroll', () => {
    nav.classList.toggle('nav--scrolled', window.scrollY > 80);
  }, { passive: true });
}

// --- Mobile menu toggle ---
if (navToggle && navLinks) {
  let lockedScrollY = 0;

  const lockBodyScroll = () => {
    lockedScrollY = window.scrollY;
    document.body.style.position = 'fixed';
    document.body.style.top    = `-${lockedScrollY}px`;
    document.body.style.width  = '100%';
  };

  const unlockBodyScroll = () => {
    document.body.style.position = '';
    document.body.style.top      = '';
    document.body.style.width    = '';
    window.scrollTo({ top: lockedScrollY, behavior: 'instant' });
  };

  navToggle.setAttribute('aria-controls', 'navLinks');
  navToggle.setAttribute('aria-expanded', 'false');

  const setMenuOpen = (open) => {
    if (open === navLinks.classList.contains('open')) return;
    navToggle.setAttribute('aria-expanded', String(open));
    navLinks.classList.toggle('open', open);
    const [s1, mid, s2] = navToggle.querySelectorAll('span');
    if (open) {
      s1.style.transform  = 'translateY(7px) rotate(45deg)';
      mid.style.opacity   = '0';
      s2.style.transform  = 'translateY(-7px) rotate(-45deg)';
      lockBodyScroll();
    } else {
      s1.style.transform  = '';
      mid.style.opacity   = '';
      s2.style.transform  = '';
      unlockBodyScroll();
    }
  };

  navToggle.addEventListener('click', () => {
    setMenuOpen(!navLinks.classList.contains('open'));
  });

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setMenuOpen(false);
  });

  // Leaving the mobile layout (e.g. rotating a tablet) must release the scroll lock
  window.matchMedia('(min-width: 1151px)').addEventListener('change', (e) => {
    if (e.matches) setMenuOpen(false);
  });
}

// --- Scroll reveal ---
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// --- Counter animation ---
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el    = entry.target;
    const text  = el.dataset.target || el.textContent;
    const num   = parseFloat(text.replace(/[^0-9.]/g, ''));
    const suffix = text.replace(/[0-9.]/g, '');

    if (!num || isNaN(num)) return;

    const duration  = 1400;
    const startTime = performance.now();

    const update = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased    = 1 - Math.pow(1 - progress, 3);
      const current  = Math.round(num * eased);
      el.textContent = current + suffix;
      if (progress < 1) requestAnimationFrame(update);
      else el.textContent = text;
    };
    requestAnimationFrame(update);
    counterObserver.unobserve(el);
  });
}, { threshold: 0.5 });

document.querySelectorAll('.stats__number').forEach(el => {
  el.dataset.target = el.textContent;
  counterObserver.observe(el);
});

// --- Contact form (delivered by email through FormSubmit) ---
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  const MAX_FILE_BYTES = 10 * 1024 * 1024;
  const submitBtn = contactForm.querySelector('button[type="submit"]');
  const submitText = submitBtn.textContent;
  const fileInput = contactForm.querySelector('input[type="file"]');
  const formStatus = document.getElementById('formStatus');

  // FormSubmit sends the visitor back to this address after delivery
  const returnUrl = new URL(window.location.href);
  returnUrl.search = '?sent=1';
  returnUrl.hash = 'contact';
  contactForm.elements._next.value = returnUrl.href;

  contactForm.addEventListener('submit', (e) => {
    const file = fileInput.files[0];
    if (file && file.size > MAX_FILE_BYTES) {
      e.preventDefault();
      formStatus.textContent = 'The attached file is larger than 10 MB. Please choose a smaller file or email it to us.';
      return;
    }
    submitBtn.textContent = 'Sending...';
    submitBtn.disabled = true;
  });

  // Restore the button when the visitor comes back with the Back button
  window.addEventListener('pageshow', () => {
    submitBtn.textContent = submitText;
    submitBtn.disabled = false;
  });

  if (new URLSearchParams(window.location.search).get('sent') === '1') {
    formStatus.textContent = 'Thank you! Your request has been sent. We will be in touch within 24 hours.';
    formStatus.style.cssText = 'color:#1a7a3f;font-size:1rem;font-weight:700;opacity:1';
    history.replaceState(null, '', window.location.pathname + '#contact');
  }
}

// --- Active nav link: current page ---
const currentPath = window.location.pathname.split('/').pop() || 'index.html';
navLinks && navLinks.querySelectorAll('a:not(.nav__cta)').forEach(link => {
  const href = link.getAttribute('href') || '';
  const linkPage = href.split('/').pop().split('#')[0] || 'index.html';
  if (linkPage === currentPath) link.classList.add('active');
});

// --- Active nav link: scroll-spy for section anchors ---
const spyLinks = navLinks
  ? [...navLinks.querySelectorAll('a[href^="#"], a[href*="index.html#"]')]
  : [];

if (spyLinks.length) {
  const sectionIds = spyLinks
    .map(a => (a.getAttribute('href') || '').split('#')[1])
    .filter(Boolean);

  const sections = sectionIds
    .map(id => document.getElementById(id))
    .filter(Boolean);

  const setActive = () => {
    const scrollY = window.scrollY + 120;
    let current = '';
    sections.forEach(sec => {
      if (sec.offsetTop <= scrollY) current = sec.id;
    });
    spyLinks.forEach(a => {
      const id = (a.getAttribute('href') || '').split('#')[1];
      a.classList.toggle('active', id === current && current !== '');
    });
  };

  window.addEventListener('scroll', setActive, { passive: true });
  setActive();
}

// --- File input label update ---
document.querySelectorAll('.form__file-area input[type="file"]').forEach(input => {
  input.addEventListener('change', () => {
    const label = input.nextElementSibling;
    if (label && input.files.length > 0) {
      label.textContent = input.files[0].name;
    }
  });
});

// --- Missing photo fallback: "Coming Soon" placeholder ---
const comingSoonSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600">
  <rect width="800" height="600" fill="#14090a"/>
  <rect x="16" y="16" width="768" height="568" fill="none" stroke="#c8a030" stroke-opacity="0.35"/>
  <text x="400" y="284" font-family="Georgia, serif" font-size="16" letter-spacing="12" fill="#c8a030" text-anchor="middle">&#9670;</text>
  <text x="400" y="330" font-family="Georgia, serif" font-size="28" letter-spacing="4" fill="#ecc85a" text-anchor="middle">COMING SOON</text>
</svg>`;
const comingSoonSrc = `data:image/svg+xml,${encodeURIComponent(comingSoonSVG)}`;

document.addEventListener('error', (e) => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement) || img.dataset.fallbackApplied) return;
  img.dataset.fallbackApplied = 'true';
  img.removeAttribute('srcset');
  img.src = comingSoonSrc;
}, true);

// --- Missing hero background-photo fallback ---
document.querySelectorAll('[style*="url("]').forEach(el => {
  const match = (el.getAttribute('style') || '').match(/url\((['"]?)([^'")]+)\1\)/);
  const url = match && match[2];
  if (!url || url.startsWith('data:')) return;

  const probe = new Image();
  probe.onerror = () => {
    const badge = document.createElement('span');
    badge.className = 'bg-photo-missing__badge';
    badge.textContent = 'Photo Coming Soon';
    el.appendChild(badge);
  };
  probe.src = url;
});

// --- Image lightbox (dormitory page + gallery grids) ---
{
  const galleryImages = document.querySelectorAll(
    '.dorm-photo-pair img, .dorm-feature-image img, .dorm-product-card img, .dorm-detail-gallery img, .finish-series__grid img, .gallery__grid .gallery-item:not(a) img'
  );

  if (galleryImages.length) {
    const lightbox = document.createElement('div');
    lightbox.className = 'dorm-lightbox';
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.innerHTML = `
      <div class="dorm-lightbox__panel">
        <button class="dorm-lightbox__close" type="button" aria-label="Close image">&times;</button>
        <img class="dorm-lightbox__img" src="" alt="">
        <div class="dorm-lightbox__caption"></div>
      </div>
    `;
    document.body.appendChild(lightbox);

    const lightboxImg = lightbox.querySelector('.dorm-lightbox__img');
    const lightboxCaption = lightbox.querySelector('.dorm-lightbox__caption');
    const closeBtn = lightbox.querySelector('.dorm-lightbox__close');

    let lightboxScrollY = 0;

    const closeLightbox = () => {
      lightbox.classList.remove('open');
      document.body.style.position = '';
      document.body.style.top      = '';
      document.body.style.width    = '';
      window.scrollTo({ top: lightboxScrollY, behavior: 'instant' });
      lightboxImg.src = '';
    };

    galleryImages.forEach(img => {
      img.tabIndex = 0;
      img.setAttribute('role', 'button');
      img.setAttribute('aria-label', `Open larger image: ${img.alt || 'Gallery photo'}`);

      const openLightbox = () => {
        lightboxImg.src = img.currentSrc || img.src;
        lightboxImg.alt = img.alt || '';
        lightboxCaption.textContent = img.alt || '';
        lightbox.classList.add('open');
        lightboxScrollY = window.scrollY;
        document.body.style.position = 'fixed';
        document.body.style.top    = `-${lightboxScrollY}px`;
        document.body.style.width  = '100%';
        closeBtn.focus();
      };

      img.addEventListener('click', openLightbox);
      img.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openLightbox();
        }
      });
    });

    closeBtn.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && lightbox.classList.contains('open')) {
        closeLightbox();
      }
    });
  }
}

// --- Project gallery modal (Projects by Region) ---
{
  const projectCards = document.querySelectorAll('.project-full-card[data-images]');

  if (projectCards.length) {
    const modal = document.createElement('div');
    modal.className = 'project-gallery';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = `
      <div class="project-gallery__panel">
        <button class="project-gallery__close" type="button" aria-label="Close gallery">&times;</button>
        <div class="project-gallery__stage">
          <button class="project-gallery__arrow project-gallery__arrow--prev" type="button" aria-label="Previous photo">&lsaquo;</button>
          <img class="project-gallery__img" src="" alt="">
          <button class="project-gallery__arrow project-gallery__arrow--next" type="button" aria-label="Next photo">&rsaquo;</button>
        </div>
        <div class="project-gallery__info">
          <div class="project-gallery__location"></div>
          <div class="project-gallery__name"></div>
          <p class="project-gallery__desc"></p>
          <div class="project-gallery__counter"></div>
          <div class="project-gallery__thumbs"></div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const stageImg   = modal.querySelector('.project-gallery__img');
    const locationEl = modal.querySelector('.project-gallery__location');
    const nameEl     = modal.querySelector('.project-gallery__name');
    const descEl     = modal.querySelector('.project-gallery__desc');
    const counterEl  = modal.querySelector('.project-gallery__counter');
    const thumbsEl   = modal.querySelector('.project-gallery__thumbs');
    const prevBtn    = modal.querySelector('.project-gallery__arrow--prev');
    const nextBtn    = modal.querySelector('.project-gallery__arrow--next');
    const closeBtn   = modal.querySelector('.project-gallery__close');

    let currentImages = [];
    let currentIndex = 0;
    let projectScrollY = 0;

    const renderImage = () => {
      stageImg.src = currentImages[currentIndex];
      stageImg.alt = `${nameEl.textContent} — photo ${currentIndex + 1}`;
      counterEl.textContent = currentImages.length > 1 ? `${currentIndex + 1} / ${currentImages.length}` : '';
      thumbsEl.querySelectorAll('img').forEach((t, i) => t.classList.toggle('active', i === currentIndex));
    };

    const openGallery = (card) => {
      let images = [];
      try { images = JSON.parse(card.dataset.images || '[]'); } catch (e) { images = []; }
      if (!images.length) return;
      currentImages = images;
      currentIndex = 0;

      locationEl.textContent = card.querySelector('.project-full-card__location')?.textContent || '';
      nameEl.textContent     = card.querySelector('.project-full-card__name')?.textContent || '';
      descEl.textContent     = card.querySelector('.project-full-card__desc')?.textContent || '';

      const multi = images.length > 1;
      prevBtn.style.display  = multi ? '' : 'none';
      nextBtn.style.display  = multi ? '' : 'none';
      thumbsEl.style.display = multi ? '' : 'none';
      thumbsEl.innerHTML = multi
        ? images.map((src, i) => `<img class="project-gallery__thumb" src="${src}" data-index="${i}" alt="Photo ${i + 1}">`).join('')
        : '';

      renderImage();
      modal.classList.add('open');
      projectScrollY = window.scrollY;
      document.body.style.position = 'fixed';
      document.body.style.top    = `-${projectScrollY}px`;
      document.body.style.width  = '100%';
      closeBtn.focus();
    };

    const closeGallery = () => {
      modal.classList.remove('open');
      document.body.style.position = '';
      document.body.style.top      = '';
      document.body.style.width    = '';
      window.scrollTo({ top: projectScrollY, behavior: 'instant' });
      stageImg.src = '';
    };

    const step = (delta) => {
      if (currentImages.length < 2) return;
      currentIndex = (currentIndex + delta + currentImages.length) % currentImages.length;
      renderImage();
    };

    projectCards.forEach(card => {
      card.addEventListener('click', () => openGallery(card));
      card.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openGallery(card);
        }
      });
    });

    thumbsEl.addEventListener('click', (event) => {
      const thumb = event.target.closest('img[data-index]');
      if (!thumb) return;
      currentIndex = Number(thumb.dataset.index);
      renderImage();
    });

    prevBtn.addEventListener('click', () => step(-1));
    nextBtn.addEventListener('click', () => step(1));
    closeBtn.addEventListener('click', closeGallery);
    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeGallery();
    });
    document.addEventListener('keydown', (event) => {
      if (!modal.classList.contains('open')) return;
      if (event.key === 'Escape') closeGallery();
      if (event.key === 'ArrowLeft') step(-1);
      if (event.key === 'ArrowRight') step(1);
    });
  }
}
