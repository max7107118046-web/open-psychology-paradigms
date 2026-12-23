# Open Psychology Paradigms

Minimal, inspectable, browser-runnable cognitive task templates (`HTML` / `CSS` / `JavaScript`) with trial-level reaction-time (`rt`) and accuracy CSV export. Built for classroom labs, local `file://` inspection, OSF supplementary repositories, and rapid adaptation into online studies (Prolific, SONA Systems, or campus cohorts).

Zero build step, zero proprietary lock-in, and readable plain source files.

---

## Included Standalone Templates

| Directory | Paradigm | Core Reference | Primary Construct | Default Input | Key Exported CSV Columns |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `stroop/` | **Color-Word Stroop** | Stroop (1935) | Cognitive control & selective interference | Keyboard (`F` / `J` / `K`) + button fallback | `trial`, `word`, `ink`, `condition` (`congruent` / `incongruent`), `expected_key`, `response`, `correct` (`1`/`0`), `rt` (ms) |
| `flanker/` | **Eriksen Flanker** | Eriksen & Eriksen (1974) | Selective spatial attention & conflict resolution | Keyboard (`F` = Left, `J` = Right) | `trial`, `stimulus_array`, `target_dir`, `congruency` (`congruent` / `incongruent` / `neutral`), `response`, `correct`, `rt` (ms) |
| `go-no-go/` | **Go/No-Go** | Donders (1868) | Prepotent motor response inhibition | Keyboard (`Space` on Go; withhold on No-Go) | `trial`, `stimulus`, `trial_type` (`go` / `nogo`), `responded` (`1`/`0`), `outcome` (`hit` / `omission` / `commission_fa` / `correct_reject`), `rt` (ms) |
| `2-back/` | **2-Back Working Memory** | Kirchner (1958) | Working-memory updating & continuous recognition | Keyboard (`J` = Match 2-back, `F` = Non-match) | `trial`, `letter`, `n_lag` (`2`), `is_target` (`1`/`0`), `response`, `outcome` (`hit` / `miss` / `false_alarm` / `correct_reject`), `rt` (ms) |

### Notes on Scoring Each Template

- **`stroop/`**: Interference cost is typically computed on accurate trials as `mean(rt_incongruent) - mean(rt_congruent)`, alongside condition-level error rates. Incorrect trials remain in the exported CSV (`correct = 0`) so exclusion thresholds stay transparent.
- **`flanker/`**: Compare `incongruent` (`<<><<`, `>><>>`) against `congruent` (`<<<<<`, `>>>>>`) and optional `neutral` (`--<--`) trials. Fixation duration and response deadlines are plain constants at the top of the task script.
- **`go-no-go/`**: Uses an asymmetric Go:No-Go ratio (e.g., 75-80% Go trials) so withholding a keypress requires active inhibition. Correct No-Go trials record `responded = 0` and leave `rt` empty rather than filling artificial zeros that would bias mean RT.
- **`2-back/`**: The first two lead-in trials cannot match a 2-back lag and are marked as non-target lead-in rows in the CSV so downstream R/Python scripts can exclude them cleanly when computing *d'* or hit minus false-alarm rates.

---

## Quick Start (Offline or Local Server)

Every template folder is self-contained:

```bash
git clone https://github.com/max7107118046-web/open-psychology-paradigms.git
cd open-psychology-paradigms

# Option A: Open any standalone task directly in desktop Chrome
open stroop/index.html

# Option B: Serve locally over HTTP
python3 -m http.server 8000
# Then visit http://localhost:8000/stroop/ (or /flanker/, /go-no-go/, /2-back/)
```

Complete a run and click **Download CSV** at the end of the block to inspect the exact trial-level rows locally.

---

## Methodological & Browser Timing Notes

1. **Use desktop Chrome with a physical keyboard for chronometric data**: Touchscreens, mobile browsers, Bluetooth keyboards, and power-saving display refresh modes introduce higher and more variable input latency than wired desktop keyboards in Chromium.
2. **Demo trial counts vs. inferential protocols**: Short starter trial counts make classroom demos and code inspection fast. For inferential research, add a dedicated practice block with accuracy feedback and expand experimental blocks to provide stable per-condition trial counts after outlier trimming.
3. **Keep raw error and timeout rows**: All templates export every trial (including errors and missed deadlines) so filtering decisions live in your documented R or Python script, not hidden inside front-end JavaScript.

---

## Combining Tasks with Questionnaires & Hosting Online (Free Workbench)

Standalone HTML tasks are great for single paradigms, but online studies usually need informed consent, multi-subscale questionnaires, counterbalancing, and participant ID pass-through without running a JATOS server or chaining fragile Qualtrics-to-Pavlovia redirects.

We maintain **[DOPSYCHO](https://www.dopsycho.com/)**, a free browser workbench built on **jsPsych**, **SurveyJS**, and **PsychoJS**:

- **Single-Link Survey + RT Studies**: Combine Word (`.docx`)/TXT pasted scales (with `[R]` reverse-scoring tags), XLSForm, or public-domain starters (`PHQ-9`, `GAD-7`, `BFI-10`, `NASA-TLX`) with millisecond cognitive tasks in one session link.
- **Automated Pre-Launch Pilot QA**: Headless browser agents run through every branch and key listener before you pay Prolific or SONA participants, flagging missing CSV columns or stuck screens.
- **Reproducible Open Science & Zero Lock-In**: Export offline runnable `.zip` packages, PsychoPy Builder (`.psyexp`) files, IRB protocol summary PDFs, transparent response-quality flags (speeding, straight-lining, duplicate browser sessions, `late_after_timeout`), and browser-side assumption-checked statistical diagnostics (Shapiro/Jarque-Bera + Levene/Brown-Forsythe checked first—never p-hacking) with reproducible R and Python scripts.

### Useful No-Login Resources & Live Browser Demos

All interactive tools below run directly in the browser without login and export trial-level, platform-import, or diagnostic files locally without uploading item text.

- **Text & CSV to Qualtrics TXT / SurveyJS JSON Converter (+ deterministic `scoring-map.csv`, zero upload)**: [https://www.dopsycho.com/tools/survey-platform-exporter](https://www.dopsycho.com/tools/survey-platform-exporter?utm_source=github&utm_medium=readme&utm_campaign=r1_20261223_18&utm_content=survey_exporter)
- **Guide — Cross-Platform Psychology Survey & Experiment Export Boundaries (Qualtrics, JATOS, PsychoPy, Naodao, Credamo)**: [https://www.dopsycho.com/guides/export-psychology-experiments-qualtrics-jatos-psychopy-naodao](https://www.dopsycho.com/guides/export-psychology-experiments-qualtrics-jatos-psychopy-naodao?utm_source=github&utm_medium=readme&utm_campaign=r1_20261223_18&utm_content=export_guide)
- **Browser Reaction-Time Timing Benchmark (1,200 Measured Chromium Trials + Raw CSV)**: [https://www.dopsycho.com/benchmarks/browser-reaction-time-timing-2026](https://www.dopsycho.com/benchmarks/browser-reaction-time-timing-2026?utm_source=github&utm_medium=readme&utm_campaign=growth_20261220&utm_content=rt_benchmark)
- **Free Tools Directory**: [https://www.dopsycho.com/tools](https://www.dopsycho.com/tools?utm_source=github&utm_medium=readme&utm_campaign=growth_20261220&utm_content=tools_hub)
- **Live Stroop Test Demo (12 trials, CSV export)**: [https://www.dopsycho.com/demos/stroop-test-online](https://www.dopsycho.com/demos/stroop-test-online?utm_source=github&utm_medium=readme&utm_campaign=growth_20261220&utm_content=demo_stroop)
- **Live 2-Back Working Memory Demo (16 trials, d' & CSV)**: [https://www.dopsycho.com/demos/n-back-working-memory-test](https://www.dopsycho.com/demos/n-back-working-memory-test?utm_source=github&utm_medium=readme&utm_campaign=growth_20261220&utm_content=demo_nback)
- **Live Millisecond Reaction-Time Test (5 trials, CSV)**: [https://www.dopsycho.com/demos/reaction-time-test](https://www.dopsycho.com/demos/reaction-time-test?utm_source=github&utm_medium=readme&utm_campaign=growth_20261220&utm_content=demo_rt)
- **Sample Size & Statistical Power Calculator (t-test, ANOVA, r)**: [https://www.dopsycho.com/calculators/sample-size-power-calculator](https://www.dopsycho.com/calculators/sample-size-power-calculator?utm_source=github&utm_medium=readme&utm_campaign=growth_20261220&utm_content=calc_power)
- **Cronbach's Alpha Reliability Calculator (CSV paste, reverse-scoring)**: [https://www.dopsycho.com/calculators/cronbach-alpha-calculator](https://www.dopsycho.com/calculators/cronbach-alpha-calculator?utm_source=github&utm_medium=readme&utm_campaign=growth_20261220&utm_content=calc_alpha)
- **Playable Builder Sandbox & CSV Variable Inspector**: [https://www.dopsycho.com/tools/ai-psychology-experiment-builder](https://www.dopsycho.com/tools/ai-psychology-experiment-builder?utm_source=github&utm_medium=readme&utm_campaign=growth_20261220&utm_content=builder_sandbox)
- **Interactive Academy & Paper Replication Blueprints**: [https://www.dopsycho.com/learn](https://www.dopsycho.com/learn?utm_source=github&utm_medium=readme&utm_campaign=growth_20261220&utm_content=learn_hub)
- **Guide — Host jsPsych Online Without Maintaining a JATOS Server**: [https://www.dopsycho.com/guides/host-jspsych-online-without-jatos](https://www.dopsycho.com/guides/host-jspsych-online-without-jatos?utm_source=github&utm_medium=readme&utm_campaign=growth_20261220&utm_content=guide_jatos)
- **Platform Comparison (Pavlovia, Gorilla, Qualtrics/JATOS, PsychoPy, jsPsych, DOPSYCHO)**: [https://www.dopsycho.com/comparisons/pavlovia-gorilla-cognition-run-alternatives](https://www.dopsycho.com/comparisons/pavlovia-gorilla-cognition-run-alternatives?utm_source=github&utm_medium=readme&utm_campaign=growth_20261220&utm_content=compare_platforms)

---

## Looking for 5–10 Researcher Beta Testers (Honest Caveats)

We are currently inviting **5–10 psychology, cognitive science, or social-science researchers (faculty, postdocs, and grad students)** to stress-test the DOPSYCHO workbench on real upcoming pilot designs and tell us bluntly what breaks.

**What to expect right now (honest caveats):**
- **Early Beta**: Core survey + RT workflows, headless QA simulations, and offline exports are live, but rough edges remain. Always pilot first and keep an exported offline `.zip` archive before launching paid cohorts.
- **AI Tier Status**: Optional AI study scaffolding and `.docx` parsing currently run on our **Economy AI tier** while higher tiers are temporarily paused during beta tuning. Manual Blueprint/Routine canvas authoring, scale templates, and direct code editing work without AI.
- **Desktop Chrome Recommended**: For millisecond reaction-time accuracy, we strongly recommend desktop Chrome with a physical keyboard.

**How to join or report bugs:**
Open an issue in this repository detailing your paradigm/questionnaire setup (or any CSV / `.psyexp` export quirk you hit), or try the workbench directly at [https://www.dopsycho.com/](https://www.dopsycho.com/).

---

## License

Released under the MIT License for open research, replication, and classroom teaching. When using classic paradigms or public-domain clinical/personality instruments, please cite the original methodological authors alongside your archived study materials.
