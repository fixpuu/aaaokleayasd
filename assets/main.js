/**
 * Matty – Main JavaScript
 * Handles: Lazy loading, Search, Category filter,
 *          Lightbox, Particles, Sidebar, Scroll effects
 */
'use strict';

/* ─── Lazy Image Loading ──────────────────────────────────── */
function initLazyLoad() {
  const imgs = document.querySelectorAll('img.lazy[data-src]');
  if (!imgs.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const img = entry.target;
      img.src = img.dataset.src;
      img.addEventListener('load', () => img.classList.add('loaded'), { once: true });
      img.addEventListener('error', () => {
        img.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect fill="%231a1a26" width="200" height="200"/><text fill="%235a5a72" font-family="sans-serif" font-size="14" x="50%" y="50%" dominant-baseline="middle" text-anchor="middle">No image</text></svg>';
        img.classList.add('loaded');
      }, { once: true });
      observer.unobserve(img);
    });
  }, { rootMargin: '200px 0px' });

  imgs.forEach(img => observer.observe(img));
}

/* ─── Sticky Header ───────────────────────────────────────── */
function initStickyHeader() {
  const header = document.getElementById('site-header');
  if (!header) return;
  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 20);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* ─── Particle System ─────────────────────────────────────── */
function initParticles() {
  const container = document.getElementById('hero-particles');
  if (!container) return;

  const colors = ['#6C63FF', '#3ECFCF', '#a78bfa'];
  const count = 18;

  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 6 + 3;
    const left = Math.random() * 100;
    const delay = Math.random() * 8;
    const duration = Math.random() * 10 + 8;
    const color = colors[Math.floor(Math.random() * colors.length)];

    p.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${left}%;
      bottom: -20px;
      background: radial-gradient(circle, ${color}, transparent);
      animation-duration: ${duration}s;
      animation-delay: ${delay}s;
    `;
    container.appendChild(p);
  }
}

/* ─── Category Filter (Index Page) ───────────────────────── */
function initCategoryFilter() {
  const catItems = document.querySelectorAll('.cat-item');
  const albumCards = document.querySelectorAll('.album-card');
  const countEl = document.getElementById('albums-count');
  if (!catItems.length) return;

  let activeCat = 'all';

  function filterAlbums(cat, searchText = '') {
    let visible = 0;
    albumCards.forEach(card => {
      const cardCat = card.dataset.cat;
      const cardTitle = card.dataset.title || '';
      const matchCat = cat === 'all' || cardCat === cat;
      const matchSearch = !searchText || cardTitle.includes(searchText.toLowerCase());
      const show = matchCat && matchSearch;
      card.style.display = show ? '' : 'none';
      if (show) visible++;
    });
    if (countEl) countEl.textContent = `${visible} album${visible !== 1 ? 's' : ''}`;
    const empty = document.getElementById('empty-search');
    if (empty) empty.hidden = visible > 0;
  }

  catItems.forEach(item => {
    item.addEventListener('click', () => {
      catItems.forEach(i => i.classList.remove('active'));
      item.classList.add('active');
      activeCat = item.dataset.cat;
      const search = document.getElementById('search-input');
      filterAlbums(activeCat, search ? search.value : '');
      // Close sidebar on mobile
      if (window.innerWidth <= 768) closeSidebar();
    });
  });

  // Search integration
  const searchInputs = ['search-input', 'mobile-search-input'].map(id =>
    document.getElementById(id)
  ).filter(Boolean);

  searchInputs.forEach(input => {
    input.addEventListener('input', (e) => {
      // Sync both inputs
      searchInputs.forEach(i => { if (i !== e.target) i.value = e.target.value; });
      filterAlbums(activeCat, e.target.value);
    });
  });
}

/* ─── View Toggle ─────────────────────────────────────────── */
function initViewToggle() {
  const gridBtn = document.getElementById('grid-view-btn');
  const listBtn = document.getElementById('list-view-btn');
  const grid = document.getElementById('albums-grid');
  if (!gridBtn || !listBtn || !grid) return;

  gridBtn.addEventListener('click', () => {
    grid.classList.remove('list-mode');
    gridBtn.classList.add('active');
    listBtn.classList.remove('active');
    localStorage.setItem('matty-view', 'grid');
  });

  listBtn.addEventListener('click', () => {
    grid.classList.add('list-mode');
    listBtn.classList.add('active');
    gridBtn.classList.remove('active');
    localStorage.setItem('matty-view', 'list');
  });

  // Restore preference
  if (localStorage.getItem('matty-view') === 'list') {
    listBtn.click();
  }
}

/* ─── Mobile Sidebar ──────────────────────────────────────── */
let sidebarOverlay = null;

function closeSidebar() {
  const sidebar = document.getElementById('sidebar');
  const hamburger = document.getElementById('hamburger');
  if (sidebar) sidebar.classList.remove('open');
  if (hamburger) hamburger.classList.remove('open');
  if (sidebarOverlay) sidebarOverlay.classList.remove('visible');
}

function initSidebar() {
  const hamburger = document.getElementById('hamburger');
  const sidebar = document.getElementById('sidebar');
  if (!hamburger) return;

  // Create overlay
  sidebarOverlay = document.createElement('div');
  sidebarOverlay.className = 'sidebar-overlay';
  document.body.appendChild(sidebarOverlay);

  hamburger.addEventListener('click', () => {
    const isOpen = sidebar && sidebar.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    if (sidebarOverlay) sidebarOverlay.classList.toggle('visible', isOpen);
  });

  sidebarOverlay.addEventListener('click', closeSidebar);

  // Keyboard: Escape closes
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeSidebar();
  });

  // Show mobile search wrap
  const mobileSearchWrap = document.getElementById('mobile-search-wrap');
  if (mobileSearchWrap && window.innerWidth <= 768) {
    mobileSearchWrap.hidden = false;
  }
}

/* ─── Lightbox ────────────────────────────────────────────── */
function initLightbox() {
  const lightbox = document.getElementById('lightbox');
  if (!lightbox) return;

  // PHOTOS is injected by the page template
  const photos = (typeof PHOTOS !== 'undefined') ? PHOTOS : [];
  const lbImg = document.getElementById('lb-img');
  const lbCounter = document.getElementById('lb-counter');
  const lbClose = document.getElementById('lb-close');
  const lbPrev = document.getElementById('lb-prev');
  const lbNext = document.getElementById('lb-next');

  let currentIndex = 0;

  function openLightbox(index) {
    if (!photos.length) return;
    currentIndex = index;
    showPhoto(currentIndex);
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
    lbImg.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  function showPhoto(index) {
    const photo = photos[index];
    if (!photo) return;
    lbImg.classList.add('loading');
    const newImg = new Image();
    newImg.src = photo.src;
    newImg.onload = () => {
      lbImg.src = photo.src;
      lbImg.alt = photo.alt || '';
      lbImg.classList.remove('loading');
    };
    newImg.onerror = () => {
      lbImg.classList.remove('loading');
    };
    if (lbCounter) {
      lbCounter.textContent = `${index + 1} / ${photos.length}`;
    }
  }

  function prev() {
    currentIndex = (currentIndex - 1 + photos.length) % photos.length;
    showPhoto(currentIndex);
  }

  function next() {
    currentIndex = (currentIndex + 1) % photos.length;
    showPhoto(currentIndex);
  }

  // Photo items click
  document.querySelectorAll('.photo-item').forEach((item, i) => {
    item.addEventListener('click', () => openLightbox(i));
    item.setAttribute('tabindex', '0');
    item.setAttribute('role', 'button');
    item.setAttribute('aria-label', `Open photo ${i + 1}`);
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') openLightbox(i);
    });
  });

  // Controls
  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbPrev) lbPrev.addEventListener('click', prev);
  if (lbNext) lbNext.addEventListener('click', next);

  // Click outside image closes
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') prev();
    if (e.key === 'ArrowRight') next();
  });

  // Touch swipe
  let touchStartX = 0;
  lightbox.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });
  lightbox.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) {
      dx < 0 ? next() : prev();
    }
  }, { passive: true });
}

/* ─── Card Animation on Scroll ───────────────────────────── */
function initCardAnimations() {
  const cards = document.querySelectorAll('.album-card, .photo-item');
  if (!cards.length || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        entry.target.style.animationDelay = `${(i % 8) * 0.04}s`;
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.05 });

  cards.forEach(card => observer.observe(card));
}

/* ─── Mobile Search Bar ───────────────────────────────────── */
function initMobileSearch() {
  const wrap = document.getElementById('mobile-search-wrap');
  if (!wrap) return;
  if (window.innerWidth <= 768) {
    wrap.hidden = false;
  }
  window.addEventListener('resize', () => {
    if (window.innerWidth <= 768) wrap.hidden = false;
    else wrap.hidden = true;
  });
}

/* ─── Init ────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initStickyHeader();
  initLazyLoad();
  initParticles();
  initCategoryFilter();
  initViewToggle();
  initSidebar();
  initLightbox();
  initCardAnimations();
  initMobileSearch();
});
