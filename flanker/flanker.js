'use strict';

// Timing constants (ms) — edit here to adapt for your protocol.
const FIXATION_MS = 400;
const RESPONSE_DEADLINE_MS = 1500;
const ITI_MS = 300;
const FIELDS = ['trial', 'stimulus_array', 'target_dir', 'congruency', 'response', 'correct', 'rt'];

const TEMPLATES = [
  { stimulus_array: '<<<<<', target_dir: 'left', congruency: 'congruent', expected: 'f' },
  { stimulus_array: '>>>>>', target_dir: 'right', congruency: 'congruent', expected: 'j' },
  { stimulus_array: '>><>>', target_dir: 'left', congruency: 'incongruent', expected: 'f' },
  { stimulus_array: '<<><<', target_dir: 'right', congruency: 'incongruent', expected: 'j' },
  { stimulus_array: '--<--', target_dir: 'left', congruency: 'neutral', expected: 'f' },
  { stimulus_array: '-->--', target_dir: 'right', congruency: 'neutral', expected: 'j' },
];

const el = id => document.getElementById(id);
let trials = [];
let rows = [];
let onset = null;
let timerId = null;
let phase = 'idle';

function buildTrials() {
  const list = [...TEMPLATES, ...TEMPLATES];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function setKeysDisabled(disabled) {
  for (const btn of el('keys').querySelectorAll('button')) btn.disabled = disabled;
}

function nextTrial() {
  if (rows.length >= trials.length) {
    phase = 'done';
    el('play').hidden = true;
    showResults();
    return;
  }
  phase = 'fixation';
  onset = null;
  setKeysDisabled(true);
  el('progress').textContent = `Trial ${rows.length + 1} of ${trials.length}`;
  el('stimulus').textContent = '+';
  el('stimulus').style.color = '#53646b';
  timerId = setTimeout(() => {
    phase = 'stimulus';
    const current = trials[rows.length];
    el('stimulus').textContent = current.stimulus_array;
    el('stimulus').style.color = '#1c2b39';
    setKeysDisabled(false);
    el('stimulus').focus({ preventScroll: true });
    requestAnimationFrame(ts => {
      onset = ts;
      timerId = setTimeout(() => recordResponse(''), RESPONSE_DEADLINE_MS);
    });
  }, FIXATION_MS);
}

function recordResponse(key) {
  if (phase !== 'stimulus') return;
  if (timerId) { clearTimeout(timerId); timerId = null; }
  phase = 'iti';
  setKeysDisabled(true);
  const rt = key && onset !== null ? Math.max(0, Math.round(performance.now() - onset)) : '';
  const current = trials[rows.length];
  rows.push({
    trial: rows.length + 1,
    stimulus_array: current.stimulus_array,
    target_dir: current.target_dir,
    congruency: current.congruency,
    response: key || 'timeout',
    correct: key ? Number(key === current.expected) : 0,
    rt,
  });
  el('stimulus').textContent = '';
  timerId = setTimeout(nextTrial, ITI_MS);
}

function showResults() {
  const tbody = document.querySelector('tbody');
  tbody.replaceChildren();
  for (const row of rows) {
    const tr = tbody.insertRow();
    for (const f of FIELDS) tr.insertCell().textContent = row[f];
  }
  const acc = rows.filter(r => r.correct === 1).length;
  const cong = rows.filter(r => r.correct === 1 && r.congruency === 'congruent' && r.rt !== '').map(r => r.rt);
  const incong = rows.filter(r => r.correct === 1 && r.congruency === 'incongruent' && r.rt !== '').map(r => r.rt);
  const mean = arr => arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : null;
  const mc = mean(cong);
  const mi = mean(incong);
  const cost = mc !== null && mi !== null ? ` Flanker interference (incong - cong): ${mi - mc} ms.` : '';
  el('summary').textContent = `${acc} of ${rows.length} correct.${cost}`;
  el('results').hidden = false;
  el('start').hidden = false;
  el('start').textContent = 'Run again';
  el('results-title').focus();
}

el('start').onclick = () => {
  if (timerId) { clearTimeout(timerId); timerId = null; }
  trials = buildTrials();
  rows = [];
  el('results').hidden = true;
  el('summary').textContent = '';
  el('start').hidden = true;
  el('play').hidden = false;
  nextTrial();
};

for (const btn of el('keys').querySelectorAll('button')) {
  btn.onclick = () => recordResponse(btn.dataset.key);
}

document.addEventListener('keydown', event => {
  if (phase !== 'stimulus') return;
  const key = event.key.toLowerCase();
  if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
  if (key === 'f' || key === 'j') {
    event.preventDefault();
    recordResponse(key);
  }
});

el('download').onclick = () => {
  const csv = '\uFEFF' + [FIELDS.join(','), ...rows.map(r => FIELDS.map(f => r[f]).join(','))].join('\r\n') + '\r\n';
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'flanker-trials.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
