/* ============================================================
   SCAMSHIELD AI — DECK INTERACTIONS
   Tabs · gauges · packet flow · rule-based analyzer · previews
   ============================================================ */

(() => {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const CIRC = 490.09; // 2 * PI * 78

  /* ---------- 1. Tab navigation ---------- */
  const tabs = $$(".tab");
  const sections = $$(".sec");
  const setActive = (id) => {
    tabs.forEach((t) => t.classList.toggle("active", t.dataset.target === id));
  };
  let currentSectionId = "foundations";

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          currentSectionId = e.target.id;
          setActive(e.target.id);
        }
      });
    },
    { rootMargin: "-40% 0px -55% 0px" }
  );
  sections.forEach((s) => io.observe(s));
  tabs.forEach((t) =>
    t.addEventListener("click", () => setActive(t.dataset.target))
  );

  /* ---------- 2. Hero packet flow ---------- */
  const packetSvg = $("#packet-svg");
  if (packetSvg) {
    const paths = $$(".packet-path", packetSvg);
    const dots = [];
    paths.forEach((path, p) => {
      const len = path.getTotalLength();
      for (let i = 0; i < 4; i++) {
        const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        c.setAttribute("r", 2.4);
        c.setAttribute("fill", "#3FD6C6");
        c.setAttribute("opacity", 0.55);
        packetSvg.appendChild(c);
        dots.push({ c, path, len, t: (i / 4 + p * 0.13) % 1, speed: 0.05 + p * 0.02 + (i % 2) * 0.02 });
      }
    });
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      dots.forEach((d) => {
        d.t = (d.t + d.speed * dt) % 1;
        const pt = d.path.getPointAtLength(d.t * d.len);
        d.c.setAttribute("cx", pt.x.toFixed(1));
        d.c.setAttribute("cy", pt.y.toFixed(1));
      });
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ---------- 3. Gauge animation ---------- */
  const animateGauge = (el, score) => {
    const fill = $(".gauge-fill", el);
    const num = $(".gauge-num", el);
    const target = Math.max(0, Math.min(100, Math.round(score)));
    const dur = 1200;
    const t0 = performance.now();
    const ease = (x) => 1 - Math.pow(1 - x, 3);
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const v = Math.round(target * ease(p));
      fill.style.strokeDashoffset = CIRC * (1 - v / 100);
      num.textContent = v + "%";
      if (p < 1) requestAnimationFrame(step);
    };
    fill.style.strokeDashoffset = CIRC;
    num.textContent = "0%";
    requestAnimationFrame(step);
  };

  /* ---------- 4. Rule-based analyzer ---------- */
  const RULES = [
    { id: "reward", label: "Unrealistic reward", w: 22, re: /won|winner|reward|congratulat|jackpot|prize|lottery|lucky|25,00,000|\d{2},\d{3},\d{3}/i },
    { id: "urgency", label: "Urgency detected", w: 18, re: /immediately|urgent|limited time|act now|expires?\b|within \d+|hurry|last chance|only (today|tonight|24 hours)/i },
    { id: "link", label: "Suspicious link", w: 20, re: /https?:\/\/|www\.|bit\.ly|tinyurl|click here|claim\b|link to|tap the link/i },
    { id: "action", label: "Request for immediate action", w: 14, re: /click|transfer|send (money|otp|amount)|share (your|the)|update your|verify your|confirm your|respond to|pay\b/i },
    { id: "money", label: "Prize / lottery language", w: 12, re: /[₹$€£]\s?\d|rs\.?\s?\d|payout|refund|cash back|bonus|reward amount/i },
    { id: "creds", label: "Requests credentials", w: 14, re: /password|otp|pin\b|bank (account|details)|card (number|details)|cvv|upi|aadhaar|kyc|social security/i }
  ];

  const analyze = (text) => {
    const t = text.trim();
    if (!t) return null;
    const hits = RULES.filter((r) => r.re.test(t)).map((r) => r.label);
    const raw = hits.length * 4 + RULES.filter((r) => r.re.test(t)).reduce((s, r) => s + r.w, 0);
    const score = Math.min(100, Math.round(raw + 2));
    const tone = score >= 60 ? "scam" : score >= 25 ? "warn" : "safe";
    return { score, tone, hits };
  };

  /* ---------- 5. Verdict renderer ---------- */
  const ICONS = { scam: "icon-shield-ex", warn: "icon-warn", safe: "icon-check-c" };
  const HEADLINES = { scam: "SCAM DETECTED", warn: "PROCEED WITH CAUTION", safe: "MESSAGE LOOKS SAFE" };

  const renderVerdict = ({ score, tone, hits, label }) => {
    const gauge = $("#v-gauge");
    gauge.className = `gauge lg ${tone}`;
    animateGauge(gauge, score);

    /* Tone-aware panel lighting + three-tier risk scale */
    $("#verdict-panel").dataset.tone = tone;
    const tier = $("#v-tier");
    tier.dataset.tone = tone;
    tier.setAttribute("aria-label", `Risk tier: ${tone}`);
    $("#v-tier-marker").style.left = `${Math.max(2, Math.min(98, score))}%`;

    $("#v-headline").className = `verdict-hl ${tone}`;
    $(".hl-icon", $("#v-headline")).setAttribute("href", `#${ICONS[tone]}`);
    $("#v-headline .verdict-label").textContent = label || HEADLINES[tone];

    const warn = $("#v-warnings");
    if (tone === "safe") {
      warn.innerHTML = `<p class="safe-note"><svg class="safe-note-ico" aria-hidden="true"><use href="#icon-check-c"/></svg><span>No fraud indicators detected.</span></p>`;
    } else {
      const items = (hits && hits.length ? hits : []);
      warn.innerHTML =
        `<div class="warn-title mono">WARNING SIGNS</div>` +
        `<ul class="warn-list ${tone}">` +
        items.map((i) => `<li><svg class="row-check" aria-hidden="true"><use href="#icon-circ-check"/></svg><span>${i}</span></li>`).join("") +
        `</ul>`;
    }

    $("#v-eyebrow").textContent = "ANALYSIS COMPLETE";
    $("#v-consensus").textContent =
      `MODEL CONSENSUS · XGBOOST · CONFIDENCE ${(score / 100).toFixed(2)}`;
  };

  /* Default analyzed state */
  renderVerdict({ score: 94, tone: "scam", hits: [
    "Unrealistic reward", "Urgency detected", "Suspicious link",
    "Prize / lottery language", "Request for immediate action"
  ] });

  /* Preview switch */
  const PREVIEWS = {
    scam:   { score: 94, tone: "scam", hits: ["Unrealistic reward", "Urgency detected", "Suspicious link", "Prize / lottery language", "Request for immediate action"] },
    suspicious: { score: 57, tone: "warn", hits: ["Promotional urgency", "Unfamiliar offer language"] },
    safe:   { score: 6, tone: "safe" }
  };
  let lastResult = null;

  $$(".pbtn").forEach((b) =>
    b.addEventListener("click", () => {
      $$(".pbtn").forEach((x) => x.classList.toggle("active", x === b));
      const key = b.dataset.preview;
      if (key === "auto") {
        renderVerdict(lastResult || PREVIEWS.scam);
      } else {
        renderVerdict(PREVIEWS[key]);
      }
    })
  );

  /* ---------- 6. Analyze flow ---------- */
  const input = $("#msg-input");
  const count = $("#char-count");
  const btn = $("#btn-analyze");
  const scanLine = $("#scan-line");
  const scanStatus = $("#scan-status");

  /* Scan-line states: idle (rest) · ready (focused) · active (processing) */
  const setScan = (mode) => {
    scanLine.classList.toggle("ready", mode === "ready" || mode === "active");
    scanLine.classList.toggle("active", mode === "active");
    scanStatus.classList.toggle("idle", mode === "idle");
    scanStatus.classList.remove("warn");
  };
  let warnTimer = null;

  input.addEventListener("focus", () => {
    if (scanStatus.textContent === "") setScan("ready");
  });
  input.addEventListener("blur", () => setScan("idle"));

  input.addEventListener("input", () => {
    count.textContent = `${input.value.length} / 500`;
  });

  const SAMPLES = {
    scam: "Congratulations! You have won ₹25,00,000. Click this link immediately to claim your prize. Hurry, offer expires today!",
    suspicious: "Hi there! Limited-time offer just for you — act now. Click here to update your account details to keep your benefits active.",
    safe: "Hey! Are we still on for lunch tomorrow at 12? I'll book the usual place and text you the address. Let me know 👍"
  };
  $$(".chip").forEach((c) =>
    c.addEventListener("click", () => {
      input.value = SAMPLES[c.dataset.sample];
      count.textContent = `${input.value.length} / 500`;
      input.focus();
    })
  );

  $("#btn-clear").addEventListener("click", () => {
    input.value = "";
    count.textContent = "0 / 500";
    input.focus();
  });

  const STATUS_LINES = [
    "RUNNING 5 MODELS · TF-IDF · URL DETECTION · URGENCY SIGNALS…",
    "ENSEMBLE VOTING · MAJORITY CONSENSUS…",
    "COMPILING PLAIN-LANGUAGE EXPLANATION…"
  ];

  btn.addEventListener("click", () => {
    clearTimeout(warnTimer);
    if (!input.value.trim()) {
      setScan("ready");
      scanStatus.textContent = "PLEASE PASTE A MESSAGE FIRST";
      scanStatus.classList.add("warn");
      input.focus();
      warnTimer = setTimeout(() => {
        scanStatus.textContent = "";
        scanStatus.classList.add("idle");
      }, 2400);
      return;
    }
    btn.disabled = true;
    setScan("active");
    let i = 0;
    const cycle = setInterval(() => {
      scanStatus.classList.remove("idle", "warn");
      scanStatus.textContent = STATUS_LINES[i++ % STATUS_LINES.length];
    }, 480);

    setTimeout(() => {
      clearInterval(cycle);
      const res = analyze(input.value);
      lastResult = res;
      renderVerdict({ score: res.score, tone: res.tone, hits: res.hits });
      btn.disabled = false;
      scanStatus.textContent = "";
      setScan("ready");
      setActive("verdicts");
      document.getElementById("verdicts").scrollIntoView({ behavior: "smooth" });
    }, 1500);
  });

  /* ---------- 7. Hero + micro-interactions ---------- */
  $$(".gauge[data-score]").forEach((g) => {
    setTimeout(() => animateGauge(g, g.dataset.score), 400);
  });

  const ranges = ["LAST 7 DAYS ▾", "LAST 30 DAYS ▾", "LAST 90 DAYS ▾"];
  const pill = $(".date-pill");
  if (pill) {
    let ri = 0;
    pill.addEventListener("click", () => {
      ri = (ri + 1) % ranges.length;
      pill.innerHTML = ranges[ri].replace(" ▾", ' <span class="caret">▾</span>');
    });
  }

  /* ---------- 8. Dashboard: count-ups + growing model bars ---------- */
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const animateCount = (el) => {
    const raw = el.textContent;
    const isPct = raw.includes("%");
    const target = parseFloat(raw.replace(/[^0-9.]/g, ""));
    if (Number.isNaN(target)) return;
    const dur = 1100;
    const t0 = performance.now();
    const ease = (x) => 1 - Math.pow(1 - x, 3);
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const v = target * ease(p);
      el.textContent =
        (isPct ? v.toFixed(1) : Math.round(v).toLocaleString("en-US")) + (isPct ? "%" : "");
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if (!reduceMotion) {
    const dashIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          dashIO.unobserve(e.target);
          if (e.target.classList.contains("stat-num") || e.target.classList.contains("donut-total")) {
            animateCount(e.target);
          } else if (e.target.classList.contains("model-fill")) {
            e.target.classList.add("go");
          }
        });
      },
      { threshold: 0.15 }
    );
    $$(".stat-num").forEach((el) => dashIO.observe(el));
    const dt = $(".donut-total");
    if (dt) dashIO.observe(dt);
    $$(".model-fill").forEach((el) => dashIO.observe(el));
  }

  /* ---------- 9. App icon export (SVG + 1024px PNG) ---------- */
  const SHIELD_D = "M16 2 L27 6 V13.5 C27 19.5 22.5 24.4 16 28 C9.5 24.4 5 19.5 5 13.5 V6 Z";
  const CHECK_D = "M11.6 15.3 L14.9 18.6 L21 11.2";
  const SCAN_D = "M10.2 21.6 H21.8";

  const downloadBlob = (blob, filename) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };

  const exportIconSvg = (tone) => {
    const color = tone === "alert" ? "#E15252" : "#3FD6C6";
    const name = tone === "alert" ? "alert" : "cyan";
    const k = (512 * 0.62) / 26; // shield ~62% of frame height
    const tx = 256 - 16 * k;
    const ty = 256 - 15 * k;
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">` +
      `<rect width="512" height="512" rx="114" fill="#0B1220"/>` +
      `<g transform="translate(${tx} ${ty}) scale(${k})">` +
      `<path d="${SHIELD_D}" fill="none" stroke="${color}" stroke-width="2.1" stroke-linejoin="round"/>` +
      `<path d="${CHECK_D}" fill="none" stroke="${color}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="${SCAN_D}" fill="none" stroke="${color}" stroke-width="1.6" stroke-linecap="round" opacity="0.55"/>` +
      `</g>` +
      `</svg>`;
    downloadBlob(new Blob([svg], { type: "image/svg+xml" }), `scamshield-ai-icon-${name}.svg`);
  };

  const exportIconPng = (tone) => {
    const S = 1024;
    const color = tone === "alert" ? "#E15252" : "#3FD6C6";
    const name = tone === "alert" ? "alert" : "cyan";
    const c = document.createElement("canvas");
    c.width = S;
    c.height = S;
    const ctx = c.getContext("2d");
    ctx.beginPath();
    ctx.moveTo(S * 0.222, 0);
    ctx.arcTo(S, 0, S, S * 0.222, S * 0.222);
    ctx.arcTo(S, S, S * 0.778, S, S * 0.222);
    ctx.arcTo(0, S, 0, S * 0.778, S * 0.222);
    ctx.arcTo(0, 0, S * 0.222, 0, S * 0.222);
    ctx.closePath();
    ctx.clip();
    const g = ctx.createRadialGradient(S / 2, S * 0.35, 80, S / 2, S / 2, S * 0.85);
    g.addColorStop(0, "#16233B");
    g.addColorStop(1, "#0B1220");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);

    const k = (S * 0.62) / 26; // shield ~62% of frame height
    ctx.translate(S / 2 - 16 * k, S / 2 - 15 * k);
    ctx.scale(k, k);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.1 * k;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.stroke(new Path2D(SHIELD_D));
    ctx.stroke(new Path2D(CHECK_D));
    ctx.globalAlpha = 0.55;
    ctx.stroke(new Path2D(SCAN_D));

    c.toBlob((blob) => downloadBlob(blob, `scamshield-ai-icon-${name}.png`), "image/png");
  };

  $$(".icon-export").forEach((b) =>
    b.addEventListener("click", () => {
      if (b.dataset.fmt === "png") exportIconPng(b.dataset.tone);
      else exportIconSvg(b.dataset.tone);
    })
  );

  /* ---------- 10. Presentation mode (16:9 / 4:5 / 1:1 slides) ---------- */
  const PRESENT_ORDER = ["foundations", "landing", "analyze", "verdicts", "dashboard", "architecture", "icon"];
  const PRESENT_RATIO = {
    foundations: 16 / 9, landing: 16 / 9, analyze: 16 / 9,
    verdicts: 4 / 5, dashboard: 1, architecture: 16 / 9, icon: 1
  };
  const PRESENT_TITLE = {
    foundations: "Foundations", landing: "Landing", analyze: "Analyze",
    verdicts: "Verdicts", dashboard: "Dashboard", architecture: "Architecture", icon: "App Icon"
  };
  const ratioLabel = (r) => (r >= 1.6 ? "16:9 · PITCH DECK SLIDE" : r > 1 ? "4:5 · MOBILE PREVIEW" : "1:1 · SOCIAL CARD");

  const pOverlay = $("#present-overlay");
  const pFrame = $("#present-frame");
  const mainEl = document.querySelector("main");
  let presentState = null;

  const restoreSlideSection = (section) => {
    section.classList.remove("present-slide", "slide-in");
    section.style.removeProperty("--s");
    section.style.removeProperty("width");
    if (section.__spacer && section.__spacer.isConnected) section.__spacer.replaceWith(section);
    else pFrame.appendChild(section);
    delete section.__spacer;
  };

  const renderSlide = () => {
    const id = PRESENT_ORDER[presentState.i];
    const section = document.getElementById(id);
    if (presentState.current) restoreSlideSection(presentState.current);

    const natW = section.offsetWidth;
    const natH = section.offsetHeight;
    const s = Math.min(pFrame.clientWidth / natW, pFrame.clientHeight / natH);

    const spacer = document.createElement("div");
    spacer.className = "present-spacer";
    spacer.style.height = natH + "px";
    section.before(spacer);
    section.__spacer = spacer;
    pFrame.appendChild(section);
    section.style.width = natW + "px";
    section.style.setProperty("--s", s);
    section.classList.add("present-slide");
    void section.offsetWidth;
    section.classList.add("slide-in");

    pFrame.style.setProperty("--ratio", PRESENT_RATIO[id]);
    $("#present-title").textContent = PRESENT_TITLE[id];
    $("#present-ratio").textContent = ratioLabel(PRESENT_RATIO[id]);
    $("#present-counter").textContent = `${presentState.i + 1} / ${PRESENT_ORDER.length}`;
    $("#present-prev").disabled = presentState.i === 0;
    $("#present-next").disabled = presentState.i === PRESENT_ORDER.length - 1;
    presentState.current = section;
  };

  const openPresent = () => {
    if (presentState) return;
    let i = PRESENT_ORDER.indexOf(currentSectionId);
    if (i < 0) i = 0;
    presentState = { i, current: null };
    document.body.classList.add("presenting");
    mainEl.setAttribute("inert", "");
    pOverlay.hidden = false;
    renderSlide();
  };

  const closePresent = () => {
    if (!presentState) return;
    if (presentState.current) restoreSlideSection(presentState.current);
    pOverlay.hidden = true;
    document.body.classList.remove("presenting");
    mainEl.removeAttribute("inert");
    presentState = null;
  };

  let resizeTimer = null;
  window.addEventListener("resize", () => {
    if (!presentState) return;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(renderSlide, 150);
  });

  $("#present-btn").addEventListener("click", openPresent);
  $("#present-close").addEventListener("click", closePresent);
  $("#present-prev").addEventListener("click", () => {
    if (presentState && presentState.i > 0) { presentState.i--; renderSlide(); }
  });
  $("#present-next").addEventListener("click", () => {
    if (presentState && presentState.i < PRESENT_ORDER.length - 1) { presentState.i++; renderSlide(); }
  });

  document.addEventListener("keydown", (e) => {
    if (!presentState) return;
    if (e.key === "Escape") {
      closePresent();
    } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      if (presentState.i < PRESENT_ORDER.length - 1) { presentState.i++; renderSlide(); }
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      if (presentState.i > 0) { presentState.i--; renderSlide(); }
    }
  });
})();
