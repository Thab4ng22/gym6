// ---------------------------------------------------------------
// Stack — a minimal tracker for the Horizon Torus 3 home gym
// All data lives in localStorage. No backend, no build step.
// ---------------------------------------------------------------

const STORAGE_SESSIONS = 'stack_sessions_v1';
const STORAGE_CUSTOM_EX = 'stack_custom_exercises_v1';
const STORAGE_CURRENT = 'stack_current_session_v1';
const STORAGE_REST_DURATION = 'stack_rest_duration_v1';

const STATIONS = [
  { id: 'high_pulley', name: 'High Pulley' },
  { id: 'multi_press', name: 'Multi Press' },
  { id: 'free_motion', name: 'Free Motion' },
  { id: 'leg_station', name: 'Leg Station' },
  { id: 'low_pulley', name: 'Low Pulley' },
  { id: 'ab_pulley', name: 'Ab Pulley' },
];

const DEFAULT_EXERCISES = [
  { id: 'lat_pulldown_wide', name: 'Lat Pulldown (Wide Grip)', station: 'high_pulley', muscle: 'Back', type: 'stack' },
  { id: 'lat_pulldown_close', name: 'Lat Pulldown (Close Grip)', station: 'high_pulley', muscle: 'Back', type: 'stack' },
  { id: 'straight_arm_pulldown', name: 'Straight-Arm Pulldown', station: 'high_pulley', muscle: 'Back', type: 'stack' },
  { id: 'chest_press', name: 'Chest Press', station: 'multi_press', muscle: 'Chest', type: 'stack' },
  { id: 'incline_press', name: 'Incline Press', station: 'multi_press', muscle: 'Chest', type: 'stack' },
  { id: 'shoulder_press', name: 'Shoulder Press', station: 'multi_press', muscle: 'Shoulders', type: 'stack' },
  { id: 'cable_fly', name: 'Cable Fly', station: 'free_motion', muscle: 'Chest', type: 'stack' },
  { id: 'rear_delt_fly', name: 'Rear Delt Fly', station: 'free_motion', muscle: 'Shoulders', type: 'stack' },
  { id: 'lateral_raise', name: 'Lateral Raise', station: 'free_motion', muscle: 'Shoulders', type: 'stack' },
  { id: 'bicep_curl', name: 'Bicep Curl', station: 'free_motion', muscle: 'Arms', type: 'stack' },
  { id: 'tricep_pushdown', name: 'Tricep Pushdown', station: 'free_motion', muscle: 'Arms', type: 'stack' },
  { id: 'leg_extension', name: 'Leg Extension', station: 'leg_station', muscle: 'Legs', type: 'stack' },
  { id: 'leg_curl', name: 'Leg Curl', station: 'leg_station', muscle: 'Legs', type: 'stack' },
  { id: 'seated_row', name: 'Seated Row', station: 'low_pulley', muscle: 'Back', type: 'stack' },
  { id: 'upright_row', name: 'Upright Row', station: 'low_pulley', muscle: 'Shoulders', type: 'stack' },
  { id: 'cable_crunch', name: 'Cable Crunch', station: 'ab_pulley', muscle: 'Core', type: 'stack' },
  { id: 'woodchopper', name: 'Standing Woodchopper', station: 'ab_pulley', muscle: 'Core', type: 'stack' },
];

const STORAGE_PLAN_INDEX = 'stack_plan_index_v1';

const MUSCLE_PLAN = [
  {
    id: 'plan_push',
    name: 'Push',
    subtitle: 'Chest, shoulders, triceps',
    color: 'var(--accent)',
    exercises: [
      { exId: 'chest_press', sets: 4, reps: '8–10' },
      { exId: 'incline_press', sets: 3, reps: '8–12' },
      { exId: 'shoulder_press', sets: 3, reps: '8–10' },
      { exId: 'cable_fly', sets: 3, reps: '12–15' },
      { exId: 'lateral_raise', sets: 3, reps: '12–15' },
      { exId: 'tricep_pushdown', sets: 3, reps: '10–12' },
    ],
  },
  {
    id: 'plan_pull',
    name: 'Pull',
    subtitle: 'Back, biceps',
    color: 'var(--cool)',
    exercises: [
      { exId: 'lat_pulldown_wide', sets: 4, reps: '8–10' },
      { exId: 'seated_row', sets: 4, reps: '8–10' },
      { exId: 'lat_pulldown_close', sets: 3, reps: '10–12' },
      { exId: 'straight_arm_pulldown', sets: 3, reps: '12–15' },
      { exId: 'upright_row', sets: 3, reps: '10–12' },
      { exId: 'bicep_curl', sets: 3, reps: '10–12' },
    ],
  },
  {
    id: 'plan_legs',
    name: 'Legs & Core',
    subtitle: 'Legs, rear delts, core',
    color: 'var(--pop)',
    exercises: [
      { exId: 'leg_extension', sets: 4, reps: '10–12' },
      { exId: 'leg_curl', sets: 4, reps: '10–12' },
      { exId: 'rear_delt_fly', sets: 3, reps: '12–15' },
      { exId: 'cable_crunch', sets: 3, reps: '12–15' },
      { exId: 'woodchopper', sets: 3, reps: '10–12 / side' },
    ],
  },
];

const WORKOUT_TEMPLATES = [
  {
    id: 'push',
    name: 'Push',
    subtitle: 'Chest, shoulders, triceps',
    exerciseIds: ['chest_press', 'incline_press', 'shoulder_press', 'cable_fly', 'lateral_raise', 'tricep_pushdown'],
  },
  {
    id: 'pull',
    name: 'Pull',
    subtitle: 'Back, biceps',
    exerciseIds: ['lat_pulldown_wide', 'lat_pulldown_close', 'straight_arm_pulldown', 'seated_row', 'upright_row', 'bicep_curl'],
  },
  {
    id: 'legs_core',
    name: 'Legs & core',
    subtitle: 'Legs, rear delts, core',
    exerciseIds: ['leg_extension', 'leg_curl', 'rear_delt_fly', 'cable_crunch', 'woodchopper'],
  },
];

const STACK_MAX_KG = 80;
const STACK_INCREMENT = 5;
const STACK_PINS = STACK_MAX_KG / STACK_INCREMENT; // 16

// ---------------------------------------------------------------
// Storage helpers
// ---------------------------------------------------------------
function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}
function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    return false;
  }
}

let sessions = load(STORAGE_SESSIONS, []);
let customExercises = load(STORAGE_CUSTOM_EX, []);
let currentSession = load(STORAGE_CURRENT, null);
let restDuration = load(STORAGE_REST_DURATION, 90);
let planIndex = load(STORAGE_PLAN_INDEX, 0);

function allExercises() {
  return DEFAULT_EXERCISES.concat(customExercises);
}
function exerciseById(id) {
  return allExercises().find(e => e.id === id);
}
function stationName(id) {
  const s = STATIONS.find(s => s.id === id);
  return s ? s.name : id;
}
function getLastPerformance(exId) {
  for (const s of sessions) {
    const entry = s.exercises.find(e => e.exId === exId);
    if (entry && entry.sets.length > 0) return entry.sets[entry.sets.length - 1];
  }
  return null;
}

function todayISO() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function isoFromDate(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function formatDateLabel(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const today = todayISO();
  const yesterday = isoFromDate(new Date(Date.now() - 86400000));
  if (iso === today) return 'Today';
  if (iso === yesterday) return 'Yesterday';
  return date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}

// ---------------------------------------------------------------
// Toast
// ---------------------------------------------------------------
let toastTimer;
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 1800);
}

// ---------------------------------------------------------------
// Confetti burst — used for PRs and finishing a workout
// ---------------------------------------------------------------
function confettiBurst() {
  const colors = ['#FFB020', '#FF4D6D', '#2DD4C8', '#6FCF97'];
  for (let i = 0; i < 22; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    const angle = Math.random() * Math.PI * 2;
    const dist = 90 + Math.random() * 140;
    piece.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
    piece.style.setProperty('--dy', Math.sin(angle) * dist - 40 + 'px');
    piece.style.setProperty('--rot', Math.round(Math.random() * 480 - 240) + 'deg');
    piece.style.background = colors[i % colors.length];
    piece.style.animationDelay = (Math.random() * 0.08) + 's';
    document.body.appendChild(piece);
    setTimeout(() => piece.remove(), 1100);
  }
}

// ---------------------------------------------------------------
// Navigation
// ---------------------------------------------------------------
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => switchView(btn.dataset.view));
});
document.getElementById('repeatLastBtn').addEventListener('click', repeatLastWorkout);
function switchView(view) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('view-' + view).classList.add('active');
  document.querySelector('.nav-btn[data-view="' + view + '"]').classList.add('active');
  if (view === 'history') renderHistory();
  if (view === 'progress') renderProgress();
}

// ---------------------------------------------------------------
// Stats strip
// ---------------------------------------------------------------
function renderStats() {
  document.getElementById('todayDate').textContent = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });

  const dates = new Set(sessions.map(s => s.date));
  document.getElementById('statTotal').textContent = sessions.length;

  // rolling 7-day count
  const cutoff = Date.now() - 6 * 86400000;
  const weekCount = sessions.filter(s => {
    const [y, m, d] = s.date.split('-').map(Number);
    return new Date(y, m - 1, d).getTime() >= new Date(new Date(cutoff).getFullYear(), new Date(cutoff).getMonth(), new Date(cutoff).getDate()).getTime();
  }).length;
  document.getElementById('statWeek').textContent = weekCount;

  // streak
  let streak = 0;
  let cursor = new Date();
  if (!dates.has(isoFromDate(cursor))) cursor = new Date(Date.now() - 86400000);
  while (dates.has(isoFromDate(cursor))) {
    streak++;
    cursor = new Date(cursor.getTime() - 86400000);
  }
  document.getElementById('statStreak').textContent = streak;
  document.getElementById('streakCard').classList.toggle('streak-on', streak > 0);
}

// ---------------------------------------------------------------
// Station chips + exercise list
// ---------------------------------------------------------------
let activeStation = 'all';

function renderStationChips() {
  const wrap = document.getElementById('stationChips');
  wrap.innerHTML = '';
  const chips = [{ id: 'all', name: 'All' }].concat(STATIONS);
  chips.forEach(s => {
    const chip = document.createElement('button');
    chip.className = 'chip' + (activeStation === s.id ? ' active' : '');
    chip.textContent = s.name;
    chip.addEventListener('click', () => {
      activeStation = s.id;
      renderStationChips();
      renderExerciseList();
    });
    wrap.appendChild(chip);
  });
}

function renderExerciseList() {
  const list = document.getElementById('exerciseList');
  list.innerHTML = '';
  const items = allExercises().filter(e => activeStation === 'all' || e.station === activeStation);
  if (items.length === 0) {
    list.innerHTML = '<div class="empty"><span class="big">＋</span>No exercises in this station yet.</div>';
    return;
  }
  items.forEach(ex => {
    const row = document.createElement('div');
    row.className = 'ex-row';
    row.innerHTML =
      '<div><div class="ex-name">' + escapeHtml(ex.name) + '</div>' +
      '<div class="ex-meta">' + stationName(ex.station) + ' · ' + ex.muscle + '</div></div>' +
      '<span class="arrow">›</span>';
    row.addEventListener('click', () => openLogSheet(ex.id));
    list.appendChild(row);
  });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function renderRepeatButton() {
  const btn = document.getElementById('repeatLastBtn');
  if (!btn) return;
  if (sessions.length === 0) {
    btn.style.display = 'none';
    return;
  }
  const last = sessions[0];
  const names = last.exercises.map(e => e.name);
  const label = names.length > 2 ? names.slice(0, 2).join(', ') + ' + ' + (names.length - 2) + ' more' : names.join(', ');
  btn.innerHTML = '<span class="repeat-icon">↻</span> Repeat last: ' + escapeHtml(label);
  btn.style.display = 'flex';
}

function repeatLastWorkout() {
  if (sessions.length === 0) return;
  const last = sessions[0];
  const cs = ensureCurrentSession();
  let added = 0;
  last.exercises.forEach(ex => {
    const already = cs.exercises.find(e => e.exId === ex.exId);
    if (already) return;
    cs.exercises.push({ exId: ex.exId, name: ex.name, station: ex.station, type: ex.type, sets: [] });
    added++;
  });
  save(STORAGE_CURRENT, cs);
  renderSessionBox();
  toast(added > 0 ? 'Last workout loaded' : 'Already in progress');
}

// ---------------------------------------------------------------
// Muscle-building plan
// ---------------------------------------------------------------
function renderPlan() {
  const day = MUSCLE_PLAN[planIndex % MUSCLE_PLAN.length];

  const nextCard = document.getElementById('planNextCard');
  if (nextCard) {
    nextCard.style.setProperty('--plan-color', day.color);
    nextCard.innerHTML =
      '<div class="plan-next-label">Up next</div>' +
      '<div class="plan-next-name">' + escapeHtml(day.name) + '</div>' +
      '<div class="plan-next-sub">' + escapeHtml(day.subtitle) + ' · ' + day.exercises.length + ' exercises</div>' +
      '<button class="btn btn-primary" id="planStartBtn" style="margin-top:12px;">Start ' + escapeHtml(day.name) + '</button>';
    document.getElementById('planStartBtn').addEventListener('click', () => startPlanDay(day.id));
  }

  const list = document.getElementById('planDayList');
  if (!list) return;
  list.innerHTML = '';
  MUSCLE_PLAN.forEach((d, i) => {
    const card = document.createElement('div');
    card.className = 'plan-day-card' + (i === planIndex % MUSCLE_PLAN.length ? ' current' : '');
    card.style.setProperty('--plan-color', d.color);
    let rows = d.exercises.map(e => {
      const ex = exerciseById(e.exId);
      return '<div class="plan-ex-row"><span>' + escapeHtml(ex ? ex.name : e.exId) + '</span><span class="plan-ex-scheme">' + e.sets + ' × ' + e.reps + '</span></div>';
    }).join('');
    card.innerHTML =
      '<div class="plan-day-head"><span class="plan-day-name">' + escapeHtml(d.name) + '</span><span class="plan-day-sub">' + escapeHtml(d.subtitle) + '</span></div>' +
      rows;
    list.appendChild(card);
  });
}

function startPlanDay(planId) {
  const day = MUSCLE_PLAN.find(d => d.id === planId);
  if (!day) return;
  const cs = ensureCurrentSession();
  let added = 0;
  day.exercises.forEach(e => {
    const already = cs.exercises.find(x => x.exId === e.exId);
    if (already) return;
    const ex = exerciseById(e.exId);
    if (!ex) return;
    cs.exercises.push({ exId: ex.id, name: ex.name, station: ex.station, type: ex.type, sets: [] });
    added++;
  });
  save(STORAGE_CURRENT, cs);

  const idx = MUSCLE_PLAN.findIndex(d => d.id === planId);
  planIndex = (idx + 1) % MUSCLE_PLAN.length;
  save(STORAGE_PLAN_INDEX, planIndex);
  renderPlan();

  renderSessionBox();
  switchView('log');
  toast(day.name + ' loaded — aim for the top of each rep range');
}

// ---------------------------------------------------------------
// Workout templates
// ---------------------------------------------------------------
const TEMPLATE_COLORS = { push: 'var(--accent)', pull: 'var(--cool)', legs_core: 'var(--pop)' };

function renderTemplates() {
  const wrap = document.getElementById('templateScroll');
  if (!wrap) return;
  wrap.innerHTML = '';
  WORKOUT_TEMPLATES.forEach(t => {
    const card = document.createElement('button');
    card.className = 'template-card';
    card.style.setProperty('--tpl-color', TEMPLATE_COLORS[t.id] || 'var(--accent)');
    card.innerHTML =
      '<div class="template-name">' + escapeHtml(t.name) + '</div>' +
      '<div class="template-sub">' + escapeHtml(t.subtitle) + '</div>' +
      '<div class="template-count">' + t.exerciseIds.length + ' exercises</div>';
    card.addEventListener('click', () => startTemplate(t.id));
    wrap.appendChild(card);
  });
}

function startTemplate(templateId) {
  const template = WORKOUT_TEMPLATES.find(t => t.id === templateId);
  if (!template) return;
  const cs = ensureCurrentSession();
  let added = 0;
  template.exerciseIds.forEach(exId => {
    const already = cs.exercises.find(e => e.exId === exId);
    if (already) return;
    const ex = exerciseById(exId);
    if (!ex) return;
    cs.exercises.push({ exId: ex.id, name: ex.name, station: ex.station, type: ex.type, sets: [] });
    added++;
  });
  save(STORAGE_CURRENT, cs);
  renderSessionBox();
  toast(added > 0 ? template.name + ' workout started' : template.name + ' already in progress');
}

// ---------------------------------------------------------------
// Current session box
// ---------------------------------------------------------------
function renderSessionBox() {
  const box = document.getElementById('sessionBox');
  if (!currentSession || currentSession.exercises.length === 0) {
    box.innerHTML = '';
    return;
  }
  let html = '<div class="session-box"><div class="session-box-head"><span>In progress · ' + currentSession.exercises.length + ' exercise' + (currentSession.exercises.length > 1 ? 's' : '') + '</span></div>';
  currentSession.exercises.forEach(ex => {
    const setsText = ex.sets.length > 0
      ? ex.sets.map(s => (s.weight != null ? s.weight + '×' + s.reps : s.reps + ' reps')).join('  ·  ')
      : 'Tap to log sets';
    html += '<div class="session-ex" data-open-ex="' + ex.exId + '">' +
      '<div><div class="session-ex-name">' + escapeHtml(ex.name) + '</div>' +
      '<div class="session-ex-sets">' + setsText + '</div></div>' +
      '<div class="session-ex-actions">' +
      '<button class="mini-btn" data-remove-ex="' + ex.exId + '" aria-label="Remove exercise">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg></button>' +
      '</div></div>';
  });
  html += '<div class="finish-bar"><button class="btn btn-ghost" id="discardSessionBtn">Discard</button><button class="btn btn-primary" id="finishSessionBtn">Finish workout</button></div></div>';
  box.innerHTML = html;

  box.querySelectorAll('[data-remove-ex]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const exId = btn.dataset.removeEx;
      currentSession.exercises = currentSession.exercises.filter(e => e.exId !== exId);
      save(STORAGE_CURRENT, currentSession);
      renderSessionBox();
    });
  });
  box.querySelectorAll('[data-open-ex]').forEach(row => {
    row.addEventListener('click', () => openLogSheet(row.dataset.openEx));
  });
  document.getElementById('discardSessionBtn').addEventListener('click', () => {
    if (confirm('Discard this in-progress workout?')) {
      currentSession = null;
      localStorage.removeItem(STORAGE_CURRENT);
      renderSessionBox();
      toast('Workout discarded');
    }
  });
  document.getElementById('finishSessionBtn').addEventListener('click', finishWorkout);
}

function finishWorkout() {
  if (!currentSession || currentSession.exercises.length === 0) return;
  currentSession.finishedAt = new Date().toISOString();
  sessions.unshift(currentSession);
  save(STORAGE_SESSIONS, sessions);
  currentSession = null;
  localStorage.removeItem(STORAGE_CURRENT);
  renderSessionBox();
  renderStats();
  renderRepeatButton();
  confettiBurst();
  toast('Workout saved 💪');
}

function ensureCurrentSession() {
  if (!currentSession) {
    currentSession = { id: 'sess_' + Date.now(), date: todayISO(), startedAt: new Date().toISOString(), exercises: [] };
  }
  return currentSession;
}

// ---------------------------------------------------------------
// Log-exercise sheet
// ---------------------------------------------------------------
const logOverlay = document.getElementById('logOverlay');
let sheetExercise = null;
let sheetSets = [];
let sheetMode = 'stack';
let selectedPins = 0; // 0..STACK_PINS
let editingSetIndex = null;
let restInterval = null;
let restRemaining = 0;

function openLogSheet(exId) {
  sheetExercise = exerciseById(exId);
  if (!sheetExercise) return;

  // preload sets already logged for this exercise in the current session
  const existing = currentSession && currentSession.exercises.find(e => e.exId === exId);
  sheetSets = existing ? existing.sets.slice() : [];
  editingSetIndex = null;
  stopRestTimer();

  sheetMode = sheetExercise.type === 'free' ? 'free' : 'stack';
  selectedPins = 0;

  document.getElementById('logExName').textContent = sheetExercise.name;
  document.getElementById('logExMeta').textContent = stationName(sheetExercise.station) + ' · ' + sheetExercise.muscle;

  document.querySelectorAll('#loadToggle button').forEach(b => b.classList.toggle('active', b.dataset.mode === sheetMode));
  document.getElementById('stackSelectorWrap').style.display = sheetMode === 'stack' ? 'flex' : 'none';
  document.getElementById('freeWeightWrap').style.display = sheetMode === 'free' ? 'block' : 'none';

  // prefill from last time this exercise was logged, if nothing logged yet this session
  const last = getLastPerformance(exId);
  const hint = document.getElementById('logExHint');
  if (last) {
    hint.textContent = 'Last time: ' + (last.weight != null ? last.weight + ' kg × ' + last.reps : last.reps + ' reps');
    hint.style.display = 'block';
  } else {
    hint.textContent = '';
    hint.style.display = 'none';
  }
  if (sheetSets.length === 0 && last) {
    if (sheetMode === 'stack' && last.weight != null) {
      selectedPins = Math.min(STACK_PINS, Math.max(0, Math.round(last.weight / STACK_INCREMENT)));
    }
    document.getElementById('repsInput').value = last.reps;
  } else {
    document.getElementById('repsInput').value = '';
  }

  renderPins();
  document.getElementById('freeWeightInput').value = (sheetMode === 'free' && sheetSets.length === 0 && last && last.weight != null) ? last.weight : '';
  document.getElementById('setIndexDisplay').value = sheetSets.length + 1;
  document.getElementById('addSetBtn').textContent = 'Add set';
  renderSetLog();

  logOverlay.classList.add('show');
}

function closeLogSheet() {
  logOverlay.classList.remove('show');
  sheetExercise = null;
  stopRestTimer();
}

document.querySelectorAll('#loadToggle button').forEach(btn => {
  btn.addEventListener('click', () => {
    sheetMode = btn.dataset.mode;
    document.querySelectorAll('#loadToggle button').forEach(b => b.classList.toggle('active', b === btn));
    document.getElementById('stackSelectorWrap').style.display = sheetMode === 'stack' ? 'flex' : 'none';
    document.getElementById('freeWeightWrap').style.display = sheetMode === 'free' ? 'block' : 'none';
  });
});

function lerpColor(hexA, hexB, t) {
  const a = hexA.match(/\w\w/g).map(x => parseInt(x, 16));
  const b = hexB.match(/\w\w/g).map(x => parseInt(x, 16));
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * t));
  return 'rgb(' + c.join(',') + ')';
}

function renderPins() {
  const wrap = document.getElementById('stackPins');
  wrap.innerHTML = '';
  for (let i = 1; i <= STACK_PINS; i++) {
    const pin = document.createElement('div');
    const t = i / STACK_PINS;
    const color = lerpColor('FFB020', 'FF4D6D', t);
    pin.className = 'pin' + (i <= selectedPins ? ' engaged' : '') + (i === selectedPins ? ' selected' : '');
    pin.dataset.pin = i;
    if (i <= selectedPins) {
      pin.style.background = color;
      pin.style.setProperty('--pin-glow', color);
    }
    pin.addEventListener('click', () => {
      selectedPins = i;
      renderPins();
      updateStackReadout();
    });
    wrap.appendChild(pin);
  }
  const loadRatio = selectedPins / STACK_PINS;
  wrap.style.boxShadow = loadRatio > 0 ? '0 0 ' + (10 + loadRatio * 20) + 'px 0 ' + lerpColor('FFB020', 'FF4D6D', loadRatio).replace('rgb', 'rgba').replace(')', ',' + (0.15 + loadRatio * 0.25) + ')') : 'none';
  updateStackReadout();
}
function updateStackReadout() {
  document.getElementById('stackWeightNum').textContent = selectedPins * STACK_INCREMENT;
  document.getElementById('stackWeightNum').style.color = lerpColor('FFB020', 'FF4D6D', selectedPins / STACK_PINS);
}
document.getElementById('stackUp').addEventListener('click', () => {
  if (selectedPins < STACK_PINS) selectedPins++;
  renderPins();
});
document.getElementById('stackDown').addEventListener('click', () => {
  if (selectedPins > 0) selectedPins--;
  renderPins();
});

function renderSetLog() {
  const log = document.getElementById('setLog');
  log.innerHTML = '';
  sheetSets.forEach((s, i) => {
    const row = document.createElement('div');
    row.className = 'set-log-row' + (editingSetIndex === i ? ' editing' : '');
    const weightText = s.weight != null ? s.weight + ' kg × ' + s.reps : s.reps + ' reps (bodyweight)';
    row.innerHTML = '<span data-edit-set="' + i + '"><span class="idx">#' + (i + 1) + '</span>' + weightText + '</span>' +
      '<button class="mini-btn" data-del-set="' + i + '" aria-label="Delete set"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
    log.appendChild(row);
  });
  log.querySelectorAll('[data-edit-set]').forEach(span => {
    span.addEventListener('click', () => startEditSet(Number(span.dataset.editSet)));
  });
  log.querySelectorAll('[data-del-set]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const i = Number(btn.dataset.delSet);
      if (editingSetIndex === i) cancelEditSet();
      sheetSets.splice(i, 1);
      renderSetLog();
      document.getElementById('setIndexDisplay').value = sheetSets.length + 1;
    });
  });
}

function startEditSet(i) {
  const s = sheetSets[i];
  if (!s) return;
  editingSetIndex = i;
  document.getElementById('repsInput').value = s.reps;
  if (sheetMode === 'stack') {
    selectedPins = s.weight != null ? Math.min(STACK_PINS, Math.max(0, Math.round(s.weight / STACK_INCREMENT))) : 0;
    renderPins();
  } else {
    document.getElementById('freeWeightInput').value = s.weight != null ? s.weight : '';
  }
  document.getElementById('addSetBtn').textContent = 'Update set #' + (i + 1);
  document.getElementById('repsInput').focus();
  renderSetLog();
}

function cancelEditSet() {
  editingSetIndex = null;
  document.getElementById('addSetBtn').textContent = 'Add set';
  document.getElementById('repsInput').value = '';
  document.getElementById('freeWeightInput').value = '';
}

document.getElementById('addSetBtn').addEventListener('click', () => {
  const reps = parseInt(document.getElementById('repsInput').value, 10);
  if (!reps || reps <= 0) {
    toast('Enter reps for this set');
    return;
  }
  let weight = null;
  if (sheetMode === 'stack') {
    weight = selectedPins * STACK_INCREMENT;
  } else {
    const w = parseFloat(document.getElementById('freeWeightInput').value);
    weight = isNaN(w) ? null : w;
  }

  if (editingSetIndex != null) {
    sheetSets[editingSetIndex] = { reps, weight };
    cancelEditSet();
    renderSetLog();
    return;
  }

  sheetSets.push({ reps, weight });
  renderSetLog();
  document.getElementById('repsInput').value = '';
  document.getElementById('setIndexDisplay').value = sheetSets.length + 1;
  document.getElementById('repsInput').focus();
  startRestTimer();
});

function startRestTimer() {
  clearInterval(restInterval);
  restRemaining = restDuration;
  const box = document.getElementById('restTimer');
  if (!box) return;
  box.style.display = 'flex';
  updateRestDisplay();
  restInterval = setInterval(() => {
    restRemaining--;
    if (restRemaining <= 0) {
      clearInterval(restInterval);
      box.style.display = 'none';
      if (navigator.vibrate) navigator.vibrate(200);
      toast('Rest done — next set');
      return;
    }
    updateRestDisplay();
  }, 1000);
}
function stopRestTimer() {
  clearInterval(restInterval);
  const box = document.getElementById('restTimer');
  if (box) box.style.display = 'none';
}
function updateRestDisplay() {
  const el = document.getElementById('restTimeDisplay');
  const ring = document.getElementById('restRing');
  if (!el) return;
  const m = Math.floor(restRemaining / 60);
  const s = restRemaining % 60;
  el.textContent = m + ':' + String(s).padStart(2, '0');
  if (ring) {
    const pct = Math.max(0, Math.min(100, (restRemaining / restDuration) * 100));
    ring.style.setProperty('--pct', pct.toFixed(1));
  }
}
const restAdd15Btn = document.getElementById('restAdd15');
if (restAdd15Btn) restAdd15Btn.addEventListener('click', () => { restRemaining += 15; updateRestDisplay(); });
const restSkipBtn = document.getElementById('restSkip');
if (restSkipBtn) restSkipBtn.addEventListener('click', stopRestTimer);

document.getElementById('doneExerciseBtn').addEventListener('click', () => {
  if (sheetSets.length > 0) {
    const cs = ensureCurrentSession();
    const idx = cs.exercises.findIndex(e => e.exId === sheetExercise.id);
    const entry = { exId: sheetExercise.id, name: sheetExercise.name, station: sheetExercise.station, type: sheetExercise.type, sets: sheetSets.slice() };
    if (idx >= 0) cs.exercises[idx] = entry; else cs.exercises.push(entry);
    save(STORAGE_CURRENT, cs);
    renderSessionBox();
  }
  closeLogSheet();
});

logOverlay.addEventListener('click', e => { if (e.target === logOverlay) closeLogSheet(); });

// ---------------------------------------------------------------
// History view
// ---------------------------------------------------------------
function renderHistory() {
  const wrap = document.getElementById('historyList');
  if (sessions.length === 0) {
    wrap.innerHTML = '<div class="empty"><span class="big">🗓</span>No workouts logged yet.<br>Finish a session and it will show up here.</div>';
    return;
  }
  wrap.innerHTML = '';
  sessions.forEach(sess => {
    const totalSets = sess.exercises.reduce((n, e) => n + e.sets.length, 0);
    const card = document.createElement('div');
    card.className = 'hist-day';
    card.innerHTML =
      '<div class="hist-day-head">' +
      '<div><div class="hist-date">' + formatDateLabel(sess.date) + '</div>' +
      '<div class="hist-sub">' + sess.exercises.length + ' exercises · ' + totalSets + ' sets</div></div>' +
      '<div style="display:flex;align-items:center;gap:8px;"><span class="hist-badge">' + stationSummary(sess) + '</span>' +
      '<svg class="chevron" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 9l6 6 6-6"/></svg></div>' +
      '</div><div class="hist-body"></div>';

    const body = card.querySelector('.hist-body');
    sess.exercises.forEach(ex => {
      const setsText = ex.sets.map(s => s.weight != null ? s.weight + '×' + s.reps : s.reps + ' reps').join('  ·  ');
      const row = document.createElement('div');
      row.className = 'hist-ex';
      row.innerHTML = '<div class="hist-ex-name">' + escapeHtml(ex.name) + '</div><div class="hist-ex-sets">' + setsText + '</div>';
      body.appendChild(row);
    });
    const actions = document.createElement('div');
    actions.className = 'hist-actions';
    actions.innerHTML = '<button class="btn btn-danger btn-sm" data-del-session="' + sess.id + '">Delete workout</button>';
    body.appendChild(actions);

    card.querySelector('.hist-day-head').addEventListener('click', () => card.classList.toggle('open'));
    wrap.appendChild(card);
  });

  wrap.querySelectorAll('[data-del-session]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      if (confirm('Delete this workout permanently?')) {
        sessions = sessions.filter(s => s.id !== btn.dataset.delSession);
        save(STORAGE_SESSIONS, sessions);
        renderHistory();
        renderStats();
        toast('Workout deleted');
      }
    });
  });
}

function stationSummary(sess) {
  const stset = new Set(sess.exercises.map(e => stationName(e.station)));
  const arr = Array.from(stset);
  return arr.length <= 2 ? arr.join(', ') : arr.length + ' stations';
}

// ---------------------------------------------------------------
// Progress view
// ---------------------------------------------------------------
function trainedExerciseIds() {
  const ids = new Set();
  sessions.forEach(s => s.exercises.forEach(e => ids.add(e.exId)));
  return ids;
}

function renderProgressSelect() {
  const sel = document.getElementById('progExSelect');
  const trained = trainedExerciseIds();
  const options = allExercises().filter(e => trained.has(e.id));
  sel.innerHTML = '';
  if (options.length === 0) {
    sel.innerHTML = '<option>No data yet</option>';
    sel.disabled = true;
    return;
  }
  sel.disabled = false;
  options.forEach(e => {
    const opt = document.createElement('option');
    opt.value = e.id;
    opt.textContent = e.name;
    sel.appendChild(opt);
  });
}
document.getElementById('progExSelect').addEventListener('change', renderProgressChart);

function renderProgress() {
  renderProgressSelect();
  renderProgressChart();
}

function renderProgressChart() {
  const sel = document.getElementById('progExSelect');
  const content = document.getElementById('progContent');
  if (sel.disabled) {
    content.innerHTML = '<div class="empty"><span class="big">📈</span>Log a few workouts to see progress here.</div>';
    return;
  }
  const exId = sel.value;

  // Gather chronological data points: one per session that included this exercise
  const points = [];
  sessions.slice().reverse().forEach(sess => {
    const entry = sess.exercises.find(e => e.exId === exId);
    if (!entry) return;
    const weights = entry.sets.map(s => s.weight || 0);
    const maxWeight = Math.max(...weights, 0);
    const volume = entry.sets.reduce((v, s) => v + (s.weight || 0) * s.reps, 0);
    points.push({ date: sess.date, maxWeight, volume });
  });

  const best = Math.max(...points.map(p => p.maxWeight), 0);
  const latest = points[points.length - 1];
  const isPR = latest && latest.maxWeight === best && best > 0;
  const totalSets = sessions.reduce((n, s) => {
    const e = s.exercises.find(ex => ex.exId === exId);
    return n + (e ? e.sets.length : 0);
  }, 0);

  let html = '<div class="prog-card">' +
    '<div class="prog-head"><div><div class="prog-metric">' + best + ' <span style="font-size:14px;color:var(--text-faint);">kg</span></div><div class="prog-metric-label">Best top set</div></div>' +
    '<div style="text-align:right;"><div class="prog-metric">' + totalSets + '</div><div class="prog-metric-label">Sets logged</div></div></div>' +
    '<canvas id="progCanvas" height="140"></canvas>';
  if (isPR) {
    html += '<div class="pr-strip"><span class="pr-pill">🏆 New PR this session</span></div>';
  }
  html += '</div>';
  content.innerHTML = html;

  drawChart(document.getElementById('progCanvas'), points);
}

function drawChart(canvas, points) {
  const dpr = window.devicePixelRatio || 1;
  const cssWidth = canvas.clientWidth || canvas.parentElement.clientWidth;
  const cssHeight = 140;
  canvas.width = cssWidth * dpr;
  canvas.height = cssHeight * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, cssWidth, cssHeight);

  if (points.length === 0) return;

  const padding = { top: 14, right: 10, bottom: 20, left: 10 };
  const w = cssWidth - padding.left - padding.right;
  const h = cssHeight - padding.top - padding.bottom;

  const maxVal = Math.max(...points.map(p => p.maxWeight), 1);
  const minVal = 0;

  const stepX = points.length > 1 ? w / (points.length - 1) : 0;

  function xFor(i) { return padding.left + stepX * i; }
  function yFor(v) { return padding.top + h - ((v - minVal) / (maxVal - minVal || 1)) * h; }

  // gridline
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padding.left, padding.top + h);
  ctx.lineTo(padding.left + w, padding.top + h);
  ctx.stroke();

  if (points.length === 1) {
    // single point: draw a dot centered
    const x = padding.left + w / 2;
    const y = yFor(points[0].maxWeight);
    ctx.fillStyle = '#2DD4C8';
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // line
  ctx.strokeStyle = '#2DD4C8';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  points.forEach((p, i) => {
    const x = xFor(i), y = yFor(p.maxWeight);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.stroke();

  // fill under line
  const grad = ctx.createLinearGradient(0, padding.top, 0, padding.top + h);
  grad.addColorStop(0, 'rgba(45,212,200,0.25)');
  grad.addColorStop(1, 'rgba(45,212,200,0)');
  ctx.lineTo(xFor(points.length - 1), padding.top + h);
  ctx.lineTo(xFor(0), padding.top + h);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  // points
  points.forEach((p, i) => {
    const x = xFor(i), y = yFor(p.maxWeight);
    ctx.fillStyle = '#12151A';
    ctx.beginPath();
    ctx.arc(x, y, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2DD4C8';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  });
}

// ---------------------------------------------------------------
// Settings sheet
// ---------------------------------------------------------------
const settingsOverlay = document.getElementById('settingsOverlay');
document.getElementById('settingsBtn').addEventListener('click', () => {
  updateRestDurationDisplay();
  settingsOverlay.classList.add('show');
});
settingsOverlay.addEventListener('click', e => { if (e.target === settingsOverlay) settingsOverlay.classList.remove('show'); });

const machineOverlay = document.getElementById('machineOverlay');
document.getElementById('machineBtn').addEventListener('click', () => machineOverlay.classList.add('show'));
document.getElementById('closeMachineBtn').addEventListener('click', () => machineOverlay.classList.remove('show'));
machineOverlay.addEventListener('click', e => { if (e.target === machineOverlay) machineOverlay.classList.remove('show'); });

function updateRestDurationDisplay() {
  const el = document.getElementById('restDurationVal');
  if (el) el.textContent = restDuration + 's';
}
const restDecBtn = document.getElementById('restDurationDec');
const restIncBtn = document.getElementById('restDurationInc');
if (restDecBtn) restDecBtn.addEventListener('click', () => {
  restDuration = Math.max(15, restDuration - 15);
  save(STORAGE_REST_DURATION, restDuration);
  updateRestDurationDisplay();
});
if (restIncBtn) restIncBtn.addEventListener('click', () => {
  restDuration = Math.min(300, restDuration + 15);
  save(STORAGE_REST_DURATION, restDuration);
  updateRestDurationDisplay();
});

document.getElementById('exportBtn').addEventListener('click', () => {
  const data = { sessions, customExercises, exportedAt: new Date().toISOString() };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'stack-backup-' + todayISO() + '.json';
  a.click();
  URL.revokeObjectURL(url);
  toast('Backup downloaded');
});

document.getElementById('importBtn').addEventListener('click', () => document.getElementById('importFile').click());
document.getElementById('importFile').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!Array.isArray(data.sessions)) throw new Error('bad format');
      sessions = data.sessions;
      customExercises = Array.isArray(data.customExercises) ? data.customExercises : [];
      save(STORAGE_SESSIONS, sessions);
      save(STORAGE_CUSTOM_EX, customExercises);
      renderAll();
      toast('Backup restored');
    } catch (err) {
      toast('Could not read that file');
    }
  };
  reader.readAsText(file);
  e.target.value = '';
});

document.getElementById('resetBtn').addEventListener('click', () => {
  if (confirm('This deletes every logged workout on this device. Continue?')) {
    sessions = [];
    customExercises = [];
    currentSession = null;
    localStorage.removeItem(STORAGE_SESSIONS);
    localStorage.removeItem(STORAGE_CUSTOM_EX);
    localStorage.removeItem(STORAGE_CURRENT);
    renderAll();
    settingsOverlay.classList.remove('show');
    toast('All data cleared');
  }
});

// ---------------------------------------------------------------
// Add custom exercise sheet
// ---------------------------------------------------------------
const addExOverlay = document.getElementById('addExOverlay');
document.getElementById('addExerciseBtn').addEventListener('click', () => {
  settingsOverlay.classList.remove('show');
  const stationSel = document.getElementById('newExStation');
  stationSel.innerHTML = STATIONS.map(s => '<option value="' + s.id + '">' + s.name + '</option>').join('');
  document.getElementById('newExName').value = '';
  addExOverlay.classList.add('show');
});
addExOverlay.addEventListener('click', e => { if (e.target === addExOverlay) addExOverlay.classList.remove('show'); });

document.getElementById('saveNewExBtn').addEventListener('click', () => {
  const name = document.getElementById('newExName').value.trim();
  if (!name) { toast('Give it a name'); return; }
  const station = document.getElementById('newExStation').value;
  const type = document.getElementById('newExType').value;
  const id = 'custom_' + Date.now();
  customExercises.push({ id, name, station, muscle: 'Custom', type });
  save(STORAGE_CUSTOM_EX, customExercises);
  addExOverlay.classList.remove('show');
  renderExerciseList();
  toast('Exercise added');
});

// ---------------------------------------------------------------
// Init
// ---------------------------------------------------------------
function renderAll() {
  renderStats();
  renderPlan();
  renderRepeatButton();
  renderTemplates();
  renderStationChips();
  renderExerciseList();
  renderSessionBox();
}
renderAll();

// register service worker for offline use (best-effort, ignored on file:// or unsupported)
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}
