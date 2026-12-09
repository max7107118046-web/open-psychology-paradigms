'use strict';

const FIXATION_MS = 350;
const STIMULUS_WINDOW_MS = 1000;
const ITI_MS = 250;
const FIELDS = ['trial', 'stimulus', 'trial_type', 'responded', 'outcome', 'rt'];

const el = id => document.getElementById(id);
let trials = [];
let rows = [];
let onset = null;
let timerId = null;
let phase = 'idle';

function buildTrials() {
  // 12 Go (80%) + 3 No-Go (20%)
  const list = [
    ...Array.from({ length: 12 }, () => ({ stimulus: 'O', trial_type: 'go', color: '#20713a' })),
    ...Array.from({ length: 3 }, () => ({ stimulus: 'X', trial_type: 'nogo', color: '#b12d2d' })),
  ];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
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
  el('go-btn').disabled = true;
  el('progress').textContent = `Trial ${rows.length + 1} of ${trials.length}`;
  el('stimulus').textContent = '+';
  el('stimulus').style.color = '#53646b';
  timerId = setTimeout(() => {
    phase = 'stimulus';
    const current = trials[rows.length];
    el('stimulus').textContent = current.stimulus;
    el('stimulus').style.color = current.color;
    el('go-btn').disabled = false;
    el('stimulus').focus({ preventScroll: true });
    requestAnimationFrame(ts => {
      onset = ts;
      timerId = setTimeout(() => finishTrial(false), STIMULUS_WINDOW_MS);
    });
  }, FIXATION_MS);
}

function finishTrial(responded) {
  if (phase !== 'stimulus') return;
  if (timerId) { clearTimeout(timerId); timerId = null; }
  phase = 'iti';
  el('go-btn').disabled = true;
  const rt = responded && onset !== null ? Math.max(0, Math.round(performance.now() - onset)) : '';
  const current = trials[rows.length];
  let outcome;
  if (current.trial_type === 'go') {
    outcome = responded ? 'hit' : 'omission';
  } else {
    outcome = responded ? 'commission_fa' : 'correct_reject';
  }
  rows.push({
    trial: rows.length + 1,
    stimulus: current.stimulus,
    trial_type: current.trial_type,
    responded: Number(responded),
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
  const hits = rows.filter(r => r.outcome === 'hit').length;
  const fa = rows.filter(r => r.outcome === 'commission_fa').length;
  const hitRts = rows.filter(r => r.outcome === 'hit' && r.rt !== '').map(r => r.rt);
  const meanRt = hitRts.length ? Math.round(hitRts.reduce((a, b) => a + b, 0) / hitRts.length) : null;
  el('summary').textContent = `Go hits: ${hits}/12${meanRt !== null ? ` (mean ${meanRt} ms)` : ''}; No-Go false alarms: ${fa}/3.`;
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

el('go-btn').onclick = () => finishTrial(true);

document.addEventListener('keydown', event => {
  if (phase !== 'stimulus') return;
  if (event.code === 'Space' && !event.repeat && !event.ctrlKey && !event.altKey && !event.metaKey) {
    event.preventDefault();
    finishTrial(true);
  }
});

el('download').onclick = () => {
  const csv = '\uFEFF' + [FIELDS.join(','), ...rows.map(r => FIELDS.map(f => r[f]).join(','))].join('\r\n') + '\r\n';
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'go-no-go-trials.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
