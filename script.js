(() => {
  "use strict";

  // Local time (Louisville / America/New_York)
  const timeEl = document.getElementById("localTime");
  function updateTime() {
    if (!timeEl) return;
    const now = new Date();
    const opts = {
      timeZone: "America/New_York",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    };
    timeEl.textContent = now.toLocaleTimeString("en-US", opts) + " ET";
  }
  updateTime();
  setInterval(updateTime, 30000);

  // Cursor glow
  const glow = document.querySelector(".cursor-glow");
  if (glow && window.matchMedia("(pointer: fine)").matches) {
    let raf = null;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const move = () => {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      glow.style.left = currentX + "px";
      glow.style.top = currentY + "px";
      raf = requestAnimationFrame(move);
    };

    window.addEventListener(
      "pointermove",
      (e) => {
        targetX = e.clientX;
        targetY = e.clientY;
        if (!raf) raf = requestAnimationFrame(move);
      },
      { passive: true }
    );
  }

  // Sphere mode switching on project hover
  const sphere = document.getElementById("sphere");
  const projects = document.querySelectorAll(".project");

  projects.forEach((project) => {
    const mode = project.dataset.mode || "default";

    project.addEventListener("mouseenter", () => {
      if (sphere) sphere.setAttribute("data-mode", mode);
    });

    project.addEventListener("mouseleave", () => {
      if (sphere) sphere.removeAttribute("data-mode");
    });

    // Click opens primary link
    project.addEventListener("click", (e) => {
      if (e.target.closest("a")) return;
      const url = project.dataset.url;
      if (url) window.open(url, "_blank", "noopener");
    });
  });

  // Subtle parallax on sphere from pointer
  const stage = document.getElementById("sphereStage");
  if (stage && sphere && window.matchMedia("(pointer: fine)").matches) {
    stage.addEventListener(
      "pointermove",
      (e) => {
        const rect = stage.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        sphere.style.transform = `translateY(${y * -8}px) rotateY(${x * 12}deg) rotateX(${y * -8}deg)`;
      },
      { passive: true }
    );

    stage.addEventListener("pointerleave", () => {
      sphere.style.transform = "";
    });
  }

  // Intersection fade-in for projects
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    document.querySelectorAll(".project, .approach-card").forEach((el) => {
      el.style.opacity = "0";
      el.style.transform = "translateY(18px)";
      el.style.transition = "opacity 0.7s cubic-bezier(0.22, 1, 0.36, 1), transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)";
      observer.observe(el);
    });

    // Inject visible styles
    const style = document.createElement("style");
    style.textContent = `
      .project.is-visible,
      .approach-card.is-visible {
        opacity: 1 !important;
        transform: translateY(0) !important;
      }
    `;
    document.head.appendChild(style);
  }
})();
