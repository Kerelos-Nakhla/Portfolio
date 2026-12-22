/* ==========================================================================
   Kerelos Nakhla — Portfolio JavaScript (High-Performance & Touch-Optimized)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  // 1. Theme Management (Dual-Theme with LocalStorage Persistence)
  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const savedTheme = localStorage.getItem("portfolio-theme-v4");
  const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  // Dark is the default for a first visit; a stored choice always wins.
  const initialTheme = savedTheme || "dark";

  root.dataset.theme = initialTheme;

  const updateThemeUI = (theme) => {
    const isDark = theme === "dark";
    if (themeToggle) {
      const icon = themeToggle.querySelector(".theme-icon");
      const text = themeToggle.querySelector(".theme-text");
      if (icon) icon.textContent = isDark ? "☀" : "☾";
      if (text) text.textContent = isDark ? "Light" : "Dark";
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.content = isDark ? "#1a1a2e" : "#f7fff7";
    }
  };

  updateThemeUI(initialTheme);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = nextTheme;
      localStorage.setItem("portfolio-theme-v4", nextTheme);
      updateThemeUI(nextTheme);
    });
  }

  // 2. Scroll Progress Bar
  const progressBar = document.querySelector(".scroll-progress");
  if (progressBar) {
    let ticking = false;
    const handleScrollProgress = () => {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        const percent = Math.min(100, Math.max(0, (scrollY / docHeight) * 100));
        progressBar.style.width = percent + "%";
      }
      ticking = false;
    };

    window.addEventListener("scroll", () => {
      if (!ticking) {
        requestAnimationFrame(handleScrollProgress);
        ticking = true;
      }
    }, { passive: true });
  }

  // 3. Smooth In-Page Anchor Navigation
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const targetId = anchor.getAttribute("href");
      if (!targetId || targetId === "#") return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
        history.replaceState(null, "", targetId);
      }
    });
  });

  // 4. Mobile Navigation Menu Toggle
  const menuToggle = document.getElementById("menuToggle");
  const siteNav = document.getElementById("siteNav");

  if (menuToggle && siteNav) {
    menuToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = siteNav.classList.toggle("nav-open");
      menuToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    siteNav.querySelectorAll(".nav-link").forEach((link) => {
      link.addEventListener("click", () => {
        siteNav.classList.remove("nav-open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });

    document.addEventListener("click", (e) => {
      if (!siteNav.contains(e.target) && !menuToggle.contains(e.target)) {
        siteNav.classList.remove("nav-open");
        menuToggle.setAttribute("aria-expanded", "false");
      }
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && siteNav.classList.contains("nav-open")) {
        siteNav.classList.remove("nav-open");
        menuToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // 5. Active Section Header Highlighting
  const navLinks = Array.from(document.querySelectorAll(".site-nav .nav-link"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if (navLinks.length && sections.length && "IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const currentId = "#" + entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === currentId);
          });
        }
      });
    }, {
      rootMargin: "-25% 0px -65% 0px",
      threshold: 0
    });

    sections.forEach((sec) => navObserver.observe(sec));
  }

  // 6. Interactive Video Demo Showcase Tabs & Playback
  const demoTabs = document.querySelectorAll(".demo-tab");
  const videoPlayer = document.getElementById("dashboardVideoPlayer");
  const videoPrimarySrc = document.getElementById("videoPrimarySource");
  const videoFallbackSrc = document.getElementById("videoFallbackSource");
  const demoMetaTitle = document.getElementById("demoMetaTitle");
  const demoMetaDesc = document.getElementById("demoMetaDesc");
  const demoRepoLink = document.getElementById("demoRepoLink");
  const demoPlayToggleBtn = document.getElementById("demoPlayToggleBtn");

  if (demoTabs.length && videoPlayer) {
    demoTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        demoTabs.forEach((t) => {
          t.classList.toggle("active", t === tab);
          t.setAttribute("aria-selected", t === tab ? "true" : "false");
        });

        const videoUrl = tab.dataset.video;
        const fallbackUrl = tab.dataset.fallback;
        const title = tab.dataset.title;
        const desc = tab.dataset.desc;
        const repo = tab.dataset.repo;

        if (videoPrimarySrc) videoPrimarySrc.src = videoUrl;
        if (videoFallbackSrc) videoFallbackSrc.src = fallbackUrl;
        if (demoMetaTitle) demoMetaTitle.textContent = title;
        if (demoMetaDesc) demoMetaDesc.textContent = desc;
        if (demoRepoLink) demoRepoLink.href = repo;

        videoPlayer.load();
        videoPlayer.play().catch(() => {
          // Auto-play was prevented by browser policy, keep paused
        });
        if (demoPlayToggleBtn) demoPlayToggleBtn.textContent = "⏸ Pause Demo";
      });
    });

    if (demoPlayToggleBtn) {
      demoPlayToggleBtn.addEventListener("click", () => {
        if (videoPlayer.paused) {
          videoPlayer.play();
          demoPlayToggleBtn.textContent = "⏸ Pause Demo";
        } else {
          videoPlayer.pause();
          demoPlayToggleBtn.textContent = "▶ Play Demo";
        }
      });

      videoPlayer.addEventListener("play", () => {
        demoPlayToggleBtn.textContent = "⏸ Pause Demo";
      });

      videoPlayer.addEventListener("pause", () => {
        demoPlayToggleBtn.textContent = "▶ Play Demo";
      });
    }
  }

  // 7. Project Filtering and Real-time Search
  const filterButtons = document.querySelectorAll(".project-filter");
  const projectCards = document.querySelectorAll(".project-card[data-category]");
  const projectSearch = document.getElementById("projectSearch");
  const projectSearchClear = document.getElementById("projectSearchClear");
  const projectFilterStatus = document.getElementById("projectFilterStatus");
  let activeFilter = "featured";

  const normalizeStr = (str = "") =>
    str.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

  const applyFiltering = () => {
    const rawSearch = projectSearch?.value || "";
    const cleanSearch = normalizeStr(rawSearch);
    const searchTerms = cleanSearch ? cleanSearch.split(/\s+/).filter(Boolean) : [];
    let visibleCount = 0;

    projectCards.forEach((card) => {
      const categories = (card.dataset.category || "").toLowerCase().split(/\s+/);
      const title = card.querySelector("h3")?.textContent || "";
      const desc = card.querySelector(".project-info > p")?.textContent || "";
      const tags = Array.from(card.querySelectorAll(".tags span")).map((t) => t.textContent).join(" ");
      const combinedSearchText = normalizeStr(`${title} ${desc} ${tags} ${categories.join(" ")}`);

      let matchesCategory = false;
      if (activeFilter === "all") {
        matchesCategory = true;
      } else if (activeFilter === "featured") {
        matchesCategory = categories.includes("featured");
      } else if (activeFilter === "powerbi") {
        matchesCategory = categories.includes("powerbi");
      } else if (activeFilter === "excel") {
        matchesCategory = categories.includes("excel");
      }

      const matchesSearch =
        searchTerms.length === 0 ||
        searchTerms.every((term) => combinedSearchText.includes(term));

      const isVisible = matchesCategory && matchesSearch;
      card.classList.toggle("is-filtered-out", !isVisible);

      if (isVisible) {
        visibleCount++;
      }
    });

    if (projectFilterStatus) {
      const filterLabel =
        activeFilter === "all" ? "All projects" :
        activeFilter === "featured" ? "Featured" :
        activeFilter === "powerbi" ? "Power BI" : "Excel";

      projectFilterStatus.textContent = cleanSearch
        ? `${visibleCount} project${visibleCount === 1 ? "" : "s"} match "${rawSearch.trim()}"`
        : `${filterLabel} · ${visibleCount} project${visibleCount === 1 ? "" : "s"} shown`;
    }

    if (projectSearchClear) {
      projectSearchClear.classList.toggle("visible", Boolean(cleanSearch));
    }
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.filter || "all";
      filterButtons.forEach((b) => b.classList.toggle("active", b === btn));
      applyFiltering();
    });
  });

  if (projectSearch) {
    projectSearch.addEventListener("input", applyFiltering);
    projectSearch.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        projectSearch.value = "";
        applyFiltering();
      }
    });
  }

  if (projectSearchClear) {
    projectSearchClear.addEventListener("click", () => {
      if (projectSearch) {
        projectSearch.value = "";
        projectSearch.focus();
      }
      applyFiltering();
    });
  }

  // 8. Fullscreen Lightbox Modal (For Certificates & Dashboard Screenshots)
  const lightboxModal = document.getElementById("lightboxModal");
  const lightboxBackdrop = document.getElementById("lightboxBackdrop");
  const lightboxCloseBtn = document.getElementById("lightboxCloseBtn");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxDriveLink = document.getElementById("lightboxDriveLink");

  const openLightbox = (imgSrc, title, driveUrl = "") => {
    if (!lightboxModal || !lightboxImg) return;
    lightboxImg.src = imgSrc;
    lightboxImg.alt = title;
    if (lightboxTitle) lightboxTitle.textContent = title;
    if (lightboxDriveLink) {
      if (driveUrl) {
        lightboxDriveLink.href = driveUrl;
        lightboxDriveLink.style.display = "inline-flex";
      } else {
        lightboxDriveLink.style.display = "none";
      }
    }
    lightboxModal.classList.add("active");
    lightboxModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };

  const closeLightbox = () => {
    if (!lightboxModal) return;
    lightboxModal.classList.remove("active");
    lightboxModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lightboxImg) lightboxImg.src = "";
  };

  if (lightboxCloseBtn) lightboxCloseBtn.addEventListener("click", closeLightbox);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener("click", closeLightbox);

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightboxModal?.classList.contains("active")) {
      closeLightbox();
    }
  });

  // Attach Lightbox triggers to Certificates
  document.querySelectorAll(".cert-thumb-wrapper, .cert-enlarge-btn").forEach((trigger) => {
    const handleTrigger = () => {
      const imgSrc = trigger.dataset.img || trigger.querySelector("img")?.src || "";
      const title = trigger.dataset.title || trigger.querySelector("img")?.alt || "Certificate Preview";
      const driveUrl = trigger.dataset.drive || "";
      openLightbox(imgSrc, title, driveUrl);
    };

    trigger.addEventListener("click", handleTrigger);
    trigger.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleTrigger();
      }
    });
  });

  // 9. Interactive Screenshot Galleries with Mobile Touch Swipe
  const galleries = document.querySelectorAll(".project-gallery");

  galleries.forEach((gallery) => {
    const slides = gallery.querySelectorAll(".gallery-slide");
    const total = slides.length;
    if (total <= 1) return;

    const prevBtn = gallery.querySelector(".gallery-nav-btn.prev");
    const nextBtn = gallery.querySelector(".gallery-nav-btn.next");
    const badgeIdx = gallery.querySelector(".current-idx");
    const badgeCaption = gallery.querySelector(".current-caption");
    const enlargeBtn = gallery.querySelector(".gallery-enlarge-btn");

    let current = 0;

    const showSlide = (index) => {
      current = (index + total) % total;
      slides.forEach((slide, i) => {
        slide.classList.toggle("active", i === current);
      });
      if (badgeIdx) badgeIdx.textContent = current + 1;
      if (badgeCaption) {
        const caption = slides[current].getAttribute("data-caption") || "";
        badgeCaption.textContent = caption;
      }
    };

    if (nextBtn) {
      nextBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        showSlide(current + 1);
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        showSlide(current - 1);
      });
    }

    // Keyboard navigation when gallery is focused
    gallery.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        showSlide(current + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        showSlide(current - 1);
      }
    });

    // Touch Swipe Support for Mobile Phones
    let touchStartX = 0;
    let touchStartY = 0;

    gallery.addEventListener("touchstart", (e) => {
      if (e.changedTouches.length === 1) {
        touchStartX = e.changedTouches[0].clientX;
        touchStartY = e.changedTouches[0].clientY;
      }
    }, { passive: true });

    gallery.addEventListener("touchend", (e) => {
      if (e.changedTouches.length === 1) {
        const touchEndX = e.changedTouches[0].clientX;
        const touchEndY = e.changedTouches[0].clientY;
        const diffX = touchEndX - touchStartX;
        const diffY = touchEndY - touchStartY;

        // Horizontal swipe detected (prevent conflict with vertical page scroll)
        if (Math.abs(diffX) > 40 && Math.abs(diffX) > Math.abs(diffY)) {
          if (diffX < 0) {
            showSlide(current + 1); // Swiped left -> next slide
          } else {
            showSlide(current - 1); // Swiped right -> prev slide
          }
        }
      }
    }, { passive: true });

    // Enlarge Button triggers fullscreen lightbox
    if (enlargeBtn) {
      enlargeBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const activeImg = slides[current].querySelector("img");
        if (activeImg) {
          const caption = slides[current].getAttribute("data-caption") || "Dashboard Screenshot";
          const projectTitle = gallery.closest(".project-card")?.querySelector("h3")?.textContent || "";
          openLightbox(activeImg.src, `${projectTitle} — ${caption}`);
        }
      });
    }

    // Auto-advancing slideshow — 4.5s, pauses on hover/focus
    let autoTimer = null;

    const startAuto = () => {
      if (total <= 1) return;
      autoTimer = setInterval(() => showSlide(current + 1), 6500);
    };

    const stopAuto = () => {
      clearInterval(autoTimer);
      autoTimer = null;
    };

    gallery.addEventListener("mouseenter", stopAuto);
    gallery.addEventListener("mouseleave", startAuto);
    gallery.addEventListener("focusin",    stopAuto);
    gallery.addEventListener("focusout",   startAuto);

    // Also stop on manual nav button click, restart after 8s
    const resetAutoOnManual = () => {
      stopAuto();
      setTimeout(startAuto, 10000);
    };

    if (nextBtn) nextBtn.addEventListener("click", resetAutoOnManual);
    if (prevBtn) prevBtn.addEventListener("click", resetAutoOnManual);

    startAuto();
  });

  // Keep the filter chip counts in sync with the cards actually on the page
  const syncFilterCounts = () => {
    const cards = Array.from(projectCards);
    filterButtons.forEach((btn) => {
      const key = (btn.dataset.filter || "").toLowerCase();
      const count = cards.filter((card) => {
        const cats = (card.dataset.category || "").toLowerCase().split(/\s+/);
        return key === "all" ? true : cats.includes(key);
      }).length;
      const badge = btn.querySelector("span");
      if (badge) badge.textContent = String(count);
    });
  };
  syncFilterCounts();

  // Apply initial filtering state
  applyFiltering();

  // 10. Video Demo Modal — 🎬 Dashboard Demo button handler
  const videoDemoModal  = document.getElementById("videoDemoModal");
  const videoModalClose = document.getElementById("videoModalCloseBtn");
  const videoModalBack  = document.getElementById("videoModalBackdrop");
  const modalPlayer     = document.getElementById("modalVideoPlayer");
  const modalDrivePlayer = document.getElementById("modalDrivePlayer");
  const modalSrc        = document.getElementById("modalVideoSource");
  const modalTitle      = document.getElementById("videoModalTitle");
  const modalSub        = document.getElementById("videoModalSub");
  const modalInteractive = document.getElementById("modalInteractivePreview");
  const modalPreviewImg  = document.getElementById("modalPreviewImg");
  const modalPreviewTitle = document.getElementById("modalPreviewTitle");
  const modalPreviewDesc  = document.getElementById("modalPreviewDesc");
  const modalRepoBtn      = document.getElementById("modalRepoBtn");

  const openVideoModal = (btn) => {
    if (!videoDemoModal) return;

    const driveEmbed = btn.dataset.driveEmbed || "";
    const videoUrl   = btn.dataset.video   || "";
    const fallback   = btn.dataset.fallback || "";
    const projectName = btn.dataset.demoProject || "Dashboard Demo";
    const lead        = btn.dataset.demoLead    || "";
    const preview     = btn.dataset.preview     || "";
    const repo        = btn.dataset.repo        || "#";

    if (modalTitle) modalTitle.textContent = projectName;
    if (modalSub)   modalSub.textContent   = lead;

    const stage = videoDemoModal.querySelector(".video-modal-screen");

    if (videoUrl || fallback) {
      // Self-hosted video: a native player keeps a true 16:9 / wide stage with
      // nothing cropped, on phones as well as desktop. The Drive embed stays as
      // a fallback if the file ever fails to load.
      if (modalDrivePlayer) { modalDrivePlayer.src = ""; modalDrivePlayer.style.display = "none"; }
      if (modalInteractive) modalInteractive.style.display = "none";
      if (modalPlayer) {
        modalPlayer.style.display = "";
        modalPlayer.poster = preview || "";
        modalPlayer.dataset.driveFallback = driveEmbed || "";
        if (stage) stage.style.setProperty("--demo-ar", modalPlayer.videoWidth ? modalPlayer.videoWidth + " / " + modalPlayer.videoHeight : "16 / 9");
      }

      const src = videoUrl || fallback;
      if (modalSrc) { modalSrc.src = src; }
      if (modalPlayer) {
        modalPlayer.load();
        modalPlayer.play().catch(() => {});
      }
    } else if (driveEmbed) {
      if (modalPlayer) { modalPlayer.pause(); modalPlayer.style.display = "none"; }
      if (modalInteractive) modalInteractive.style.display = "none";
      if (stage) stage.style.setProperty("--demo-ar", "16 / 9");
      if (modalDrivePlayer) { modalDrivePlayer.src = driveEmbed; modalDrivePlayer.style.display = "block"; }
    } else {
      if (modalDrivePlayer) { modalDrivePlayer.src = ""; modalDrivePlayer.style.display = "none"; }
      // Show interactive preview mode (no video available)
      if (modalPlayer) modalPlayer.style.display = "none";
      if (stage) stage.style.setProperty("--demo-ar", "16 / 9");
      if (modalInteractive) modalInteractive.style.display = "flex";
      if (modalPreviewImg)  modalPreviewImg.src  = preview;
      if (modalPreviewTitle) modalPreviewTitle.textContent = projectName;
      if (modalPreviewDesc)  modalPreviewDesc.textContent  = lead || "Explore full case study and dimensional models on GitHub.";
      if (modalRepoBtn)     modalRepoBtn.href    = repo;
    }

    videoDemoModal.classList.add("active");
    videoDemoModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };

  const closeVideoModal = () => {
    if (!videoDemoModal) return;
    videoDemoModal.classList.remove("active");
    videoDemoModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (modalPlayer) { modalPlayer.pause(); modalPlayer.currentTime = 0; modalPlayer.poster = ""; }
    if (modalSrc) modalSrc.src = "";
    if (modalDrivePlayer) { modalDrivePlayer.src = ""; modalDrivePlayer.style.display = "none"; }
  };

  // Keep the stage exactly as wide as the video so nothing is cropped and no
  // black bars sit above or below it, and fall back to the Drive embed if a
  // self-hosted file ever fails to load.
  const driveFallback = () => {
    const embed = modalPlayer && modalPlayer.dataset.driveFallback;
    if (!embed || !modalDrivePlayer || modalDrivePlayer.src === embed) return;
    if (modalPlayer) { modalPlayer.pause(); modalPlayer.style.display = "none"; }
    if (modalSrc) modalSrc.src = "";
    modalDrivePlayer.src = embed;
    modalDrivePlayer.style.display = "block";
  };

  if (modalSrc) modalSrc.addEventListener("error", driveFallback);
  if (modalPlayer) {
    modalPlayer.addEventListener("error", driveFallback);
    modalPlayer.addEventListener("loadedmetadata", () => {
      const stage = videoDemoModal && videoDemoModal.querySelector(".video-modal-screen");
      if (stage && modalPlayer.videoWidth) {
        stage.style.setProperty("--demo-ar", modalPlayer.videoWidth + " / " + modalPlayer.videoHeight);
      }
    });
  }

  if (videoModalClose) videoModalClose.addEventListener("click", closeVideoModal);
  if (videoModalBack)  videoModalBack.addEventListener("click",  closeVideoModal);

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && videoDemoModal?.classList.contains("active")) {
      closeVideoModal();
    }
  });

  // Wire up all "🎬 Dashboard Demo" buttons
  document.querySelectorAll(".action-btn-demo").forEach((btn) => {
    btn.addEventListener("click", () => openVideoModal(btn));
  });

  // 11. Scroll Reveal Observer
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });

    document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));
  } else {
    // Fallback: make all reveals visible immediately
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
  }
});

  // ==========================================================================
  // 12. Interactive Animated Particle & Constellation Background
  // ==========================================================================
  const initAnimatedBackground = () => {
    const canvas = document.getElementById("bg-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let animationFrameId = null;
    let mouse = { x: -1000, y: -1000, radius: 140 };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });

    // Track mouse / touch for interactive disturbance
    window.addEventListener("mousemove", (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    }, { passive: true });

    window.addEventListener("mouseleave", () => {
      mouse.x = -1000;
      mouse.y = -1000;
    }, { passive: true });

    // Determine particle count based on screen width
    const particleCount = width < 768 ? 28 : 55;
    const colors = ["#4ECDC4", "#FF6B6B", "#38bdf8", "#818cf8"];

    // Cached glow sprites: one small bitmap per colour instead of a
    // shadowBlur on every particle every frame, which is the expensive path.
    const glowSprites = {};
    colors.forEach((color) => {
      const sprite = document.createElement("canvas");
      const spriteSize = 48;
      sprite.width = spriteSize;
      sprite.height = spriteSize;
      const sctx = sprite.getContext("2d");
      if (!sctx) return;
      const grad = sctx.createRadialGradient(
        spriteSize / 2, spriteSize / 2, 0,
        spriteSize / 2, spriteSize / 2, spriteSize / 2
      );
      grad.addColorStop(0, color);
      grad.addColorStop(0.35, color);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      sctx.fillStyle = grad;
      sctx.beginPath();
      sctx.arc(spriteSize / 2, spriteSize / 2, spriteSize / 2, 0, Math.PI * 2);
      sctx.fill();
      glowSprites[color] = sprite;
    });

    const particles = [];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        radius: Math.random() * 1.8 + 1.2,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: Math.random() * 0.45 + 0.25,
        baseAlpha: Math.random() * 0.45 + 0.25,
      });
    }

    const maxDist = width < 768 ? 90 : 130;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw subtle connecting lines (data constellation effect)
      for (let i = 0; i < particles.length; i++) {
        const p1 = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist = Math.hypot(dx, dy);

          if (dist < maxDist) {
            const lineAlpha = (1 - dist / maxDist) * 0.12;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(78, 205, 196, ${lineAlpha})`;
            ctx.lineWidth = 0.75;
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }

      // Update & draw particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Move
        p.x += p.vx;
        p.y += p.vy;

        // Bounce on boundaries
        if (p.x < 0) { p.x = 0; p.vx *= -1; }
        else if (p.x > width) { p.x = width; p.vx *= -1; }
        if (p.y < 0) { p.y = 0; p.vy *= -1; }
        else if (p.y > height) { p.y = height; p.vy *= -1; }

        // Mouse interactivity — particles push gently away from cursor
        const mdx = p.x - mouse.x;
        const mdy = p.y - mouse.y;
        const mDist = Math.hypot(mdx, mdy);
        if (mDist < mouse.radius && mDist > 0) {
          const force = (1 - mDist / mouse.radius) * 1.5;
          p.x += (mdx / mDist) * force;
          p.y += (mdy / mDist) * force;
          p.alpha = Math.min(1, p.baseAlpha + 0.35);
        } else {
          p.alpha = p.baseAlpha;
        }

        // Draw particle from the cached glow sprite
        const sprite = glowSprites[p.color] || glowSprites[colors[0]];
        const drawSize = p.radius * 6;
        ctx.globalAlpha = p.alpha * 0.85;
        ctx.drawImage(sprite, p.x - drawSize / 2, p.y - drawSize / 2, drawSize, drawSize);
        ctx.globalAlpha = 1.0;
      }

      animationFrameId = requestAnimationFrame(render);
    };

    // Pause when tab not visible to conserve battery & performance
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        cancelAnimationFrame(animationFrameId);
      } else {
        animationFrameId = requestAnimationFrame(render);
      }
    });

    // Check prefers-reduced-motion
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      render();
    }
  };

  initAnimatedBackground();

  // ==========================================================================
  // 13. Interactive 3D Card Hover Tilt Effect
  // ==========================================================================
  const initCardTilt = () => {
    // Only apply on non-touch devices with fine pointers
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const cards = document.querySelectorAll(".project-card, .cert-card, .cv-card, .kpi-metric-card");
    cards.forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = ((y - centerY) / centerY) * -3.5;
        const rotateY = ((x - centerX) / centerX) * 3.5;

        card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
      });

      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  };

  initCardTilt();

