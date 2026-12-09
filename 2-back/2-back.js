'use strict';

const N_LAG = 2;
const LETTERS = ['B', 'C', 'D', 'G', 'H', 'K', 'P', 'T'];
const RESPONSE_DEADLINE_MS = 2200;
const ITI_MS = 350;
const FIELDS = ['trial', 'letter', 'n_lag', 'is_target', 'response', 'outcome', 'rt'];

const el = id => document.getElementById(id);
let trials = [];
let rows = [];
let onset = null;
let timerId = null;
let phase = 'idle';

function buildSequence() {
  // 12 trials: indices 0..1 are lead-in (is_target = 0), indices 2..11 include 4 exact 2-back targets.
  const targetPositions = new Set();
  while (targetPositions.size < 4) {
    targetPositions.add(2 + Math.floor(Math.random() * 10));
  }
  const seq = [];
  for (let i = 0; i < 12; i++) {
    let letter;
    if (i >= N_LAG && targetPositions.has(i)) {
      letter = seq[i - N_LAG].letter;
      seq.push({ letter, is_target: 1, lead_in: false });
    } else {
      const forbidden = i >= N_LAG ? seq[i - N_LAG].letter : null;
      const pool = LETTERS.filter(l => l !== forbidden);
      letter = pool[Math.floor(Math.random() * pool.length)];
      seq.push({ letter, is_target: 0, lead_in: i < N_LAG });
    }
  }
  return seq;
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
  phase = 'stimulus';
  onset = null;
  const current = trials[rows.length];
  el('progress').textContent = `Trial ${rows.length + 1} of ${trials.length}${current.lead_in ? ' (lead-in)' : ''}`;
  el('stimulus').textContent = current.letter;
  el('stimulus').style.color = '#1c2b39';
  setKeysDisabled(false);
  el('stimulus').focus({ preventScroll: true });
  requestAnimationFrame(ts => {
    onset = ts;
    timerId = setTimeout(() => recordResponse(''), RESPONSE_DEADLINE_MS);
  });
}

function recordResponse(key) {
  if (phase !== 'stimulus') return;
  if (timerId) { clearTimeout(timerId); timerId = null; }
  phase = 'iti';
  setKeysDisabled(true);
  const rt = key && onset !== null ? Math.max(0, Math.round(performance.now() - onset)) : '';
  const current = trials[rows.length];
  let outcome;
  if (current.lead_in) {
    outcome = 'lead_in';
  } else if (current.is_target === 1) {
    outcome = key === 'j' ? 'hit' : 'miss';
  } else {
    outcome = key === 'j' ? 'false_alarm' : 'correct_reject';
  }
  rows.push({
    trial: rows.length + 1,
    letter: current.letter,
    n_lag: N_LAG,
    is_target: current.is_target,
    response: key || 'timeout',
    outcome,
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
  const scored = rows.slice(N_LAG);
  const hits = scored.filter(r => r.outcome === 'hit').length;
  const targets = scored.filter(r => r.is_target === 1).length;
  const fas = scored.filter(r => r.outcome === 'false_alarm').length;
  el('summary').textContent = `2-back hits: ${hits}/${targets}; false alarms: ${fas}/${scored.length - targets} (first 2 lead-in trials excluded).`;
  el('results').hidden = false;
  el('start').hidden = false;
  el('start').textContent = 'Run again';
  el('results-title').focus();
}

el('start').onclick = () => {
  if (timerId) { clearTimeout(timerId); timerId = null; }
  trials = buildSequence();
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
  a.download = '2-back-trials.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
