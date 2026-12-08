/* ==========================================================================
   Banyan & Bean — Jubilee Hills, Hyderabad
   Shared Interactive Script (Vanilla JS)
   ========================================================================== */

(function () {
  "use strict";
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

  document.documentElement.classList.add("js-enabled");

  /* ---------- Toast Helper ---------- */
  function showToast(message) {
    let toast = document.getElementById("site-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "site-toast";
      toast.className = "toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.classList.remove("show");
    }, 3200);
  }

  /* ---------- Header & Mobile Navigation ---------- */
  const header = document.querySelector(".site-header");
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");

  if (header) {
    const onScroll = () => {
      header.classList.toggle("scrolled", window.scrollY > 10);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navLinks.classList.contains("open")) {
        navLinks.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.focus();
      }
    });
  }

  /* ---------- Live Cafe Open Status (Hyderabad Time) ---------- */
  const statusTextEl = document.getElementById("cafe-status-text");
  if (statusTextEl) {
    const now = new Date();
    const hour = now.getHours() + now.getMinutes() / 60;
    const day = now.getDay(); // 0 = Sun, 1 = Mon
    const openHour = day === 1 ? 9 : 8;
    const closeHour = day === 1 ? 21 : 22.5;
    if (hour >= openHour && hour < closeHour) {
      statusTextEl.textContent = "Open now in Jubilee Hills · Until " + (day === 1 ? "9:00 PM" : "10:30 PM");
    } else {
      statusTextEl.textContent = "Opening at " + (day === 1 ? "9:00 AM" : "8:00 AM") + " · Jubilee Hills";
    }
  }

  /* ---------- Scroll Reveal ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length > 0 && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  /* ---------- Newsletter Form (Home Page) ---------- */
  const newsletterForm = document.getElementById("newsletter-form");
  if (newsletterForm) {
    newsletterForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const emailInput = newsletterForm.querySelector("input[type='email']");
      const email = emailInput ? emailInput.value.trim() : "";
      if (!email || !email.includes("@")) {
        showToast("Please enter a valid email address.");
        return;
      }
      newsletterForm.reset();
      showToast("Welcome to the Banyan & Bean Sunday Roast letter!");
    });
  }

  /* ---------- Menu Page: Filtering & Takeaway Bag ---------- */
  const menuContainer = document.getElementById("menu-cards");
  if (menuContainer) {
    const menuCards = Array.from(menuContainer.querySelectorAll(".menu-card"));
    const categoryBtns = document.querySelectorAll("[data-filter-category]");
    const dietBtns = document.querySelectorAll("[data-filter-diet]");
    const searchInput = document.getElementById("menu-search");
    const emptyState = document.getElementById("menu-empty");

    let activeCategory = "all";
    let activeDiet = "all";
    let searchQuery = "";

    function applyMenuFilters() {
      let visibleCount = 0;
      menuCards.forEach((card) => {
        const category = card.dataset.category || "";
        const diet = card.dataset.diet || "";
        const text = (card.textContent || "").toLowerCase();

        const matchesCategory = activeCategory === "all" || category === activeCategory;
        const matchesDiet = activeDiet === "all" || diet.split(",").includes(activeDiet);
        const matchesSearch = !searchQuery || text.includes(searchQuery);

        const show = matchesCategory && matchesDiet && matchesSearch;
        card.style.display = show ? "flex" : "none";
        if (show) visibleCount += 1;
      });
      if (emptyState) {
        emptyState.hidden = visibleCount > 0;
      }
    }

    categoryBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        categoryBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        activeCategory = btn.dataset.filterCategory || "all";
        applyMenuFilters();
      });
    });

    dietBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        dietBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        activeDiet = btn.dataset.filterDiet || "all";
        applyMenuFilters();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", (event) => {
        searchQuery = event.target.value.trim().toLowerCase();
        applyMenuFilters();
      });
    }

    /* Takeaway Bag State */
    const BAG_KEY = "banyan_bean_bag_v1";
    const bagItemsEl = document.getElementById("bag-items");
    const bagSubtotalEl = document.getElementById("bag-subtotal");
    const bagGstEl = document.getElementById("bag-gst");
    const bagTotalEl = document.getElementById("bag-total");
    const bagCountEl = document.getElementById("bag-count");
    const checkoutBtn = document.getElementById("checkout-btn");
    const clearBagBtn = document.getElementById("clear-bag-btn");
    const orderConfirmation = document.getElementById("order-confirmation");

    let bag = [];
    try {
      const saved = localStorage.getItem(BAG_KEY);
      if (saved) bag = JSON.parse(saved);
    } catch (_) {
      bag = [];
    }

    function saveBag() {
      try {
        localStorage.setItem(BAG_KEY, JSON.stringify(bag));
      } catch (_) {
        // Ignore storage errors in private browsing
      }
    }

    function renderBag() {
      if (!bagItemsEl) return;
      bagItemsEl.innerHTML = "";

      if (bag.length === 0) {
        const emptyMsg = document.createElement("p");
        emptyMsg.textContent = "Your takeaway bag is empty. Add brews or bakes to estimate your pickup total.";
        bagItemsEl.appendChild(emptyMsg);
      } else {
        bag.forEach((item) => {
          const row = document.createElement("div");
          row.className = "bag-item";

          const info = document.createElement("div");
          const title = document.createElement("strong");
          title.textContent = item.name;
          const sub = document.createElement("div");
          sub.style.fontSize = "0.82rem";
          sub.style.color = "var(--text-muted)";
          sub.textContent = "₹" + item.price + " × " + item.qty;
          info.appendChild(title);
          info.appendChild(sub);

          const controls = document.createElement("div");
          controls.className = "qty-controls";

          const minusBtn = document.createElement("button");
          minusBtn.type = "button";
          minusBtn.className = "qty-btn";
          minusBtn.textContent = "−";
          minusBtn.setAttribute("aria-label", "Decrease quantity of " + item.name);
          minusBtn.addEventListener("click", () => updateItemQty(item.id, -1));

          const qtyText = document.createElement("span");
          qtyText.textContent = String(item.qty);

          const plusBtn = document.createElement("button");
          plusBtn.type = "button";
          plusBtn.className = "qty-btn";
          plusBtn.textContent = "+";
          plusBtn.setAttribute("aria-label", "Increase quantity of " + item.name);
          plusBtn.addEventListener("click", () => updateItemQty(item.id, 1));

          controls.appendChild(minusBtn);
          controls.appendChild(qtyText);
          controls.appendChild(plusBtn);

          row.appendChild(info);
          row.appendChild(controls);
          bagItemsEl.appendChild(row);
        });
      }

      const subtotal = bag.reduce((sum, item) => sum + item.price * item.qty, 0);
      const gst = Math.round(subtotal * 0.05);
      const total = subtotal + gst;
      const count = bag.reduce((sum, item) => sum + item.qty, 0);

      if (bagSubtotalEl) bagSubtotalEl.textContent = "₹" + subtotal;
      if (bagGstEl) bagGstEl.textContent = "₹" + gst;
      if (bagTotalEl) bagTotalEl.textContent = "₹" + total;
      if (bagCountEl) bagCountEl.textContent = String(count);
    }

    function updateItemQty(id, delta) {
      const target = bag.find((entry) => entry.id === id);
      if (!target) return;
      target.qty += delta;
      if (target.qty <= 0) {
        bag = bag.filter((entry) => entry.id !== id);
      }
      saveBag();
      renderBag();
    }

    menuContainer.querySelectorAll(".add-to-bag-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        const name = btn.dataset.name;
        const price = Number(btn.dataset.price || 0);
        const existing = bag.find((entry) => entry.id === id);
        if (existing) {
          existing.qty += 1;
        } else {
          bag.push({ id, name, price, qty: 1 });
        }
        saveBag();
        renderBag();
        if (orderConfirmation) orderConfirmation.hidden = true;
        showToast("Added " + name + " to your pickup bag.");
      });
    });

    if (clearBagBtn) {
      clearBagBtn.addEventListener("click", () => {
        bag = [];
        saveBag();
        renderBag();
        if (orderConfirmation) orderConfirmation.hidden = true;
        showToast("Pickup bag cleared.");
      });
    }

    if (checkoutBtn) {
      checkoutBtn.addEventListener("click", () => {
        if (bag.length === 0) {
          showToast("Add at least one item before placing a pickup request.");
          return;
        }
        const totalText = bagTotalEl ? bagTotalEl.textContent : "";
        const token = "BB-" + Math.floor(1000 + Math.random() * 9000);
        if (orderConfirmation) {
          orderConfirmation.hidden = false;
          orderConfirmation.innerHTML =
            "<strong>Pickup Token " +
            token +
            " Confirmed!</strong><br>Ready in ~15 mins at our Road No. 36 counter (" +
            totalText +
            " payable at pickup).";
        }
        bag = [];
        saveBag();
        renderBag();
        showToast("Pickup request " + token + " placed!");
      });
    }

    renderBag();
  }

  /* ---------- Gallery Page: Filter & Lightbox ---------- */
  const galleryGrid = document.getElementById("gallery-grid");
  if (galleryGrid) {
    const galleryItems = Array.from(galleryGrid.querySelectorAll(".gallery-item"));
    const filterButtons = document.querySelectorAll("[data-gallery-filter]");
    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightbox-img");
    const lightboxTitle = document.getElementById("lightbox-title");
    const lightboxSub = document.getElementById("lightbox-sub");
    const closeBtn = document.getElementById("lightbox-close");
    const prevBtn = document.getElementById("lightbox-prev");
    const nextBtn = document.getElementById("lightbox-next");

    let currentItems = galleryItems;
    let currentIndex = 0;

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const filter = btn.dataset.galleryFilter || "all";
        currentItems = [];
        galleryItems.forEach((item) => {
          const match = filter === "all" || item.dataset.category === filter;
          item.style.display = match ? "block" : "none";
          if (match) currentItems.push(item);
        });
      });
    });

    function openLightbox(index) {
      if (!lightbox || currentItems.length === 0) return;
      currentIndex = (index + currentItems.length) % currentItems.length;
      const item = currentItems[currentIndex];
      const img = item.querySelector("img");
      const title = item.dataset.title || "";
      const sub = item.dataset.sub || "";
      if (lightboxImg && img) {
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
      }
      if (lightboxTitle) lightboxTitle.textContent = title;
      if (lightboxSub) lightboxSub.textContent = sub;
      lightbox.classList.add("open");
      lightbox.setAttribute("aria-hidden", "false");
    }

    function closeLightbox() {
      if (!lightbox) return;
      lightbox.classList.remove("open");
      lightbox.setAttribute("aria-hidden", "true");
    }

    galleryItems.forEach((item) => {
      item.addEventListener("click", () => {
        const idx = currentItems.indexOf(item);
        openLightbox(idx >= 0 ? idx : 0);
      });
    });

    if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
    if (prevBtn) prevBtn.addEventListener("click", () => openLightbox(currentIndex - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => openLightbox(currentIndex + 1));

    if (lightbox) {
      lightbox.addEventListener("click", (event) => {
        if (event.target === lightbox) closeLightbox();
      });
    }

    document.addEventListener("keydown", (event) => {
      if (!lightbox || !lightbox.classList.contains("open")) return;
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") openLightbox(currentIndex - 1);
      if (event.key === "ArrowRight") openLightbox(currentIndex + 1);
    });

    /* Event RSVP buttons */
    document.querySelectorAll(".rsvp-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const eventName = btn.dataset.event || "this workshop";
        if (btn.classList.contains("reserved")) {
          btn.classList.remove("reserved");
          btn.textContent = "Reserve Free Spot";
          showToast("RSVP cancelled for " + eventName + ".");
        } else {
          btn.classList.add("reserved");
          btn.textContent = "Spot Reserved ✓";
          showToast("Spot reserved for " + eventName + "!");
        }
      });
    });
  }

  /* ---------- Contact Page: Reservation Form & FAQ ---------- */
  const bookingForm = document.getElementById("booking-form");
  if (bookingForm) {
    const dateInput = document.getElementById("res-date");
    if (dateInput) {
      const todayIso = new Date().toISOString().split("T")[0];
      dateInput.min = todayIso;
      if (!dateInput.value) dateInput.value = todayIso;
    }

    const bookingResult = document.getElementById("booking-confirmation");

    function setError(id, msg) {
      const el = document.getElementById(id);
      if (el) el.textContent = msg;
    }

    bookingForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = (document.getElementById("res-name")?.value || "").trim();
      const phone = (document.getElementById("res-phone")?.value || "").trim();
      const email = (document.getElementById("res-email")?.value || "").trim();
      const guests = document.getElementById("res-guests")?.value || "2";
      const date = document.getElementById("res-date")?.value || "";
      const time = document.getElementById("res-time")?.value || "";
      const seating = document.getElementById("res-seating")?.value || "Courtyard Patio";

      let valid = true;
      setError("err-name", "");
      setError("err-phone", "");
      setError("err-email", "");
      setError("err-date", "");

      if (name.length < 2) {
        setError("err-name", "Please enter your full name.");
        valid = false;
      }
      const digits = phone.replace(/\D/g, "");
      if (digits.length < 10) {
        setError("err-phone", "Enter a valid 10-digit Indian mobile number.");
        valid = false;
      }
      if (!email || !email.includes("@")) {
        setError("err-email", "Enter a valid email address.");
        valid = false;
      }
      if (!date) {
        setError("err-date", "Select a date for your visit.");
        valid = false;
      }

      if (!valid) {
        showToast("Please check the highlighted reservation fields.");
        return;
      }

      const code = "JBH-" + Math.floor(1000 + Math.random() * 9000);
      if (bookingResult) {
        bookingResult.hidden = false;
        bookingResult.innerHTML =
          "<strong>Table Reserved — Confirmation #" +
          code +
          "</strong><br>We look forward to hosting <strong>" +
          esc(name) + "</strong> (Party of " +
          guests +
          ") at our <strong>" +
          seating +
          "</strong> on <strong>" +
          date +
          "</strong> at <strong>" +
          time +
          "</strong>. A copy has been noted for " +
          esc(email) + ".";
      }
      bookingForm.reset();
      if (dateInput) dateInput.value = new Date().toISOString().split("T")[0];
      showToast("Table reservation #" + code + " confirmed!");
    });
  }

  /* FAQ Accordion */
  document.querySelectorAll(".faq-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      if (!item) return;
      const isOpen = item.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(isOpen));
      const icon = btn.querySelector(".faq-icon");
      if (icon) icon.textContent = isOpen ? "−" : "+";
    });
  });
})();

/* ---------- Visual layer: roots, progress, stagger, quick bar, feedback ---------- */
(function () {
  "use strict";
  document.querySelectorAll(".roots").forEach((r) => {
    const w = 1200, h = +r.dataset.h || 400, n = 16;
    let p = "";
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) * w) / n + Math.sin(i * 7) * 30, l = h * (0.3 + 0.65 * Math.abs(Math.sin(i * 2.3))), b = Math.sin(i * 5) * 45;
      p += '<path pathLength="1" style="--d:' + (i * 0.09).toFixed(2) + 's" d="M' + x + " 0C" + (x + b) + " " + l * 0.3 + " " + (x - b) + " " + l * 0.7 + " " + (x + b * 0.4) + " " + l + '"/>';
    }
    r.innerHTML = '<svg viewBox="0 0 ' + w + " " + h + '" preserveAspectRatio="xMidYMin slice">' + p + "</svg>";
  });

  const hdr = document.querySelector(".site-header"), tl = document.querySelector(".timeline");
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (hdr) hdr.style.setProperty("--p", (max > 0 ? (scrollY / max) * 100 : 0) + "%");
    if (tl) {
      const r = tl.getBoundingClientRect();
      tl.style.setProperty("--tl", Math.max(0, Math.min(100, ((innerHeight * 0.75 - r.top) / r.height) * 100)) + "%");
    }
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  document.querySelectorAll(".grid-3,.grid-4,.timeline").forEach((g) => [...g.children].forEach((c, i) => c.style.setProperty("--i", i)));

  const bar = document.createElement("nav");
  bar.className = "quick-bar";
  bar.setAttribute("aria-label", "Quick actions");
  bar.innerHTML = '<a href="menu.html">Pre-order</a><a href="contact.html#reserve">Reserve</a><a href="tel:+914023554819">Call</a><a href="https://wa.me/919849072341" rel="noopener">WhatsApp</a>';
  document.body.appendChild(bar);

  document.querySelectorAll(".add-to-bag-btn").forEach((b) =>
    b.addEventListener("click", () => {
      const t = b.dataset.label || (b.dataset.label = b.textContent);
      b.classList.add("added");
      b.textContent = "Added ✓";
      const c = document.getElementById("bag-count");
      if (c) { c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump"); }
      setTimeout(() => { b.classList.remove("added"); b.textContent = t; }, 1100);
    })
  );
})();

/* ---------- Extras: ticker, floating beans, seal, cursor glow, tilt, count-up ---------- */
(function () {
  "use strict";
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll(".marquee-track").forEach((t) => { t.innerHTML += t.innerHTML; });

  const hero = document.querySelector(".hero");
  if (hero && !still) {
    const bean = '<svg viewBox="0 0 40 56" aria-hidden="true"><path d="M20 2C8 2 2 16 2 30s7 24 18 24 18-10 18-24S32 2 20 2Z" fill="currentColor"/><path d="M20 5c-9 12 9 20 0 30s7 14 0 17" fill="none" stroke="#0b1712" stroke-width="3" stroke-linecap="round"/></svg>';
    const wrap = document.createElement("div");
    wrap.className = "beans"; wrap.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 8; i++) {
      const b = document.createElement("span");
      b.innerHTML = bean;
      b.style.cssText = "--x:" + (5 + i * 12.5) + "%;--s:" + (0.6 + (i % 3) * 0.4) + ";--t:" + (11 + i * 1.8) + "s;--dl:-" + (i * 1.9) + "s";
      wrap.appendChild(b);
    }
    hero.appendChild(wrap);

    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%");
      hero.style.setProperty("--my", ((e.clientY - r.top) / r.height) * 100 + "%");
      const f = hero.querySelector(".hero-photo-frame");
      if (f && matchMedia("(pointer:fine)").matches)
        f.style.transform = "perspective(900px) rotateY(" + ((e.clientX - r.left) / r.width - 0.5) * 8 + "deg) rotateX(" + (0.5 - (e.clientY - r.top) / r.height) * 6 + "deg)";
    });
    hero.addEventListener("pointerleave", () => { const f = hero.querySelector(".hero-photo-frame"); if (f) f.style.transform = ""; });
  }

  const media = document.querySelector(".hero-media");
  if (media) {
    const s = document.createElement("div");
    s.className = "seal"; s.setAttribute("aria-hidden", "true");
    s.innerHTML = '<svg viewBox="0 0 120 120"><defs><path id="ring" d="M60,60 m-41,0 a41,41 0 1,1 82,0 a41,41 0 1,1 -82,0"/></defs><g class="ring"><text><textPath href="#ring">SINGLE ESTATE · SMALL BATCH · HYDERABAD ·</textPath></text></g><circle class="dot" cx="60" cy="60" r="9"/></svg>';
    media.appendChild(s);
  }

  /* Count-up for numeric hero stats (skips values like "6:30 AM") */
  document.querySelectorAll(".stat-value").forEach((el) => {
    const m = el.textContent.trim().match(/^(\d+(?:\.\d+)?)([^\d:].*)?$/);
    if (!m || still) return;
    const end = parseFloat(m[1]), dec = (m[1].split(".")[1] || "").length, tail = m[2] || "";
    const t0 = performance.now() + 900;
    (function tick(now) {
      const p = Math.min(Math.max((now - t0) / 1400, 0), 1);
      el.textContent = (end * (1 - Math.pow(1 - p, 3))).toFixed(dec) + tail;
      if (p < 1) requestAnimationFrame(tick);
    })(performance.now());
  });
})();
