(() => {
  const CONTACT_EMAIL = "taewan@example.com";

  const spotlight = document.querySelector("[data-spotlight]");
  const spotlightAccent = document.querySelector("[data-spotlight-accent]");
  const year = document.querySelector("#year");
  const form = document.querySelector("#contact-form");
  const formNote = document.querySelector("#form-note");
  const sections = document.querySelectorAll("[data-section]");
  const navLinks = document.querySelectorAll("[data-nav]");

  if (year) {
    year.textContent = String(new Date().getFullYear());
  }

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if ((spotlight || spotlightAccent) && !prefersReducedMotion) {
    let pointerX = window.innerWidth * 0.5;
    let pointerY = window.innerHeight * 0.35;
    let accentX = pointerX;
    let accentY = pointerY;
    let rafId = 0;

    const renderSpotlights = () => {
      spotlight?.style.setProperty("--x", `${pointerX}px`);
      spotlight?.style.setProperty("--y", `${pointerY}px`);

      accentX += (pointerX - accentX) * 0.08;
      accentY += (pointerY - accentY) * 0.08;
      spotlightAccent?.style.setProperty("--x", `${accentX}px`);
      spotlightAccent?.style.setProperty("--y", `${accentY}px`);

      rafId = requestAnimationFrame(renderSpotlights);
    };

    window.addEventListener(
      "pointermove",
      (event) => {
        pointerX = event.clientX;
        pointerY = event.clientY;
      },
      { passive: true }
    );

    rafId = requestAnimationFrame(renderSpotlights);
    window.addEventListener(
      "beforeunload",
      () => cancelAnimationFrame(rafId),
      { once: true }
    );
  }

  const setActiveNav = (id) => {
    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.dataset.nav === id);
    });
  };

  if ("IntersectionObserver" in window && sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]) {
          setActiveNav(visible[0].target.dataset.section);
        }
      },
      {
        rootMargin: "-35% 0px -45% 0px",
        threshold: [0.1, 0.25, 0.5, 0.75],
      }
    );

    sections.forEach((section) => observer.observe(section));
  }

  form?.addEventListener("submit", (event) => {
    event.preventDefault();

    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const message = String(data.get("message") || "").trim();

    if (!name || !email || !message) {
      setFormNote("이름, 이메일, 메시지를 모두 입력해 주세요.", "error");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormNote("올바른 이메일 형식을 입력해 주세요.", "error");
      return;
    }

    const subject = encodeURIComponent(`[소개 페이지] ${name}님의 메시지`);
    const body = encodeURIComponent(
      `보낸 사람: ${name}\n이메일: ${email}\n\n${message}`
    );

    setFormNote("메일 앱을 여는 중입니다...", "success");
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  });

  function setFormNote(text, type) {
    if (!formNote) return;
    formNote.textContent = text;
    formNote.classList.remove("is-error", "is-success");
    if (type === "error") formNote.classList.add("is-error");
    if (type === "success") formNote.classList.add("is-success");
  }
})();
