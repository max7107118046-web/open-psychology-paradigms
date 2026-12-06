// Edit the words, ink colors and response keys here to adapt this Stroop task.
function stroopColors() {
  return [
    { name: 'red', key: 'f', ink: '#b12d2d' },
    { name: 'green', key: 'j', ink: '#20713a' },
    { name: 'blue', key: 'k', ink: '#245ac4' }
  ];
}

function stroopTrials(colors) {
  const trials = colors.flatMap((ink, i) => [
    { word: ink.name, ink }, { word: colors[(i + 1) % colors.length].name, ink }
  ]);
  for (let i = trials.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [trials[i], trials[j]] = [trials[j], trials[i]];
  }
  return trials;
}

function buildTimeline() {
  const colors = stroopColors();
  return stroopTrials(colors).map(({ word, ink }, index) => {
    const pressKey = event => {
      const choice = colors.findIndex(color => color.key === event.key.toLowerCase());
      if (choice < 0 || event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
      const button = document.querySelectorAll('#jspsych-html-button-response-btngroup button')[choice];
      if (button) { event.preventDefault(); button.click(); }
    };
    return {
      type: jsPsychHtmlButtonResponse,
      stimulus: '<p>Respond to the ink color. Ignore the word.</p><h1 style="color:' + ink.ink + '">' + word.toUpperCase() + '</h1>',
      choices: colors.map(color => color.key.toUpperCase() + ' · ' + color.name),
      data: { trial: index + 1, word, ink_color: ink.name, condition: word === ink.name ? 'congruent' : 'incongruent', expected_key: ink.key },
      on_load() { document.addEventListener('keydown', pressKey); },
      on_finish(row) {
        document.removeEventListener('keydown', pressKey);
        row.response = colors[row.response]?.key ?? null;
        row.correct = Number(row.response === ink.key);
        row.rt_ms = row.rt;
      }
    };
  });
}
