(() => {
  /* Language detection */
  const isEn = (document.documentElement.lang || "").toLowerCase().startsWith("en");

  /* Theme toggle with localStorage persistence */
  const THEME_KEY = "nfk-theme";
  const root = document.documentElement;
  const toggleBtn = document.querySelector("#themeToggle");

  const applyTheme = (theme) => {
    if (theme === "dark") {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }
    if (toggleBtn) {
      const isDark = theme === "dark";
      const label = isEn
        ? (isDark ? "Switch to light theme" : "Switch to dark theme")
        : (isDark ? "Включить светлую тему" : "Включить тёмную тему");
      const title = isEn
        ? (isDark ? "Light theme" : "Dark theme")
        : (isDark ? "Светлая тема" : "Тёмная тема");
      toggleBtn.setAttribute("aria-pressed", String(isDark));
      toggleBtn.setAttribute("aria-label", label);
      toggleBtn.setAttribute("title", title);
    }
  };

  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem(THEME_KEY);
  } catch (e) {}
  if (savedTheme === "dark" || savedTheme === "light") {
    applyTheme(savedTheme);
  } else {
    applyTheme("light");
  }

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (e) {}
    });
  }

  /* Hero photo fallback */
  const heroImg = document.querySelector(".hero-photo-core img");
  if (heroImg) {
    let retries = 0;
    heroImg.addEventListener("error", () => {
      retries += 1;
      const src = heroImg.parentNode && heroImg.parentNode.querySelector("source");
      if (retries < 3 && src) {
        src.srcset = "/assets/photo/aleksandr-cutout-3.webp?r=" + Date.now();
      } else {
        if (src) src.remove();
        if (retries < 5) heroImg.src = "/assets/photo/aleksandr-cutout-3.png?r=" + Date.now();
      }
    });
  }

  /* Audio player */
  const audio = document.querySelector("#recording");
  const playBtn = document.querySelector("#play");
  const seek = document.querySelector("#seek");
  const currentEl = document.querySelector("#current");
  const statusEl = document.querySelector("#audio-status");
  if (audio && playBtn && seek && currentEl) {
    const paintProgress = () => {
      const pct = (100 * Number(seek.value)) / Math.max(1, Number(seek.max));
      seek.style.setProperty("--progress", pct + "%");
    };
    const fmt = (sec) => {
      const s = Math.max(0, Math.floor(Number(sec) || 0));
      return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
    };
    playBtn.addEventListener("click", () => {
      if (audio.paused) {
        audio.play().catch((err) => {
          if ((err && err.name === "AbortError") || audio.paused === false) return;
          if (statusEl) {
            statusEl.hidden = false;
            statusEl.textContent = isEn
              ? "Could not play audio. Please try again"
              : "Не удалось запустить аудио. Попробуйте ещё раз";
          }
        });
      } else {
        audio.pause();
      }
    });
    audio.addEventListener("play", () => {
      playBtn.textContent = "Ⅱ";
      playBtn.setAttribute("aria-label", isEn ? "Pause audio" : "Пауза");
    });
    audio.addEventListener("pause", () => {
      playBtn.textContent = "▶";
      playBtn.setAttribute("aria-label", isEn ? "Play audio" : "Слушать аудио");
    });
    audio.addEventListener("playing", () => {
      if (statusEl) statusEl.hidden = true;
    });
    audio.addEventListener("loadedmetadata", () => {
      seek.max = String(audio.duration);
      paintProgress();
    });
    audio.addEventListener("timeupdate", () => {
      seek.value = String(audio.currentTime);
      currentEl.textContent = fmt(audio.currentTime);
      paintProgress();
    });
    audio.addEventListener("ended", () => {
      seek.value = String(audio.duration || seek.max);
      paintProgress();
    });
    seek.addEventListener("input", () => {
      currentEl.textContent = fmt(seek.value);
      paintProgress();
      try {
        audio.currentTime = Number(seek.value);
      } catch (e) {}
    });
    paintProgress();
  }

  /* Visit steps carousel */
  const list = document.querySelector(".visit-steps");
  if (list) {
    const steps = [...list.children].map((el) => ({
      title: el.querySelector("h3").textContent.replace(/\s+/g, " ").trim(),
      text: el.querySelector("p").textContent,
      stage: el.dataset.stage || "",
      visual: el.dataset.visual || "art-0",
    }));
    const carousel = document.createElement("div");
    carousel.className = "visit-carousel";

    const bar = document.createElement("div");
    bar.className = "visit-controls";

    const hint = document.createElement("span");
    hint.className = "visit-hint";
    hint.textContent = isEn ? "Swipe steps sideways" : "Листайте шаги вбок";

    const buttons = document.createElement("div");
    buttons.className = "visit-arrows";
    const prev = document.createElement("button");
    const next = document.createElement("button");
    prev.type = next.type = "button";
    prev.textContent = "←";
    next.textContent = "→";
    prev.setAttribute("aria-label", isEn ? "Previous step" : "Предыдущий шаг");
    next.setAttribute("aria-label", isEn ? "Next step" : "Следующий шаг");
    buttons.append(prev, next);
    bar.append(hint, buttons);

    const track = document.createElement("ol");
    track.className = "visit-track";
    track.tabIndex = 0;
    track.setAttribute("aria-label", isEn ? "Session steps, swipe sideways" : "Шаги приёма, листайте вбок");

    steps.forEach((step, i) => {
      const card = document.createElement("li");
      card.className = "visit-card";
      const wrap = document.createElement("div");
      wrap.className = "visit-art";
      const art = document.createElement("div");
      art.className = "process-art stage-art " + step.visual;
      art.setAttribute("role", "img");
      art.setAttribute("aria-label", step.title);
      wrap.append(art);

      const count = document.createElement("span");
      count.className = "visit-card-count";
      count.textContent = isEn
        ? `Step ${i + 1} of ${steps.length}`
        : `Шаг ${i + 1} из ${steps.length}`;

      const stage = document.createElement("span");
      stage.className = "visit-card-stage";
      stage.textContent = step.stage;

      const h = document.createElement("h3");
      h.textContent = step.title;

      const p = document.createElement("p");
      p.textContent = step.text;

      card.append(wrap, count, stage, h, p);
      track.append(card);
    });

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const move = (d) => {
      const card = track.querySelector(".visit-card");
      const delta = card ? card.getBoundingClientRect().width + 18 : 340;
      track.scrollBy({ left: d * delta, behavior: reduce ? "instant" : "smooth" });
    };
    const update = () => {
      prev.disabled = track.scrollLeft < 2;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    };
    prev.addEventListener("click", () => move(-1));
    next.addEventListener("click", () => move(1));
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    track.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        move(1);
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        move(-1);
      }
    });
    carousel.append(bar, track);
    list.replaceWith(carousel);
    update();
  }

  /* Reviews carousel */
  const revTrack = document.querySelector("#reviews-track");
  if (revTrack) {
    const prev = document.querySelector("#reviews-prev");
    const next = document.querySelector("#reviews-next");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const move = (d) => {
      const card = revTrack.querySelector(".review-card");
      const delta = card ? card.getBoundingClientRect().width + 20 : 320;
      revTrack.scrollBy({ left: d * delta, behavior: reduce ? "instant" : "smooth" });
    };
    const update = () => {
      if (prev) prev.disabled = revTrack.scrollLeft < 2;
      if (next) next.disabled = revTrack.scrollLeft + revTrack.clientWidth >= revTrack.scrollWidth - 2;
    };
    if (prev) prev.addEventListener("click", () => move(-1));
    if (next) next.addEventListener("click", () => move(1));
    revTrack.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* Review lightbox modal */
  const viewer = document.querySelector("#review-viewer");
  if (viewer) {
    const cards = [...document.querySelectorAll(".review-original")];
    const img = viewer.querySelector("img");
    const body = viewer.querySelector(".review-viewer-body");
    const prev = viewer.querySelector("#review-viewer-prev");
    const next = viewer.querySelector("#review-viewer-next");
    const count = viewer.querySelector("#review-viewer-count");
    const translationEl = viewer.querySelector("#review-viewer-translation");
    let current = 0;

    const show = (i) => {
      current = i;
      const source = cards[i].querySelector("img");
      img.src = source.getAttribute("src");
      img.alt = source.alt;
      if (count) count.textContent = `${i + 1} / ${cards.length}`;
      if (translationEl) {
        const tr = cards[i].dataset.translation || "";
        translationEl.textContent = tr;
        translationEl.hidden = !tr;
      }
      if (prev) prev.disabled = i === 0;
      if (next) next.disabled = i === cards.length - 1;
      if (body) body.scrollTop = 0;
    };

    cards.forEach((card, i) => {
      card.querySelectorAll(".review-open").forEach((a) => {
        a.addEventListener("click", (e) => {
          e.preventDefault();
          show(i);
          viewer.showModal();
          document.body.classList.add("review-modal-open");
        });
      });
    });

    const closeBtn = viewer.querySelector(".review-viewer-close");
    if (closeBtn) closeBtn.addEventListener("click", () => viewer.close());
    viewer.addEventListener("click", (e) => {
      if (e.target === viewer) viewer.close();
    });
    viewer.addEventListener("close", () => {
      document.body.classList.remove("review-modal-open");
    });
    if (prev) prev.addEventListener("click", () => current > 0 && show(current - 1));
    if (next) next.addEventListener("click", () => current < cards.length - 1 && show(current + 1));
    viewer.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" && current < cards.length - 1) {
        e.preventDefault();
        show(current + 1);
      }
      if (e.key === "ArrowLeft" && current > 0) {
        e.preventDefault();
        show(current - 1);
      }
    });
  }

  /* Reveal on scroll */
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
    document.body.classList.add("motion");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: "0px 0px 40px 0px" }
    );
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
  }

  /* Floating mobile CTA & question button visibility */
  const sticky = document.querySelector(".mobile-book");
  const questionBtn = document.querySelector(".question-contact");
  const primary = document.querySelector(".hero-content .book-big");
  if (questionBtn && !primary) {
    questionBtn.classList.add("visible");
  }
  if ((sticky || questionBtn) && primary && "IntersectionObserver" in window) {
    let heroPassed = false;
    const blockers = new Map();
    const update = () => {
      if (sticky) sticky.classList.toggle("visible", heroPassed && ![...blockers.values()].some(Boolean));
      if (questionBtn) questionBtn.classList.toggle("visible", heroPassed);
    };
    const ctaObserver = new IntersectionObserver(
      ([e]) => {
        heroPassed = !e.isIntersecting && e.boundingClientRect.top < 0;
        update();
      },
      { threshold: 0 }
    );
    ctaObserver.observe(primary);
    const blockerObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => blockers.set(e.target, e.isIntersecting));
        update();
      },
      { threshold: 0 }
    );
    document.querySelectorAll("#booking, #channel, .site-footer").forEach((el) => blockerObserver.observe(el));
  }

  /* Analytics: goals for key buttons (Yandex.Metrika 113838619) */
  const GOALS = [
    ["booking.metod-zemtsova.ru", "goal_booking"],
    ["Zemtsov_Atlant_bot?start=ya_byl", "goal_bot_old"],
    ["Zemtsov_Atlant_bot?start=sayt", "goal_bot_lead"],
    ["Zemtsov_Atlant_bot", "goal_bot"],
    ["zoom.us", "goal_zoom"],
    ["t.me/Alexandr_Zemtsov", "goal_admin"],
    ["wa.me", "goal_whatsapp"],
    ["dikidi.net", "goal_grodno"],
    ["yclients.com", "goal_moscow"],
    ["t.me/+", "goal_channel"],
    ["t.me/romanovawriter", "goal_ekaterina"],
    ["t.me/Guseva_olga1", "goal_olga"],
    ["prices.html", "goal_prices"],
  ];
  document.addEventListener(
    "click",
    (e) => {
      const a = e.target.closest && e.target.closest("a[href]");
      if (!a || typeof window.ym !== "function") return;
      const h = a.getAttribute("href") || "";
      for (let i = 0; i < GOALS.length; i += 1) {
        if (h.indexOf(GOALS[i][0]) > -1) {
          window.ym(113838619, "reachGoal", GOALS[i][1]);
          break;
        }
      }
    },
    true
  );
})();
