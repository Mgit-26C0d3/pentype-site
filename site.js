// Pentype's website: the feature tabs.
//
// One iPad, and tabs that slide between its screens. They turn by themselves
// every few seconds while the section is on screen, and stop for good as soon as
// someone picks one, hovers over it or uses the keyboard. With Reduce Motion on
// they never turn by themselves. Without this script every panel shows, stacked.

(function () {
  const section = document.querySelector(".features");
  if (!section) return;
  // Tabs only once this script runs: if it never loads, every panel shows.
  document.documentElement.classList.add("js");
  const tabs = Array.from(section.querySelectorAll('[role="tab"]'));
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const TURN = 7000;
  let current = 0;
  let timer = null;
  let stopped = still.matches;

  section.style.setProperty("--turn", TURN / 1000 + "s");

  function show(index, { focus = false } = {}) {
    if (index === current) return;
    const leaving = panels[current];
    leaving.classList.remove("is-active");
    leaving.classList.add("is-leaving");
    setTimeout(() => leaving.classList.remove("is-leaving"), 500);
    tabs[current].setAttribute("aria-selected", "false");
    tabs[current].tabIndex = -1;

    current = index;
    panels[current].classList.add("is-active");
    tabs[current].setAttribute("aria-selected", "true");
    tabs[current].tabIndex = 0;
    tabs[current].scrollIntoView({ block: "nearest", inline: "nearest" });
    if (focus) tabs[current].focus();
    restartTurning();
  }

  // Turning by itself

  function turn() { show((current + 1) % tabs.length); }

  function restartTurning() {
    clearTimeout(timer);
    section.classList.remove("is-turning");
    if (stopped || !onScreen) return;
    void section.offsetWidth; // so the bar under the tab starts again
    section.classList.add("is-turning");
    timer = setTimeout(turn, TURN);
  }

  function stop() {
    stopped = true;
    clearTimeout(timer);
    section.classList.remove("is-turning");
  }

  let onScreen = false;
  new IntersectionObserver((entries) => {
    onScreen = entries[0].isIntersecting;
    restartTurning();
  }, { threshold: 0.4 }).observe(section);

  still.addEventListener("change", () => { if (still.matches) stop(); });
  section.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse") stop(); });
  section.addEventListener("focusin", stop);
  document.addEventListener("visibilitychange", () => { if (document.hidden) clearTimeout(timer); else restartTurning(); });

  // Choosing

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => { stop(); show(index); });
    tab.addEventListener("keydown", (event) => {
      const last = tabs.length - 1;
      const to = { ArrowRight: current === last ? 0 : current + 1, ArrowLeft: current === 0 ? last : current - 1, Home: 0, End: last }[event.key];
      if (to === undefined) return;
      event.preventDefault();
      stop();
      show(to, { focus: true });
    });
  });
})();
