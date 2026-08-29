document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('siteHeader');
  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');
  const backToTop = document.getElementById('backToTop');

  /* ---------- Sticky header + back-to-top ---------- */
  const onScroll = () => {
    const scrolled = window.scrollY > 40;
    header.classList.toggle('scrolled', scrolled);
    backToTop.classList.toggle('visible', window.scrollY > 600);
  };
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- Mobile nav ---------- */
  navToggle.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('open');
    navToggle.classList.toggle('open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });
  mainNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mainNav.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in-view'));
  }

  /* ---------- Count-up stats ---------- */
  const statNums = document.querySelectorAll('.stat-num');
  const animateCount = (el) => {
    const target = parseInt(el.dataset.count, 10);
    const duration = 1400;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    const statIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            statIo.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    statNums.forEach((el) => statIo.observe(el));
  } else {
    statNums.forEach((el) => (el.textContent = el.dataset.count));
  }

  /* ---------- Menu: category tabs + spice filter ---------- */
  const tabs = document.querySelectorAll('#categoryTabs .tab');
  const chips = document.querySelectorAll('#spiceFilter .chip');
  const cards = document.querySelectorAll('.menu-card');
  let activeCategory = 'buckets';
  let activeSpice = 'all';

  const applyMenuFilter = () => {
    cards.forEach((card) => {
      const matchesCategory = card.dataset.category === activeCategory;
      const matchesSpice = activeSpice === 'all' || card.dataset.spice === activeSpice;
      const show = matchesCategory && matchesSpice;
      card.hidden = !show;
      card.classList.toggle('filtered-out', !show);
    });
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      activeCategory = tab.dataset.category;
      applyMenuFilter();
    });
  });

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      chips.forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      activeSpice = chip.dataset.spice;
      applyMenuFilter();
    });
  });

  applyMenuFilter();

  /* ---------- Heat Check slider ---------- */
  const heatSlider = document.getElementById('heatSlider');
  const flameDisplay = document.getElementById('flameDisplay');
  const heatLevelName = document.getElementById('heatLevelName');
  const heatLevelDesc = document.getElementById('heatLevelDesc');
  const heatMenuLink = document.getElementById('heatMenuLink');

  const heatLevels = {
    1: {
      name: 'Mild',
      flames: '🔥',
      desc: 'A gentle warmth. Great for first dates and grandparents.',
      chip: '1',
    },
    2: {
      name: 'Medium',
      flames: '🔥🔥',
      desc: "A confident kick. You'll feel it, you'll enjoy it, you'll order it again.",
      chip: '2',
    },
    3: {
      name: 'Hot',
      flames: '🔥🔥🔥',
      desc: "Real heat. Keep a drink close and your pride further away.",
      chip: '3',
    },
    4: {
      name: 'Nuclear',
      flames: '🔥🔥🔥🔥',
      desc: 'Not a food challenge. A lifestyle choice. Milk recommended, not guaranteed to help.',
      chip: '4',
    },
  };

  const updateHeat = (value) => {
    const level = heatLevels[value];
    flameDisplay.textContent = level.flames;
    heatLevelName.textContent = level.name;
    heatLevelDesc.textContent = level.desc;
    heatMenuLink.textContent = `Shop ${level.name} Menu`;
  };

  if (heatSlider) {
    updateHeat(heatSlider.value);
    heatSlider.addEventListener('input', (e) => updateHeat(e.target.value));

    heatMenuLink.addEventListener('click', () => {
      const level = heatLevels[heatSlider.value];
      chips.forEach((c) => {
        const isMatch = c.dataset.spice === level.chip;
        c.classList.toggle('active', isMatch);
      });
      activeSpice = level.chip;
      applyMenuFilter();
    });
  }

  /* ---------- Testimonial carousel ---------- */
  const testimonials = document.querySelectorAll('.testimonial');
  const dotsWrap = document.getElementById('carouselDots');
  const prevBtn = document.getElementById('prevTestimonial');
  const nextBtn = document.getElementById('nextTestimonial');
  let activeIndex = 0;
  let carouselTimer;

  testimonials.forEach((_, i) => {
    const dot = document.createElement('button');
    if (i === 0) dot.classList.add('active');
    dot.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
    dot.addEventListener('click', () => showTestimonial(i));
    dotsWrap.appendChild(dot);
  });
  const dots = dotsWrap.querySelectorAll('button');

  function showTestimonial(index) {
    testimonials[activeIndex].classList.remove('active');
    dots[activeIndex].classList.remove('active');
    activeIndex = (index + testimonials.length) % testimonials.length;
    testimonials[activeIndex].classList.add('active');
    dots[activeIndex].classList.add('active');
  }

  function resetCarouselTimer() {
    clearInterval(carouselTimer);
    carouselTimer = setInterval(() => showTestimonial(activeIndex + 1), 6000);
  }

  if (prevBtn && nextBtn) {
    prevBtn.addEventListener('click', () => { showTestimonial(activeIndex - 1); resetCarouselTimer(); });
    nextBtn.addEventListener('click', () => { showTestimonial(activeIndex + 1); resetCarouselTimer(); });
    resetCarouselTimer();
  }

  /* ---------- Newsletter form (front-end only) ---------- */
  const newsletterForm = document.getElementById('newsletterForm');
  const formNote = document.getElementById('formNote');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      formNote.textContent = "You're on the list! Watch your inbox for heat.";
      newsletterForm.reset();
    });
  }

  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});
