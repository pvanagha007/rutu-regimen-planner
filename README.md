# Ritu Regimen Planner: the Mattur register

Author: Anagha P V

> **Folder name:** `json-csv-ritu-regimen-planner`

A story-driven browser lesson that teaches Python's **`json` and `csv` modules**. You are an excavator at Mattur who is pulled into a village that lives by the six ritus of ritucharya (the seasonal regimen). The village healer, Vaidya Revati, needs someone to keep her register. Every chapter is a small job on that register, and you write and run real Python to do it.

## Concepts covered

- Reading a JSON file into dicts and lists: `open(..., encoding="utf-8")`, `json.load`
- Searching a list of dicts and returning `None` when nothing matches
- Damaged JSON and missing keys: `json.loads`, `json.JSONDecodeError`, `dict.get`
- Writing CSV from dicts: `csv.DictWriter`, `writeheader`, `writerows`, `newline=""`
- Reading CSV: `csv.DictReader`, converting text with `int()`, `dict.setdefault`
- Writing JSON: `json.dump`, `indent`, `ensure_ascii=False`, what JSON cannot store (`date`, `set`), and a write-then-read round trip

## How the learning flows

| Chapter | The job in the story | What the learner writes |
|---|---|---|
| Prologue | The dig at Mattur, the jar, Vaidya Revati | Nothing. Story only. |
| 1. The register | Read the six pages | Load `ritus.json`, print the count and the first name |
| 2. The farmer's question | A farmer asks which dosha tendency his harvest month has | `tendency_for(data, month)` |
| 3. A torn page | Rain damages a page; some pages have no yoga entry | `read_page(text)` with `try/except`, `yoga_for(ritu)` with `.get` |
| 4. The daily log | Record how many guidelines were followed each day | Write `adherence.csv` with `DictWriter` |
| 5. Reading it back | Summarise each ritu | Read the CSV, convert to `int`, build a summary dict |
| 6. The closing report | One report for the next village | Convert a `date` and a `set`, write `report.json`, read it back and compare |
| Epilogue | Back in the trench | A recap table |

Each chapter shows the story, a short concept note with a small example, the task, and optional hints. The learner writes Python in an editor and can **Run** it or **Check** it. A file pane shows the real files the code reads and writes (`ritus.json`, `adherence.csv`, `report.json`). A worked answer unlocks after the first run.

## How the Python runs

Code runs as real Python in the browser through Pyodide (v0.27.7, from jsDelivr), in a web worker, so an endless loop is stopped after 10 seconds and the page stays responsive. This is the same runtime PyBe's shared player uses.

Checks are short Python programs (`js/lessons.js`, field `check`) that run after the learner's code and inspect the real results: variables, function behaviour and the files that were written. A few also look at what was printed.

Each run starts from the same files, so results do not depend on earlier runs.

## Entry point

`index.html`

## Dependencies

- A modern browser (Chrome, Edge, Firefox or Safari).
- Internet access the first time Python runs, to download Pyodide from jsDelivr. After that the browser caches it.
- No npm packages, no build step, no backend, no LLM calls, no generated images, no scores, stars or badges.

## How to run

Browsers block ES modules and web workers on `file://` pages, so serve the folder:

```bash
cd json-csv-ritu-regimen-planner
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Any static file server works.

## Project files

- `index.html`: page shell
- `css/style.css`: styles (four-colour palette, system fonts, no animation)
- `js/app.js`: chapters, editor, results, file pane, routing
- `js/lessons.js`: all story text, tasks, hints, starter code, worked answers and checks
- `js/runner.js`: starts the Pyodide worker and enforces the time limit
- `js/python.worker.js`: loads Pyodide and runs one exercise at a time
- `js/harness.py`: runs the learner's code, then the checks, and reports errors in a beginner-friendly form
- `data/ritus.json`: the register the learner reads
- `tools/verify_lessons.py`: runs every worked answer and starter through the same harness in plain CPython (needs Python 3.10+ and Node)

## Checking the lessons

```bash
python3 tools/verify_lessons.py
```

It confirms that every worked answer passes every check, every starter does not already pass, and that common mistakes (missing `newline=""`, a bare `except`, forgetting `int()`, forgetting `ensure_ascii=False`, saving a `date` directly) are caught.

## Content notes

- The seasonal content is a simplified summary of a talk on ritucharya by Dr Padmavathi Pramod K S (<https://www.youtube.com/watch?v=O8BF1NVsRtE>), which cites the Charaka Samhita. It covers the six ritus, the dosha or agni tendency of each, and the food, lifestyle and yoga guidance the talk mentions.
- Where the talk names no yoga practice for a season (Sharad, Hemanta), the register has no `yoga` key on purpose. Chapter 3 uses that to teach `.get()`.
- The month ranges in `data/ritus.json` are **not** from the talk. They use the common two-months-per-season approximation (Shishira Jan-Feb, Vasanta Mar-Apr, Grishma May-Jun, Varsha Jul-Aug, Sharad Sep-Oct, Hemanta Nov-Dec). Traditions and regions differ, and the data file says so.
- The story is fictional and the lesson says it is educational only, not medical advice.
