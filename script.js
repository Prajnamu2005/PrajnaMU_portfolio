document.addEventListener("DOMContentLoaded", () => {
  const pages = Array.from(document.querySelectorAll(".page-section"));
  const navLinks = document.querySelectorAll(".nav-link[data-section]");
  let currentIndex = 0;
  let isScrolling = false;

  function activateSection(index) {
    if (index < 0) index = pages.length - 1;
    else if (index >= pages.length) index = 0;

    pages.forEach((page, i) => {
      page.classList.toggle("active", i === index);
      page.setAttribute("tabindex", i === index ? "0" : "-1");
    });

    navLinks.forEach((link) => {
      const active = link.dataset.section === pages[index].id;
      link.classList.toggle("active", active);
      link.setAttribute("aria-selected", active.toString());
    });

    currentIndex = index;
  }

  // Smooth scroll helper
  function smoothScrollTo(element, duration = 500) {
    const targetScroll = element.offsetTop - 80; // offset for header
    let startTime = null;
    const startScroll = window.scrollY || window.pageYOffset;

    function animation(currentTime) {
      if (!startTime) startTime = currentTime;
      const timeElapsed = currentTime - startTime;
      const progress = Math.min(timeElapsed / duration, 1);
      const ease = progress < 0.5
        ? 2 * progress * progress
        : -1 + (4 - 2 * progress) * progress; // easeInOutQuad

      window.scrollTo(0, startScroll + (targetScroll - startScroll) * ease);

      if (timeElapsed < duration) {
        requestAnimationFrame(animation);
      } else {
        // focus the section for accessibility
        element.focus({ preventScroll: true });
      }
    }
    requestAnimationFrame(animation);
  }

  // Scroll to section and update active page
  function goToIndex(index) {
    if (index === currentIndex || isScrolling) return;
    isScrolling = true;
    activateSection(index);
    smoothScrollTo(pages[index], 700);
    setTimeout(() => {
      isScrolling = false;
    }, 800);
  }

  // Wheel event with debounce and direction detect
  let wheelTimeout;
  window.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      clearTimeout(wheelTimeout);
      wheelTimeout = setTimeout(() => {
        if (isScrolling) return;

        if (e.deltaY > 15) goToIndex(currentIndex + 1);
        else if (e.deltaY < -15) goToIndex(currentIndex - 1);
      }, 50);
    },
    { passive: false }
  );

  // Sidebar click scrolls smoothly
  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const section = pages.find((p) => p.id === link.dataset.section);
      if (!section) return;
      const index = pages.indexOf(section);
      goToIndex(index);
    });
  });

  // Buttons with .btn-scroll attribute
  document.querySelectorAll(".btn-scroll").forEach((btn) => {
    btn.addEventListener("click", () => {
      const section = document.getElementById(btn.dataset.scrollTo);
      if (!section) return;
      const index = pages.indexOf(section);
      goToIndex(index);
    });
  });

  // Initialize visible section and scroll position on load
  activateSection(0);
  window.scrollTo(0, 0);
});
