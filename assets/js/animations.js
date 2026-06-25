/* Rising Sun Public School — Micro Animations
   Subtle entrance and interaction animations */

(() => {
  'use strict';

  // Stagger children in grids for sequential reveal
  const staggerGroups = document.querySelectorAll(
    '.trust-grid, .philosophy-grid, .services-grid, .facility-grid, .calendar-grid, .testimonial-grid'
  );

  staggerGroups.forEach(group => {
    const children = group.querySelectorAll('.reveal');
    children.forEach((child, i) => {
      child.style.transitionDelay = `${i * 60}ms`;
    });
  });

  // Parallax tilt on leadership cards (desktop only)
  if (window.matchMedia('(hover: hover) and (min-width: 860px)').matches) {
    document.querySelectorAll('.leader-card, .philosophy-card, .trust-card').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width - 0.5) * 6;
        const y = ((e.clientY - rect.top)  / rect.height - 0.5) * 6;
        card.style.transform = `translateY(-4px) rotateX(${-y}deg) rotateY(${x}deg)`;
        card.style.transition = 'transform 0ms';
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
        card.style.transition = 'transform 350ms cubic-bezier(.4,0,.2,1)';
      });
    });
  }

})();
