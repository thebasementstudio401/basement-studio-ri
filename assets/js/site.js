(function () {
  var toggle = document.getElementById("navToggle");
  var drawer = document.getElementById("navDrawer");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function setDrawer(open) {
    if (!toggle || !drawer) return;
    drawer.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("nav-open", open);
    document.body.style.overflow = open ? "hidden" : "";
    if (open) {
      var first = drawer.querySelector("a");
      if (first) first.focus();
    } else {
      toggle.focus();
    }
  }

  if (toggle && drawer) {
    drawer.setAttribute("aria-hidden", "true");
    toggle.addEventListener("click", function () {
      var open = !drawer.classList.contains("open");
      drawer.setAttribute("aria-hidden", open ? "false" : "true");
      setDrawer(open);
    });
    drawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        drawer.setAttribute("aria-hidden", "true");
        drawer.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open menu");
        document.body.classList.remove("nav-open");
        document.body.style.overflow = "";
      });
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && drawer.classList.contains("open")) {
        drawer.setAttribute("aria-hidden", "true");
        setDrawer(false);
      }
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

  var year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());

  var sticky = document.querySelector(".sticky-cta");
  var heroCta = document.querySelector(".page-hero .hero-actions .btn-primary");
  var inquire = document.getElementById("inquire");
  function updateSticky() {
    if (!sticky) return;
    var mobile = window.matchMedia("(max-width: 960px)").matches;
    var heroVisible = heroCta ? heroCta.getBoundingClientRect().bottom > 88 : false;
    var formTop = inquire ? inquire.getBoundingClientRect().top : Infinity;
    var formVisible = formTop < window.innerHeight - 72;
    var show = mobile && !heroVisible && !formVisible && !document.body.classList.contains("nav-open");
    sticky.classList.toggle("is-visible", show);
    document.body.classList.toggle("sticky-visible", show);
  }
  if (sticky) {
    updateSticky();
    window.addEventListener("scroll", updateSticky, { passive: true });
    window.addEventListener("resize", updateSticky);
  }

  document.querySelectorAll("input, select, textarea").forEach(function (field) {
    field.addEventListener("focus", function () {
      document.body.classList.add("form-focus");
    });
    field.addEventListener("blur", function () {
      document.body.classList.remove("form-focus");
    });
  });

  var revealItems = document.querySelectorAll(".reveal");
  if (!revealItems.length) return;
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach(function (item) {
      item.classList.add("is-in");
    });
    return;
  }
  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.16, rootMargin: "0px 0px -8% 0px" }
  );
  revealItems.forEach(function (item) {
    observer.observe(item);
  });
})();
