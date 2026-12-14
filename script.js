// =======================================================
// ===== BAGIAN 1: LOGIKA LOADING SCREEN (CACHED & SMOOTH) =====
// =======================================================
window.addEventListener("load", function () {
  const loaderWrapper = document.getElementById("loader-wrapper");
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Cek apakah user sudah pernah melihat intro di sesi ini (dengan try-catch untuk Incognito mode)
  let hasSeenIntro = false;
  try {
    hasSeenIntro = sessionStorage.getItem("adna_seen_intro") === "true";
  } catch (e) {
    hasSeenIntro = false;
  }

  function finishIntroImmediately() {
    if (loaderWrapper) {
      loaderWrapper.classList.add("fast-hide");
      loaderWrapper.classList.add("hidden");
    }
    document.body.classList.add("is-visible");
    try {
      sessionStorage.setItem("adna_seen_intro", "true");
    } catch (e) {
      // Silent fail jika private mode
    }
  }

  if (hasSeenIntro || prefersReducedMotion || !loaderWrapper) {
    finishIntroImmediately();
    return;
  }

  // Jika pertama kali: animasi intro lebih snappy (~2.35s) dan bisa diklik untuk skip
  const timers = [];
  let dismissed = false;
  const dismissIntro = () => {
    if (dismissed) return;
    dismissed = true;
    timers.forEach((id) => clearTimeout(id));
    finishIntroImmediately();
  };
  loaderWrapper.addEventListener("click", dismissIntro, { once: true });

  const line = document.querySelector(".unfolding-line");
  const brandName = "ADNA.";
  const textContainer = document.createElement("div");
  textContainer.className = "loader-text";

  brandName.split("").forEach((char) => {
    const charSpan = document.createElement("span");
    charSpan.className = "char";
    charSpan.textContent = char;
    textContainer.appendChild(charSpan);
  });

  if (line) line.appendChild(textContainer);
  const chars = document.querySelectorAll(".loader-text .char");

  timers.push(setTimeout(() => {
    if (line) line.classList.add("is-unfolded");
  }, 60));

  timers.push(setTimeout(() => {
    chars.forEach((char, index) => {
      timers.push(setTimeout(() => {
        char.classList.add("is-visible");
      }, index * 65));
    });
  }, 450));

  timers.push(setTimeout(() => {
    chars.forEach((char, index) => {
      timers.push(setTimeout(() => {
        char.classList.remove("is-visible");
      }, index * 55));
    });
  }, 1350));

  timers.push(setTimeout(() => {
    if (line) line.classList.remove("is-unfolded");
  }, 1720));

  timers.push(setTimeout(() => {
    if (loaderWrapper) loaderWrapper.classList.add("is-exiting");
    document.body.classList.add("is-visible");
  }, 1950));

  timers.push(setTimeout(() => {
    dismissed = true;
    if (loaderWrapper) loaderWrapper.classList.add("hidden");
    try {
      sessionStorage.setItem("adna_seen_intro", "true");
    } catch (e) {
      // Silent fail jika private mode
    }
  }, 2350));
});

// =======================================================
// ===== BAGIAN 2: LOGIKA UTAMA DENGAN SEMUA PERBAIKAN =====
// =======================================================
document.addEventListener("DOMContentLoaded", () => {
  const pageContainer = document.querySelector(".page-container");
  const pages = document.querySelectorAll(".page");
  const slider = document.querySelector(".slider");
  const handle = document.querySelector(".slider-handle");
  const sliderLabel = document.querySelector(".slider-label");
  const mobilePageButtons = document.querySelectorAll(".mobile-page-button");
  const mobilePageIndicator = document.querySelector(".mobile-page-indicator");
  const navLinks = document.querySelectorAll(".navbar a, .logo, .cta-link, .hero-now");
  const teaserTextEl = document.querySelector(".teaser-text");
  let teaserSpans = []; // Siapkan array untuk menyimpan span huruf

  if (teaserTextEl) {
    const text = teaserTextEl.textContent;
    teaserTextEl.innerHTML = ""; // Kosongkan
    text.split("").forEach((char) => {
      const span = document.createElement("span");
      span.innerHTML = char === " " ? "&nbsp;" : char;
      teaserTextEl.appendChild(span);
      teaserSpans.push(span); // Masukkan span ke array
    });
  }

  const totalPages = 4;
  const pageTitles = ["START HERE", "WHO IS ADNA", "EXPERIMENTS", "SAY HI"];
  const pageNavTitles = ["START", "ABOUT", "PROJECTS", "CONTACT"];
  let currentPageIndex = 0;
  let isTransitioning = false;

  let handleX = 0,
    velocityX = 0,
    restingX = 0;
  let isDragging = false,
    dragStartX = 0;
  const springStiffness = 0.08,
    friction = 0.85;

  // ===== FUNGSI ANIMASI HURUF BARU =====
  const charAnimationDelay = 30; // Jeda antar huruf (dalam milidetik)

  function animateCharsIn() {
    teaserSpans.forEach((span, index) => {
      setTimeout(() => {
        span.classList.add("is-visible");
      }, index * charAnimationDelay);
    });
  }

  function animateCharsOut() {
    // Dibalik, agar huruf terakhir hilang duluan
    teaserSpans.forEach((span, index) => {
      setTimeout(() => {
        span.classList.remove("is-visible");
      }, index * charAnimationDelay);
    });
  }
  // ===== AKHIR FUNGSI ANIMASI HURUF =====

  function goToPage(targetIndex) {
    if (targetIndex < 0 || targetIndex >= totalPages) return;
    if (targetIndex === currentPageIndex || isTransitioning) return;
    isTransitioning = true;
    const direction = targetIndex > currentPageIndex ? "forward" : "backward";
    pageContainer.dataset.direction = direction;
    pages[targetIndex].classList.remove("is-entering", "enter-from-forward", "enter-from-backward");
    pages[targetIndex].classList.add("is-entering", `enter-from-${direction}`);
    pages[currentPageIndex].classList.add("is-leaving");

    // Logika animasi keluar
    if (currentPageIndex === 2) { // Jika kita meninggalkan halaman Bridge (Portfolio)
      animateCharsOut();
    }
    pages[currentPageIndex].classList.remove("active");
    document.body.classList.remove("is-visible");

    const sliderWidth = slider.offsetWidth,
      handleWidth = handle.offsetWidth;
    restingX = (targetIndex / (totalPages - 1)) * (sliderWidth - handleWidth);
    wakeSlider();

    setTimeout(() => {
      pageContainer.style.transition =
        "transform 0.76s cubic-bezier(0.76, 0, 0.24, 1)";
      pageContainer.style.transform = `translateX(${-targetIndex * 100}vw)`;

      setTimeout(() => {
        pages[currentPageIndex].classList.remove("is-leaving");
        currentPageIndex = targetIndex;

        // Logika animasi masuk
        if (currentPageIndex === 2) { // Jika kita tiba di halaman Bridge (Portfolio)
          animateCharsIn();
        }
        pages[currentPageIndex].classList.add("active");

        if (currentPageIndex === 0) {
          document.body.classList.add("is-visible");
        }

        for (let i = 0; i < totalPages; i++) {
          document.body.classList.remove(`on-page-${i}`);
        }
        document.body.classList.add(`on-page-${currentPageIndex}`);
        updateMobilePageNav();

        setTimeout(() => {
          pages[currentPageIndex].classList.remove("is-entering", "enter-from-forward", "enter-from-backward");
        }, 800);
        isTransitioning = false;
      }, 760);
    }, 140);
  }

  function updateMobilePageNav() {
    if (mobilePageIndicator) {
      mobilePageIndicator.textContent = `${String(currentPageIndex + 1).padStart(2, "0")} — ${pageNavTitles[currentPageIndex]}`;
    }

    mobilePageButtons.forEach((button) => {
      const direction = Number(button.dataset.mobileDirection);
      button.disabled =
        (direction < 0 && currentPageIndex === 0) ||
        (direction > 0 && currentPageIndex === totalPages - 1);
    });
  }

  pages[0].classList.add("active");
  document.body.classList.add("is-visible");
  document.body.classList.add("on-page-0");
  updateMobilePageNav();

  mobilePageButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const direction = Number(button.dataset.mobileDirection);
      goToPage(currentPageIndex + direction);
    });
  });

  // --- LOGIKA SLIDER DESKTOP (DRAG + CLICK TRACK) ---
  slider.addEventListener("mousedown", (e) => {
    isDragging = true;
    const rect = slider.getBoundingClientRect();
    const maxTrack = Math.max(1, slider.offsetWidth - handle.offsetWidth);
    const clickOffset = Math.max(0, Math.min(e.clientX - rect.left - handle.offsetWidth / 2, maxTrack));
    handleX = clickOffset;
    dragStartX = e.clientX - handleX;
    pageContainer.style.transition = "none";
    wakeSlider();
  });

  window.addEventListener("mouseup", () => {
    if (!isDragging) return;
    isDragging = false;
    pageContainer.style.transform = `translateX(${-currentPageIndex * 100}vw)`;
    const maxTrack = Math.max(1, slider.offsetWidth - handle.offsetWidth);
    const progress = handleX / maxTrack;
    const closestPage = Math.round(progress * (totalPages - 1));
    if (closestPage === currentPageIndex) {
      restingX = (currentPageIndex / (totalPages - 1)) * maxTrack;
      wakeSlider();
    } else {
      goToPage(closestPage);
    }
  });

  window.addEventListener("mousemove", (e) => {
    if (isDragging) {
      const targetX = e.clientX - dragStartX;
      handleX = Math.max(
        0,
        Math.min(targetX, slider.offsetWidth - handle.offsetWidth)
      );
      wakeSlider();
    }
  });

  // --- LOGIKA NAVIGASI LINK ---
  navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const targetIndex = parseInt(link.dataset.target, 10);
      goToPage(targetIndex);
      // Link "Currently building" langsung membuka case study setelah transisi halaman selesai
      const projectToOpen = link.dataset.openProject;
      if (projectToOpen) {
        setTimeout(() => openProjectModal(projectToOpen), 1000);
      }
    });
  });

  // --- EFEK PARALLAX DI HALAMAN ABOUT ---
  const aboutPage = document.querySelector("#about-page");
  if (aboutPage) {
    const profileRight = aboutPage.querySelector(".profile-right");
    const bgText = aboutPage.querySelector(".background-text");
    aboutPage.addEventListener("mousemove", (e) => {
      if (isDragging || currentPageIndex !== 1) return;
      const rect = aboutPage.getBoundingClientRect();
      const mouseX = (e.clientX - rect.left) / rect.width - 0.5;
      const mouseY = (e.clientY - rect.top) / rect.height - 0.5;
      if (profileRight)
        profileRight.style.transform = `rotateY(${-mouseX * 10}deg) rotateX(${
          mouseY * 10
        }deg)`;
      if (bgText)
        bgText.style.transform = `translateX(${-mouseX * 40}px) translateY(${
          -mouseY * 40
        }px)`;
    });
    aboutPage.addEventListener("mouseleave", () => {
      if (profileRight)
        profileRight.style.transform = `rotateY(0deg) rotateX(0deg)`;
      if (bgText) bgText.style.transform = `translateX(0px) translateY(0px)`;
    });
  }

  // ===== LOGIKA NAVIGASI KEYBOARD & WHEEL UNTUK DESKTOP =====
  function isEditableTarget(el) {
    if (!el) return false;
    const tag = el.tagName;
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
  }

  function isModalOpen() {
    const modal = document.getElementById("project-modal");
    return Boolean(modal && modal.classList.contains("active"));
  }

  window.addEventListener("keydown", (e) => {
    if (isTransitioning || isModalOpen() || isEditableTarget(e.target)) return;
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key === "ArrowRight") {
      goToPage(currentPageIndex + 1);
    } else if (e.key === "ArrowLeft") {
      goToPage(currentPageIndex - 1);
    }
  });

  let wheelAccum = 0;
  let wheelResetTimer = null;
  let lastWheelNavAt = 0;
  window.addEventListener("wheel", (e) => {
    if (isMobile() || isDragging || isTransitioning || isModalOpen() || isEditableTarget(e.target)) return;
    const now = Date.now();
    if (now - lastWheelNavAt < 850) return;

    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    wheelAccum += delta;
    clearTimeout(wheelResetTimer);
    wheelResetTimer = setTimeout(() => {
      wheelAccum = 0;
    }, 180);

    if (Math.abs(wheelAccum) >= 55) {
      const dir = wheelAccum > 0 ? 1 : -1;
      wheelAccum = 0;
      lastWheelNavAt = now;
      goToPage(currentPageIndex + dir);
    }
  }, { passive: true });

  // ===== LOGIKA NAVIGASI GESER UNTUK MOBILE =====
  function isMobile() {
    return window.innerWidth <= 768;
  }
  let touchStartX = 0;
  let touchEndX = 0;
  const minSwipeDistance = 50;
  let touchStartY = 0;
  let touchEndY = 0;
  let swipeIgnored = false;
  pageContainer.addEventListener('touchstart', (e) => {
    if (!isMobile() || isDragging) return;
    swipeIgnored = isEditableTarget(e.target) || isModalOpen();
    touchStartX = e.changedTouches[0].clientX;
    touchStartY = e.changedTouches[0].clientY;
  }, { passive: true });
  pageContainer.addEventListener('touchend', (e) => {
    if (!isMobile() || isDragging || swipeIgnored) return;
    touchEndX = e.changedTouches[0].clientX;
    touchEndY = e.changedTouches[0].clientY;
    handleSwipe();
  });
  function handleSwipe() {
    const distance = touchEndX - touchStartX;
    // Abaikan gestur yang lebih vertikal (scroll) daripada horizontal
    if (Math.abs(touchEndY - touchStartY) > Math.abs(distance)) return;
    const isLeftSwipe = distance < -minSwipeDistance;
    const isRightSwipe = distance > minSwipeDistance;
    if (isLeftSwipe) {
      goToPage(currentPageIndex + 1);
    } else if (isRightSwipe) {
      goToPage(currentPageIndex - 1);
    }
  }

  // --- ANIMASI SLIDER (ON-DEMAND, SLEEP SAAT DIAM) ---
  let sliderRafId = null;
  let lastSliderLabelText = "";

  function renderSliderFrame() {
    if (!isDragging) {
      const force = (restingX - handleX) * springStiffness;
      velocityX = (velocityX + force) * friction;
      handleX += velocityX;
    }
    handle.style.transform = `translateX(${handleX}px) translateY(-50%)`;
    const maxTrack = slider.offsetWidth - handle.offsetWidth;
    if (maxTrack > 0) {
      const progress = handleX / maxTrack;
      if (isFinite(progress)) {
        const closestPage = Math.max(0, Math.min(totalPages - 1, Math.round(progress * (totalPages - 1))));
        const nextLabel = pageTitles[closestPage];
        if (sliderLabel && nextLabel !== lastSliderLabelText) {
          lastSliderLabelText = nextLabel;
          sliderLabel.textContent = nextLabel;
        }
      }
    }

    const settled = !isDragging && Math.abs(restingX - handleX) < 0.08 && Math.abs(velocityX) < 0.04;
    if (settled) {
      handleX = restingX;
      velocityX = 0;
      handle.style.transform = `translateX(${handleX}px) translateY(-50%)`;
      sliderRafId = null;
      return;
    }
    sliderRafId = requestAnimationFrame(renderSliderFrame);
  }

  function wakeSlider() {
    if (sliderRafId === null) {
      sliderRafId = requestAnimationFrame(renderSliderFrame);
    }
  }

  window.addEventListener("resize", () => {
    const maxTrack = Math.max(0, slider.offsetWidth - handle.offsetWidth);
    restingX = (currentPageIndex / (totalPages - 1)) * maxTrack;
    handleX = restingX;
    velocityX = 0;
    wakeSlider();
  });

  wakeSlider();

  // ===== LOGIKA PROJECT DETAIL MODAL OVERLAY =====
  const projectsData = {
    "1": {
      category: "PERSONAL BRANDING",
      status: "IN PROGRESS",
      title: "ADNA Portfolio Lab",
      desc: "A playful personal portfolio experiment built around horizontal navigation, editorial typography, and a deliberately imperfect visual personality.",
      tags: ["Vanilla JS", "CSS3 Animations", "UI/UX Design", "Responsive Layout"],
      highlights: [
        "Custom horizontal navigation with keyboard and touch gesture support.",
        "Interactive 3D tilt photo presentation using CSS perspective transforms.",
        "A session-cached loading animation that stays out of the way on return visits.",
        "Responsive layouts tuned for both desktop experiments and mobile swiping."
      ],
      liveUrl: "https://adnaiz.site/",
      codeUrl: "https://github.com/AIJS2/adna-portofolio"
    },
    "2": {
      category: "FULL-STACK TELEMETRY",
      status: "ACTIVE BUILD",
      title: "ANALYZIZ — F1 Analytics",
      desc: "A full-stack Formula 1 telemetry, live timing, and championship analytics platform pairing a FastAPI real-time backend with a Pit Wall React interface.",
      tags: ["React 19", "TypeScript", "FastAPI", "WebSockets", "Tailwind CSS"],
      highlights: [
        "Live timing tower with WebSocket streaming, gap tracking, mini-sectors, and title impact calculation.",
        "Interactive 25-circuit vector maps, telemetry lap comparisons, and race strategy simulators.",
        "Hardened FastAPI backend with single-flight caching, rate-limited WebSockets, and 124 automated tests.",
        "55 frontend test suites (421 tests) verifying championship countback math and broadcast overlays."
      ],
      gallery: [
        {
          src: "images/projects/analyziz-dashboard.webp",
          alt: "ANALYZIZ dashboard showing the season finale, world champion card, circuit map, and standings",
          caption: "Dashboard — season finale, champion card & circuit map"
        },
        {
          src: "images/projects/analyziz-standings.webp",
          alt: "ANALYZIZ championship standings with title status and driver classification table",
          caption: "Championship standings & title math"
        },
        {
          src: "images/projects/analyziz-circuit.webp",
          alt: "ANALYZIZ race detail page with an interactive Yas Marina circuit map and turn markers",
          caption: "Interactive circuit map with turn telemetry"
        }
      ],
      liveUrl: null,
      codeUrl: "https://github.com/AIJS2/adnaizf1"
    },
    "3": {
      category: "MOTION STUDY",
      status: "PLAYGROUND",
      title: "Interaction & Motion Lab",
      desc: "A collection of small experiments exploring gesture, spring physics, character reveals, and micro-interactions.",
      tags: ["Creative Code", "CSS Motion", "Gesture", "Micro-Interactions"],
      highlights: [
        "Spring-and-friction motion for a slider that feels responsive instead of rigid.",
        "Character-by-character reveal animations for small moments of surprise.",
        "Touch gesture listeners that make the horizontal layout usable on mobile.",
        "A lightweight playground for testing motion before polishing the details."
      ],
      liveUrl: null,
      codeUrl: null
    }
  };

  const projectModal = document.getElementById("project-modal");
  const modalCloseBtn = document.querySelector(".modal-close");
  const projectCards = document.querySelectorAll(".project-card");
  let lastFocusedBeforeModal = null;

  function openProjectModal(projectId) {
    const data = projectsData[projectId];
    if (!data || !projectModal) return;

    const numElem = document.getElementById("modal-project-num");
    if (numElem) numElem.textContent = projectId.padStart(2, '0');

    document.getElementById("modal-category").textContent = data.category;
    document.getElementById("modal-status").textContent = data.status;
    document.querySelector(".modal-visual-number").textContent = projectId.padStart(2, "0");
    document.getElementById("modal-rail-number").textContent = projectId.padStart(2, "0");
    document.querySelector(".modal-sheet").className = `modal-sheet modal-project-${projectId}`;
    document.getElementById("modal-title").textContent = data.title;
    document.getElementById("modal-desc").textContent = data.desc;
    document.getElementById("modal-state-copy").textContent =
      data.status === "IN PROGRESS"
        ? "An ongoing experiment."
        : data.status === "ACTIVE BUILD"
          ? "Actively built & verified end-to-end."
          : data.status === "CONCEPT"
            ? "A place for ideas to breathe."
            : "A playground for motion studies.";
    
    const tagsContainer = document.getElementById("modal-tags");
    tagsContainer.innerHTML = data.tags.map(t => `<span class="tag">${t}</span>`).join("");

    const highlightsContainer = document.getElementById("modal-highlights");
    highlightsContainer.innerHTML = data.highlights.map(h => `<li>${h}</li>`).join("");

    // Galeri screenshot: gambar baru dimuat saat modal project ini dibuka
    const galleryContainer = document.getElementById("modal-gallery");
    if (galleryContainer) {
      const gallery = data.gallery || [];
      galleryContainer.hidden = gallery.length === 0;
      galleryContainer.innerHTML = gallery
        .map(
          (shot) => `<figure class="modal-shot">
            <a href="${shot.src}" target="_blank" rel="noopener">
              <img src="${shot.src}" alt="${shot.alt}" width="1440" height="900" decoding="async" />
            </a>
            <figcaption>${shot.caption}</figcaption>
          </figure>`
        )
        .join("");
    }

    const liveBtn = document.getElementById("modal-live-link");
    const codeBtn = document.getElementById("modal-code-link");
    if (liveBtn) {
      liveBtn.href = data.liveUrl || "#";
      liveBtn.hidden = !data.liveUrl;
    }
    if (codeBtn) {
      codeBtn.href = data.codeUrl || "#";
      codeBtn.hidden = !data.codeUrl;
    }

    lastFocusedBeforeModal = document.activeElement;
    projectModal.classList.add("active");
    projectModal.setAttribute("aria-hidden", "false");
    const sheet = projectModal.querySelector(".modal-sheet");
    if (sheet) sheet.scrollTop = 0;
    // Paksa style dihitung ulang supaya overlay sudah "visible", lalu pindahkan fokus ke tombol close
    if (modalCloseBtn) {
      void getComputedStyle(projectModal).visibility;
      modalCloseBtn.focus({ preventScroll: true });
    }
  }

  function closeProjectModal() {
    if (!projectModal || !projectModal.classList.contains("active")) return;
    projectModal.classList.remove("active");
    projectModal.setAttribute("aria-hidden", "true");
    if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === "function") {
      lastFocusedBeforeModal.focus({ preventScroll: true });
    }
  }

  projectCards.forEach(card => {
    card.addEventListener("click", () => {
      const projectId = card.dataset.projectId;
      if (projectId) openProjectModal(projectId);
    });
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        const projectId = card.dataset.projectId;
        if (projectId) openProjectModal(projectId);
      }
    });
  });

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeProjectModal);
  if (projectModal) {
    projectModal.addEventListener("click", (e) => {
      if (e.target === projectModal) closeProjectModal();
    });
  }

  window.addEventListener("keydown", (e) => {
    if (!isModalOpen()) return;
    if (e.key === "Escape") {
      closeProjectModal();
      return;
    }
    // Jaga fokus keyboard tetap di dalam modal
    if (e.key === "Tab") {
      const focusables = [...projectModal.querySelectorAll("button, a[href]:not([hidden])")]
        .filter((el) => el.offsetParent !== null);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      } else if (!projectModal.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // ===== LOGIKA INTERACTIVE CONTACT CHOICE CHIPS & DYNAMIC MAILER =====
  const contactChips = document.querySelectorAll(".contact-chips .chip");
  const contactBtn = document.getElementById("contact-button");
  const formSubject = document.getElementById("form-subject");
  const formMessage = document.getElementById("form-message");
  let activeSubject = "General Inquiry";

  contactChips.forEach(chip => {
    chip.addEventListener("click", () => {
      contactChips.forEach(c => c.classList.remove("active"));
      chip.classList.add("active");

      const subject = chip.dataset.subject;
      const label = chip.dataset.label;
      
      if (subject) {
        activeSubject = subject;
        if (formSubject) formSubject.value = subject;
      }
      if (contactBtn && label) {
        const span = contactBtn.querySelector("span");
        if (span) span.textContent = `I read your mind (${label})`;
        else contactBtn.textContent = `I read your mind (${label})`;
      }
      if (formMessage && label) {
        formMessage.placeholder = `Tell me about your ${label} project or thoughts...`;
      }
    });
  });

  if (contactBtn) {
    contactBtn.addEventListener("click", (e) => {
      e.preventDefault();
      const u = contactBtn.dataset.user || "aiziznor";
      const d = contactBtn.dataset.domain || "gmail.com";
      window.location.href = `mailto:${u}@${d}?subject=${encodeURIComponent(activeSubject)}`;
    });
  }

  // --- NETLIFY AJAX FORM SUBMISSION ---
  const contactForm = document.querySelector('.simple-form');
  const successMsg = document.getElementById('form-success');
  const errorMsg = document.getElementById('form-error');
  if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
      e.preventDefault();

      // Spam ditangani honeypot (bot-field) + filter spam bawaan Netlify
      // Bersihkan pesan error sebelumnya
      if (errorMsg) errorMsg.style.display = 'none';

      const submitBtn = contactForm.querySelector('.simple-submit');
      const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span>SENDING...</span> <i class="fa-solid fa-spinner fa-spin icon" aria-hidden="true"><svg viewBox="0 0 512 512" focusable="false"><use href="#fa-spinner"/></svg></i>';
      }

      const formData = new FormData(contactForm);
      fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(formData).toString(),
      }).then((res) => {
        if (!res.ok) {
          throw new Error(`Submit failed with status: ${res.status}`);
        }
        contactForm.style.display = 'none';
        if (errorMsg) errorMsg.style.display = 'none';
        if (successMsg) successMsg.style.display = 'block';
      }).catch(err => {
        console.error('Contact form submission error:', err);
        if (errorMsg) {
          errorMsg.innerHTML = "<p>Sorry, your message couldn't be sent. Please try again or email me directly.</p>";
          errorMsg.style.display = 'block';
        }
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHtml;
        }
      });
    });
  }

  // A small signature interaction for the playful portfolio identity.
  // Klik "ADNA." di hero 5x (dalam 1.5 detik) untuk toggle chaos mode.
  // Dulu pemicunya logo di halaman About, tapi klik pertama langsung pindah halaman jadi tidak pernah kepicu.
  const chaosTrigger = document.querySelector(".hero-page .brand");
  let chaosClickCount = 0;
  let chaosClickTimeout;
  if (chaosTrigger) {
    chaosTrigger.addEventListener("click", () => {
      chaosClickCount += 1;
      clearTimeout(chaosClickTimeout);
      chaosClickTimeout = setTimeout(() => {
        chaosClickCount = 0;
      }, 1500);

      if (chaosClickCount === 5) {
        chaosClickCount = 0;
        document.body.classList.toggle("chaos-mode");
        chaosTrigger.classList.remove("chaos-pop");
        void chaosTrigger.offsetWidth; // restart animasi
        chaosTrigger.classList.add("chaos-pop");
      }
    });
  }
});