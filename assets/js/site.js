(function () {
  var nav = document.getElementById("nav");
  var toggle = document.getElementById("navToggle");
  var drawer = document.getElementById("navDrawer");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function onScroll() {
    if (!nav) return;
    if (window.scrollY > 24) nav.classList.add("scrolled");
    else nav.classList.remove("scrolled");
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toggle && drawer) {
    toggle.addEventListener("click", function () {
      var open = drawer.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
    });
    drawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        drawer.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      });
    });
  }

  var video = document.getElementById("heroVideo");
  if (video) {
    video.setAttribute("preload", "metadata");
    if (reduceMotion) {
      video.removeAttribute("autoplay");
      video.pause();
    } else {
      var play = video.play();
      if (play && typeof play.catch === "function") play.catch(function () {});
    }
  }

  var params = new URLSearchParams(window.location.search);
  document.querySelectorAll("[data-utm]").forEach(function (input) {
    var key = input.getAttribute("data-utm");
    if (params.get(key)) input.value = params.get(key);
  });
  document.querySelectorAll("[data-source-page]").forEach(function (input) {
    input.value = window.location.pathname + window.location.search;
  });
})();
