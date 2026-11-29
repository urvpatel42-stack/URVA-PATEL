document.documentElement.classList.add("js-enabled");

document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // 0. Reveal portfolio info after sliding mouse, scrolling, or keyboard interaction
  function revealPortfolioInfo() {
    document.body.classList.add("hero-revealed");
  }

  if (prefersReducedMotion || window.scrollY > 20) {
    revealPortfolioInfo();
  } else {
    let startX = null;
    let startY = null;

    function onSlideReveal(e) {
      if (startX === null || startY === null) {
        startX = e.clientX;
        startY = e.clientY;
        return;
      }
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 18) {
        revealPortfolioInfo();
        cleanupRevealListeners();
      }
    }

    function onImmediateReveal() {
      revealPortfolioInfo();
      cleanupRevealListeners();
    }

    function onKeyReveal(e) {
      if (["Tab", "Enter", "ArrowDown", "PageDown", " "].includes(e.key)) {
        revealPortfolioInfo();
        cleanupRevealListeners();
      }
    }

    function cleanupRevealListeners() {
      window.removeEventListener("pointermove", onSlideReveal);
      window.removeEventListener("wheel", onImmediateReveal);
      window.removeEventListener("scroll", onImmediateReveal);
      window.removeEventListener("touchstart", onImmediateReveal);
      window.removeEventListener("keydown", onKeyReveal);
    }

    window.addEventListener("pointermove", onSlideReveal, { passive: true });
    window.addEventListener("wheel", onImmediateReveal, { passive: true });
    window.addEventListener("scroll", onImmediateReveal, { passive: true });
    window.addEventListener("touchstart", onImmediateReveal, { passive: true });
    window.addEventListener("keydown", onKeyReveal);
  }

  // 1. Mobile Nav & Scroll-Synced Floating Pill Active State
  const navToggle = document.querySelector(".nav-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  const pillLinks = Array.from(document.querySelectorAll(".top-nav a[data-nav-link]"));

  function updateActivePill() {
    if (pillLinks.length === 0) return;
    const scrollPos = window.scrollY + 140;
    let activeId = "hero";
    pillLinks.forEach((link) => {
      const id = link.dataset.navLink;
      const sec = id ? document.getElementById(id) : null;
      if (sec && scrollPos >= sec.offsetTop) activeId = id;
    });
    pillLinks.forEach((link) => link.classList.toggle("is-active", link.dataset.navLink === activeId));
  }

  pillLinks.forEach((link) => {
    link.addEventListener("click", () => {
      pillLinks.forEach((l) => l.classList.toggle("is-active", l === link));
    });
  });

  window.addEventListener("scroll", updateActivePill, { passive: true });
  updateActivePill();

  if (navToggle && mobileNav) {
    navToggle.addEventListener("click", () => {
      const open = mobileNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    mobileNav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        mobileNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 2. Smooth 94-Frame Scroll-Based Background Animation
  const framesCanvas = document.getElementById("scroll-frames-canvas");
  if (framesCanvas && framesCanvas.getContext) {
    const fCtx = framesCanvas.getContext("2d");
    const TOTAL_FRAMES = 94;
    const frames = new Array(TOTAL_FRAMES);
    let targetFrame = 0;
    let currentFrame = 0;
    let lastDrawn = -1;
    let frameRaf = null;

    function frameUrl(index) {
      return `frames/frames/frame_${String(index + 1).padStart(4, "0")}.jpg`;
    }

    function findNearestLoaded(index) {
      if (frames[index]?.complete && frames[index].naturalWidth > 0) return frames[index];
      for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
        if (index - offset >= 0 && frames[index - offset]?.complete && frames[index - offset].naturalWidth > 0) {
          return frames[index - offset];
        }
        if (index + offset < TOTAL_FRAMES && frames[index + offset]?.complete && frames[index + offset].naturalWidth > 0) {
          return frames[index + offset];
        }
      }
      return null;
    }

    function drawFrameAt(index) {
      const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, index));
      const img = findNearestLoaded(clamped);
      if (!img) return;
      const cw = framesCanvas.clientWidth || window.innerWidth;
      const ch = framesCanvas.clientHeight || window.innerHeight;
      const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      fCtx.clearRect(0, 0, cw, ch);
      fCtx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
      lastDrawn = clamped;
    }

    function sizeFramesCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = framesCanvas.clientWidth || window.innerWidth;
      const h = framesCanvas.clientHeight || window.innerHeight;
      framesCanvas.width = Math.round(w * dpr);
      framesCanvas.height = Math.round(h * dpr);
      fCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lastDrawn = -1;
      drawFrameAt(Math.round(currentFrame));
    }

    function animateFrames() {
      const diff = targetFrame - currentFrame;
      currentFrame += diff * 0.16;
      const rounded = Math.round(currentFrame);
      if (rounded !== lastDrawn) drawFrameAt(rounded);
      if (Math.abs(diff) > 0.04) {
        frameRaf = requestAnimationFrame(animateFrames);
      } else {
        currentFrame = targetFrame;
        if (Math.round(currentFrame) !== lastDrawn) drawFrameAt(Math.round(currentFrame));
        frameRaf = null;
      }
    }

    function updateTargetFromScroll() {
      if (prefersReducedMotion) {
        drawFrameAt(0);
        return;
      }
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      targetFrame = Math.min(1, Math.max(0, window.scrollY / maxScroll)) * (TOTAL_FRAMES - 1);
      if (!frameRaf) frameRaf = requestAnimationFrame(animateFrames);
    }

    const firstImg = new Image();
    firstImg.onload = () => {
      sizeFramesCanvas();
      drawFrameAt(0);
    };
    firstImg.src = frameUrl(0);
    frames[0] = firstImg;

    let nextToLoad = 1;
    function preloadBatch() {
      const batchEnd = Math.min(TOTAL_FRAMES, nextToLoad + 6);
      for (; nextToLoad < batchEnd; nextToLoad++) {
        const idx = nextToLoad;
        const img = new Image();
        img.onload = () => {
          if (Math.round(currentFrame) === idx) drawFrameAt(idx);
        };
        img.src = frameUrl(idx);
        frames[idx] = img;
      }
      if (nextToLoad < TOTAL_FRAMES) setTimeout(preloadBatch, 40);
    }
    preloadBatch();

    sizeFramesCanvas();
    window.addEventListener("resize", sizeFramesCanvas);
    window.addEventListener("scroll", updateTargetFromScroll, { passive: true });
  }

  // 3. Hero Interactive Tabs (Live Animated Code Terminal + Neural Net Canvas)
  const codeEl = document.getElementById("animated-code");
  const replayBtn = document.getElementById("replay-terminal-btn");
  const CODE_SCRIPT = [
    "import numpy as np",
    "from sklearn.linear_model import LinearRegression",
    "",
    "# First-principles ML pipeline",
    "X = np.array([[2], [4], [6], [8]])  # study_hours",
    "y = np.array([58, 70, 82, 93])      # score",
    "",
    "model = LinearRegression().fit(X, y)",
    "pred = model.predict([[7]])[0]",
    'print(f"Predicted Score (7h): {pred:.1f}%")',
    "# -> Predicted Score (7h): 87.3%"
  ].join("\n");

  let typeTimer = null;
  function playTerminal() {
    if (!codeEl) return;
    clearTimeout(typeTimer);
    if (prefersReducedMotion) {
      codeEl.textContent = CODE_SCRIPT;
      return;
    }
    codeEl.textContent = "";
    let i = 0;
    function tick() {
      codeEl.textContent = CODE_SCRIPT.slice(0, i);
      i += 2;
      if (i <= CODE_SCRIPT.length + 2) {
        typeTimer = setTimeout(tick, 22);
      }
    }
    tick();
  }
  playTerminal();
  if (replayBtn) replayBtn.addEventListener("click", playTerminal);

  const tabBtns = document.querySelectorAll("[data-hero-tab]");
  const panelTerminal = document.getElementById("panel-terminal");
  const panelNeural = document.getElementById("panel-neural");
  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.heroTab;
      tabBtns.forEach((b) => {
        const active = b.dataset.heroTab === target;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      if (panelTerminal) panelTerminal.hidden = target !== "terminal";
      if (panelNeural) panelNeural.hidden = target !== "neural";
    });
  });

  // Hero Neural Net Canvas
  const nCanvas = document.getElementById("neural-canvas");
  if (nCanvas && nCanvas.getContext) {
    const nCtx = nCanvas.getContext("2d");
    const layers = [
      [{ x: 70, y: 55 }, { x: 70, y: 120 }, { x: 70, y: 185 }],
      [{ x: 185, y: 40 }, { x: 185, y: 95 }, { x: 185, y: 150 }, { x: 185, y: 205 }],
      [{ x: 300, y: 75 }, { x: 300, y: 165 }],
      [{ x: 385, y: 120 }]
    ];
    const ptr = { x: null, y: null };
    nCanvas.addEventListener("pointermove", (e) => {
      const r = nCanvas.getBoundingClientRect();
      ptr.x = ((e.clientX - r.left) / r.width) * nCanvas.width;
      ptr.y = ((e.clientY - r.top) / r.height) * nCanvas.height;
    });
    nCanvas.addEventListener("pointerleave", () => {
      ptr.x = null;
      ptr.y = null;
    });

    let pulse = 0;
    function drawNet() {
      nCtx.clearRect(0, 0, nCanvas.width, nCanvas.height);
      if (!prefersReducedMotion) pulse += 0.03;

      for (let l = 0; l < layers.length - 1; l++) {
        layers[l].forEach((a) => {
          layers[l + 1].forEach((b) => {
            nCtx.strokeStyle = "rgba(148, 163, 184, 0.25)";
            nCtx.lineWidth = 1.2;
            nCtx.beginPath();
            nCtx.moveTo(a.x, a.y);
            nCtx.lineTo(b.x, b.y);
            nCtx.stroke();
          });
        });
      }

      layers.forEach((layer, li) => {
        layer.forEach((node, ni) => {
          const dist = ptr.x !== null ? Math.hypot(ptr.x - node.x, ptr.y - node.y) : 999;
          const active = dist < 70 || Math.sin(pulse + li + ni) > 0.65;
          nCtx.fillStyle = active ? "#22d3ee" : "#ef4444";
          nCtx.beginPath();
          nCtx.arc(node.x, node.y, active ? 8 : 6.5, 0, Math.PI * 2);
          nCtx.fill();
          nCtx.strokeStyle = "#ffffff";
          nCtx.lineWidth = 1.5;
          nCtx.stroke();
        });
      });

      if (!prefersReducedMotion) requestAnimationFrame(drawNet);
    }
    drawNet();
  }

  // 4. Custom 3D Glowing Orb Cursor (hides native pointer on desktop mouse)
  if (!prefersReducedMotion && hasFinePointer) {
    const orb = document.getElementById("cursor-orb");
    let orbRaf = null;
    let px = window.innerWidth / 2;
    let py = window.innerHeight / 2;
    let ox = px;
    let oy = py;
    let visible = false;

    function animateOrb() {
      if (!orb) return;
      const dx = px - ox;
      const dy = py - oy;
      ox += dx * 0.22;
      oy += dy * 0.22;
      orb.style.transform = `translate3d(${ox.toFixed(1)}px, ${oy.toFixed(1)}px, 0)`;
      if (Math.abs(dx) > 0.1 || Math.abs(dy) > 0.1) {
        orbRaf = requestAnimationFrame(animateOrb);
      } else {
        orbRaf = null;
      }
    }

    window.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType && e.pointerType !== "mouse") {
          visible = false;
          if (orb) orb.classList.remove("is-visible");
          document.body.classList.remove("has-custom-cursor");
          return;
        }
        px = e.clientX;
        py = e.clientY;
        if (orb) {
          if (!visible) {
            ox = px;
            oy = py;
            visible = true;
            orb.classList.add("is-visible");
            document.body.classList.add("has-custom-cursor");
          }
          if (!orbRaf) orbRaf = requestAnimationFrame(animateOrb);
        }
      },
      { passive: true }
    );

    if (orb) {
      document.addEventListener("mouseleave", () => {
        visible = false;
        orb.classList.remove("is-visible");
        document.body.classList.remove("has-custom-cursor");
      });
      document.addEventListener("pointerdown", () => orb.classList.add("is-pressed"));
      document.addEventListener("pointerup", () => orb.classList.remove("is-pressed"));
      document.addEventListener("pointerover", (e) => {
        orb.classList.toggle("is-hovering", Boolean(e.target.closest("a, button, input, textarea")));
      });
    }
  }

  // 5. Resume & Project Demo Modals
  const resumeBackdrop = document.getElementById("resume-modal-backdrop");
  const openResumeBtn = document.getElementById("open-resume-btn");
  const closeResumeBtn = document.getElementById("resume-modal-close");
  const printResumeBtn = document.getElementById("print-resume-btn");

  const demoBackdrop = document.getElementById("demo-modal-backdrop");
  const closeDemoBtn = document.getElementById("demo-modal-close");
  const demoTag = document.getElementById("demo-modal-tag");
  const demoTitle = document.getElementById("demo-modal-title");
  const demoBody = document.getElementById("demo-modal-body");

  const PROJECT_DEMOS = [
    {
      tag: "REGRESSION MODEL · SCIKIT-LEARN",
      title: "Student Performance Predictor",
      summary: "Interactive preview: trained LinearRegression on study hours, attendance, and prior scores with Matplotlib EDA plots.",
      sample: "Input: study_hours=6.5, attendance=92%, prev_score=81 -> Predicted Score: 86.4%"
    }
  ];

  let lastFocus = null;
  function openModal(backdrop, focusEl, trigger) {
    if (!backdrop) return;
    lastFocus = trigger || document.activeElement;
    backdrop.hidden = false;
    focusEl?.focus();
  }
  function closeAllModals() {
    [resumeBackdrop, demoBackdrop].forEach((b) => {
      if (b) b.hidden = true;
    });
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  if (openResumeBtn) openResumeBtn.addEventListener("click", () => openModal(resumeBackdrop, closeResumeBtn, openResumeBtn));
  if (closeResumeBtn) closeResumeBtn.addEventListener("click", closeAllModals);
  if (printResumeBtn) printResumeBtn.addEventListener("click", () => window.print());

  document.querySelectorAll("[data-demo-project]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = PROJECT_DEMOS[Number(btn.dataset.demoProject)];
      if (!item || !demoBody) return;
      demoTag.textContent = item.tag;
      demoTitle.textContent = item.title;
      demoBody.innerHTML = `<p>${item.summary}</p><p><strong>Sample Output:</strong> <code>${item.sample}</code></p>`;
      openModal(demoBackdrop, closeDemoBtn, btn);
    });
  });
  if (closeDemoBtn) closeDemoBtn.addEventListener("click", closeAllModals);

  [resumeBackdrop, demoBackdrop].forEach((b) => {
    if (b) {
      b.addEventListener("click", (e) => {
        if (e.target === b) closeAllModals();
      });
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAllModals();
  });

  // 6. Contact Form Validation & Copy Email
  const form = document.getElementById("contact-form");
  const nameIn = document.getElementById("contact-name");
  const emailIn = document.getElementById("contact-email");
  const msgIn = document.getElementById("contact-message");
  const formStatus = document.getElementById("form-status");

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let valid = true;
      const errName = document.getElementById("error-name");
      const errEmail = document.getElementById("error-email");
      const errMsg = document.getElementById("error-message");

      if (!nameIn.value.trim()) {
        errName.textContent = "Please enter your name.";
        valid = false;
      } else {
        errName.textContent = "";
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailIn.value.trim())) {
        errEmail.textContent = "Please enter a valid email address.";
        valid = false;
      } else {
        errEmail.textContent = "";
      }

      if (msgIn.value.trim().length < 10) {
        errMsg.textContent = "Please write at least 10 characters.";
        valid = false;
      } else {
        errMsg.textContent = "";
      }

      if (valid) {
        formStatus.textContent = `Thanks ${nameIn.value.trim()}! Your message is ready — you can also reach me directly at patelurv7979@gmail.com.`;
        form.reset();
      } else {
        formStatus.textContent = "";
      }
    });
  }

  document.querySelectorAll(".copy-email-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const email = btn.getAttribute("data-email");
      const status = btn.parentElement?.querySelector(".copy-status");
      if (!email) return;
      try {
        await navigator.clipboard.writeText(email);
        if (status) status.textContent = "Email copied to clipboard.";
      } catch {
        if (status) status.textContent = `Copy manually: ${email}`;
      }
      setTimeout(() => {
        if (status) status.textContent = "";
      }, 3000);
    });
  });

  // 7. Scroll Reveal & Year
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length > 0) {
    const obs = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    revealEls.forEach((el) => obs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  const yearEl = document.getElementById("current-year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // 8. Medium-Speed Smooth "Back to Top" Transition
  let topScrollRaf = null;

  function smoothScrollToTop(duration = 1400) {
    if (topScrollRaf) cancelAnimationFrame(topScrollRaf);
    if (prefersReducedMotion) {
      window.scrollTo(0, 0);
      return;
    }

    const startY = window.scrollY;
    if (startY <= 0) return;

    const startTime = performance.now();
    const prevBehavior = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = "auto";

    function cancelOnInput() {
      if (topScrollRaf) {
        cancelAnimationFrame(topScrollRaf);
        topScrollRaf = null;
      }
      document.documentElement.style.scrollBehavior = prevBehavior;
      cleanup();
    }

    function cleanup() {
      window.removeEventListener("wheel", cancelOnInput);
      window.removeEventListener("touchstart", cancelOnInput);
    }

    window.addEventListener("wheel", cancelOnInput, { passive: true });
    window.addEventListener("touchstart", cancelOnInput, { passive: true });

    function step(now) {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Cubic ease-in-out for a steady medium-speed glide back to top
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      window.scrollTo(0, Math.round(startY * (1 - eased)));

      if (t < 1) {
        topScrollRaf = requestAnimationFrame(step);
      } else {
        topScrollRaf = null;
        document.documentElement.style.scrollBehavior = prevBehavior;
        cleanup();
      }
    }

    topScrollRaf = requestAnimationFrame(step);
  }

  document.querySelectorAll('a[href="#top"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      smoothScrollToTop(1400);
    });
  });
});
