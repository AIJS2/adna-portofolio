// =======================================================
// ===== BAGIAN 1: LOGIKA LOADING SCREEN (FAST & ACCESSIBLE) =====
// =======================================================
(function initLoader() {
  const loaderWrapper = document.getElementById("loader-wrapper");
  const line = document.querySelector(".unfolding-line");
  const skipBtn = document.getElementById("skip-loader-btn");
  if (!loaderWrapper) return;

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let hasSeenIntro = false;
  try {
    hasSeenIntro = sessionStorage.getItem("adna_intro_seen") === "1";
  } catch {
    hasSeenIntro = false;
  }

  const timers = [];
  function dismissLoader(immediate) {
    timers.forEach((id) => clearTimeout(id));
    try {
      sessionStorage.setItem("adna_intro_seen", "1");
    } catch {
      // Ignore storage restriction
    }
    if (immediate) {
      loaderWrapper.classList.add("is-exiting", "hidden");
      return;
    }
    loaderWrapper.classList.add("is-exiting");
    setTimeout(() => {
      loaderWrapper.classList.add("hidden");
    }, 420);
  }

  if (prefersReducedMotion || hasSeenIntro) {
    dismissLoader(true);
    return;
  }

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

  if (skipBtn) {
    skipBtn.addEventListener("click", () => dismissLoader(false));
  }

  window.addEventListener("load", function () {
    const chars = document.querySelectorAll(".loader-text .char");
    timers.push(
      setTimeout(() => {
        if (line) line.classList.add("is-unfolded");
      }, 40)
    );
    timers.push(
      setTimeout(() => {
        chars.forEach((char, index) => {
          timers.push(
            setTimeout(() => {
              char.classList.add("is-visible");
            }, index * 55)
          );
        });
      }, 360)
    );
    timers.push(
      setTimeout(() => {
        dismissLoader(false);
      }, 1550)
    );
  });
})();

// =======================================================
// ===== BAGIAN 1B: TEMA EDITORIAL IVORY & OBSIDIAN DARK =====
// =======================================================
(function initTheme() {
  const toggleBtn = document.getElementById("theme-toggle-btn");
  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem("adna_theme");
  } catch {
    savedTheme = null;
  }
  const prefersDark =
    window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  const initialTheme = savedTheme || (prefersDark ? "dark" : "dark");

  function applyTheme(theme) {
    if (theme === "dark") {
      document.body.setAttribute("data-theme", "dark");
    } else {
      document.body.removeAttribute("data-theme");
    }
    try {
      localStorage.setItem("adna_theme", theme);
    } catch {
      // Ignore storage error
    }
  }

  applyTheme(initialTheme);

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const isDark = document.body.getAttribute("data-theme") === "dark";
      applyTheme(isDark ? "light" : "dark");
    });
  }
})();

// =======================================================
// ===== BAGIAN 2: LOGIKA UTAMA DENGAN SEMUA PERBAIKAN =====
// =======================================================
document.addEventListener("DOMContentLoaded", () => {
  const pageContainer = document.querySelector(".page-container");
  const pages = document.querySelectorAll(".page");
  const slider = document.querySelector(".slider");
  const handle = document.querySelector(".slider-handle");
  const sliderLabel = document.querySelector(".slider-label");
  const sliderDots = document.querySelectorAll(".slider-dot");
  const headerNavLinks = document.querySelectorAll(".site-nav-link");
  const routeAnnouncer = document.getElementById("route-announcer");
  const teaserTextEl = document.querySelector(".teaser-text");
  let teaserSpans = [];

  if (teaserTextEl) {
    const text = teaserTextEl.textContent || "";
    teaserTextEl.textContent = "";
    text.split("").forEach((char) => {
      const span = document.createElement("span");
      span.textContent = char === " " ? "\u00A0" : char;
      teaserTextEl.appendChild(span);
      teaserSpans.push(span);
    });
  }

  const totalPages = 4;
  const pageTitles = [
    "01 // SLIDE TO EXPLORE",
    "02 // ABOUT & ARSENAL",
    "03 // FEATURED WORK",
    "04 // INITIATE CONTACT",
  ];
  let currentPageIndex = 0;
  let isTransitioning = false;

  let handleX = 0,
    velocityX = 0,
    restingX = 0;
  let isDragging = false,
    dragStartX = 0,
    dragMoved = false;
  let rafId = null;
  const springStiffness = 0.09,
    friction = 0.82;

  function syncNavIndicators(activeIndex) {
    headerNavLinks.forEach((link, idx) => {
      const isMatch = idx === activeIndex;
      link.classList.toggle("is-active", isMatch);
      if (isMatch) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
    sliderDots.forEach((dot, idx) => {
      const isMatch = idx === activeIndex;
      dot.classList.toggle("is-active", isMatch);
      dot.setAttribute("aria-selected", isMatch ? "true" : "false");
    });
    if (sliderLabel) {
      sliderLabel.textContent = pageTitles[activeIndex] || pageTitles[0];
    }
    if (routeAnnouncer) {
      routeAnnouncer.textContent = `Active section: ${pageTitles[activeIndex]}`;
    }
  }

  function wakeSliderLoop() {
    if (rafId === null) {
      rafId = requestAnimationFrame(animateSlider);
    }
  }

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

    // Logika animasi keluar
    if (currentPageIndex === 2) { // Jika kita meninggalkan halaman Bridge (Portfolio)
      animateCharsOut();
    }
    pages[currentPageIndex].classList.remove("active");
    document.body.classList.remove("is-visible");

    const sliderWidth = slider ? slider.offsetWidth : 220;
    const handleWidth = handle ? handle.offsetWidth : 48;
    restingX = (targetIndex / (totalPages - 1)) * Math.max(1, sliderWidth - handleWidth);
    syncNavIndicators(targetIndex);
    wakeSliderLoop();

    setTimeout(() => {
      pageContainer.style.transition =
        "transform 0.95s cubic-bezier(0.22, 1, 0.36, 1)";
      pageContainer.style.transform = `translateX(${-targetIndex * 100}vw)`;

      setTimeout(() => {
        currentPageIndex = targetIndex;

        if (currentPageIndex === 2) {
          animateCharsIn();
        }
        pages[currentPageIndex].classList.add("active");
        document.body.classList.add("is-visible");

        for (let i = 0; i < totalPages; i++) {
          document.body.classList.remove(`on-page-${i}`);
        }
        document.body.classList.add(`on-page-${currentPageIndex}`);

        isTransitioning = false;
      }, 960);
    }, 120);
  }

  pages[0].classList.add("active");
  document.body.classList.add("is-visible");
  document.body.classList.add("on-page-0");
  syncNavIndicators(0);

  // Live WIB / UTC+7 Clock Readout on Hero
  const clockEl = document.getElementById("local-time-readout");
  function updateLocalClock() {
    if (!clockEl) return;
    try {
      const now = new Date();
      const timeStr = now.toLocaleTimeString("en-GB", {
        timeZone: "Asia/Jakarta",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
      clockEl.textContent = `WIB ${timeStr} · UTC+7`;
    } catch {
      clockEl.textContent = "WIB · UTC+7";
    }
  }
  updateLocalClock();
  setInterval(updateLocalClock, 1000);

  // --- LOGIKA SLIDER DESKTOP (DRAG + CLICK TRACK) ---
  if (slider && handle) {
    slider.addEventListener("mousedown", (e) => {
      isDragging = true;
      dragMoved = false;
      dragStartX = e.clientX - handleX;
      pageContainer.style.transition = "none";
      wakeSliderLoop();
    });

    slider.addEventListener("click", (e) => {
      if (dragMoved) return;
      const rect = slider.getBoundingClientRect();
      const clickRatio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const targetPage = Math.round(clickRatio * (totalPages - 1));
      goToPage(targetPage);
    });
  }

  window.addEventListener("mouseup", () => {
    if (!isDragging) return;
    isDragging = false;
    pageContainer.style.transform = `translateX(${-currentPageIndex * 100}vw)`;
    const maxOffset = Math.max(1, slider.offsetWidth - handle.offsetWidth);
    const progress = handleX / maxOffset;
    const closestPage = Math.round(progress * (totalPages - 1));
    goToPage(closestPage);
    wakeSliderLoop();
  });

  window.addEventListener("mousemove", (e) => {
    if (isDragging && slider && handle) {
      dragMoved = true;
      const targetX = e.clientX - dragStartX;
      handleX = Math.max(
        0,
        Math.min(targetX, slider.offsetWidth - handle.offsetWidth)
      );
      wakeSliderLoop();
    }
  });

  // --- LOGIKA NAVIGASI LINK & DOTS (DELEGATED) ---
  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-target]");
    if (!trigger) return;
    const targetIndex = parseInt(trigger.getAttribute("data-target"), 10);
    if (!Number.isNaN(targetIndex)) {
      e.preventDefault();
      goToPage(targetIndex);
    }
  });

  // --- SMART WHEEL / TRACKPAD NAVIGATION ---
  let lastWheelTime = 0;
  window.addEventListener(
    "wheel",
    (e) => {
      const now = Date.now();
      if (isTransitioning || now - lastWheelTime < 850) return;
      const modalOpen = document.getElementById("project-modal")?.classList.contains("is-open");
      if (modalOpen) return;

      // Respect inner scrollable containers if they can still scroll vertically
      const scrollable = e.target.closest(".scrollable-panel");
      if (scrollable && Math.abs(e.deltaY) >= Math.abs(e.deltaX)) {
        const canScrollDown =
          e.deltaY > 0 &&
          scrollable.scrollTop + scrollable.clientHeight < scrollable.scrollHeight - 4;
        const canScrollUp = e.deltaY < 0 && scrollable.scrollTop > 4;
        if (canScrollDown || canScrollUp) return;
      }

      const primaryDelta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(primaryDelta) < 28) return;
      lastWheelTime = now;
      if (primaryDelta > 0) {
        goToPage(currentPageIndex + 1);
      } else {
        goToPage(currentPageIndex - 1);
      }
    },
    { passive: true }
  );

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

  // ===== LOGIKA NAVIGASI KEYBOARD UNTUK DESKTOP =====
  window.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
    const isInput = tag === "input" || tag === "textarea" || tag === "select" || e.target?.isContentEditable;

    if (e.key === "Escape") {
      const skipBtn = document.getElementById("skip-loader-btn");
      const loader = document.getElementById("loader-wrapper");
      if (loader && !loader.classList.contains("hidden") && skipBtn) {
        skipBtn.click();
        return;
      }
      const modal = document.getElementById("project-modal");
      if (modal && modal.classList.contains("is-open")) {
        modal.classList.remove("is-open");
        modal.setAttribute("aria-hidden", "true");
        return;
      }
    }

    if (isInput || e.metaKey || e.ctrlKey || e.altKey) return;
    if (isTransitioning) return;

    if (e.key === "ArrowRight") {
      e.preventDefault();
      goToPage(currentPageIndex + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goToPage(currentPageIndex - 1);
    } else if (e.key === "1") {
      goToPage(0);
    } else if (e.key === "2") {
      goToPage(1);
    } else if (e.key === "3") {
      goToPage(2);
    } else if (e.key === "4") {
      goToPage(3);
    } else if (e.key === "Home") {
      goToPage(0);
    } else if (e.key === "End") {
      goToPage(totalPages - 1);
    } else if (e.key.toLowerCase() === "t") {
      const themeBtn = document.getElementById("theme-toggle-btn");
      if (themeBtn) themeBtn.click();
    }
  });

  // ===== LOGIKA NAVIGASI GESER UNTUK MOBILE =====
  function isMobile() {
    return window.innerWidth <= 768;
  }
  let touchStartX = 0;
  let touchEndX = 0;
  const minSwipeDistance = 50;
  pageContainer.addEventListener('touchstart', (e) => {
    if (!isMobile() || isDragging) return;
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });
  pageContainer.addEventListener('touchend', (e) => {
    if (!isMobile() || isDragging) return;
    touchEndX = e.changedTouches[0].clientX;
    handleSwipe();
  });
  function handleSwipe() {
    const distance = touchEndX - touchStartX;
    const isLeftSwipe = distance < -minSwipeDistance;
    const isRightSwipe = distance > minSwipeDistance;
    if (isLeftSwipe) {
      goToPage(currentPageIndex + 1);
    } else if (isRightSwipe) {
      goToPage(currentPageIndex - 1);
    }
  }

  // --- ANIMASI SLIDER (SLEEP-AT-REST PHYSICS ENGINE) ---
  function animateSlider() {
    if (!slider || !handle) {
      rafId = null;
      return;
    }
    if (!isDragging) {
      const force = (restingX - handleX) * springStiffness;
      velocityX = (velocityX + force) * friction;
      handleX += velocityX;
    }
    handle.style.transform = `translateX(${handleX.toFixed(2)}px) translateY(-50%)`;
    const maxOffset = Math.max(1, slider.offsetWidth - handle.offsetWidth);
    const progress = handleX / maxOffset;
    if (isFinite(progress)) {
      const closestPage = Math.max(0, Math.min(totalPages - 1, Math.round(progress * (totalPages - 1))));
      if (sliderLabel) sliderLabel.textContent = pageTitles[closestPage];
    }

    const isSettled =
      !isDragging &&
      Math.abs(restingX - handleX) < 0.05 &&
      Math.abs(velocityX) < 0.01;

    if (isSettled) {
      handleX = restingX;
      velocityX = 0;
      handle.style.transform = `translateX(${handleX.toFixed(2)}px) translateY(-50%)`;
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(animateSlider);
  }
  wakeSliderLoop();
});