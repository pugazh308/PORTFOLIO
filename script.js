/* ===================================================================
   Portfolio interactions — Dark Editorial
   reveal · nav scroll state · accessible mobile menu · scrollspy ·
   count-up · rotator · pipeline animation
   No theme toggle, no spotlight, no magnetic effects.
   =================================================================== */
(function () {
  "use strict";

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function revealAll() {
    var els = document.querySelectorAll(".reveal:not(.is-visible)");
    for (var i = 0; i < els.length; i++) els[i].classList.add("is-visible");
  }

  /* ---------- Scroll reveal (fail-open) ---------- */
  try {
    var revealEls = document.querySelectorAll(".reveal");
    if (reduce || !("IntersectionObserver" in window)) {
      revealAll();
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { entry.target.classList.add("is-visible"); io.unobserve(entry.target); }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
      revealEls.forEach(function (el) { io.observe(el); });
    }
  } catch (e) { revealAll(); }

  /* ---------- Nav scrolled state ---------- */
  try {
    var nav = document.getElementById("top");
    if (nav) {
      var onScroll = function () { nav.classList.toggle("scrolled", window.scrollY > 24); };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    }
  } catch (e) {}

  /* ---------- Accessible mobile menu ---------- */
  try {
    var burger = document.getElementById("navBurger");
    var links = document.getElementById("navLinks");
    var navEl = document.getElementById("top");
    if (burger && links && navEl) {
      var focusables, firstF, lastF;

      var openMenu = function () {
        navEl.classList.add("open");
        burger.setAttribute("aria-expanded", "true");
        document.body.classList.add("nav-lock");
        focusables = links.querySelectorAll("a");
        if (focusables.length) {
          firstF = focusables[0]; lastF = focusables[focusables.length - 1];
          firstF.focus();
        }
        document.addEventListener("keydown", onKey);
      };
      var closeMenu = function (returnFocus) {
        navEl.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
        document.body.classList.remove("nav-lock");
        document.removeEventListener("keydown", onKey);
        if (returnFocus) burger.focus();
      };
      var onKey = function (e) {
        if (e.key === "Escape") { closeMenu(true); return; }
        if (e.key === "Tab" && focusables && focusables.length) {
          if (e.shiftKey && document.activeElement === firstF) { e.preventDefault(); lastF.focus(); }
          else if (!e.shiftKey && document.activeElement === lastF) { e.preventDefault(); firstF.focus(); }
        }
      };

      burger.addEventListener("click", function () {
        if (navEl.classList.contains("open")) closeMenu(false); else openMenu();
      });
      links.addEventListener("click", function (e) {
        if (e.target.closest("a")) closeMenu(false);
      });
      // if resized back to desktop, ensure unlocked
      window.addEventListener("resize", function () {
        if (window.innerWidth >= 900 && navEl.classList.contains("open")) closeMenu(false);
      });
    }
  } catch (e) {}

  /* ---------- Scrollspy ---------- */
  try {
    var anchors = Array.prototype.slice.call(document.querySelectorAll('.nav__links a[href^="#"]'));
    var sections = anchors
      .map(function (a) { var id = a.getAttribute("href").slice(1); return id ? document.getElementById(id) : null; })
      .filter(Boolean);
    if (sections.length && "IntersectionObserver" in window) {
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            anchors.forEach(function (a) {
              a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id);
            });
          }
        });
      }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
      sections.forEach(function (s) { spy.observe(s); });
    }
  } catch (e) {}

  /* ---------- Count-up ---------- */
  try {
    var animateCount = function (el) {
      var target = parseFloat(el.getAttribute("data-count")) || 0;
      var suffix = el.getAttribute("data-suffix") || "";
      if (reduce) { el.textContent = target + suffix; return; }
      var dur = 1200, start = null;
      var step = function (ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    var statEls = document.querySelectorAll(".stat__num");
    if ("IntersectionObserver" in window && !reduce) {
      var sObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { animateCount(entry.target); sObs.unobserve(entry.target); }
        });
      }, { threshold: 0.6 });
      statEls.forEach(function (el) { sObs.observe(el); });
    }
  } catch (e) {}

  /* ---------- Rotating hero word ---------- */
  try {
    var rotator = document.querySelector(".rotator__word");
    if (rotator && !reduce) {
      var words = ["reliable pipelines", "clean data models", "trustworthy insight", "scalable ELT flows"];
      var idx = 0;
      setInterval(function () {
        idx = (idx + 1) % words.length;
        rotator.style.transition = "opacity .25s ease";
        rotator.style.opacity = "0";
        setTimeout(function () { rotator.textContent = words[idx]; rotator.style.opacity = "1"; }, 250);
      }, 3000);
    }
  } catch (e) {}

  /* ---------- Diagram animations (pipeline + architecture) ---------- */
  try {
    var diagrams = document.querySelectorAll("#pipeline, .arch");
    if (diagrams.length && !reduce && "IntersectionObserver" in window) {
      var pObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { entry.target.classList.add("is-animating"); pObs.unobserve(entry.target); }
        });
      }, { threshold: 0.3 });
      diagrams.forEach(function (el) { pObs.observe(el); });
    }
  } catch (e) {}

  /* ---------- 3D pipeline: mouse parallax + scroll-driven stage lighting ---------- */
  try {
    var pipe = document.getElementById("pipeline");
    var hero = document.getElementById("hero");
    var svgEl = pipe && pipe.querySelector("svg");
    var plNodes = pipe ? Array.prototype.slice.call(pipe.querySelectorAll(".pl-node")) : [];
    var plConns = pipe ? Array.prototype.slice.call(pipe.querySelectorAll(".pl-connector")) : [];
    var finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    if (pipe && svgEl && !reduce) {
      /* mouse parallax over the hero */
      if (hero && finePointer) {
        var raf = null;
        hero.addEventListener("pointermove", function (e) {
          if (raf) return;
          raf = requestAnimationFrame(function () {
            raf = null;
            var r = hero.getBoundingClientRect();
            var px = (e.clientX - r.left) / r.width - 0.5;
            var py = (e.clientY - r.top) / r.height - 0.5;
            svgEl.style.setProperty("--pl-ry", (-16 + px * 18).toFixed(2) + "deg");
            svgEl.style.setProperty("--pl-rx", (7 - py * 12).toFixed(2) + "deg");
          });
        });
        hero.addEventListener("pointerleave", function () {
          svgEl.style.removeProperty("--pl-ry");
          svgEl.style.removeProperty("--pl-rx");
        });
      }

      /* scroll progress lights the stages in sequence */
      var ticking = false;
      function updateStages() {
        ticking = false;
        var r = hero.getBoundingClientRect();
        var range = Math.max(1, r.height * 0.85);
        var progress = Math.min(1, Math.max(0, -r.top / range));
        var active = Math.min(plNodes.length - 1, Math.floor(progress * plNodes.length));
        plNodes.forEach(function (n, i) {
          n.classList.toggle("active", i === active);
          n.classList.toggle("done", i < active);
        });
        plConns.forEach(function (c, i) { c.classList.toggle("lit", i < active); });
      }
      updateStages();
      window.addEventListener("scroll", function () {
        if (!ticking) { ticking = true; requestAnimationFrame(updateStages); }
      }, { passive: true });
    }
  } catch (e) {}

  /* ---------- 3D tilt on project cards ---------- */
  try {
    var tiltOK = window.matchMedia &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches && !reduce;
    if (tiltOK) {
      document.querySelectorAll(".project").forEach(function (card) {
        var frame = null, lastE = null;
        card.addEventListener("pointermove", function (e) {
          lastE = e;
          if (frame) return;
          frame = requestAnimationFrame(function () {
            frame = null;
            var r = card.getBoundingClientRect();
            var px = (lastE.clientX - r.left) / r.width - 0.5;
            var py = (lastE.clientY - r.top) / r.height - 0.5;
            var rx = (-py * 6).toFixed(2), ry = (px * 7).toFixed(2);
            card.classList.add("tilting");
            card.style.transform = "translateY(-4px) rotateX(" + rx + "deg) rotateY(" + ry + "deg)";
          });
        });
        card.addEventListener("pointerleave", function () {
          card.classList.remove("tilting");
          card.style.transform = "";
        });
      });
    }
  } catch (e) {}

  /* ---------- Pull-cord theme toggle (draggable with spring-back) ---------- */
  try {
    var cord = document.getElementById("cord");
    var knob = cord && cord.querySelector(".cord__knob");
    var line = cord && cord.querySelector(".cord__line");
    var flash = document.getElementById("flash");
    var rootEl = document.documentElement;
    var themeMeta = document.querySelector('meta[name="theme-color"]');

    function isLight() { return rootEl.getAttribute("data-theme") === "light"; }
    function syncCord() { if (cord) cord.setAttribute("aria-pressed", isLight() ? "true" : "false"); }
    syncCord();

    if (cord && knob && line) {
      var MAX = 78, THRESH = 42;
      var dragging = false, startY = 0, pull = 0, moved = false, pid = null;

      function render(px) {
        pull = px;
        var lh = line.offsetHeight || 90;
        knob.style.transform = "translateY(" + px + "px)";
        line.style.transform = "scaleY(" + (1 + px / lh) + ")";
      }
      function freeze() { knob.style.transition = "none"; line.style.transition = "none"; }
      function springBack() {
        if (reduce) { knob.style.transition = "none"; line.style.transition = "none"; }
        else {
          knob.style.transition = "transform .6s cubic-bezier(.18,1.65,.35,1)"; /* overshoot = recoil */
          line.style.transition = "transform .6s cubic-bezier(.18,1.65,.35,1)";
        }
        render(0);
      }
      function fireToggle() {
        var next = isLight() ? "dark" : "light";
        if (next === "light") rootEl.setAttribute("data-theme", "light");
        else rootEl.removeAttribute("data-theme");
        try { localStorage.setItem("pd-theme", next); } catch (e) {}
        syncCord();
        if (themeMeta) themeMeta.setAttribute("content", next === "light" ? "#F4F5EF" : "#0B0D0C");
        if (flash) { flash.classList.remove("on"); void flash.offsetWidth; flash.classList.add("on"); }
      }

      /* drag */
      knob.addEventListener("pointerdown", function (e) {
        e.preventDefault();
        dragging = true; moved = false; startY = e.clientY; pid = e.pointerId;
        try { knob.setPointerCapture(pid); } catch (_) {}
        freeze();
        cord.classList.add("grabbing");
      });
      knob.addEventListener("pointermove", function (e) {
        if (!dragging) return;
        var dy = e.clientY - startY;
        if (dy > 3) moved = true;
        var p = dy <= 0 ? 0 : (dy <= MAX ? dy : MAX + (dy - MAX) * 0.22); /* rubber-band past max */
        render(p);
      });
      function endDrag() {
        if (!dragging) return;
        dragging = false;
        cord.classList.remove("grabbing");
        try { knob.releasePointerCapture(pid); } catch (_) {}
        if (moved) { var hit = pull >= THRESH; springBack(); if (hit) fireToggle(); }
        /* a plain tap (not moved) is handled by the click listener below */
      }
      knob.addEventListener("pointerup", endDrag);
      knob.addEventListener("pointercancel", endDrag);

      /* tap / keyboard (Enter|Space) — animate a quick pull + toggle */
      cord.addEventListener("click", function () {
        if (moved) { moved = false; return; } /* real drag already handled */
        freeze(); render(THRESH + 10); void knob.offsetWidth;
        springBack(); fireToggle();
      });

      if (flash) flash.addEventListener("animationend", function () { flash.classList.remove("on"); });
    }
  } catch (e) {}

  /* ---------- Galaxy-schema 3D constellation (WebGL / Three.js, lazy-loaded) ---------- */
  try {
    var gWrap = document.getElementById("galaxy");
    var gCanvas = document.getElementById("galaxyCanvas");
    var gFallback = gWrap && gWrap.querySelector(".galaxy__fallback");

    function galaxyFail() {
      if (gCanvas) gCanvas.style.display = "none";
      if (gFallback) gFallback.hidden = false;
      if (gWrap) gWrap.style.cursor = "default";
      var hint = gWrap && gWrap.querySelector(".galaxy__hint");
      if (hint) hint.style.display = "none";
    }
    function webglOK() {
      try { var c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl"))); }
      catch (e) { return false; }
    }

    if (gWrap && gCanvas && !webglOK()) galaxyFail();

    if (gWrap && gCanvas && webglOK()) {
      var THREE_URL = "vendor/three.min.js";
      var booted = false, requested = false;

      function loadThree(cb) {
        if (window.THREE) return cb();
        var s = document.createElement("script");
        s.src = THREE_URL; s.async = true;
        s.onload = function () { window.THREE ? cb() : galaxyFail(); };
        s.onerror = galaxyFail;
        document.head.appendChild(s);
      }

      function accentColor() {
        var v = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#C6F36B";
        try { return new THREE.Color(v); } catch (e) { return new THREE.Color("#C6F36B"); }
      }
      function glowTexture() {
        var c = document.createElement("canvas"); c.width = c.height = 128;
        var x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
        g.addColorStop(0, "rgba(255,255,255,1)");
        g.addColorStop(0.25, "rgba(255,255,255,0.75)");
        g.addColorStop(1, "rgba(255,255,255,0)");
        x.fillStyle = g; x.fillRect(0, 0, 128, 128);
        var t = new THREE.CanvasTexture(c); return t;
      }

      function boot() {
        if (booted) return; booted = true;
        try {
          var renderer = new THREE.WebGLRenderer({ canvas: gCanvas, antialias: true, alpha: true, powerPreference: "high-performance" });
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
          renderer.setClearColor(0x000000, 0);
          var scene = new THREE.Scene();
          var camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100);
          camera.position.set(0, 0, 7.4);
          var group = new THREE.Group(); scene.add(group);

          var col = accentColor();
          var glow = glowTexture();
          var ADD = THREE.AdditiveBlending;

          // dimension positions (fibonacci sphere)
          var DIMS = 12, RAD = 3, dimPos = [];
          var GA = Math.PI * (3 - Math.sqrt(5));
          for (var i = 0; i < DIMS; i++) {
            var y = 1 - (i / (DIMS - 1)) * 2, r = Math.sqrt(Math.max(0, 1 - y * y)), th = i * GA;
            dimPos.push(new THREE.Vector3(Math.cos(th) * r * RAD, y * RAD, Math.sin(th) * r * RAD));
          }

          var mats = []; // track colored materials for theme sync
          function coreMat() { var m = new THREE.MeshBasicMaterial({ color: col.clone() }); mats.push(m); return m; }
          function haloMat(op) { var m = new THREE.SpriteMaterial({ map: glow, color: col.clone(), transparent: true, depthWrite: false, blending: ADD, opacity: op }); mats.push(m); return m; }

          function addNode(pos, coreR, haloS, haloOp) {
            var core = new THREE.Mesh(new THREE.SphereGeometry(coreR, 20, 20), coreMat());
            core.position.copy(pos); group.add(core);
            var halo = new THREE.Sprite(haloMat(haloOp));
            halo.position.copy(pos); halo.scale.set(haloS, haloS, 1); group.add(halo);
          }
          // fact (center) + dims
          addNode(new THREE.Vector3(0, 0, 0), 0.42, 3.0, 0.9);
          dimPos.forEach(function (p) { addNode(p, 0.15, 1.1, 0.7); });

          // edges
          var epos = new Float32Array(DIMS * 2 * 3);
          dimPos.forEach(function (p, k) {
            epos[k * 6 + 0] = 0; epos[k * 6 + 1] = 0; epos[k * 6 + 2] = 0;
            epos[k * 6 + 3] = p.x; epos[k * 6 + 4] = p.y; epos[k * 6 + 5] = p.z;
          });
          var egeo = new THREE.BufferGeometry(); egeo.setAttribute("position", new THREE.BufferAttribute(epos, 3));
          var emat = new THREE.LineBasicMaterial({ color: col.clone(), transparent: true, opacity: 0.22, blending: ADD, depthWrite: false }); mats.push(emat);
          group.add(new THREE.LineSegments(egeo, emat));

          // travelling data pulses along a subset of edges
          var PN = DIMS, flows = [], fpos = new Float32Array(PN * 3);
          for (var j = 0; j < PN; j++) flows.push({ e: j, t: Math.random(), s: 0.004 + Math.random() * 0.006 });
          var fgeo = new THREE.BufferGeometry(); fgeo.setAttribute("position", new THREE.BufferAttribute(fpos, 3));
          var fmat = new THREE.PointsMaterial({ size: 0.5, map: glow, color: col.clone(), transparent: true, depthWrite: false, blending: ADD, sizeAttenuation: true }); mats.push(fmat);
          group.add(new THREE.Points(fgeo, fmat));

          // faint starfield for depth
          var SN = 240, spos = new Float32Array(SN * 3);
          for (var s2 = 0; s2 < SN; s2++) {
            var rr = 7 + Math.random() * 9, u = Math.random() * 2 - 1, aa = Math.random() * Math.PI * 2, sr = Math.sqrt(1 - u * u);
            spos[s2 * 3] = Math.cos(aa) * sr * rr; spos[s2 * 3 + 1] = u * rr; spos[s2 * 3 + 2] = Math.sin(aa) * sr * rr;
          }
          var sgeo = new THREE.BufferGeometry(); sgeo.setAttribute("position", new THREE.BufferAttribute(spos, 3));
          var smat = new THREE.PointsMaterial({ size: 0.06, map: glow, color: col.clone(), transparent: true, opacity: 0.5, depthWrite: false, blending: ADD }); mats.push(smat);
          var stars = new THREE.Points(sgeo, smat); scene.add(stars);

          function updateFlows() {
            for (var m = 0; m < PN; m++) {
              var fl = flows[m]; fl.t += fl.s; if (fl.t > 1) { fl.t = 0; fl.e = Math.floor(Math.random() * DIMS); }
              var p = dimPos[fl.e];
              fpos[m * 3] = p.x * fl.t; fpos[m * 3 + 1] = p.y * fl.t; fpos[m * 3 + 2] = p.z * fl.t;
            }
            fgeo.attributes.position.needsUpdate = true;
          }

          function resize() {
            var w = gWrap.clientWidth, h = gWrap.clientHeight;
            renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
          }
          resize();
          if ("ResizeObserver" in window) new ResizeObserver(resize).observe(gWrap);

          // interaction
          var rotX = 0.3, rotY = 0.4, velY = 0.0025, dragging = false, px = 0, py = 0;
          gWrap.addEventListener("pointerdown", function (e) { dragging = true; px = e.clientX; py = e.clientY; try { gWrap.setPointerCapture(e.pointerId); } catch (_) {} });
          gWrap.addEventListener("pointermove", function (e) {
            if (!dragging) return;
            rotY += (e.clientX - px) * 0.008; rotX += (e.clientY - py) * 0.008;
            rotX = Math.max(-1.2, Math.min(1.2, rotX)); px = e.clientX; py = e.clientY;
            if (reduce) renderOnce();
          });
          function endG() { dragging = false; }
          gWrap.addEventListener("pointerup", endG);
          gWrap.addEventListener("pointercancel", endG);

          function applyRot() { group.rotation.x = rotX; group.rotation.y = rotY; stars.rotation.y = rotY * 0.3; }
          function renderOnce() { applyRot(); renderer.render(scene, camera); }

          var running = false, rafId = null;
          function frame() {
            if (!running) return;
            if (!dragging) { rotY += velY; }
            applyRot(); updateFlows(); renderer.render(scene, camera);
            rafId = requestAnimationFrame(frame);
          }
          function start() { if (!running && !reduce) { running = true; frame(); } }
          function stop() { running = false; if (rafId) cancelAnimationFrame(rafId); }

          // theme sync
          new MutationObserver(function () {
            var c = accentColor(); mats.forEach(function (m) { m.color.copy(c); });
            if (reduce || !running) renderOnce();
          }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

          renderOnce();
          if ("IntersectionObserver" in window) {
            new IntersectionObserver(function (es) { es.forEach(function (en) { en.isIntersecting ? start() : stop(); }); }, { threshold: 0.08 }).observe(gWrap);
          } else { start(); }
          document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else start(); });
        } catch (e) { galaxyFail(); }
      }

      // lazy-load Three only when the galaxy nears the viewport
      if ("IntersectionObserver" in window) {
        var lazy = new IntersectionObserver(function (es) {
          es.forEach(function (en) {
            if (en.isIntersecting && !requested) { requested = true; lazy.disconnect(); loadThree(boot); }
          });
        }, { rootMargin: "700px 0px" });
        lazy.observe(gWrap);
      } else { loadThree(boot); }
    }
  } catch (e) {}

  /* ---------- Footer year ---------- */
  try {
    var yearEl = document.getElementById("year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  } catch (e) {}
})();
