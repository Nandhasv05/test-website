(() => {
  const qs = (sel, root = document) => root.querySelector(sel);
  const qsa = (sel, root = document) => [...root.querySelectorAll(sel)];

  /* Loading spinner — show at least 900ms, then fade out after page is ready */
  const loader = qs("#pageLoader");
  const minLoaderMs = 900;
  const startedAt = performance.now();
  let loaderHidden = false;

  const hideLoader = () => {
    if (loaderHidden || !loader) return;
    loaderHidden = true;
    const wait = Math.max(0, minLoaderMs - (performance.now() - startedAt));
    setTimeout(() => {
      loader.classList.add("is-done");
      document.body.classList.remove("is-loading");
      loader.setAttribute("aria-hidden", "true");
    }, wait);
  };

  if (document.readyState === "complete") hideLoader();
  else window.addEventListener("load", hideLoader);
  setTimeout(hideLoader, 4000); // safety fallback

  /* Year */
  const year = qs("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* Header state */
  const header = qs("#siteHeader");
  const hero = qs("#home");

  const updateHeader = () => {
    if (!header) return;
    const scrolled = window.scrollY > 12;
    header.classList.toggle("is-scrolled", scrolled);

    if (hero) {
      const heroBottom = hero.offsetTop + hero.offsetHeight - header.offsetHeight;
      header.classList.toggle("is-hero", window.scrollY < heroBottom - 40);
    }
  };

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  /* Mobile nav */
  const menuToggle = qs("#menuToggle");
  const mobileNav = qs("#mobileNav");

  const closeMobileNav = () => {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute("aria-expanded", "false");
    mobileNav.hidden = true;
  };

  menuToggle?.addEventListener("click", () => {
    const open = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!open));
    mobileNav.hidden = open;
  });

  qsa("a", mobileNav).forEach((link) => {
    link.addEventListener("click", closeMobileNav);
  });

  /* Desktop dropdowns */
  qsa("[data-dropdown]").forEach((btn) => {
    const id = btn.getAttribute("data-dropdown");
    const panel = qs(`#dropdown-${id}`);
    if (!panel) return;

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = !panel.classList.contains("is-open");
      qsa(".dropdown").forEach((d) => d.classList.remove("is-open"));
      qsa("[data-dropdown]").forEach((b) => b.setAttribute("aria-expanded", "false"));
      if (willOpen) {
        panel.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  document.addEventListener("click", () => {
    qsa(".dropdown").forEach((d) => d.classList.remove("is-open"));
    qsa("[data-dropdown]").forEach((b) => b.setAttribute("aria-expanded", "false"));
  });

  /* Search tabs */
  qsa(".search-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      qsa(".search-tab").forEach((t) => {
        t.classList.remove("is-active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");
    });
  });

  qs("#searchForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    qs("#properties")?.scrollIntoView({ behavior: "smooth" });
  });

  /* Hero parallax */
  const parallaxLayers = qsa("[data-parallax]");
  const onParallax = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const y = window.scrollY;
    parallaxLayers.forEach((layer) => {
      const speed = Number(layer.getAttribute("data-parallax") || 0);
      layer.style.transform = `translate3d(0, ${y * (speed / 100)}px, 0)`;
    });
  };
  window.addEventListener("scroll", onParallax, { passive: true });

  /* Reveal on scroll */
  const revealEls = qsa(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );
    revealEls.forEach((el) => revealObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-in"));
  }

  /* 3D property orbit */
  const cards = qsa(".property-card");
  const dotsWrap = qs("#orbitDots");
  let activeIndex = 0;

  const renderOrbit = () => {
    cards.forEach((card, i) => {
      card.classList.remove("is-active", "is-prev", "is-next");
      if (i === activeIndex) card.classList.add("is-active");
      else if (i === (activeIndex - 1 + cards.length) % cards.length) card.classList.add("is-prev");
      else if (i === (activeIndex + 1) % cards.length) card.classList.add("is-next");
    });

    qsa("button", dotsWrap).forEach((dot, i) => {
      const on = i === activeIndex;
      dot.classList.toggle("is-active", on);
      if (on) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
  };

  if (dotsWrap && cards.length) {
    cards.forEach((_, i) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("aria-label", `Show property ${i + 1}`);
      dot.addEventListener("click", () => {
        activeIndex = i;
        renderOrbit();
      });
      dotsWrap.appendChild(dot);
    });
  }

  const stepOrbit = (dir) => {
    activeIndex = (activeIndex + dir + cards.length) % cards.length;
    renderOrbit();
  };

  qs("#orbitPrev")?.addEventListener("click", () => stepOrbit(-1));
  qs("#orbitNext")?.addEventListener("click", () => stepOrbit(1));

  cards.forEach((card) => {
    card.querySelector(".property-card__hit")?.addEventListener("click", () => {
      const idx = Number(card.dataset.index || 0);
      if (idx !== activeIndex) {
        activeIndex = idx;
        renderOrbit();
      }
    });
  });

  renderOrbit();

  /* Pointer tilt on active card */
  const orbit = qs("#propertyOrbit");
  orbit?.addEventListener("pointermove", (e) => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const active = qs(".property-card.is-active");
    if (!active) return;
    const rect = active.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    active.style.transform = `translate3d(0, 0, 40px) rotateY(${x * 10}deg) rotateX(${-y * 8}deg) scale(1)`;
  });

  orbit?.addEventListener("pointerleave", () => {
    const active = qs(".property-card.is-active");
    if (active) active.style.transform = "";
    renderOrbit();
  });

  /* Touch swipe for orbit */
  let touchX = null;
  orbit?.addEventListener(
    "touchstart",
    (e) => {
      touchX = e.changedTouches[0].clientX;
    },
    { passive: true }
  );
  orbit?.addEventListener(
    "touchend",
    (e) => {
      if (touchX == null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 40) stepOrbit(dx < 0 ? 1 : -1);
      touchX = null;
    },
    { passive: true }
  );

  /* Testimonials */
  const testimonials = qsa(".testimonial-card");
  let testimonialIndex = 0;

  const renderTestimonials = () => {
    testimonials.forEach((card, i) => {
      card.classList.toggle("is-active", i === testimonialIndex);
    });
  };

  qs("#testimonialPrev")?.addEventListener("click", () => {
    testimonialIndex = (testimonialIndex - 1 + testimonials.length) % testimonials.length;
    renderTestimonials();
  });
  qs("#testimonialNext")?.addEventListener("click", () => {
    testimonialIndex = (testimonialIndex + 1) % testimonials.length;
    renderTestimonials();
  });

  if (testimonials.length > 1) {
    setInterval(() => {
      if (document.hidden) return;
      testimonialIndex = (testimonialIndex + 1) % testimonials.length;
      renderTestimonials();
    }, 6000);
  }

  /* Stats counter */
  const stats = qs("#stats");
  const animateCount = (el) => {
    const target = Number(el.dataset.count || 0);
    const duration = 1400;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(target * eased).toLocaleString("en-IN");
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = target.toLocaleString("en-IN");
    };

    requestAnimationFrame(tick);
  };

  if (stats && "IntersectionObserver" in window) {
    const statsObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          qsa("[data-count]", stats).forEach(animateCount);
          statsObs.disconnect();
        });
      },
      { threshold: 0.35 }
    );
    statsObs.observe(stats);
  }

  /* Enquire form */
  qs("#enquireForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const note = qs("#formNote");
    if (note) note.hidden = false;
    e.target.reset();
  });

  /* Keyboard orbit */
  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") stepOrbit(-1);
    if (e.key === "ArrowRight") stepOrbit(1);
  });
})();
