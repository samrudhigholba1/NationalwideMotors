document.addEventListener('DOMContentLoaded', () => {

  /* Mobile nav toggle */
  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');

  navToggle.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  mainNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mainNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  /* Back to top button */
  const backToTop = document.getElementById('backToTop');
  const toggleBackToTop = () => {
    backToTop.classList.toggle('visible', window.scrollY > 600);
  };
  window.addEventListener('scroll', toggleBackToTop, { passive: true });
  toggleBackToTop();

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* Reveal-on-scroll for key sections */
  const revealTargets = document.querySelectorAll(
    '.pillar-card, .sticker-card, .why-card, .testimonial'
  );

  if ('IntersectionObserver' in window) {
    revealTargets.forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(16px)';
      el.style.transition = 'opacity .5s ease, transform .5s ease';
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    revealTargets.forEach(el => observer.observe(el));
  }

  /* 3D tilt + glare on pillar / inventory / category cards */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const supportsFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (!prefersReducedMotion && supportsFinePointer) {
    const tiltEls = document.querySelectorAll('.pillar-card, .sticker-card, .category-item');

    tiltEls.forEach(el => {
      const maxTilt = el.classList.contains('category-item') ? 5 : 8;

      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * maxTilt * 2;
        const ry = (px - 0.5) * maxTilt * 2;

        el.classList.add('tilting');
        el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(6px)`;
        el.style.setProperty('--mx', `${px * 100}%`);
        el.style.setProperty('--my', `${py * 100}%`);
      });

      el.addEventListener('mouseleave', () => {
        el.classList.remove('tilting');
        el.style.transform = '';
      });
    });
  }

  /* Browse by category: filters the sticker grid and scrolls to it */
  const categoryList = document.getElementById('categoryList');
  const stickerGrid = document.getElementById('stickerGrid');
  const inventoryEmpty = document.getElementById('inventoryEmpty');
  const filterStatus = document.getElementById('filterStatus');
  const filterStatusText = document.getElementById('filterStatusText');
  const filterClear = document.getElementById('filterClear');

  if (categoryList && stickerGrid) {
    const cards = Array.from(stickerGrid.querySelectorAll('.sticker-card'));

    const applyFilter = (filter, label) => {
      let visibleCount = 0;

      cards.forEach(card => {
        const cats = (card.dataset.category || '').split(' ');
        const matches = filter === 'all' || cats.includes(filter);
        card.style.display = matches ? '' : 'none';
        if (matches) visibleCount += 1;
      });

      categoryList.querySelectorAll('.category-item').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === filter && filter !== 'all');
      });

      if (filter === 'all') {
        filterStatus.hidden = true;
      } else {
        filterStatus.hidden = false;
        filterStatusText.textContent = `Showing: ${label}`;
      }

      inventoryEmpty.hidden = visibleCount !== 0;
      stickerGrid.hidden = visibleCount === 0;
    };

    categoryList.querySelectorAll('.category-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;
        const label = btn.querySelector('.category-name').textContent;
        applyFilter(filter, label);
        document.getElementById('inventory').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    if (filterClear) {
      filterClear.addEventListener('click', () => applyFilter('all', 'All Inventory'));
    }
  }

  /* Sell-your-car form: lightweight client-side handling */
  const offerForm = document.getElementById('offerForm');
  const formNote = document.getElementById('formNote');

  if (offerForm) {
    offerForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const year = document.getElementById('year').value.trim();
      const makeModel = document.getElementById('makeModel').value.trim();
      const mileage = document.getElementById('mileage').value.trim();
      const contact = document.getElementById('contact').value.trim();

      if (!year || !makeModel || !mileage || !contact) {
        formNote.textContent = 'Please fill in every field so we can prepare your offer.';
        return;
      }

      formNote.textContent = `Thanks! We've got your ${year} ${makeModel} on file — a Nationwide appraiser will reach out shortly.`;
      offerForm.reset();
    });
  }

});
