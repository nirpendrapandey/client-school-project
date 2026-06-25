/* Rising Sun Public School — Gallery Module
   Handles filtering and lightbox (lightbox handled by main.js) */

(() => {
  'use strict';

  /* ── Gallery Filter System ── */
  const filterButtons = document.querySelectorAll('.gallery-filter');
  const galleryItems  = document.querySelectorAll('.gallery-item');

  if (!filterButtons.length || !galleryItems.length) return;

  const applyFilter = (filter) => {
    filterButtons.forEach(b => b.classList.toggle('active', b.dataset.filter === filter));

    let visibleIndex = 0;
    galleryItems.forEach(item => {
      const match = filter === 'all' || item.dataset.category === filter;
      if (match) {
        item.style.display = 'block';
        item.style.animation = 'none';
        item.offsetHeight; // force reflow
        item.style.animation = `fade-up .42s var(--ease) ${visibleIndex * 45}ms both`;
        visibleIndex++;
      } else {
        item.style.display = 'none';
        item.style.animation = 'none';
      }
    });
  };

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      if (navigator.vibrate) navigator.vibrate(6);
      applyFilter(filter);
    });
  });

  // Set initial state
  const active = document.querySelector('.gallery-filter.active');
  if (active) applyFilter(active.dataset.filter);

})();
