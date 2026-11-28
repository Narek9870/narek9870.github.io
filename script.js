document.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById("yearNow");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Тема (Light / Dark в стиле Antigravity)
  const themeToggle = document.getElementById("themeToggle");
  const rootEl = document.documentElement;
  const savedTheme = localStorage.getItem("visitka-theme");
  if (savedTheme === "dark") {
    rootEl.setAttribute("data-theme", "dark");
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const isDark = rootEl.getAttribute("data-theme") === "dark";
      if (isDark) {
        rootEl.removeAttribute("data-theme");
        localStorage.setItem("visitka-theme", "light");
      } else {
        rootEl.setAttribute("data-theme", "dark");
        localStorage.setItem("visitka-theme", "dark");
      }
    });
  }

  // Интерактивное поле невесомых частиц (Antigravity Canvas)
  initAntigravityCanvas();

  // Toast-уведомления
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2600);
  }

  // Копирование email в буфер обмена (работает и по file://)
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    document.execCommand("copy");
    document.body.removeChild(helper);
  }

  document.querySelectorAll(".copy-email-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const email = btn.getAttribute("data-email");
      if (!email) return;
      try {
        await copyText(email);
        showToast(`Email скопирован: ${email}`);
      } catch {
        showToast(`Не удалось скопировать. Адрес: ${email}`);
      }
    });
  });

  // Эффект подсветки курсора на карточках
  document.querySelectorAll(".spotlight-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty("--mx", `${x}px`);
      card.style.setProperty("--my", `${y}px`);
    });
  });

  // Мобильное меню
  const burgerBtn = document.getElementById("burgerBtn");
  const navMenu = document.getElementById("navMenu");

  if (burgerBtn && navMenu) {
    burgerBtn.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("open");
      burgerBtn.classList.toggle("open", isOpen);
      burgerBtn.setAttribute("aria-expanded", String(isOpen));
    });

    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("open");
        burgerBtn.classList.remove("open");
        burgerBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Плавное появление секций при скролле
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  // Подсветка активного пункта навигации
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".nav-link");

  if ("IntersectionObserver" in window && sections.length && navLinks.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
          });
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );

    sections.forEach((section) => navObserver.observe(section));
  }

  // Обработка формы обратной связи (демо без бэкенда)
  const form = document.getElementById("contactForm");
  const hint = document.getElementById("formHint");

  if (form && hint) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = form.elements.name.value.trim();
      const reply = form.elements.reply.value.trim();
      const message = form.elements.message.value.trim();

      if (!name || !reply || !message) {
        hint.textContent = "Пожалуйста, заполните все поля формы.";
        hint.classList.add("error");
        return;
      }

      hint.classList.remove("error");
      hint.textContent = `Спасибо, ${name}! Сообщение готово к отправке (подключите Formspree или свой API в script.js).`;
      showToast("Сообщение принято (демо-режим)");
      form.reset();
    });
  }
});

function initAntigravityCanvas() {
  const canvas = document.getElementById("antigravityCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lightPalette = ["#3186ff", "#537fc4", "#7c3aed", "#121317", "#60a5fa"];
  const darkPalette = ["#60a5fa", "#818cf8", "#a78bfa", "#fdfdfe", "#38bdf8"];

  let width = 0;
  let height = 0;
  let particles = [];
  const pointer = { x: -9999, y: -9999, active: false };

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    createParticles();
  }

  function createParticles() {
    const count = Math.min(95, Math.max(36, Math.floor((width * height) / 17000)));
    particles = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -(0.18 + Math.random() * 0.35),
      size: 1.5 + Math.random() * 2.1,
      length: Math.random() > 0.45 ? 5 + Math.random() * 7 : 0,
      angle: -Math.PI / 2 + (Math.random() - 0.5) * 0.45,
      alpha: 0.22 + Math.random() * 0.4,
      colorIndex: idx % lightPalette.length,
      phase: Math.random() * Math.PI * 2,
    }));
  }

  function drawFrame(time) {
    ctx.clearRect(0, 0, width, height);
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const palette = isDark ? darkPalette : lightPalette;

    for (const p of particles) {
      if (!reduceMotion) {
        p.phase += 0.015;
        p.x += p.vx + Math.sin(p.phase) * 0.12;
        p.y += p.vy;

        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          const radius = 150;
          if (distSq > 0 && distSq < radius * radius) {
            const dist = Math.sqrt(distSq);
            const force = ((radius - dist) / radius) * 2.4;
            p.x += (dx / dist) * force;
            p.y += (dy / dist) * force;
          }
        }

        if (p.y < -20) {
          p.y = height + 20;
          p.x = Math.random() * width;
        }
        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;
      }

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.strokeStyle = palette[p.colorIndex];
      ctx.fillStyle = palette[p.colorIndex];

      if (p.length > 0) {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle + (reduceMotion ? 0 : Math.sin(p.phase) * 0.15));
        ctx.lineWidth = p.size * 0.72;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-p.length * 0.5, 0);
        ctx.lineTo(p.length * 0.5, 0);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.75, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (!reduceMotion) {
      requestAnimationFrame(drawFrame);
    }
  }

  window.addEventListener("pointermove", (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
  });

  window.addEventListener("pointerleave", () => {
    pointer.active = false;
  });

  window.addEventListener("resize", resize);

  resize();
  if (reduceMotion) {
    drawFrame(0);
  } else {
    requestAnimationFrame(drawFrame);
  }
}
