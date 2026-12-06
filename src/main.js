(function () {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (edge0, edge1, x) => {
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const smootherstep = (x) => {
    const t = clamp(x, 0, 1);
    return t * t * t * (t * (t * 6 - 15) + 10);
  };

  /* ========================================================================
     1. Synced Demo State (Honda CB500X & Click 125i)
     ======================================================================== */
  const BIKES = {
    cb500x: {
      key: 'cb500x',
      name: 'Honda CB500X',
      short: 'CB500X',
      odoFormatted: '18,642 km',
      kml: 27.0,
      price: 62.5,
      fuelNum: 2.31,
      allInNum: 5.91,
      fuelPerKm: '₱2.31',
      totalPerKm: '₱5.91',
      heroMood: 'concerned',
      heroGaugeCap: '27.0 KM/L · ₱2.31/KM',
      capSummary: 'Honda CB500X · 18,642 km',
      capKml: '27.0',
      capPmsVal: '142 KM OVER',
      capPmsItem: 'ENGINE OIL',
      capPmsPct: 94,
      capUrgent: true,
      capFuelChip: 'FUEL ₱2.31',
      capFile: 'cb500x.odoko',
      capBars: [
        { h: 72, dip: false }, { h: 78, dip: false }, { h: 76, dip: false }, { h: 81, dip: false },
        { h: 74, dip: false }, { h: 62, dip: true }, { h: 79, dip: false }, { h: 84, dip: false },
      ],
      draftSummary: '+11.4 L · ₱712.50 · Odo 18,950 km',
      healthAnswer:
        'Oil is <strong>142 km over</strong> and chain lube comes up in <strong>108 km</strong>. Book both this weekend—fuel economy is holding steady at <strong>27.0 km/L</strong>.',
      costAnswer:
        'You have logged <strong>₱47,280</strong> this year across 8,000 km—<strong>₱2.31/km</strong> in fuel and <strong>₱5.91/km</strong> all-in with PMS and tires.',
      logAnswer:
        'Ready to save <strong>11.4 L</strong> at <strong>₱62.50/L</strong> (<strong>₱712.50</strong>) on your CB500X. Tap Confirm to write locally.',
    },
    click125i: {
      key: 'click125i',
      name: 'Click 125i',
      short: 'CLICK 125I',
      odoFormatted: '11,284 km',
      kml: 45.2,
      price: 60.8,
      fuelNum: 1.35,
      allInNum: 3.42,
      fuelPerKm: '₱1.35',
      totalPerKm: '₱3.42',
      heroMood: 'happy',
      heroGaugeCap: '45.2 KM/L · ₱1.35/KM',
      capSummary: 'Click 125i · 11,284 km',
      capKml: '45.2',
      capPmsVal: 'IN 316 KM',
      capPmsItem: 'GEAR OIL',
      capPmsPct: 68,
      capUrgent: false,
      capFuelChip: 'FUEL ₱1.35',
      capFile: 'click125i.odoko',
      capBars: [
        { h: 86, dip: false }, { h: 89, dip: false }, { h: 85, dip: false }, { h: 88, dip: false },
        { h: 90, dip: false }, { h: 87, dip: false }, { h: 89, dip: false }, { h: 86, dip: false },
      ],
      draftSummary: '+11.4 L · ₱693.12 · Multi-fill log',
      healthAnswer:
        'Looking sharp. <strong>No overdue PMS</strong>—gear oil is due in <strong>316 km</strong> and CVT belt in <strong>716 km</strong> at a steady <strong>45.2 km/L</strong>.',
      costAnswer:
        'You have logged <strong>₱21,640</strong> this year—<strong>₱1.35/km</strong> in gas and <strong>₱3.42/km</strong> all-in including CVT service.',
      logAnswer:
        'Drafted <strong>11.4 L</strong> at <strong>₱60.80/L</strong> (<strong>₱693.12</strong>) for your Click 125i. Tap Confirm to log offline.',
    },
  };

  const PROMPT_LABELS = {
    gas: 'How much gas for 250 km?',
    log: 'Log 11.4 L at ₱62.50',
    health: 'Is my bike healthy?',
    cost: 'Cost this year?',
  };

  let activeBikeKey = 'cb500x';
  let activePrompt = 'gas';
  let activeMood = 'neutral';
  let tripKm = 250;
  let roundTrip = false;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ========================================================================
     2. DOM Bindings for Bikes, Views, Moods & Try Visor Live Console
     ======================================================================== */
  function setVisorUse(el, mood, isDark) {
    if (!el) return;
    const id = `#v-${mood}${isDark ? '-dark' : ''}`;
    if (el.getAttribute('href') !== id) {
      el.setAttribute('href', id);
    }
  }

  function renderCapBars(bars) {
    const container = $('[data-cap-bars]');
    if (!container) return;
    container.innerHTML = bars
      .map((b) => `<i style="--h:${b.h}%"${b.dip ? ' class="is-dip"' : ''}></i>`)
      .join('');
  }

  function renderBike() {
    const bike = BIKES[activeBikeKey];
    $$('[data-bike]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.bike === activeBikeKey ? 'true' : 'false');
    });

    $$('[data-bind]').forEach((el) => {
      const prop = el.dataset.bind;
      if (prop in bike) {
        el.textContent = bike[prop];
      }
    });

    const pmsBar = $('[data-cap-pms-bar]');
    if (pmsBar) pmsBar.style.width = `${bike.capPmsPct}%`;

    const consoleBike = $('[data-console-bike]');
    if (consoleBike) consoleBike.textContent = `${bike.short} · OFFLINE`;

    // Hero & Capabilities Visor mood
    setVisorUse($('[data-hero-visor-use]'), bike.heroMood, false);
    setVisorUse($('[data-rig-light-use]'), bike.heroMood, false);
    setVisorUse($('[data-cap-visor-use]'), bike.capUrgent ? 'concerned' : 'happy', false);

    renderCapBars(bike.capBars);
    updateCalcAndAnswer();
  }

  let moodSwapTimer = 0;
  let moodShakeTimer = 0;
  let moodPopTimer = 0;
  let promptSwapTimer = 0;

  function triggerAvatarPop(avatarEl) {
    if (!avatarEl || reducedMotion) return;
    if (moodPopTimer) {
      clearTimeout(moodPopTimer);
      moodPopTimer = 0;
    }
    avatarEl.classList.remove('is-mood-pop');
    void avatarEl.offsetWidth;
    avatarEl.classList.add('is-mood-pop');
    moodPopTimer = window.setTimeout(() => {
      moodPopTimer = 0;
      avatarEl.classList.remove('is-mood-pop');
    }, 320);
  }

  function setMood(mood, { animate = false, popAvatar = false } = {}) {
    const prevMood = activeMood;
    activeMood = mood;
    $$('[data-mood]').forEach((btn) => {
      const isMatch = btn.dataset.mood === mood;
      btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    });

    const visorUse = $('[data-console-visor-use]');
    const cardEl = $('[data-visor-card]');
    const avatarEl = $('[data-console-avatar]');

    if (moodSwapTimer) {
      clearTimeout(moodSwapTimer);
      moodSwapTimer = 0;
    }
    if (moodShakeTimer) {
      clearTimeout(moodShakeTimer);
      moodShakeTimer = 0;
    }

    if (!animate || reducedMotion || !cardEl) {
      if (cardEl) cardEl.classList.remove('is-shaking');
      setVisorUse(visorUse, mood, true);
      if (popAvatar && prevMood !== mood) {
        triggerAvatarPop(avatarEl);
      } else if (avatarEl && !popAvatar) {
        avatarEl.classList.remove('is-mood-pop');
      }
      return;
    }

    if (moodPopTimer) {
      clearTimeout(moodPopTimer);
      moodPopTimer = 0;
    }
    cardEl.classList.remove('is-shaking');
    if (avatarEl) avatarEl.classList.remove('is-mood-pop');
    // Force reflow so rapid consecutive clicks restart the shake cleanly
    void cardEl.offsetWidth;
    cardEl.classList.add('is-shaking');

    // Swap Visor mood right as the card shake peaks, then pop the avatar tile
    moodSwapTimer = window.setTimeout(() => {
      moodSwapTimer = 0;
      setVisorUse(visorUse, mood, true);
      triggerAvatarPop(avatarEl);
    }, 225);

    moodShakeTimer = window.setTimeout(() => {
      moodShakeTimer = 0;
      cardEl.classList.remove('is-shaking');
    }, 460);
  }

  function setDraftOpen(draftEl, confirmBtn, isOpen) {
    if (draftEl) {
      draftEl.dataset.open = isOpen ? 'true' : 'false';
      draftEl.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
    }
    if (confirmBtn) {
      confirmBtn.tabIndex = isOpen ? 0 : -1;
    }
  }

  function updateCalcAndAnswer({ resetConfirm = false } = {}) {
    const bike = BIKES[activeBikeKey];
    const effectiveKm = roundTrip ? tripKm * 2 : tripKm;
    const liters = effectiveKm / bike.kml;
    const gasCost = Math.round(liters * bike.price);
    const allInCost = Math.round(effectiveKm * bike.allInNum);

    const distEl = $('[data-calc-dist]');
    const litersEl = $('[data-calc-liters]');
    const pesosEl = $('[data-calc-pesos]');
    const allInEl = $('[data-calc-allin]');
    if (distEl) distEl.textContent = `${effectiveKm} km${roundTrip ? ' (×2)' : ''}`;
    if (litersEl) litersEl.textContent = `${liters.toFixed(1)} L`;
    if (pesosEl) pesosEl.textContent = `₱${gasCost.toLocaleString()}`;
    if (allInEl) allInEl.textContent = `₱${allInCost.toLocaleString()}`;

    // Dot-matrix gauge (20 cells, scaled against 24L tank range)
    const litCells = clamp(Math.round((liters / 24) * 20), 2, 20);
    $$('[data-matrix-gauge] i').forEach((cell, idx) => {
      cell.classList.toggle('is-lit', idx < litCells);
    });

    const echoEl = $('[data-console-echo]');
    const answerEl = $('[data-console-answer]');
    const draftEl = $('[data-console-draft]');
    const draftSummaryEl = $('[data-draft-summary]');
    const confirmBtn = $('[data-confirm-log]');

    if (activePrompt === 'gas') {
      if (echoEl) echoEl.textContent = `"How much gas for ${effectiveKm} km?"`;
      if (answerEl) {
        answerEl.innerHTML = `At <strong>${bike.kml.toFixed(1)} km/L</strong>, ${effectiveKm} km needs <strong>${liters.toFixed(1)} L</strong> (~<strong>₱${gasCost.toLocaleString()}</strong> at ₱${bike.price.toFixed(2)}/L).`;
      }
      setDraftOpen(draftEl, confirmBtn, false);
    } else if (activePrompt === 'log') {
      if (echoEl) echoEl.textContent = `"Log 11.4 L at ₱${bike.price.toFixed(2)}"`;
      if (answerEl) answerEl.innerHTML = bike.logAnswer;
      if (draftSummaryEl) draftSummaryEl.textContent = bike.draftSummary;
      if (confirmBtn && resetConfirm) {
        confirmBtn.textContent = 'Confirm';
        confirmBtn.classList.remove('is-done');
      }
      setDraftOpen(draftEl, confirmBtn, true);
    } else if (activePrompt === 'health') {
      if (echoEl) echoEl.textContent = `"${PROMPT_LABELS.health}"`;
      if (answerEl) answerEl.innerHTML = bike.healthAnswer;
      setDraftOpen(draftEl, confirmBtn, false);
    } else {
      if (echoEl) echoEl.textContent = `"${PROMPT_LABELS.cost}"`;
      if (answerEl) answerEl.innerHTML = bike.costAnswer;
      setDraftOpen(draftEl, confirmBtn, false);
    }
  }

  function transitionPromptContent(nextMood) {
    const dialogueEl = $('[data-console-dialogue]');
    const draftEl = $('[data-console-draft]');
    const draftSummaryEl = $('[data-draft-summary]');
    const confirmBtn = $('[data-confirm-log]');
    const bike = BIKES[activeBikeKey];

    if (promptSwapTimer) {
      clearTimeout(promptSwapTimer);
      promptSwapTimer = 0;
    }

    if (reducedMotion || !dialogueEl) {
      setMood(nextMood);
      updateCalcAndAnswer({ resetConfirm: true });
      return;
    }

    // Begin smooth draft drawer expand/collapse immediately alongside the text cross-fade
    if (activePrompt === 'log') {
      if (draftSummaryEl) draftSummaryEl.textContent = bike.draftSummary;
      if (confirmBtn) {
        confirmBtn.textContent = 'Confirm';
        confirmBtn.classList.remove('is-done');
      }
      setDraftOpen(draftEl, confirmBtn, true);
    } else {
      setDraftOpen(draftEl, confirmBtn, false);
    }

    dialogueEl.classList.remove('is-entering');
    dialogueEl.classList.add('is-exiting');

    promptSwapTimer = window.setTimeout(() => {
      promptSwapTimer = 0;
      setMood(nextMood, { popAvatar: true });
      updateCalcAndAnswer({ resetConfirm: false });
      dialogueEl.classList.remove('is-exiting');
      dialogueEl.classList.add('is-entering');
      void dialogueEl.offsetWidth;
      dialogueEl.classList.remove('is-entering');
    }, 130);
  }

  // Event listeners for interactive controls
  $$('[data-bike]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeBikeKey = btn.dataset.bike;
      renderBike();
    });
  });

  $$('[data-prompt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextPrompt = btn.dataset.prompt;
      const changed = nextPrompt !== activePrompt;
      activePrompt = nextPrompt;
      $$('[data-prompt]').forEach((other) => {
        const isOn = other === btn;
        other.dataset.on = isOn ? 'true' : 'false';
        other.setAttribute('aria-pressed', isOn ? 'true' : 'false');
      });
      let nextMood = 'happy';
      if (activePrompt === 'health') {
        nextMood = BIKES[activeBikeKey].capUrgent ? 'concerned' : 'happy';
      } else if (activePrompt === 'log') {
        nextMood = 'thinking';
      } else if (activePrompt === 'cost') {
        nextMood = 'neutral';
      }
      if (changed) {
        transitionPromptContent(nextMood);
      } else {
        setMood(nextMood, { popAvatar: true });
      }
    });
  });

  $$('[data-mood]').forEach((pill) => {
    pill.addEventListener('click', () => {
      setMood(pill.dataset.mood, { animate: true });
    });
  });

  const slider = $('[data-trip-slider]');
  if (slider) {
    slider.addEventListener('input', () => {
      tripKm = Number(slider.value) || 250;
      updateCalcAndAnswer();
    });
  }

  const rtBtn = $('[data-roundtrip]');
  if (rtBtn) {
    rtBtn.addEventListener('click', () => {
      roundTrip = !roundTrip;
      rtBtn.setAttribute('aria-pressed', roundTrip ? 'true' : 'false');
      updateCalcAndAnswer();
    });
  }

  const confirmBtn = $('[data-confirm-log]');
  if (confirmBtn) {
    confirmBtn.addEventListener('click', () => {
      confirmBtn.textContent = 'Logged Locally ✓';
      confirmBtn.classList.add('is-done');
      setMood('happy');
    });
  }

  /* ========================================================================
     3. Smooth Scroll (Lenis) + Unified C1-Continuous Choreography Engine
     ======================================================================== */
  let lenis = null;
  if (!reducedMotion && typeof window.Lenis === 'function') {
    lenis = new window.Lenis({
      lerp: 0.1,
      smoothWheel: true,
      syncTouch: false,
      autoRaf: true,
    });
    window.lenis = lenis;
  }

  // Hero pointer parallax (desktop fine pointer only)
  let ptrX = 0;
  let ptrY = 0;
  let smoothPtrX = 0;
  let smoothPtrY = 0;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  // Cached DOM references for scroll choreography
  const navShell = $('[data-nav-shell]');
  const navVisorUse = $('[data-nav-visor-use]');
  const themedSections = $$('[data-theme]');

  const heroSection = $('#top');
  const heroRows = $$('[data-hero-row]');
  const heroCutouts = $$('[data-hero-cutout]');
  const heroVisorSlot = $('[data-hero-visor-slot]');
  const heroRibbon = $('[data-hero-ribbon]');

  const flightRunway = $('[data-flight-runway]');
  const flightSticky = $('.flight-sticky');
  const flightTopMeta = $('.flight-top-meta');
  const flightFoot = $('.flight-foot');
  const flightRowsWrap = $('.flight-rows');
  const flightFaceFlash = $('[data-flight-face-flash]');
  const flightVisorUse = $('[data-flight-visor-use]');
  const flightStep = $('[data-flight-step]');
  const flightBadges = $$('[data-flight-badge], [data-flight-badge-static]');
  const flightRows = $$('[data-flight-row]');
  const flightDots = $$('[data-flight-dot]');

  // Continuous travelling Visor stage (Hero Center -> Ch 2 Flight)
  const visorRig = $('[data-visor-rig]');
  const visorHalo = $('[data-visor-halo]');
  const visorGlow = $('[data-visor-glow]');
  const rigDarkUse = $('[data-rig-dark-use]');
  const rigLightSvg = $('.visor-rig-svg--light');
  const rigDarkSvg = $('.visor-rig-svg--dark');
  const visorBadge = $('.visor-rig-badge');

  const lettersRunway = $('[data-letters-runway]');
  const lettersStage = $('[data-letters-stage]');
  const letterCols = $$('[data-letter-col]');
  const capCards = $$('[data-cap-card]');

  const visorSection = $('[data-visor-section]');
  const ledRail = $('[data-led-rail]');
  const ledDots = $$('[data-led-rail] i');
  const visorBezel = $('[data-visor-bezel]');
  const visorCard = $('[data-visor-card]');

  const pricingRunway = $('[data-pricing-runway]');
  const priceCards = $$('[data-price-card]');

  const faqSection = $('[data-faq-section]');
  const faqLeft = $('[data-faq-left]');
  const faqList = $('[data-faq-list]');

  const footerCurtain = $('[data-footer-curtain]');
  const footerMid = $('[data-footer-mid]');
  const footerWordmark = $('[data-footer-wordmark]');

  // Measured geometry for continuous Visor flight (zero layout reads during scroll frames)
  let continuousVisor = false;
  let visorBaseSize = 160;
  let heroSlotX = 720;
  let heroSlotDocY = 450;
  let flightStart = 900;
  let flightEnd = 2340;
  let capsStart = 2655;
  let flightCenterX = 720;
  let flightRowY = [310, 460, 610];

  const visorPose = { cx: 720, cy: 450, s: 1, rz: 0, rx: 0, ry: 0, cf: 0, badge: 0, op: 1, initialized: false };
  const visorTarget = { cx: 720, cy: 450, s: 1, rz: 0, rx: 0, ry: 0, cf: 0, badge: 0, op: 1 };

  // Smooth C² damped pose for Ch 4 3D Visor Console card (eliminates entry/exit start-stop kinks)
  const bezelPose = { tx: -46, ty: -23, ry: -14.5, rx: 13, sx: -24, sy: 34, active: false, initialized: false };
  const bezelTarget = { tx: -46, ty: -23, ry: -14.5, rx: 13, sx: -24, sy: 34, active: false };

  function applyBezelPose(p) {
    if (!visorBezel) return;
    if (p.active) {
      visorBezel.style.transform =
        `translate3d(${p.tx.toFixed(2)}px, ${p.ty.toFixed(2)}px, 0) rotateY(${p.ry.toFixed(2)}deg) rotateX(${p.rx.toFixed(2)}deg)`;
      if (visorCard) {
        visorCard.style.setProperty('--bezel-shadow-x', `${p.sx.toFixed(1)}px`);
        visorCard.style.setProperty('--bezel-shadow-y', `${p.sy.toFixed(1)}px`);
      }
    } else {
      visorBezel.style.transform = `translate3d(0, ${p.ty.toFixed(2)}px, 0)`;
    }
  }

  function measureVisorFlight() {
    const vw = window.innerWidth || 1440;
    const vh = window.innerHeight || 900;
    const wasContinuous = continuousVisor;
    continuousVisor = Boolean(
      !reducedMotion && visorRig && heroVisorSlot && flightRunway && flightSticky && flightRows.length === 3
    );
    document.documentElement.classList.toggle('continuous-visor', continuousVisor);

    if (!continuousVisor) {
      if (visorRig) visorRig.style.visibility = 'hidden';
      return;
    }

    if (!wasContinuous) visorPose.initialized = false;

    const hr = heroVisorSlot.getBoundingClientRect();
    visorBaseSize = Math.max(84, hr.width || 160);
    visorRig.style.setProperty('--visor-base', `${visorBaseSize.toFixed(1)}px`);
    heroSlotX = hr.left + hr.width / 2;
    heroSlotDocY = hr.top + window.scrollY + hr.height / 2;

    const fr = flightRunway.getBoundingClientRect();
    const sr = flightSticky.getBoundingClientRect();
    flightStart = Math.round(fr.top + window.scrollY);
    flightEnd = Math.max(flightStart + 1, flightStart + Math.round(fr.height) - vh);
    if (lettersRunway) {
      capsStart = Math.round(lettersRunway.getBoundingClientRect().top + window.scrollY);
    } else {
      capsStart = flightEnd;
    }
    flightCenterX = sr.left + sr.width / 2;
    flightRowY = flightRows.map((row) => {
      const rr = row.getBoundingClientRect();
      return rr.top - sr.top + rr.height / 2;
    });
    if (flightFaceFlash && flightRowY[2]) {
      flightFaceFlash.style.setProperty('--portal-y', `${flightRowY[2].toFixed(1)}px`);
    }

    if (vw > 0) {
      snapImmediately();
    }
  }

  function applyVisorPose(p) {
    if (!visorRig || !continuousVisor) return;
    const vh = window.innerHeight || 900;
    const op = clamp(p.op, 0, 1);
    const offscreen = p.cy < -visorBaseSize * 1.4 || p.cy > vh + visorBaseSize * 1.4 || op <= 0.002;
    visorRig.style.display = offscreen ? 'none' : 'block';
    if (offscreen) return;

    visorRig.style.opacity = op.toFixed(3);
    visorRig.style.transform =
      `translate3d(${(p.cx - visorBaseSize / 2).toFixed(1)}px, ${(p.cy - visorBaseSize / 2).toFixed(1)}px, 0) ` +
      `scale(${p.s.toFixed(4)}) rotateX(${p.rx.toFixed(2)}deg) rotateY(${p.ry.toFixed(2)}deg) rotateZ(${p.rz.toFixed(2)}deg)`;

    const cf = clamp(p.cf, 0, 1);
    if (rigLightSvg) {
      rigLightSvg.style.display = cf >= 0.998 ? 'none' : 'block';
      rigLightSvg.style.opacity = (1 - cf).toFixed(3);
    }
    if (visorHalo) {
      visorHalo.style.display = cf >= 0.998 ? 'none' : 'block';
      visorHalo.style.opacity = (1 - cf).toFixed(3);
    }
    if (rigDarkSvg) {
      rigDarkSvg.style.display = cf <= 0.002 ? 'none' : 'block';
      rigDarkSvg.style.opacity = cf.toFixed(3);
    }
    if (visorGlow) {
      visorGlow.style.display = cf <= 0.002 ? 'none' : 'block';
      visorGlow.style.opacity = cf.toFixed(3);
    }
    if (visorBadge) {
      const b = clamp(p.badge, 0, 1);
      visorBadge.style.display = b <= 0.002 ? 'none' : 'inline-flex';
      visorBadge.style.opacity = b.toFixed(3);
      visorBadge.style.transform = `translate3d(-50%, ${((1 - b) * 8).toFixed(1)}px, 0)`;
    }
    visorRig.classList.toggle('is-bobbing', p.cf < 0.08 && window.scrollY < 48);
  }

  function sectionProgress(el) {
    if (!el) return 0;
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight || 900;
    const travel = Math.max(1, r.height - vh);
    if (r.height > vh * 1.15) {
      return clamp(-r.top / travel, 0, 1);
    }
    // Non-pinned section: progress as it crosses the viewport
    return clamp((vh - r.top) / (vh + r.height), 0, 1);
  }

  function updateNavPolarity(y = window.scrollY) {
    if (!navShell) return;
    const vw = window.innerWidth || 1440;
    const vh = window.innerHeight || 900;
    const isMobile = vw <= 960;
    const probeY = 48;

    let activeTheme = 'paper';
    if (footerCurtain && footerCurtain.getBoundingClientRect().top < vh * 0.35) {
      activeTheme = 'signal';
    } else if (faqSection && faqSection.getBoundingClientRect().top <= probeY && faqSection.getBoundingClientRect().bottom >= probeY) {
      activeTheme = 'paper';
    } else if (visorSection && visorSection.getBoundingClientRect().top <= probeY && visorSection.getBoundingClientRect().bottom >= probeY) {
      activeTheme = 'carbon';
    } else if (pricingRunway && pricingRunway.getBoundingClientRect().top <= probeY && pricingRunway.getBoundingClientRect().bottom >= probeY) {
      activeTheme = 'paper';
    } else if (lettersRunway && lettersRunway.getBoundingClientRect().top <= probeY && lettersRunway.getBoundingClientRect().bottom >= probeY) {
      if (isMobile) {
        activeTheme = 'paper';
      } else {
        const portalT = clamp((y - capsStart) / Math.max(1, vh * 0.56), 0, 1);
        activeTheme = portalT >= 0.42 ? 'paper' : 'carbon';
      }
    } else if (flightRunway && flightRunway.getBoundingClientRect().top <= probeY && flightRunway.getBoundingClientRect().bottom >= probeY) {
      activeTheme = 'carbon';
    } else if (heroSection) {
      activeTheme = 'paper';
    }

    if (navShell.dataset.navTheme !== activeTheme) {
      navShell.dataset.navTheme = activeTheme;
      setVisorUse(navVisorUse, 'happy', activeTheme === 'carbon');
    }
  }

  function updateScrollScene(y = window.scrollY) {
    updateNavPolarity(y);

    const vw = window.innerWidth || 1440;
    const vh = window.innerHeight || 900;

    if (reducedMotion) {
      if (visorSection && ledDots.length) {
        const vr = visorSection.getBoundingClientRect();
        const vp = clamp((vh * 0.8 - vr.top) / Math.max(1, vr.height), 0, 1);
        const litCount = clamp(Math.round(1 + vp * (ledDots.length - 1)), 1, ledDots.length);
        ledDots.forEach((dot, idx) => {
          dot.classList.toggle('is-lit', idx < litCount);
          dot.classList.toggle('is-head', idx === litCount - 1);
        });
      }
      return;
    }

    const isMobile = vw <= 960;
    const isNarrow = vw <= 640;

    // ---------------------------------------------------------
    // CH 1: Cutout Hero (counter-translating marquee + parallax)
    // ---------------------------------------------------------
    if (heroSection) {
      const hr = heroSection.getBoundingClientRect();
      const hp = clamp(-hr.top / Math.max(1, hr.height), 0, 1.1);
      const travelX = isMobile ? 76 : 220;

      heroRows.forEach((row) => {
        const dir = Number(row.dataset.heroRow || 1);
        const shift = hp * travelX * dir;
        row.style.transform = `translate3d(${shift.toFixed(1)}px, 0, 0)`;
      });

      heroCutouts.forEach((fig) => {
        const dir = Number(fig.dataset.heroCutout || 1);
        const baseRot = dir < 0 ? -5 : 4.5;
        const shiftY = hp * (isMobile ? 28 : 64) * dir;
        const px = smoothPtrX * 8 * dir;
        const py = smoothPtrY * 6 * dir;
        fig.style.transform = `translate3d(${px.toFixed(1)}px, ${(shiftY + py).toFixed(1)}px, 0) rotate(${(baseRot + hp * 2 * dir).toFixed(2)}deg)`;
      });

      if (heroRibbon) {
        heroRibbon.style.strokeDashoffset = `${(hp * 260).toFixed(1)}`;
      }
    }

    // ---------------------------------------------------------
    // CH 1 -> CH 2: Continuous Travelling Visor + Split Display Rows
    // ---------------------------------------------------------
    const flightScaleStart = isNarrow ? 0.72 : 0.68;
    const flightScaleEnd = isNarrow ? 0.88 : 1.02;
    const flightAttachEnd = isMobile ? flightEnd : capsStart + vh * 0.04;
    const flightSpan = Math.max(1, (isMobile ? flightEnd : capsStart) - flightStart);
    const flashStartY = capsStart - vh * 0.16;

    if (continuousVisor) {
      if (y < flightStart) {
        const arrive = clamp(y / Math.max(1, flightStart), 0, 1);
        const ease = smootherstep(arrive);
        const bank = Math.sin(ease * Math.PI);
        const ptrWeight = 1 - ease;
        const bankArc = Math.min(110, vh * 0.13);

        visorTarget.cx = lerp(heroSlotX, flightCenterX, ease) + smoothPtrX * 14 * ptrWeight;
        visorTarget.cy = lerp(heroSlotDocY, flightRowY[0], ease) + bank * bankArc + smoothPtrY * 10 * ptrWeight;
        visorTarget.s = lerp(1, flightScaleStart, ease);
        visorTarget.rz = smoothPtrX * 5 * ptrWeight + bank * 5.5 + lerp(0, -3, ease);
        visorTarget.rx = -smoothPtrY * 6 * ptrWeight + bank * 4;
        visorTarget.ry = smoothPtrX * 8 * ptrWeight - bank * 10;
        visorTarget.cf = smootherstep(clamp((arrive - 0.36) / 0.44, 0, 1));
        visorTarget.badge = smootherstep(clamp((arrive - 0.72) / 0.28, 0, 1));
        visorTarget.op = 1;
      } else if (y <= flightAttachEnd) {
        const p = clamp((y - flightStart) / flightSpan, 0, 1.06);
        const fp = clamp(p / 0.86, 0, 1);
        const cy =
          fp <= 0.5
            ? lerp(flightRowY[0], flightRowY[1], smootherstep(fp * 2))
            : lerp(flightRowY[1], flightRowY[2], smootherstep((fp - 0.5) * 2));
        const breathe = Math.sin(fp * Math.PI * 2);
        const flashT = isMobile ? 0 : clamp((y - flashStartY) / Math.max(1, capsStart - flashStartY), 0, 1);
        const rigFade = isMobile ? 1 : 1 - smoothstep(0.05, 0.75, flashT);

        visorTarget.cx = flightCenterX;
        visorTarget.cy = cy;
        visorTarget.s = lerp(flightScaleStart, flightScaleEnd, fp) * lerp(1, 1.18, flashT);
        visorTarget.rz = lerp(-3, 2, fp);
        visorTarget.rx = breathe * 2.5;
        visorTarget.ry = breathe * 4.5;
        visorTarget.cf = 1;
        visorTarget.badge = rigFade;
        visorTarget.op = rigFade;
      } else {
        const releaseY = isMobile ? flightEnd : capsStart;
        visorTarget.cx = flightCenterX;
        visorTarget.cy = flightRowY[2] - (y - releaseY);
        visorTarget.s = flightScaleEnd;
        visorTarget.rz = 2;
        visorTarget.rx = 0;
        visorTarget.ry = 0;
        visorTarget.cf = 1;
        visorTarget.badge = isMobile ? 1 : 0;
        visorTarget.op = isMobile ? 1 : 0;
      }
    }

    if (flightRunway) {
      const arrive = clamp(y / Math.max(1, flightStart), 0, 1);
      const span = Math.max(1, (isMobile ? flightEnd : capsStart) - flightStart);
      const p = clamp((y - flightStart) / span, 0, 1);

      // Morph Visor moods across 3 flight beats (0 -> 0.86)
      let beat = 0;
      let stepLabel = '01 / 03 · READING ODO';
      let badgeLabel = 'GEMMA 3 1B · LOCAL';
      let moodKey = 'thinking';
      if (p >= 0.30 && p < 0.66) {
        beat = 1;
        moodKey = 'concerned';
        stepLabel = '02 / 03 · CHECKING PMS';
        badgeLabel = 'ZERO CLOUD · 0 BARS';
      } else if (p >= 0.66) {
        beat = 2;
        moodKey = 'happy';
        stepLabel = '03 / 03 · READY TO CONFIRM';
        badgeLabel = 'ONE TAP · SAVED';
      }

      setVisorUse(flightVisorUse, moodKey, true);
      setVisorUse(rigDarkUse, moodKey, true);
      if (flightStep) flightStep.textContent = stepLabel;
      flightBadges.forEach((b) => {
        if (b.textContent !== badgeLabel) b.textContent = badgeLabel;
      });
      flightDots.forEach((d, idx) => d.classList.toggle('is-active', idx === beat));

      // Split each display row physically apart left & right symmetrically around the center spine
      const maxSplit = isNarrow ? Math.min(vw * 0.135, 52) : isMobile ? Math.min(vw * 0.13, 96) : Math.min(vw * 0.13, 185);
      const rowCenters = [0.02, 0.43, 0.84];

      flightRows.forEach((row, idx) => {
        let proximity = 0;
        if (y < flightStart) {
          if (idx === 0) {
            proximity = lerp(0.28, 1.0, smootherstep(clamp((arrive - 0.5) / 0.5, 0, 1)));
          }
        } else {
          let dist = Math.abs(p - rowCenters[idx]);
          if (idx === 0 && p <= rowCenters[0]) dist = 0;
          if (idx === 2 && p >= rowCenters[2]) dist = 0;
          proximity = clamp(1 - dist / 0.40, 0, 1);
        }
        const eased = smootherstep(proximity);
        const splitPx = eased * maxSplit;
        const left = row.querySelector('.flight-half--left');
        const right = row.querySelector('.flight-half--right');
        if (left) left.style.transform = `translate3d(${(-splitPx).toFixed(1)}px, 0, 0)`;
        if (right) right.style.transform = `translate3d(${splitPx.toFixed(1)}px, 0, 0)`;
        row.classList.toggle('is-lit', proximity > 0.36);
      });

      // Visor Face -> Pure Warm Paper Circle Flash (hands off cleanly into #capabilities clip-path circle)
      if (!isMobile && flightFaceFlash) {
        const flashIn = clamp((y - flashStartY) / Math.max(1, capsStart - flashStartY), 0, 1);
        const handoffDone = clamp((y - capsStart) / Math.max(1, vh * 0.06), 0, 1);
        const showFlash = flashIn > 0.005 && handoffDone < 0.995;
        flightFaceFlash.style.display = showFlash ? 'block' : 'none';
        if (showFlash) {
          const targetDiameter = 112;
          const sc = lerp(0.25, targetDiameter / 72, smootherstep(flashIn));
          const alpha = smootherstep(clamp(flashIn / 0.3, 0, 1)) * (1 - handoffDone);
          flightFaceFlash.style.opacity = alpha.toFixed(3);
          flightFaceFlash.style.transform = `translate(-50%, -50%) scale(${sc.toFixed(3)})`;
        }
        const chromeFade = 1 - smoothstep(0.08, 0.9, flashIn);
        if (flightTopMeta) flightTopMeta.style.opacity = chromeFade.toFixed(3);
        if (flightFoot) flightFoot.style.opacity = chromeFade.toFixed(3);
        if (flightRowsWrap) flightRowsWrap.style.opacity = lerp(1, 0.16, flashIn).toFixed(3);
      } else {
        if (flightFaceFlash) flightFaceFlash.style.display = 'none';
        if (flightTopMeta) flightTopMeta.style.opacity = '1';
        if (flightFoot) flightFoot.style.opacity = '1';
        if (flightRowsWrap) flightRowsWrap.style.opacity = '1';
      }
    }

    // ---------------------------------------------------------
    // CH 3: Visor Capabilities (Revealed Inside Expanding Circle -> Holds Still While Covered)
    // ---------------------------------------------------------
    if (lettersRunway) {
      const lp = isMobile
        ? clamp((vh - lettersRunway.getBoundingClientRect().top) / (vh + lettersRunway.getBoundingClientRect().height), 0, 1)
        : sectionProgress(lettersRunway);

      if (lettersStage) {
        if (!isMobile) {
          const portalOriginY = flightRowY[2] || vh * 0.64;
          if (y < capsStart) {
            // Keep #capabilities clipped out cleanly before sticky alignment begins
            lettersStage.style.clipPath = `circle(0px at 50% ${portalOriginY.toFixed(1)}px)`;
          } else {
            const openT = clamp((y - capsStart) / Math.max(1, vh * 0.56), 0, 1);
            if (openT < 0.998) {
              const startR = 56;
              const endR = Math.hypot(vw, vh) * 1.12;
              const radius = lerp(startR, endR, smootherstep(openT));
              lettersStage.style.clipPath = `circle(${radius.toFixed(1)}px at 50% ${portalOriginY.toFixed(1)}px)`;
            } else {
              lettersStage.style.clipPath = 'none';
            }
          }
        } else {
          lettersStage.style.clipPath = 'none';
        }
      }

      // Finish letter squash & card fan in first 48% so #capabilities rests completely still while #visor covers it
      const settleP = isMobile ? lp : clamp(lp / 0.48, 0, 1);

      letterCols.forEach((col, i) => {
        const delay = i * 0.11;
        const t = clamp((settleP - delay) / 0.56, 0, 1);
        const bell = Math.sin(t * Math.PI);
        const sx = 1 + bell * (isMobile ? 0.08 : 0.18);
        const sy = 1 - bell * (isMobile ? 0.07 : 0.18);
        const ty = -bell * (isMobile ? 6 : 16);
        col.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
      });

      if (!isMobile) {
        const fanT = smootherstep(clamp((settleP - 0.05) / 0.82, 0, 1));
        const startX = [74, 24, -24, -74];
        const startY = [26, -10, 18, -12];
        const startRot = [-4.2, 3.2, -3.0, 4.2];
        capCards.forEach((card, i) => {
          const x = lerp(startX[i] || 0, 0, fanT);
          const yOff = lerp(startY[i] || 0, 0, fanT);
          const rot = lerp(startRot[i] || 0, 0, fanT);
          const sc = lerp(0.93, 1.0, fanT);
          card.style.transform = `translate3d(${x.toFixed(1)}px, ${yOff.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
        });
      } else {
        capCards.forEach((card, i) => {
          const t = smootherstep(clamp((settleP - (0.05 + i * 0.07)) / 0.4, 0, 1));
          card.style.transform = `translate3d(0, ${lerp(18, 0, t).toFixed(1)}px, 0)`;
        });
      }
    }

    // ---------------------------------------------------------
    // CH 4: Try Visor Live (Fixed LED Progress Rail + Top-Left -> Bottom-Right 3D Console Drift)
    // ---------------------------------------------------------
    if (visorSection) {
      const vr = visorSection.getBoundingClientRect();
      const isPinnedDesktop = !isMobile && vr.height > vh * 1.15;
      const vp = isPinnedDesktop
        ? sectionProgress(visorSection)
        : clamp((vh * 0.8 - vr.top) / Math.max(1, vr.height), 0, 1);

      const litCount = clamp(Math.round(1 + vp * (ledDots.length - 1)), 1, ledDots.length);
      if (ledRail) {
        ledRail.style.setProperty('--scroll-progress', vp.toFixed(3));
      }
      ledDots.forEach((dot, idx) => {
        const isLit = idx < litCount;
        dot.classList.toggle('is-lit', isLit);
        dot.classList.toggle('is-head', idx === litCount - 1);
      });

      if (visorBezel && !isMobile) {
        // Span full visible entry + pinned + exit lifecycle so the card starts and settles
        // off-screen with C² zero-velocity / zero-acceleration shoulders (no abrupt start/stop)
        const travel = Math.max(1, vr.height - vh);
        const entryPad = vh * 0.85;
        const exitPad = vh * 0.85;
        const fullP = clamp((-vr.top + entryPad) / Math.max(1, travel + entryPad + exitPad), 0, 1);
        const easeP = smootherstep(fullP);

        const startX = -Math.round(clamp(vw * 0.032, 24, 46));
        const endX = Math.round(clamp(vw * 0.038, 28, 54));
        const startY = -Math.round(clamp(vh * 0.026, 16, 26));
        const endY = Math.round(clamp(vh * 0.092, 48, 84));
        bezelTarget.tx = lerp(startX, endX, easeP);
        bezelTarget.ty = lerp(startY, endY, easeP);
        bezelTarget.ry = lerp(-14.5, 14.5, easeP) + smoothPtrX * 2.2;
        bezelTarget.rx = lerp(13, -13, easeP) - smoothPtrY * 1.6;
        bezelTarget.sx = lerp(-24, 24, easeP);
        bezelTarget.sy = lerp(34, 14, easeP);
        bezelTarget.active = true;
      } else if (visorBezel) {
        bezelTarget.tx = 0;
        bezelTarget.ty = lerp(14, 0, smootherstep(clamp((vp - 0.05) / 0.4, 0, 1)));
        bezelTarget.ry = 0;
        bezelTarget.rx = 0;
        bezelTarget.sx = 0;
        bezelTarget.sy = 24;
        bezelTarget.active = false;
      }
    }

    // ---------------------------------------------------------
    // CH 5: Pay Once. Ride Forever. (Uncovered Beneath #visor -> 3-Card Fan)
    // ---------------------------------------------------------
    if (pricingRunway) {
      if (!isMobile) {
        const pp = sectionProgress(pricingRunway);
        const spread = smoothstep(0.16, 0.86, pp);
        const startX = [20, 0, -20];
        const startY = [24, -8, 28];
        const startRot = [-3.0, 2.0, -2.2];

        priceCards.forEach((card, i) => {
          const x = lerp(startX[i] || 0, 0, spread);
          const yOff = lerp(startY[i] || 0, 0, spread);
          const rot = lerp(startRot[i] || 0, 0, spread);
          card.style.transform = `translate3d(${x.toFixed(1)}%, ${yOff.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
        });
      } else {
        const mp = sectionProgress(pricingRunway);
        priceCards.forEach((card, i) => {
          const t = smoothstep(0.05 + i * 0.1, 0.48 + i * 0.1, mp);
          card.style.transform = `translate3d(0, ${lerp(18, 0, t).toFixed(1)}px, 0)`;
        });
      }
    }

    // ---------------------------------------------------------
    // CH 6: Rider FAQ (Normal Scroll + Dual-Speed Vertical Parallax)
    // ---------------------------------------------------------
    if (faqSection) {
      const fqr = faqSection.getBoundingClientRect();
      const fp = clamp((vh - fqr.top) / Math.max(1, vh + fqr.height), 0, 1);
      if (faqLeft) {
        const ly = isMobile ? lerp(12, -4, fp) : lerp(32, -24, fp);
        faqLeft.style.transform = `translate3d(0, ${ly.toFixed(1)}px, 0)`;
      }
      if (faqList) {
        const ry = isMobile ? lerp(18, -4, fp) : lerp(56, -16, fp);
        faqList.style.transform = `translate3d(0, ${ry.toFixed(1)}px, 0)`;
      }
    }

    // ---------------------------------------------------------
    // CH 7: Signal Orange Curtain Footer
    // ---------------------------------------------------------
    if (footerCurtain) {
      const fr = footerCurtain.getBoundingClientRect();
      const fp = clamp((vh - fr.top) / Math.max(1, fr.height * 0.85), 0, 1);
      const radius = lerp(28, 0, fp);
      footerCurtain.style.borderRadius = `${radius.toFixed(1)}px ${radius.toFixed(1)}px 0 0`;

      if (footerMid) {
        footerMid.style.transform = `translate3d(0, ${lerp(24, 0, fp).toFixed(1)}px, 0)`;
      }
      if (footerWordmark) {
        footerWordmark.style.transform = `translate3d(0, ${lerp(34, 0, fp).toFixed(1)}px, 0)`;
      }
    }
  }

  /* ========================================================================
     5. Self-Stopping Damped rAF Loop + Immediate Snap on Jump / Resize
     ======================================================================== */
  let rafId = 0;
  let lastFrameTime = 0;
  let renderY = window.scrollY;
  let lastObservedY = window.scrollY;

  function snapImmediately() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    lastFrameTime = 0;
    renderY = window.scrollY;
    lastObservedY = renderY;
    smoothPtrX = ptrX;
    smoothPtrY = ptrY;
    updateScrollScene(renderY);
    if (continuousVisor) {
      Object.assign(visorPose, visorTarget);
      visorPose.initialized = true;
      applyVisorPose(visorPose);
    }
    if (visorBezel && !reducedMotion) {
      Object.assign(bezelPose, bezelTarget);
      bezelPose.initialized = true;
      applyBezelPose(bezelPose);
    }
  }

  function tick(now) {
    rafId = 0;
    const dt = lastFrameTime ? Math.min(0.05, (now - lastFrameTime) / 1000) : 1 / 60;
    lastFrameTime = now;

    const targetY = window.scrollY;
    const yAlpha = 1 - Math.exp(-28 * dt);
    const pAlpha = 1 - Math.exp(-24 * dt);
    const bezelAlpha = 1 - Math.exp(-11 * dt);
    const ptrAlpha = 1 - Math.exp(-16 * dt);

    renderY = Math.abs(targetY - renderY) < 0.25 ? targetY : lerp(renderY, targetY, yAlpha);
    smoothPtrX = Math.abs(ptrX - smoothPtrX) < 0.002 ? ptrX : lerp(smoothPtrX, ptrX, ptrAlpha);
    smoothPtrY = Math.abs(ptrY - smoothPtrY) < 0.002 ? ptrY : lerp(smoothPtrY, ptrY, ptrAlpha);

    updateScrollScene(renderY);

    let visorSettled = true;
    if (continuousVisor) {
      if (!visorPose.initialized) {
        Object.assign(visorPose, visorTarget);
        visorPose.initialized = true;
      } else {
        visorPose.cx = lerp(visorPose.cx, visorTarget.cx, pAlpha);
        visorPose.cy = lerp(visorPose.cy, visorTarget.cy, pAlpha);
        visorPose.s = lerp(visorPose.s, visorTarget.s, pAlpha);
        visorPose.rz = lerp(visorPose.rz, visorTarget.rz, pAlpha);
        visorPose.rx = lerp(visorPose.rx, visorTarget.rx, pAlpha);
        visorPose.ry = lerp(visorPose.ry, visorTarget.ry, pAlpha);
        visorPose.cf = lerp(visorPose.cf, visorTarget.cf, pAlpha);
        visorPose.badge = lerp(visorPose.badge, visorTarget.badge, pAlpha);
        visorPose.op = lerp(visorPose.op, visorTarget.op, pAlpha);
      }
      applyVisorPose(visorPose);

      visorSettled =
        Math.abs(visorPose.cx - visorTarget.cx) < 0.15 &&
        Math.abs(visorPose.cy - visorTarget.cy) < 0.15 &&
        Math.abs(visorPose.s - visorTarget.s) < 0.001 &&
        Math.abs(visorPose.rz - visorTarget.rz) < 0.05 &&
        Math.abs(visorPose.rx - visorTarget.rx) < 0.05 &&
        Math.abs(visorPose.ry - visorTarget.ry) < 0.05 &&
        Math.abs(visorPose.cf - visorTarget.cf) < 0.004 &&
        Math.abs(visorPose.badge - visorTarget.badge) < 0.004 &&
        Math.abs(visorPose.op - visorTarget.op) < 0.004;
    }

    let bezelSettled = true;
    if (visorBezel) {
      if (!bezelPose.initialized || bezelPose.active !== bezelTarget.active) {
        Object.assign(bezelPose, bezelTarget);
        bezelPose.initialized = true;
      } else {
        bezelPose.tx = lerp(bezelPose.tx, bezelTarget.tx, bezelAlpha);
        bezelPose.ty = lerp(bezelPose.ty, bezelTarget.ty, bezelAlpha);
        bezelPose.ry = lerp(bezelPose.ry, bezelTarget.ry, bezelAlpha);
        bezelPose.rx = lerp(bezelPose.rx, bezelTarget.rx, bezelAlpha);
        bezelPose.sx = lerp(bezelPose.sx, bezelTarget.sx, bezelAlpha);
        bezelPose.sy = lerp(bezelPose.sy, bezelTarget.sy, bezelAlpha);
      }
      applyBezelPose(bezelPose);

      bezelSettled =
        Math.abs(bezelPose.tx - bezelTarget.tx) < 0.08 &&
        Math.abs(bezelPose.ty - bezelTarget.ty) < 0.08 &&
        Math.abs(bezelPose.ry - bezelTarget.ry) < 0.04 &&
        Math.abs(bezelPose.rx - bezelTarget.rx) < 0.04 &&
        Math.abs(bezelPose.sx - bezelTarget.sx) < 0.1 &&
        Math.abs(bezelPose.sy - bezelTarget.sy) < 0.1;
    }

    const ptrSettled = Math.abs(ptrX - smoothPtrX) < 0.002 && Math.abs(ptrY - smoothPtrY) < 0.002;
    const scrollSettled = Math.abs(targetY - renderY) < 0.25;

    if (!scrollSettled || !visorSettled || !bezelSettled || !ptrSettled) {
      rafId = requestAnimationFrame(tick);
    } else {
      renderY = targetY;
      smoothPtrX = ptrX;
      smoothPtrY = ptrY;
      updateScrollScene(renderY);
      if (continuousVisor) {
        Object.assign(visorPose, visorTarget);
        applyVisorPose(visorPose);
      }
      if (visorBezel) {
        Object.assign(bezelPose, bezelTarget);
        applyBezelPose(bezelPose);
      }
      lastFrameTime = 0;
    }
  }

  function scheduleTick() {
    if (!reducedMotion && !rafId) {
      rafId = requestAnimationFrame(tick);
    }
  }

  if (!reducedMotion && finePointer) {
    window.addEventListener(
      'pointermove',
      (e) => {
        ptrX = (e.clientX / window.innerWidth - 0.5) * 2;
        ptrY = (e.clientY / window.innerHeight - 0.5) * 2;
        scheduleTick();
      },
      { passive: true }
    );
  }

  // Immediate snap on large programmatic scrollTo jumps (e.g., anchor jump or Playwright audit),
  // damped smooth chase on incremental Lenis / wheel / touch frames.
  window.addEventListener(
    'scroll',
    () => {
      const y = window.scrollY;
      const jump = Math.abs(y - lastObservedY);
      lastObservedY = y;
      if (reducedMotion) {
        updateScrollScene(y);
      } else if (jump > 260 && (!lenis || !lenis.isScrolling)) {
        snapImmediately();
      } else {
        scheduleTick();
      }
    },
    { passive: true }
  );

  if (lenis) {
    lenis.on('scroll', () => {
      scheduleTick();
    });
  }

  window.addEventListener(
    'resize',
    () => {
      measureVisorFlight();
    },
    { passive: true }
  );

  if (typeof ResizeObserver === 'function') {
    const ro = new ResizeObserver(() => measureVisorFlight());
    if (heroSection) ro.observe(heroSection);
    if (flightRunway) ro.observe(flightRunway);
    if (lettersRunway) ro.observe(lettersRunway);
  }

  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      measureVisorFlight();
    });
  }

  renderBike();
  setMood('neutral');
  measureVisorFlight();
  snapImmediately();
})();
