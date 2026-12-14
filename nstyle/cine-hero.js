/**
 * cine-hero.js — cinematic scroll hero driven by a preloaded frame sequence.
 *
 * Instead of seeking a <video>, the hero paints pre-extracted WebP frames onto a
 * <canvas> according to scroll position. Frames stream in gradually in the
 * background (coarse pass first, then the gaps nearest to the viewer), so the
 * page is usable instantly and scrubbing stays light and smooth. Between two
 * loaded frames the canvas cross-blends, which hides the lower frame rate.
 *
 * Markup contract (see the [data-cine] section in index.html):
 *   data-frame-dir, data-frame-count, data-duration   -> the frame sequence
 *   --cine-scrub, --cine-hold (inline CSS vars)        -> scroll length in screens
 *   [data-band][data-start][data-end]                  -> caption bands (progress 0..1)
 *   [data-cine-final]                                  -> block revealed at the final second
 *
 * Frames come from tools/extract_frames.py.
 */
(() => {
  'use strict';

  /* ---------- Constants ---------- */
  const LOG_PREFIX = '[cine-hero]';
  const FRAME_FILE_DIGITS = 4;
  const FRAME_FILE_PREFIX = 'f';
  const FRAME_FILE_EXTENSION = 'webp';

  /** The button and name block appear as the footage reaches its final second. */
  const REVEAL_START_SECOND = 17.5;
  const REVEAL_FULL_SECOND = 18;
  const FINAL_VISIBLE_THRESHOLD = 0.01;
  const FINAL_LIVE_THRESHOLD = 0.6;

  const SMOOTHING_PER_FRAME = 0.16;
  const REFERENCE_FRAME_MS = 1000 / 60;
  const MAX_FRAME_DELTA_MS = 100;
  const SETTLE_EPSILON = 0.0005;

  const MAX_DEVICE_PIXEL_RATIO = 1.5;
  const MAX_CANVAS_WIDTH = 1600;
  const COVER_ANCHOR_Y = 0.3;
  const BLEND_LEVELS = 32;
  const BLEND_MIN_ALPHA = 0.03;

  const LOAD_CONCURRENCY = 6;
  const FULL_FRAME_STRIDE = 1;
  const LITE_FRAME_STRIDE = 2;
  const COARSE_PASS_STRIDE = 12;
  const BACKWARD_LOAD_PENALTY = 4;
  const LOAD_BAR_STEP = 0.02;
  const NARROW_SCREEN_QUERY = '(max-width: 720px)';
  const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

  const CAPTION_EDGE_RAMP = 0.025;
  const CAPTION_ASSEMBLY_RAMP = 0.03;
  const WORD_STAGGER_SPREAD = 0.5;
  const OPACITY_STEP = 0.005;
  const ASSEMBLY_STEP = 0.008;
  const CUE_FADE_END_PROGRESS = 0.025;
  const INTRO_DURATION_MS = 900;
  const LANGUAGE_APPLIED_EVENT = 'app:language-applied';

  /* ---------- Pure helpers (unit-tested) ---------- */

  /**
   * Limits a number to a range.
   * @param {number} value Number to limit.
   * @param {number} min Lower bound.
   * @param {number} max Upper bound.
   * @returns {number} The limited number.
   */
  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  /**
   * Smooth 0..1 ramp between two edges.
   * @param {number} value Current value.
   * @param {number} edge0 Value where the ramp starts.
   * @param {number} edge1 Value where the ramp ends.
   * @returns {number} Eased progress between 0 and 1.
   */
  function smoothstep(value, edge0, edge1) {
    if (edge1 === edge0) return value >= edge1 ? 1 : 0;
    const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  /**
   * Converts scrolled pixels into hero progress.
   * @param {number} scrolledPx Pixels scrolled past the top of the hero.
   * @param {number} scrubDistancePx Pixels of scroll that map to the whole footage.
   * @returns {number} Progress from 0 (first frame) to 1 (last frame).
   * @example scrubProgress(400, 800); // 0.5
   */
  function scrubProgress(scrolledPx, scrubDistancePx) {
    if (!(scrubDistancePx > 0)) return 0;
    return clamp(scrolledPx / scrubDistancePx, 0, 1);
  }

  /**
   * Maps progress to a (fractional) frame index.
   * @param {number} progress Hero progress 0..1.
   * @param {number} frameCount Total frames in the sequence.
   * @returns {number} Fractional zero-based frame index.
   */
  function frameIndexForProgress(progress, frameCount) {
    return clamp(progress, 0, 1) * Math.max(0, frameCount - 1);
  }

  /**
   * Builds the URL of a frame file.
   * @param {string} directory Folder holding the frames (with trailing slash).
   * @param {number} index Zero-based frame index.
   * @returns {string} URL such as "frames/f0001.webp" for index 0.
   */
  function buildFrameUrl(directory, index) {
    const number = String(index + 1).padStart(FRAME_FILE_DIGITS, '0');
    return `${directory}${FRAME_FILE_PREFIX}${number}.${FRAME_FILE_EXTENSION}`;
  }

  /**
   * Finds the loaded frames around a position so the canvas can cross-blend them.
   * @param {boolean[]} isLoaded Per-frame loaded flags.
   * @param {number} position Fractional frame index.
   * @returns {{lower:number, upper:number, blend:number}|null} Neighbours and the
   *   blend amount of the upper frame, or null when nothing is loaded yet.
   */
  function findLoadedNeighbors(isLoaded, position) {
    const maxIndex = isLoaded.length - 1;
    const safePosition = clamp(position, 0, Math.max(0, maxIndex));
    let lower = -1;
    for (let index = Math.floor(safePosition); index >= 0; index -= 1) {
      if (isLoaded[index]) { lower = index; break; }
    }
    let upper = -1;
    for (let index = Math.ceil(safePosition); index <= maxIndex; index += 1) {
      if (isLoaded[index]) { upper = index; break; }
    }
    if (lower < 0 && upper < 0) return null;
    if (lower < 0) lower = upper;
    if (upper < 0) upper = lower;
    const blend = upper === lower ? 0 : clamp((safePosition - lower) / (upper - lower), 0, 1);
    return { lower, upper, blend };
  }

  /**
   * Tells whether a frame belongs to the sampled set for a stride.
   * The last frame is always wanted: it is the page's resting composition.
   * @param {number} index Zero-based frame index.
   * @param {number} stride Keep every Nth frame.
   * @param {number} lastIndex Index of the final frame.
   * @returns {boolean} True when the frame should be loaded.
   */
  function isWantedFrame(index, stride, lastIndex) {
    return index % stride === 0 || index === lastIndex;
  }

  /**
   * Picks the next frame to download: a coarse skeleton first, then the gaps
   * closest to where the visitor is (slightly preferring frames ahead).
   * @param {{claimed:boolean[], targetIndex:number, stride:number, coarseStride:number}} options
   *   `claimed` marks frames already requested (loaded, loading, or failed).
   * @returns {number} Frame index to load, or -1 when everything wanted is claimed.
   */
  function nextFrameToLoad({ claimed, targetIndex, stride, coarseStride }) {
    const lastIndex = claimed.length - 1;
    const isCoarse = (index) =>
      isWantedFrame(index, stride, lastIndex) && isWantedFrame(index, coarseStride, lastIndex);
    const isWanted = (index) => isWantedFrame(index, stride, lastIndex);

    const coarsePick = nearestUnclaimed(claimed, targetIndex, isCoarse);
    return coarsePick >= 0 ? coarsePick : nearestUnclaimed(claimed, targetIndex, isWanted);
  }

  /**
   * Nearest unclaimed frame to a target that satisfies a predicate.
   * @param {boolean[]} claimed Per-frame claimed flags.
   * @param {number} targetIndex Where the visitor is.
   * @param {(index:number)=>boolean} predicate Eligibility test.
   * @returns {number} Index, or -1 when none qualifies.
   */
  function nearestUnclaimed(claimed, targetIndex, predicate) {
    let best = -1;
    let bestDistance = Infinity;
    for (let index = 0; index < claimed.length; index += 1) {
      if (claimed[index] || !predicate(index)) continue;
      const penalty = index < targetIndex ? BACKWARD_LOAD_PENALTY : 0;
      const distance = Math.abs(index - targetIndex) + penalty;
      if (distance < bestDistance) { best = index; bestDistance = distance; }
    }
    return best;
  }

  /**
   * How far the final block (gallery button) is revealed.
   * @param {number} progress Hero progress 0..1.
   * @param {number} durationSeconds Footage length in seconds.
   * @returns {number} 0 before second 17.5, 1 at second 18.
   */
  function revealAmount(progress, durationSeconds) {
    return smoothstep(progress, REVEAL_START_SECOND / durationSeconds, REVEAL_FULL_SECOND / durationSeconds);
  }

  /**
   * Opacity and text-assembly progress for one caption band.
   * @param {number} progress Hero progress 0..1.
   * @param {{start:number, end:number, ramp?:number, holdStart?:boolean}} band Band range.
   * @returns {{opacity:number, assembly:number}} Opacity 0..1 and assembly 0..1.
   */
  function captionState(progress, band) {
    const length = band.end - band.start;
    const edge = Math.min(CAPTION_EDGE_RAMP, length / 3);
    const fadeIn = band.holdStart ? 1 : smoothstep(progress, band.start, band.start + edge);
    const fadeOut = 1 - smoothstep(progress, band.end - edge, band.end);
    const ramp = band.ramp ?? Math.min(CAPTION_ASSEMBLY_RAMP, length * 0.35);
    return { opacity: fadeIn * fadeOut, assembly: clamp((progress - band.start) / ramp, 0, 1) };
  }

  /**
   * Frame-rate independent easing toward a target.
   * @param {number} current Displayed value.
   * @param {number} target Value to ease toward.
   * @param {number} deltaMs Milliseconds since the previous frame.
   * @returns {number} New displayed value (snapped once converged).
   */
  function easeToward(current, target, deltaMs) {
    const next = current + (target - current) * (1 - Math.pow(1 - SMOOTHING_PER_FRAME, deltaMs / REFERENCE_FRAME_MS));
    return Math.abs(target - next) < SETTLE_EPSILON ? target : next;
  }

  /**
   * Source rectangle that makes an image cover a destination, cropping the overflow.
   * @param {number} sourceWidth Image width.
   * @param {number} sourceHeight Image height.
   * @param {number} destWidth Canvas width.
   * @param {number} destHeight Canvas height.
   * @param {number} anchorY 0 keeps the top edge, 1 the bottom edge when cropping vertically.
   * @returns {{sx:number, sy:number, sw:number, sh:number}} drawImage source rectangle.
   */
  function coverRect(sourceWidth, sourceHeight, destWidth, destHeight, anchorY) {
    const sourceRatio = sourceWidth / sourceHeight;
    const destRatio = destWidth / destHeight;
    if (sourceRatio > destRatio) {
      const sw = sourceHeight * destRatio;
      return { sx: (sourceWidth - sw) / 2, sy: 0, sw, sh: sourceHeight };
    }
    const sh = sourceWidth / destRatio;
    return { sx: 0, sy: (sourceHeight - sh) * clamp(anchorY, 0, 1), sw: sourceWidth, sh };
  }

  /**
   * Chooses how many frames to download.
   * @param {{isLite:boolean, isNarrow:boolean}} device Device hints.
   * @returns {number} 2 on weak or narrow devices (half the bytes), otherwise 1.
   */
  function chooseFrameStride({ isLite, isNarrow }) {
    return isLite || isNarrow ? LITE_FRAME_STRIDE : FULL_FRAME_STRIDE;
  }

  /**
   * Decides whether to skip the scrub and show the composed final frame.
   * @param {{reducedMotion:boolean, saveData:boolean}} preferences Visitor preferences.
   * @returns {boolean} True for the static hero.
   */
  function shouldUseStaticHero({ reducedMotion, saveData }) {
    return Boolean(reducedMotion || saveData);
  }

  /* ---------- DOM setup ---------- */

  /**
   * Reads and validates the hero configuration from the markup.
   * @param {HTMLElement} root The [data-cine] section.
   * @returns {{frameDir:string, frameCount:number, durationSeconds:number, scrubScreens:number}}
   * @throws {Error} When a data attribute or CSS variable is missing or invalid.
   */
  function readConfig(root) {
    const frameCount = Number.parseInt(root.dataset.frameCount ?? '', 10);
    const durationSeconds = Number.parseFloat(root.dataset.duration ?? '');
    const scrubScreens = Number.parseFloat(getComputedStyle(root).getPropertyValue('--cine-scrub'));
    const isValid = [frameCount, durationSeconds, scrubScreens].every(Number.isFinite) && frameCount >= 2;
    if (!isValid) throw new Error('Invalid data-frame-count, data-duration or --cine-scrub on [data-cine].');
    return { frameDir: root.dataset.frameDir ?? 'frames/', frameCount, durationSeconds, scrubScreens };
  }

  /**
   * Collects the elements the controller drives.
   * @param {HTMLElement} root The [data-cine] section.
   * @returns {Record<string, any>} Element references.
   * @throws {Error} When a required element is missing.
   */
  function queryElements(root) {
    const elements = {
      stage: root.querySelector('[data-cine-stage]'),
      canvas: root.querySelector('[data-cine-canvas]'),
      poster: root.querySelector('[data-cine-poster]'),
      finalBlock: root.querySelector('[data-cine-final]'),
      loadBar: root.querySelector('[data-cine-load]'),
      cue: root.querySelector('[data-cine-cue]'),
      gallery: root.querySelector('[data-cine-gallery]'),
      captions: Array.from(root.querySelectorAll('[data-band]')),
    };
    if (!elements.stage || !elements.canvas || !elements.finalBlock) {
      throw new Error('Missing [data-cine-stage], [data-cine-canvas] or [data-cine-final].');
    }
    return elements;
  }

  /**
   * Splits a heading into word spans (never letters: Arabic letters must stay joined).
   * @param {HTMLElement} element Heading to split.
   * @returns {void}
   */
  function splitIntoWords(element) {
    const text = (element.textContent ?? '').trim().replace(/\s+/g, ' ');
    if (!text) return;
    const words = text.split(' ');
    const fragment = document.createDocumentFragment();
    words.forEach((word, index) => {
      const span = document.createElement('span');
      span.className = 'w';
      span.setAttribute('aria-hidden', 'true');
      span.style.setProperty('--th', ((index / words.length) * WORD_STAGGER_SPREAD).toFixed(3));
      span.textContent = word;
      if (element.hasAttribute('data-em-last') && index === words.length - 1) span.classList.add('em');
      fragment.append(span, ' ');
    });
    element.setAttribute('aria-label', text);
    element.replaceChildren(fragment);
  }

  /**
   * Reads the caption band ranges from the markup.
   * @param {HTMLElement[]} captions Caption elements.
   * @returns {{start:number, end:number, ramp?:number, holdStart:boolean, intro:boolean}[]}
   */
  function readBands(captions) {
    return captions.map((element) => ({
      start: Number.parseFloat(element.dataset.start ?? '0'),
      end: Number.parseFloat(element.dataset.end ?? '1'),
      ramp: element.dataset.ramp ? Number.parseFloat(element.dataset.ramp) : undefined,
      holdStart: element.hasAttribute('data-hold-start'),
      intro: element.hasAttribute('data-intro'),
    }));
  }

  /* ---------- Controller ---------- */

  /**
   * Wires the hero: frame loading, canvas painting, scroll easing and overlays.
   * @param {HTMLElement} root The [data-cine] section.
   * @returns {void}
   */
  function createController(root) {
    const config = readConfig(root);
    const { stage, canvas, poster, finalBlock, loadBar, cue, gallery, captions } = queryElements(root);
    const bands = readBands(captions);
    const lastIndex = config.frameCount - 1;
    const reducedMotionQuery = window.matchMedia(REDUCED_MOTION_QUERY);
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) throw new Error('Canvas 2D is not available.');
    context.imageSmoothingQuality = 'high';

    const state = {
      mode: 'none', target: 0, shown: 0, rafId: null, lastTick: 0, introStart: 0, heroVisible: true,
      images: new Array(config.frameCount), loaded: new Array(config.frameCount).fill(false),
      claimed: new Array(config.frameCount).fill(false), inFlight: 0, loadedCount: 0,
      stride: chooseFrameStride({
        isLite: document.documentElement.dataset.perf === 'lite',
        isNarrow: window.matchMedia(NARROW_SCREEN_QUERY).matches,
      }),
      lastDrawKey: '', hasDrawn: false, loadStep: -1, finalValue: -1, cueValue: -1,
      captionCache: bands.map(() => ({ opacity: -1, assembly: -1 })),
    };

    /** Frames this device will download in total, for the progress bar. */
    const expectedFrames = () => {
      let count = 0;
      for (let index = 0; index <= lastIndex; index += 1) if (isWantedFrame(index, state.stride, lastIndex)) count += 1;
      return count;
    };

    /* --- Loading --- */

    /** Keeps up to LOAD_CONCURRENCY downloads in flight, nearest-first. */
    function pumpLoader() {
      while (state.inFlight < LOAD_CONCURRENCY) {
        const targetIndex = Math.round(frameIndexForProgress(state.target, config.frameCount));
        const index = nextFrameToLoad({
          claimed: state.claimed, targetIndex, stride: state.stride, coarseStride: COARSE_PASS_STRIDE,
        });
        if (index < 0) return;
        loadFrame(index);
      }
    }

    /** Downloads one frame; failures are logged and never retried in a loop. */
    function loadFrame(index) {
      state.claimed[index] = true;
      state.inFlight += 1;
      const image = new Image();
      image.decoding = 'async';
      image.onload = () => finishFrame(index, image);
      image.onerror = () => {
        state.inFlight -= 1;
        console.warn(`${LOG_PREFIX} Could not load frame ${index + 1}.`);
        pumpLoader();
      };
      image.src = buildFrameUrl(config.frameDir, index);
    }

    /** Stores a finished frame and keeps the loader busy. */
    function finishFrame(index, image) {
      state.images[index] = image;
      state.loaded[index] = true;
      state.loadedCount += 1;
      state.inFlight -= 1;
      updateLoadBar();
      render();
      pumpLoader();
    }

    /** Fills the thin progress line, writing only when it moves a visible step. */
    function updateLoadBar() {
      if (!loadBar) return;
      const fraction = Math.min(1, state.loadedCount / expectedFrames());
      const step = Math.floor(fraction / LOAD_BAR_STEP);
      if (step === state.loadStep && fraction < 1) return;
      state.loadStep = step;
      loadBar.style.setProperty('--load', fraction.toFixed(3));
      loadBar.classList.toggle('is-done', fraction >= 1);
    }

    /* --- Painting --- */

    /** Draws one frame covering the canvas at the given opacity. */
    function paintFrame(image, alpha) {
      const rect = coverRect(image.naturalWidth, image.naturalHeight, canvas.width, canvas.height, COVER_ANCHOR_Y);
      context.globalAlpha = alpha;
      context.drawImage(image, rect.sx, rect.sy, rect.sw, rect.sh, 0, 0, canvas.width, canvas.height);
    }

    /** Paints the current position, blending two neighbours, skipping identical repaints. */
    function render() {
      const position = frameIndexForProgress(state.shown, config.frameCount);
      const near = findLoadedNeighbors(state.loaded, position);
      if (!near || canvas.width === 0) return;
      const key = `${near.lower}:${near.upper}:${Math.round(near.blend * BLEND_LEVELS)}:${canvas.width}`;
      if (key === state.lastDrawKey) return;
      state.lastDrawKey = key;
      paintFrame(state.images[near.lower], 1);
      if (near.upper !== near.lower && near.blend > BLEND_MIN_ALPHA) paintFrame(state.images[near.upper], near.blend);
      context.globalAlpha = 1;
      if (!state.hasDrawn) {
        state.hasDrawn = true;
        root.classList.add('is-ready');
      }
    }

    /** Sizes the canvas bitmap to its CSS box (capped) and repaints. */
    function resizeCanvas() {
      const box = canvas.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) return;
      const ratio = Math.min(window.devicePixelRatio || 1, MAX_DEVICE_PIXEL_RATIO);
      const scale = Math.min(ratio, MAX_CANVAS_WIDTH / box.width);
      canvas.width = Math.round(box.width * scale);
      canvas.height = Math.round(box.height * scale);
      state.lastDrawKey = '';
      render();
    }

    /* --- Overlays (written only when a value actually changes) --- */

    /** True when a value moved enough, or just reached an end of its range. */
    function hasChanged(next, cached, step) {
      if (next === cached) return false;
      return Math.abs(next - cached) >= step || next === 0 || next === 1;
    }

    /** Eased 0..1 assembly of the first caption right after load. */
    function introAssembly(now) {
      if (!state.introStart) return 1;
      const t = clamp((now - state.introStart) / INTRO_DURATION_MS, 0, 1);
      return t * t * (3 - 2 * t);
    }

    /** Updates one caption's opacity and assembly. */
    function applyCaption(index, progress, now) {
      const band = bands[index];
      const element = captions[index];
      const cache = state.captionCache[index];
      const result = captionState(progress, band);
      const assembly = band.intro ? Math.max(result.assembly, introAssembly(now)) : result.assembly;
      if (hasChanged(result.opacity, cache.opacity, OPACITY_STEP)) {
        cache.opacity = result.opacity;
        element.style.opacity = result.opacity.toFixed(3);
        element.classList.toggle('is-off', result.opacity < 0.01);
      }
      if (hasChanged(assembly, cache.assembly, ASSEMBLY_STEP)) {
        cache.assembly = assembly;
        element.style.setProperty('--k', assembly.toFixed(3));
      }
    }

    /** Reveals the final block (name, button) as the footage reaches second 18. */
    function applyFinal(value) {
      if (!hasChanged(value, state.finalValue, 0.01)) return;
      state.finalValue = value;
      finalBlock.style.setProperty('--final', value.toFixed(3));
      root.style.setProperty('--final', value.toFixed(3));
      finalBlock.classList.toggle('is-visible', value > FINAL_VISIBLE_THRESHOLD);
      finalBlock.classList.toggle('is-live', value >= FINAL_LIVE_THRESHOLD);
    }

    /** Fades the scroll cue out as soon as the visitor starts. */
    function applyCue(progress) {
      if (!cue) return;
      const opacity = 1 - smoothstep(progress, 0, CUE_FADE_END_PROGRESS);
      if (!hasChanged(opacity, state.cueValue, OPACITY_STEP)) return;
      state.cueValue = opacity;
      cue.style.opacity = opacity.toFixed(3);
    }

    /** Applies every scroll-driven overlay for a progress value. */
    function updateOverlays(progress, now) {
      for (let index = 0; index < captions.length; index += 1) applyCaption(index, progress, now);
      applyFinal(revealAmount(progress, config.durationSeconds));
      applyCue(progress);
    }

    /* --- Scroll loop (rests when converged or off-screen) --- */

    /** Hero progress from the section's position in the page. */
    function currentProgress() {
      const top = root.getBoundingClientRect().top;
      return scrubProgress(-top, stage.offsetHeight * config.scrubScreens);
    }

    /** One animation frame: ease, paint, update overlays, rest when done. */
    function tick(now) {
      const delta = Math.min(MAX_FRAME_DELTA_MS, now - (state.lastTick || now));
      state.lastTick = now;
      state.shown = easeToward(state.shown, state.target, delta);
      const introRunning = state.introStart > 0 && now - state.introStart < INTRO_DURATION_MS;
      if (state.shown === state.target && !introRunning) {
        state.rafId = null;
        state.lastTick = 0;
      } else {
        state.rafId = requestAnimationFrame(tick);
      }
      render();
      updateOverlays(state.shown, now);
    }

    /** Starts the loop if it is resting and the hero is on screen. */
    function ensureLoop() {
      if (state.rafId === null && state.heroVisible && state.mode === 'scrub') {
        state.rafId = requestAnimationFrame(tick);
      }
    }

    /** Scroll handler: only records the new target, the loop does the work. */
    function onScroll() {
      const next = currentProgress();
      if (next === state.target) return;
      state.target = next;
      ensureLoop();
      pumpLoader();
    }

    /* --- Modes --- */

    /** Forgets cached overlay values so the next update rewrites everything. */
    function resetCaches() {
      state.finalValue = -1;
      state.cueValue = -1;
      state.captionCache.forEach((cache) => { cache.opacity = -1; cache.assembly = -1; });
      state.lastDrawKey = '';
    }

    /** Scrub mode: scroll drives the frames. */
    function enterScrubMode() {
      if (state.mode === 'scrub') return;
      state.mode = 'scrub';
      root.classList.remove('is-static');
      root.classList.add('is-scrub');
      state.claimed = state.loaded.slice();
      state.target = currentProgress();
      state.shown = state.target;
      state.introStart = performance.now();
      window.addEventListener('scroll', onScroll, { passive: true });
      resetCaches();
      poster.src = buildFrameUrl(config.frameDir, 0);
      render();
      updateOverlays(state.shown, state.introStart);
      pumpLoader();
      ensureLoop();
    }

    /** Static mode: no scrub, only the composed final frame is downloaded. */
    function enterStaticMode() {
      if (state.mode === 'static') return;
      state.mode = 'static';
      window.removeEventListener('scroll', onScroll);
      if (state.rafId !== null) { cancelAnimationFrame(state.rafId); state.rafId = null; }
      root.classList.remove('is-scrub');
      root.classList.add('is-static');
      state.target = 1;
      state.shown = 1;
      state.claimed = new Array(config.frameCount).fill(true);
      state.claimed[lastIndex] = state.loaded[lastIndex];
      poster.src = buildFrameUrl(config.frameDir, lastIndex);
      resetCaches();
      applyFinal(1);
      applyCue(1);
      pumpLoader();
      render();
    }

    /** Picks scrub or static from the visitor's current preferences. */
    function applyMode() {
      const useStatic = shouldUseStaticHero({
        reducedMotion: reducedMotionQuery.matches,
        saveData: Boolean(navigator.connection && navigator.connection.saveData),
      });
      if (useStatic) enterStaticMode(); else enterScrubMode();
    }

    /** Jumps straight to the gallery (the hero is long, a smooth scroll would crawl). */
    function handleGalleryClick(event) {
      const target = gallery.hash ? document.querySelector(gallery.hash) : null;
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: 'instant', block: 'start' });
      history.replaceState(null, '', gallery.hash);
    }

    /** Splits every caption title into words (also after a language switch). */
    function splitCaptions() {
      root.querySelectorAll('.cap-title').forEach(splitIntoWords);
    }

    /** Attaches observers and listeners, then starts. */
    function start() {
      root.classList.add('cine-js');
      splitCaptions();
      document.addEventListener(LANGUAGE_APPLIED_EVENT, splitCaptions);
      new ResizeObserver(() => requestAnimationFrame(resizeCanvas)).observe(canvas);
      new IntersectionObserver((entries) => {
        state.heroVisible = entries.some((entry) => entry.isIntersecting);
        if (state.heroVisible) { onScroll(); ensureLoop(); }
      }).observe(root);
      reducedMotionQuery.addEventListener('change', applyMode);
      if (gallery) gallery.addEventListener('click', handleGalleryClick);
      resizeCanvas();
      applyMode();
    }

    start();
  }

  /** Entry point. */
  function init() {
    const root = document.querySelector('[data-cine]');
    if (!root) return;
    try {
      createController(root);
    } catch (error) {
      console.error(`${LOG_PREFIX} Hero disabled, showing the still image instead:`, error);
      root.classList.add('is-static');
    }
  }

  if (typeof document !== 'undefined') init();

  // Expose pure helpers for unit tests (Node); ignored in the browser.
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      clamp, smoothstep, scrubProgress, frameIndexForProgress, buildFrameUrl,
      findLoadedNeighbors, isWantedFrame, nextFrameToLoad, revealAmount, captionState,
      easeToward, coverRect, chooseFrameStride, shouldUseStaticHero,
      REVEAL_START_SECOND, REVEAL_FULL_SECOND,
    };
  }
})();
