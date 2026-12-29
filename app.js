/* ─────────────────────────────────────────
   BEANTIME — POUROVER TIMER
   app.js
───────────────────────────────────────── */

'use strict';

/* ─── CONSTANTS ─── */

const STORAGE_KEYS = {
  RECIPES: 'pourover_recipes',
  HISTORY: 'pourover_history',
  BEANS:   'pourover_beans',
};

// A step's `note` shows while pouring and its `waitNote` during draw down.
const DEFAULT_RECIPES = [
  {
    id: 'kasuya-46',
    name: 'Tetsu Kasuya 4:6',
    description: 'The classic 4:6 method — 40% water for flavor, 60% for strength',
    ratio: 15,
    builtin: true,
    steps: [
      { name: 'Bloom',       pct: 0.2,   pourSeconds: 15, waitSeconds: 30 },
      { name: 'Second pour', pct: 0.2,   pourSeconds: 15, waitSeconds: 30 },
      { name: 'Third pour',  pct: 0.2,   pourSeconds: 20, waitSeconds: 35 },
      { name: 'Fourth pour', pct: 0.2,   pourSeconds: 20, waitSeconds: 35 },
      { name: 'Final pour',  pct: 0.2,   pourSeconds: 20, waitSeconds: 40 },
    ],
  },
  {
    id: 'kasuya-sweet',
    name: '4:6 Sweet Profile',
    description: 'Adjusted 4:6 for a sweeter cup — smaller first pour, larger second',
    ratio: 15,
    builtin: true,
    steps: [
      { name: 'Bloom',       pct: 0.167, pourSeconds: 15, waitSeconds: 35 },
      { name: 'Second pour', pct: 0.233, pourSeconds: 15, waitSeconds: 30 },
      { name: 'Third pour',  pct: 0.2,   pourSeconds: 20, waitSeconds: 35 },
      { name: 'Fourth pour', pct: 0.2,   pourSeconds: 20, waitSeconds: 35 },
      { name: 'Final pour',  pct: 0.2,   pourSeconds: 20, waitSeconds: 40 },
    ],
  },
  {
    id: '3-pour',
    name: '3-Pour Simple',
    description: 'A simpler approach — bloom, two pours, great for beginners',
    ratio: 15,
    builtin: true,
    steps: [
      { name: 'Bloom',      pct: 0.133, pourSeconds: 15, waitSeconds: 40 },
      { name: 'Main pour',  pct: 0.4,   pourSeconds: 30, waitSeconds: 45 },
      { name: 'Final pour', pct: 0.4,   pourSeconds: 30, waitSeconds: 60 },
    ],
  },
  {
    id: 'hedrick-one-and-done',
    name: 'Lance Hedrick One and Done',
    description: 'Two short blooms, then one fast center pour',
    guide: 'Written for 15g coffee and 225g water at 90–96°C. Set the grind by time: finer if it drains before 2:00, coarser if it runs past 2:30.',
    ratio: 15,
    builtin: true,
    steps: [
      { name: 'Bloom',        pct: 0.2, pourSeconds: 6,  waitSeconds: 24, note: 'Pour gently and don’t swirl', waitNote: 'Don’t swirl' },
      { name: 'Second bloom', pct: 0.2, pourSeconds: 6,  waitSeconds: 24, note: 'Same again, to let more gas out' },
      { name: 'Main pour',    pct: 0.6, pourSeconds: 13, waitSeconds: 62, note: 'Pour fast in small circles at the center' },
    ],
  },
  {
    id: 'hoffmann-one-cup',
    name: 'James Hoffmann 1 Cup',
    description: 'Five equal pours with short pauses, for a single mug',
    guide: 'Written for 15g coffee and 250g water. Medium-fine grind. Use water just off the boil for lighter roasts. Aim to finish around 3:00.',
    ratio: 16.67,
    builtin: true,
    steps: [
      { name: 'Bloom',       pct: 0.2, pourSeconds: 10, waitSeconds: 35, note: 'Swirl gently right after pouring', waitNote: 'Swirl gently' },
      { name: 'Second pour', pct: 0.2, pourSeconds: 15, waitSeconds: 10 },
      { name: 'Third pour',  pct: 0.2, pourSeconds: 10, waitSeconds: 10 },
      { name: 'Fourth pour', pct: 0.2, pourSeconds: 10, waitSeconds: 10 },
      { name: 'Final pour',  pct: 0.2, pourSeconds: 10, waitSeconds: 60, note: 'Swirl gently right after pouring', waitNote: 'Swirl gently, then let it drain' },
    ],
  },
  {
    id: 'kasuya-10-pour',
    name: 'Tetsu Kasuya 10 Pour',
    description: 'Ten small pours through a very coarse grind',
    guide: 'Written for 20g light roast and 300g water at 95–96°C. Grind extra coarse, about 40–45 clicks on a Comandante C40. Aim to finish around 3:30.',
    ratio: 15,
    builtin: true,
    steps: [
      { name: 'Bloom', pct: 0.1, pourSeconds: 10, waitSeconds: 20 },
      ...[2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
        { name: `Pour ${n}`, pct: 0.1, pourSeconds: 10, waitSeconds: 5, waitNote: 'Let the water drain before the next pour' }
      )),
      { name: 'Final pour', pct: 0.1, pourSeconds: 10, waitSeconds: 50, waitNote: 'Let it drain completely' },
    ],
  },
  {
    id: 'onyx-v60',
    name: 'Onyx Hario V60',
    description: 'Bloom, one center pour, then three quick spirals',
    guide: 'Written for 20g coffee and 300g water at 96°C. Grind to about 550 microns. Aim to finish around 2:30.',
    ratio: 15,
    builtin: true,
    steps: [
      { name: 'Bloom',       pct: 0.133, pourSeconds: 10, waitSeconds: 20 },
      { name: 'Center pour', pct: 0.267, pourSeconds: 15, waitSeconds: 5,  note: 'Keep the pour in the center' },
      { name: 'Third pour',  pct: 0.2,   pourSeconds: 10, waitSeconds: 10, note: 'Pour in a spiral' },
      { name: 'Fourth pour', pct: 0.2,   pourSeconds: 10, waitSeconds: 10, note: 'Pour in a spiral' },
      { name: 'Final pour',  pct: 0.2,   pourSeconds: 10, waitSeconds: 50, note: 'Pour in a spiral', waitNote: 'Let it drain' },
    ],
  },
];

// Swipe-to-delete in history (px). The reveal width matches .history-delete-reveal.
const SWIPE_REVEAL_WIDTH = 80;
const SWIPE_THRESHOLD = 60;

const VIEWS = ['brew', 'recipes', 'history'];

// Drawn rather than typed because the site's fonts have no arrow character.
const ARROW_ICON =
  '<svg class="arrow-icon" viewBox="0 0 18 10" role="img" aria-label="to"><path d="M1 5h16M13 1l4 4-4 4"/></svg>';

/* ─── STATE ─── */

const state = {
  recipes: [],
  currentRecipe: null,
  coffeeGrams: 20,
  waterGrams: 300,
  computedSteps: [],
  currentStep: 0,
  phase: 'idle',        // 'idle' | 'ready' | 'countdown' | 'pour' | 'wait'
  timerInterval: null,
  phaseStartedAt: 0,    // wall-clock ms at which the current phase began
  pausedAt: 0,          // wall-clock ms at which the brew was paused
  paused: false,
  sessionTags: [],
  editingRecipeId: null,
};

/* ─── STORAGE HELPERS ─── */

function loadRecipes() {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.RECIPES) || '[]');
  return [...DEFAULT_RECIPES, ...saved];
}

function saveCustomRecipes(recipes) {
  const custom = recipes.filter((r) => !r.builtin);
  localStorage.setItem(STORAGE_KEYS.RECIPES, JSON.stringify(custom));
}

function loadHistory() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.HISTORY) || '[]');
}

function saveHistory(history) {
  localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
}

function loadBeans() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.BEANS) || '[]');
}

function saveBeans(beans) {
  localStorage.setItem(STORAGE_KEYS.BEANS, JSON.stringify(beans));
}

function saveNewBean(name) {
  if (!name) return;
  const beans = loadBeans();
  if (!beans.includes(name)) {
    beans.push(name);
    saveBeans(beans);
  }
}

function renderBeansList() {
  const beans = loadBeans();
  el('beans-datalist').innerHTML = beans
    .map((b) => `<option value="${b}">`)
    .join('');
}

/* ─── DOM HELPERS ─── */

function el(id) {
  return document.getElementById(id);
}

function escapeAttr(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;');
}

function showToast(msg) {
  const toast = el('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

/* ─── NAVIGATION ─── */

function switchView(view) {
  document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach((b) => b.classList.remove('active'));

  el('view-' + view).classList.add('active');
  document.querySelectorAll('.nav-btn')[VIEWS.indexOf(view)].classList.add('active');

  if (view === 'recipes') renderRecipesView();
  if (view === 'history') renderHistory();
  window.scrollTo(0, 0);
}

// The logo opens the setup screen. Asks first if that would lose a brew.
function goHome() {
  if (brewNotStarted()) {
    backToSetup();
  } else if (state.phase !== 'idle') {
    if (!confirm('Stop brewing and return to setup?')) return;
    resetBrew();
  } else if (el('timer-done').style.display === 'block') {
    if (!confirm('Return to setup without saving this brew?')) return;
    resetBrew();
  }
  switchView('brew');
}

/* ─── RECIPE SELECT ─── */

function renderRecipeSelect() {
  const select = el('recipe-select');
  select.innerHTML = state.recipes
    .map((r) => `<option value="${r.id}">${r.name}</option>`)
    .join('');

  if (state.currentRecipe) {
    select.value = state.currentRecipe.id;
  }
}

function onRecipeChange() {
  const id = el('recipe-select').value;
  state.currentRecipe = state.recipes.find((r) => r.id === id) || state.recipes[0];

  state.coffeeGrams = parseFloat(el('coffee-grams').value) || 20;
  state.waterGrams = Math.round(state.coffeeGrams * state.currentRecipe.ratio);

  el('water-grams').value = state.waterGrams;
  computeSteps();
}

function updateWater() {
  state.coffeeGrams = parseFloat(el('coffee-grams').value) || 20;
  state.waterGrams = Math.round(state.coffeeGrams * state.currentRecipe.ratio);
  el('water-grams').value = state.waterGrams;
  computeSteps();
}

function onWaterChange() {
  state.waterGrams = parseInt(el('water-grams').value) || 300;
  computeSteps();
}

/* ─── STEP COMPUTATION ─── */

function computeSteps() {
  const total = state.waterGrams;
  const { steps } = state.currentRecipe;

  let computed = steps.map((s, i) => ({
    name: s.name,
    grams: Math.round(total * s.pct),
    pourSeconds: s.pourSeconds,
    waitSeconds: s.waitSeconds,
    note: s.note || '',
    waitNote: s.waitNote || '',
    idx: i,
  }));

  // Absorb any rounding difference into the last step
  const sum = computed.reduce((acc, s) => acc + s.grams, 0);
  const diff = total - sum;
  if (diff !== 0) computed[computed.length - 1].grams += diff;

  // Add cumulative (scale) target to each step
  let running = 0;
  computed = computed.map((s) => {
    running += s.grams;
    return { ...s, cumulativeGrams: running };
  });

  state.computedSteps = computed;
  renderRatioInfo();
  renderPreviewSteps();
}

/* ─── BREW SETUP RENDERING ─── */

function renderRatioInfo() {
  const ratio = (state.waterGrams / state.coffeeGrams).toFixed(1);
  const n = state.computedSteps.length;
  el('ratio-display').textContent =
    `1:${ratio} — ${n} pour${n !== 1 ? 's' : ''} — ${state.waterGrams}g total`;

  const guide = state.currentRecipe.guide || '';
  el('recipe-guide').textContent = guide;
  el('recipe-guide').hidden = !guide;
}

function renderPreviewSteps() {
  el('preview-steps').innerHTML = state.computedSteps
    .map(
      (s, i) => `
      <div class="pour-card">
        <div>${i + 1} - ${s.name}</div>
        <div class="pour-card-details">
          <div>+${s.grams} ${ARROW_ICON} <strong>${s.cumulativeGrams}g</strong></div>
          <div>${s.pourSeconds}s pour / ${s.waitSeconds}s wait</div>
        </div>
      </div>`
    )
    .join('');
}

/* ─── BREW SESSION ─── */

// Opens the timer on the first step. Nothing runs until Start is tapped.
function openTimer() {
  if (!state.computedSteps.length) return;

  state.paused = false;
  el('pause-btn').textContent = 'Pause';
  setPhase(0, 'ready');

  // Clear previous session notes
  el('session-notes').value = '';

  el('setup-panel').style.display = 'none';
  el('active-timer').style.display = 'block';
  el('timer-done').style.display = 'none';

  buildStepsTrack();
  renderActiveStepsList();
  updateTimerDisplay();
  window.scrollTo(0, 0);
}

function startCountdown() {
  setPhase(0, 'countdown');
  updateTimerDisplay();
  startPhaseTimer();
  requestWakeLock();
  unlockAudio();
}

function brewNotStarted() {
  return state.phase === 'ready' || state.phase === 'countdown';
}

// Leaves the timer before the brew has started, keeping what was entered.
function backToSetup() {
  clearInterval(state.timerInterval);
  state.phase = 'idle';
  el('setup-panel').style.display = 'block';
  el('active-timer').style.display = 'none';
  computeSteps();
  releaseWakeLock();
  window.scrollTo(0, 0);
}

function buildStepsTrack() {
  el('steps-track').innerHTML = state.computedSteps
    .map((_, i) => `<div class="step-pip" id="pip-${i}"></div>`)
    .join('');
}

function updatePips() {
  state.computedSteps.forEach((_, i) => {
    const pip = el('pip-' + i);
    if (!pip) return;
    pip.className =
      'step-pip' +
      (i < state.currentStep ? ' done' : i === state.currentStep ? ' active' : '');
  });
}

function renderActiveStepsList() {
  el('active-steps-list').innerHTML = state.computedSteps
    .map((s, i) => {
      const isDone = i < state.currentStep;
      const isActive = i === state.currentStep;
      const cls = isDone ? 'step-done' : isActive ? 'step-active' : '';
      const icon = isDone
        ? '<div class="checkmark"></div>'
        : `<div class="step-row-num">${i + 1}</div>`;

      return `
        <div class="step-row ${cls}" id="steprow-${i}">
          ${icon}
          <div class="step-row-name">${s.name}</div>
          <div class="step-row-grams">${s.cumulativeGrams}g</div>
          <div class="step-row-time">${s.pourSeconds}s / ${s.waitSeconds}s</div>
        </div>`;
    })
    .join('');
}

function updateTimerDisplay() {
  const step = state.computedSteps[state.currentStep];
  const total = state.computedSteps.length;
  const isReady = state.phase === 'ready';
  const isCountdown = state.phase === 'countdown';
  // The countdown already shows the first pour along the bottom of the card
  const isPour = state.phase !== 'wait';
  const phaseDur = isPour ? step.pourSeconds : step.waitSeconds;
  const elapsed = brewNotStarted() ? 0 : Math.floor(phaseElapsedMs() / 1000);
  const remaining = Math.max(0, phaseDur - elapsed);
  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;

  el('step-label').textContent = `Step ${state.currentStep + 1} of ${total}`;
  el('pour-amount').innerHTML = isCountdown
    ? Math.max(1, Math.ceil((COUNTDOWN_MS - phaseElapsedMs()) / 1000))
    : `${step.cumulativeGrams} <span>g</span>`;
  el('pour-amount').classList.toggle('long', !isCountdown && step.cumulativeGrams >= 1000);
  el('pour-this-step').textContent = isPour ? `+${step.grams}g this pour` : '';
  el('step-note').textContent = isPour ? step.note : step.waitNote;
  el('timer-clock').textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
  el('timer-clock').style.visibility = isCountdown ? 'hidden' : '';
  el('timer-status').textContent = isReady
    ? 'ready'
    : isCountdown ? 'starting in' : isPour ? 'pouring' : 'draw down';

  el('brew-controls').classList.toggle('reset-only', brewNotStarted());

  const display = el('timer-display');
  display.classList.toggle('waiting', !isPour);
  display.classList.toggle('ready', isReady);
  const progress = Math.min(1, elapsed / phaseDur);

  if (isPour) {
    display.classList.add('pouring');
    display.style.setProperty('--progress', progress);
  } else {
    display.classList.remove('pouring');
    display.style.setProperty('--progress', 0);
  }

  el('next-btn').textContent =
    state.currentStep === total - 1 && state.phase === 'wait'
      ? 'Finish brew'
      : 'Next step →';
}

/* ─── TIMER LOGIC ─── */

// Elapsed time comes from the wall clock, not from counting ticks. Phones stop
// timers while the page is suspended, so a tick count falls behind. Date.now()
// is used because performance.now() can also stop while the device sleeps.

const TICK_MS = 250;
const COUNTDOWN_MS = 3000;

function setPhase(step, phase, startedAt = Date.now()) {
  state.currentStep = step;
  state.phase = phase;
  state.phaseStartedAt = startedAt;
  if (state.paused) state.pausedAt = startedAt;
}

function phaseElapsedMs() {
  const now = state.paused ? state.pausedAt : Date.now();
  return Math.max(0, now - state.phaseStartedAt);
}

function phaseDurationMs() {
  if (state.phase === 'countdown') return COUNTDOWN_MS;
  const step = state.computedSteps[state.currentStep];
  return (state.phase === 'pour' ? step.pourSeconds : step.waitSeconds) * 1000;
}

function startPhaseTimer() {
  clearInterval(state.timerInterval);
  state.timerInterval = setInterval(syncTimer, TICK_MS);
}

// Moves the brew to where it should be right now, passing through as many
// phases as have gone by since the last tick.
function syncTimer() {
  if (state.phase === 'idle' || state.phase === 'ready' || state.paused) return;

  const stepBefore = state.currentStep;
  const wasCountdown = state.phase === 'countdown';

  while (phaseElapsedMs() >= phaseDurationMs()) {
    const endedAt = state.phaseStartedAt + phaseDurationMs();

    if (state.phase === 'countdown') {
      setPhase(0, 'pour', endedAt);
    } else if (state.phase === 'pour') {
      setPhase(state.currentStep, 'wait', endedAt);
    } else if (state.currentStep < state.computedSteps.length - 1) {
      setPhase(state.currentStep + 1, 'pour', endedAt);
    } else {
      finishBrew();
      return;
    }
  }

  if (state.currentStep !== stepBefore) {
    renderActiveStepsList();
    updatePips();
  }
  if ((wasCountdown || state.currentStep !== stepBefore) && state.phase === 'pour') playPourCue();
  updateTimerDisplay();
}

function nextStep() {
  const isLastStep = state.currentStep === state.computedSteps.length - 1;

  if (isLastStep && state.phase === 'wait') {
    finishBrew();
    return;
  }

  if (state.phase === 'pour') {
    setPhase(state.currentStep, 'wait');
  } else {
    setPhase(state.currentStep + 1, 'pour');
    renderActiveStepsList();
    updatePips();
  }

  updateTimerDisplay();
}

function prevStep() {
  if (state.phase === 'wait') {
    setPhase(state.currentStep, 'pour');
  } else if (state.currentStep > 0) {
    setPhase(state.currentStep - 1, 'wait');
    renderActiveStepsList();
    updatePips();
  }
  updateTimerDisplay();
}

function togglePause() {
  if (state.paused) {
    // Shift the phase start forward so the paused time does not count
    state.phaseStartedAt += Date.now() - state.pausedAt;
    state.paused = false;
  } else {
    state.pausedAt = Date.now();
    state.paused = true;
  }
  el('pause-btn').textContent = state.paused ? 'Resume' : 'Pause';
}

// Runs when the page becomes visible again. The phone drops the wake lock
// whenever the page is hidden, so it has to be requested again.
function onPageVisible() {
  if (document.visibilityState !== 'visible') return;
  if (state.phase === 'idle' || state.phase === 'ready') return;
  resumeAudio();
  syncTimer();
  if (state.phase !== 'idle') requestWakeLock();
}

document.addEventListener('visibilitychange', onPageVisible);
window.addEventListener('pageshow', onPageVisible);

function stopBrew() {
  if (!confirm('Stop brewing and return to setup?')) return;
  resetBrew();
}

function resetBrew() {
  clearInterval(state.timerInterval);
  state.phase = 'idle';
  state.paused = false;

  el('bean-input').value = '';
  el('session-notes').value = '';
  el('setup-panel').style.display = 'block';
  el('active-timer').style.display = 'none';
  el('timer-done').style.display = 'none';
  el('timer-display').classList.remove('pouring');
  computeSteps();

  releaseWakeLock();
  window.scrollTo(0, 0);
}

function finishBrew() {
  clearInterval(state.timerInterval);
  state.phase = 'idle';
  el('active-timer').style.display = 'none';
  el('timer-done').style.display = 'block';
  el('done-summary').textContent =
    `${state.currentRecipe.name} — ${state.waterGrams}g water, ${state.coffeeGrams}g coffee`;
  releaseWakeLock();
  window.scrollTo(0, 0);
}

function saveSession() {
  const bean = el('bean-input').value.trim();
  const notes = el('session-notes').value.trim();

  // Persist new beans to the saved list for future autocomplete
  saveNewBean(bean);
  renderBeansList();

  const history = loadHistory();
  history.unshift({
    id: Date.now(),
    date: new Date().toISOString(),
    recipeName: state.currentRecipe.name,
    recipeId: state.currentRecipe.id,
    coffeeGrams: state.coffeeGrams,
    waterGrams: state.waterGrams,
    bean,
    notes,
  });
  saveHistory(history);
  showToast('Session saved!');
  resetBrew();
}

/* ─── TAG INPUT ─── */

function handleTagInput(event) {
  if (event.key === 'Enter' || event.key === ',') {
    event.preventDefault();
    const val = el('tag-input').value.trim().replace(/,/g, '');
    if (val) addTag(val);
    el('tag-input').value = '';
  } else if (event.key === 'Backspace' && !el('tag-input').value && state.sessionTags.length) {
    removeTag(state.sessionTags.length - 1);
  }
}

function addTag(val) {
  if (state.sessionTags.includes(val)) return;
  state.sessionTags.push(val);

  const tagEl = document.createElement('div');
  tagEl.className = 'tag';
  tagEl.dataset.val = val;
  tagEl.innerHTML = `${val} <span class="tag-remove" data-tag="${val}">×</span>`;

  el('tag-wrap').insertBefore(tagEl, el('tag-input'));
}

function removeTagByVal(val) {
  state.sessionTags = state.sessionTags.filter((t) => t !== val);
  document.querySelector(`.tag[data-val="${val}"]`)?.remove();
}

function removeTag(idx) {
  removeTagByVal(state.sessionTags[idx]);
}

/* ─── RECIPES VIEW ─── */

function renderRecipesView() {
  el('recipes-list').innerHTML = state.recipes
    .map((r) => {
      const stepsHtml = r.steps
        .map((s) => `<div class="step-chip">${Math.round(s.pct * 100)}% · ${s.pourSeconds}s</div>`)
        .join('');
      const badgeCls = r.builtin ? 'badge-builtin' : 'badge-custom';
      const badgeTxt = r.builtin ? 'Built-in' : 'Custom';
      const actionBtns = r.builtin
        ? ''
        : `<button class="btn btn-outline btn-sm" data-action="edit-recipe" data-id="${r.id}">Edit</button>
              <button class="btn btn-danger btn-sm" data-action="delete-recipe" data-id="${r.id}">Delete</button>`;

      return `
        <div class="recipe-card" data-action="use-recipe" data-id="${r.id}">
          <div class="recipe-card-header">
            <div class="recipe-card-name">${r.name}</div>
            <div style="display:flex; gap:6px; align-items:center;">
              <span class="recipe-badge ${badgeCls}">${badgeTxt}</span>
              ${actionBtns}
            </div>
          </div>
          <div class="recipe-card-meta">${r.description || ''} · 1:${r.ratio} ratio · ${r.steps.length} pours</div>
          <div class="recipe-steps-preview">${stepsHtml}</div>
        </div>`;
    })
    .join('');
}

function useRecipe(id) {
  if (brewNotStarted()) backToSetup();
  el('recipe-select').value = id;
  state.currentRecipe = state.recipes.find((r) => r.id === id);
  switchView('brew');
  onRecipeChange();
}

function showRecipeEditor(id) {
  state.editingRecipeId = id || null;
  const editor = el('recipe-editor');
  editor.style.display = 'block';
  editor.scrollIntoView({ behavior: 'smooth' });
  el('steps-warning').style.display = 'none';

  if (id) {
    const r = state.recipes.find((x) => x.id === id);
    el('editor-title').textContent = 'Edit recipe';
    el('r-name').value = r.name;
    el('r-ratio').value = r.ratio;
    el('r-desc').value = r.description || '';
    renderEditorSteps(r.steps);
    validateEditor();
  } else {
    el('editor-title').textContent = 'New recipe';
    el('r-name').value = '';
    el('r-ratio').value = 15;
    el('r-desc').value = '';
    renderEditorSteps([
      { name: 'Bloom',      pct: 0.133, pourSeconds: 15, waitSeconds: 45 },
      { name: 'Pour 2',     pct: 0.133, pourSeconds: 15, waitSeconds: 35 },
      { name: 'Pour 3',     pct: 0.2,   pourSeconds: 20, waitSeconds: 35 },
      { name: 'Pour 4',     pct: 0.2,   pourSeconds: 20, waitSeconds: 35 },
      { name: 'Final pour', pct: 0.267, pourSeconds: 20, waitSeconds: 40 },
    ]);
  }
}

function renderEditorSteps(steps) {
  el('pour-steps-editor').innerHTML = steps.map(editorStepRow).join('');
}

function editorStepRow(s, i) {
  return `
    <div class="pour-step-row" id="erow-${i}">
      <div class="col-name form-group" style="margin:0">
        <label>Step name</label>
        <input type="text" value="${escapeAttr(s.name)}" placeholder="Pour ${i + 1}" data-action="validate-editor">
      </div>
      <div class="form-group" style="margin:0">
        <label>% of water</label>
        <input type="number" value="${Math.round(s.pct * 1000) / 10}" min="1" max="100" step="0.5" data-action="validate-editor">
      </div>
      <div class="form-group" style="margin:0">
        <label>Pour (sec)</label>
        <input type="number" value="${s.pourSeconds}" min="5" max="120" step="1">
      </div>
      <div class="form-group" style="margin:0">
        <label>Wait (sec)</label>
        <input type="number" value="${s.waitSeconds}" min="10" max="120" step="1">
      </div>
      <button class="remove-step" data-action="remove-step" data-idx="${i}" title="Remove step">×</button>
    </div>`;
}

function addEditorStep() {
  const rows = document.querySelectorAll('#pour-steps-editor .pour-step-row');
  const i = rows.length;
  const div = document.createElement('div');
  div.innerHTML = editorStepRow({ name: `Pour ${i + 1}`, pct: 0.1, pourSeconds: 20, waitSeconds: 35 }, i);
  el('pour-steps-editor').appendChild(div.firstElementChild);
  validateEditor();
}

function removeEditorStep(i) {
  el('erow-' + i)?.remove();
  renumberEditorRows();
  validateEditor();
}

function renumberEditorRows() {
  document.querySelectorAll('#pour-steps-editor .pour-step-row').forEach((row, i) => {
    row.id = 'erow-' + i;
    const removeBtn = row.querySelector('[data-action="remove-step"]');
    if (removeBtn) removeBtn.dataset.idx = i;
  });
}

function validateEditor() {
  const rows = document.querySelectorAll('#pour-steps-editor .pour-step-row');
  let total = 0;
  rows.forEach((row) => {
    const inputs = row.querySelectorAll('input');
    total += parseFloat(inputs[1]?.value || 0);
  });

  const warn = el('steps-warning');
  if (Math.abs(total - 100) > 0.5) {
    warn.style.display = 'block';
    warn.textContent = `Pour percentages sum to ${total.toFixed(1)}% — they should total 100%. Difference: ${(total - 100).toFixed(1)}%`;
  } else {
    warn.style.display = 'none';
  }
}

function cancelEditor() {
  el('recipe-editor').style.display = 'none';
  state.editingRecipeId = null;
}

function saveRecipe() {
  const name = el('r-name').value.trim();
  if (!name) { showToast('Please add a recipe name'); return; }

  const ratio = parseFloat(el('r-ratio').value) || 15;
  const desc = el('r-desc').value.trim();
  const rows = document.querySelectorAll('#pour-steps-editor .pour-step-row');
  const steps = [];

  rows.forEach((row) => {
    const inputs = row.querySelectorAll('input');
    steps.push({
      name: inputs[0].value || 'Pour',
      pct: parseFloat(inputs[1].value) / 100,
      pourSeconds: parseInt(inputs[2].value) || 20,
      waitSeconds: parseInt(inputs[3].value) || 35,
    });
  });

  if (!steps.length) { showToast('Add at least one step'); return; }

  const id = state.editingRecipeId || ('custom-' + Date.now());
  const recipe = { id, name, description: desc, ratio, builtin: false, steps };

  const existingIdx = state.recipes.findIndex((r) => r.id === id);
  if (existingIdx === -1) {
    state.recipes.push(recipe);
  } else {
    state.recipes[existingIdx] = recipe;
  }
  saveCustomRecipes(state.recipes);

  // Keep the Brew tab in sync when the selected recipe was edited. A brew in
  // progress keeps its steps; resetBrew() picks up the new ones afterwards.
  if (state.currentRecipe.id === id) {
    if (brewNotStarted()) backToSetup();
    const ratioChanged = state.currentRecipe.ratio !== ratio;
    state.currentRecipe = recipe;
    if (state.phase === 'idle') {
      if (ratioChanged) updateWater();
      else computeSteps();
    }
  }

  renderRecipeSelect();
  renderRecipesView();
  cancelEditor();
  showToast('Recipe saved!');
}

function deleteRecipe(id) {
  if (!confirm('Delete this recipe?')) return;
  if (state.editingRecipeId === id) cancelEditor();
  state.recipes = state.recipes.filter((r) => r.id !== id);
  saveCustomRecipes(state.recipes);
  renderRecipeSelect();
  renderRecipesView();
  showToast('Recipe deleted');
}

/* ─── HISTORY VIEW ─── */

function renderHistory() {
  const history = loadHistory();
  const clearBtn = el('clear-history-btn');

  if (!history.length) {
    el('history-list').innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">☕</div>
        <p>No brews logged yet.<br>Save a session after brewing to see it here.</p>
      </div>`;
    clearBtn.style.display = 'none';
    return;
  }

  clearBtn.style.display = '';
  el('history-list').innerHTML = history
    .map((h) => {
      const date = new Date(h.date);
      const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      const timeStr = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
      const beanHtml = h.bean ? `<div class="history-bean">🫘 ${h.bean}</div>` : '';
      const notesHtml = h.notes ? `<div class="history-notes">${h.notes}</div>` : '';

      return `
        <div class="history-swipe-wrap" id="hsw-${h.id}">
          <div class="history-delete-reveal" data-action="delete-history" data-id="${h.id}">Delete</div>
          <div class="history-item">
            <div class="history-header">
              <div class="history-recipe-name">${h.recipeName}</div>
              <div class="history-date">${dateStr} · ${timeStr}</div>
            </div>
            <div class="history-meta">${h.coffeeGrams}g coffee · ${h.waterGrams}g water</div>
            ${beanHtml}
            ${notesHtml}
          </div>
        </div>`;
    })
    .join('');

  attachSwipeListeners();
}

function deleteHistoryEntry(id) {
  const numericId = parseInt(id);
  const wrap = el('hsw-' + numericId);
  if (wrap) {
    if (!confirm('Delete this brew?')) {
      snapHistoryCard(wrap, false);
      return;
    }
    wrap.style.transition = 'opacity 0.2s, max-height 0.3s 0.15s';
    wrap.style.opacity = '0';
    wrap.style.maxHeight = '0';
    wrap.style.overflow = 'hidden';
    setTimeout(() => {
      const history = loadHistory().filter((h) => h.id !== numericId);
      saveHistory(history);
      renderHistory();
      showToast('Entry deleted');
    }, 350);
  }
}

function snapHistoryCard(wrap, open) {
  const card = wrap.querySelector('.history-item');
  wrap.classList.remove('swiping');
  wrap.classList.toggle('revealed', open);
  card.style.transition = 'transform 0.2s ease';
  card.style.transform = open ? `translateX(-${SWIPE_REVEAL_WIDTH}px)` : '';
}

function attachSwipeListeners() {
  document.querySelectorAll('.history-swipe-wrap').forEach((wrap) => {
    const card = wrap.querySelector('.history-item');
    let startX = 0;
    let startY = 0;
    let baseX = 0;
    let offset = 0;
    let direction = null; // null until the gesture is clearly 'swipe' or 'scroll'

    card.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      baseX = wrap.classList.contains('revealed') ? -SWIPE_REVEAL_WIDTH : 0;
      offset = baseX;
      direction = null;
    }, { passive: true });

    card.addEventListener('touchmove', (e) => {
      const dx = e.touches[0].clientX - startX;
      const dy = e.touches[0].clientY - startY;

      if (!direction && Math.max(Math.abs(dx), Math.abs(dy)) > 8) {
        direction = Math.abs(dx) > Math.abs(dy) ? 'swipe' : 'scroll';
      }
      if (direction !== 'swipe') return;

      offset = Math.min(0, Math.max(-SWIPE_REVEAL_WIDTH, baseX + dx));
      wrap.classList.add('swiping');
      card.style.transition = 'none';
      card.style.transform = `translateX(${offset}px)`;
    }, { passive: true });

    card.addEventListener('touchend', () => {
      // A tap on an open card closes it
      snapHistoryCard(wrap, direction === 'swipe' && offset < -SWIPE_THRESHOLD);
    });

    card.addEventListener('touchcancel', () => snapHistoryCard(wrap, false));
  });
}

// Touching anywhere else closes an open card
document.addEventListener('touchstart', (e) => {
  const touched = e.target.closest('.history-swipe-wrap');
  document.querySelectorAll('.history-swipe-wrap.revealed').forEach((wrap) => {
    if (wrap !== touched) snapHistoryCard(wrap, false);
  });
}, { passive: true });

function clearHistory() {
  if (!confirm('Clear all brew history?')) return;
  saveHistory([]);
  renderHistory();
  showToast('History cleared');
}

/* ─── POUR CUE ─── */

let audioCtx = null;

// Browsers only allow sound after a tap, so this runs from the timer's Start button.
function unlockAudio() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  try {
    if (!audioCtx) audioCtx = new AudioCtx();
    resumeAudio();
  } catch (e) {
    // No audio available — the brew still works without sound
  }
}

function resumeAudio() {
  // iOS uses 'interrupted' as well as 'suspended'
  if (audioCtx && audioCtx.state !== 'running') audioCtx.resume().catch(() => {});
}

function playPourCue() {
  // Not supported on iPhone; the sound covers it there
  if (navigator.vibrate) navigator.vibrate([200, 100, 200]);

  if (!audioCtx) return;
  if (audioCtx.state === 'running') {
    beep();
    return;
  }
  // Just back from the background: beep once audio restarts, unless that takes
  // long enough for the cue to be misleading
  const cueAt = Date.now();
  audioCtx.resume().then(() => {
    if (Date.now() - cueAt < 1000) beep();
  }).catch(() => {});
}

function beep() {
  [0, 0.25].forEach((delay) => {
    const start = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.3, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.2);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(start);
    osc.stop(start + 0.2);
  });
}

/* ─── WAKE LOCK ─── */

let wakeLock = null;

async function requestWakeLock() {
  if (!('wakeLock' in navigator) || (wakeLock && !wakeLock.released)) return;
  try {
    const lock = await navigator.wakeLock.request('screen');
    // The brew may have ended, or another request won, while this one was pending
    if (state.phase === 'idle' || state.phase === 'ready' || (wakeLock && !wakeLock.released)) {
      lock.release();
    } else {
      wakeLock = lock;
    }
  } catch (e) {
    // Permission denied, low battery or page hidden — fail silently
  }
}

function releaseWakeLock() {
  if (wakeLock) {
    wakeLock.release();
    wakeLock = null;
  }
}

/* ─── OFFLINE SUPPORT ─── */

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('sw.js').catch(() => {
    // The site still works online without it — fail silently
  });
}

/* ─── EVENT DELEGATION ─── */
// Instead of inline onclick handlers on every element, we attach a single
// listener to the document and route clicks by data-action attributes.

document.addEventListener('click', (e) => {
  const action = e.target.closest('[data-action]')?.dataset.action;
  if (!action) return;

  resumeAudio(); // iOS may only restart interrupted audio on a tap

  const target = e.target.closest('[data-action]');
  const id = target.dataset.id;

  switch (action) {
    case 'switch-view':   switchView(target.dataset.view); break;
    case 'go-home':       goHome(); break;
    case 'use-recipe':    useRecipe(id); break;
    case 'edit-recipe':   showRecipeEditor(id); break;
    case 'delete-recipe': e.stopPropagation(); deleteRecipe(id); break;
    case 'remove-step':   removeEditorStep(parseInt(target.dataset.idx)); break;
    case 'validate-editor': validateEditor(); break;
    case 'open-timer':    openTimer(); break;
    case 'start-countdown': startCountdown(); break;
    case 'next-step':     nextStep(); break;
    case 'prev-step':     prevStep(); break;
    case 'toggle-pause':  togglePause(); break;
    case 'reset-brew':    brewNotStarted() ? backToSetup() : resetBrew(); break;
    case 'stop-brew':     stopBrew(); break;
    case 'save-session':  saveSession(); break;
    case 'show-editor':   showRecipeEditor(); break;
    case 'cancel-editor': cancelEditor(); break;
    case 'save-recipe':   saveRecipe(); break;
    case 'add-step':      addEditorStep(); break;
    case 'delete-history': e.stopPropagation(); deleteHistoryEntry(id); break;
    case 'clear-history': clearHistory(); break;
    case 'focus-tags':    el('tag-input').focus(); break;
    case 'brew-again':    resetBrew(); break;
  }
});

document.addEventListener('input', (e) => {
  const action = e.target.closest('[data-action]')?.dataset.action;
  if (action === 'validate-editor') validateEditor();
  if (action === 'update-water') updateWater();
  if (action === 'water-change') onWaterChange();
  if (action === 'recipe-change') onRecipeChange();
});

document.addEventListener('keydown', (e) => {
  if (e.target.id === 'tag-input') handleTagInput(e);
});

/* ─── INIT ─── */

function init() {
  state.recipes = loadRecipes();
  renderRecipeSelect();
  onRecipeChange();
  renderRecipesView();
  renderHistory();
  renderBeansList();
  registerServiceWorker();
}

init();
