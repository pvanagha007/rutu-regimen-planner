// All story text, exercises and checks live here.
// Inline `code` in strings is rendered as <code>. Python blocks use String.raw so
// backslashes stay exactly as written.

export const META = {
  title: "Ritu Regimen Planner",
  subtitle: "The Mattur register",
  epigraph:
    "One should always follow the regimen suitable to the seasons for maintaining health and preventing disease.",
  epigraphSource: "Charaka Samhita, Sutrasthana 6.3, as cited in the talk this story draws on",
  disclaimer:
    "This is a fictional story. The seasonal guidance is a simplified summary of one talk on ritucharya and is here only to give the Python something to work on. It is not medical advice.",
};

const SEED_LOG = `date,ritu,followed,total
2026-07-01,Varsha,3,4
2026-07-02,Varsha,4,4
2026-07-03,Varsha,2,4
2026-09-20,Sharad,4,5
2026-09-21,Sharad,3,5
2026-09-22,Sharad,5,5
`;

export const PROLOGUE = {
  id: "prologue",
  title: "Mattur",
  kind: "story",
  paragraphs: [
    "Mattur, Karnataka. It is the third day of a dig in a dry field behind the village. Your trowel scrapes against something that is not stone.",
    "It is a sealed clay jar. Inside, wrapped in cloth, there is a bundle of palm leaves tied with a cord. You lift the bundle towards the light.",
    "The light changes.",
    "You are standing in the same field, but now there is a roof overhead, and a woman at a wooden desk is looking at you as if you were expected.",
    "\"You are late,\" says Vaidya Revati. \"The season is turning, and nobody here does anything without first asking which ritu it is.\"",
    "She pushes the bundle across the desk. \"I keep the register of the six ritus. My hands are tired. Whoever sits in this chair keeps the records now, and today that is you.\"",
  ],
  action: "Take the chair",
};

export const EPILOGUE = {
  id: "epilogue",
  title: "Back in the trench",
  kind: "story",
  paragraphs: [
    "Revati closes the last page. \"Now anyone who can open this can read it,\" she says, \"and a record that can be read can be kept.\"",
    "The cord around the leaves loosens. When you look up, the roof is gone. You are kneeling in the trench at Mattur with the trowel in your hand, and the jar beside you is empty.",
    "On your laptop, `report.json` is still open.",
  ],
  recap: [
    ["Read a JSON file into dicts and lists", "`open(..., encoding=\"utf-8\")`, `json.load(f)`"],
    ["Read JSON from a string, survive damage", "`json.loads(text)`, `except json.JSONDecodeError`"],
    ["Handle a key that may be missing", "`d.get(key, default)` instead of `d[key]`"],
    ["Write rows from dicts to CSV", "`csv.DictWriter`, `writeheader()`, `writerows()`, `newline=\"\"`"],
    ["Read CSV rows (all values are text)", "`csv.DictReader`, `int()`"],
    ["Write JSON that people can read", "`json.dump(obj, f, indent=2, ensure_ascii=False)`"],
    ["Convert what JSON cannot store", "`date.isoformat()`, `sorted(a_set)`"],
  ],
  closing: [
    "When to use which: JSON suits nested records like the register, where a ritu holds lists and dicts. CSV suits flat rows like the daily log, and opens in any spreadsheet.",
  ],
  sources: [
    "Seasonal content: a summary of a talk on ritucharya by Dr Padmavathi Pramod K S (https://www.youtube.com/watch?v=O8BF1NVsRtE), which cites the Charaka Samhita. The month ranges are a common two-months-per-season approximation and are not taken from the talk.",
  ],
};

export const CHAPTERS = [
  /* ------------------------------------------------------------ 1 */
  {
    id: "register",
    number: 1,
    title: "The register",
    teaches: "Reading a JSON file",
    story: [
      "Revati unties the cord and lays six leaves on the desk. \"The register,\" she says. \"Six ritus, six pages. Whoever keeps it has to be able to read it.\"",
      "On your side of the desk the register is a file called `ritus.json`. Open it in the file pane and look at its shape before you write anything.",
    ],
    concept: {
      title: "JSON is text that Python turns into dicts and lists",
      paragraphs: [
        "`{ }` becomes a dict, `[ ]` becomes a list, and quoted text becomes a str. `json.load(f)` reads an open file and returns those Python objects.",
        "Open the file with `encoding=\"utf-8\"`. This register contains Sanskrit, and the default encoding is different on different computers.",
      ],
      code: String.raw`with open("pets.json", encoding="utf-8") as f:
    pets = json.load(f)

pets["dogs"][0]["name"]   # the list "dogs", its first item, then "name"`,
    },
    task: [
      "Load `ritus.json` into a variable called `data`.",
      "Print how many ritus the register holds.",
      "Print the name of the first ritu.",
    ],
    hints: [
      "Open the file inside a `with` block, then call `json.load(f)`.",
      "`data[\"ritus\"]` is a list, so `len()` works on it and `[0]` gives its first item.",
    ],
    starter: String.raw`import json

# 1. Open "ritus.json" and load it into a variable called data.
#    Use encoding="utf-8" because the file contains Sanskrit.


# 2. Print how many ritus the register holds.
#    data["ritus"] is a list.


# 3. Print the name of the first ritu.
`,
    solution: String.raw`import json

with open("ritus.json", encoding="utf-8") as f:
    data = json.load(f)

print(len(data["ritus"]))
print(data["ritus"][0]["name"])
`,
    check: String.raw`import json as _json
_truth = _json.load(open("ritus.json", encoding="utf-8"))

check("data holds the register loaded from ritus.json",
      lambda: data == _truth,
      "Open the file in a with block and store json.load(f) in data.")
check("the output shows how many ritus there are",
      lambda: "6" in __output__,
      'Print len(data["ritus"]).')
check("the output shows the name of the first ritu",
      lambda: "Shishira" in __output__,
      'Print data["ritus"][0]["name"].')
`,
  },

  /* ------------------------------------------------------------ 2 */
  {
    id: "tendency",
    number: 2,
    title: "The farmer's question",
    teaches: "Searching a list of dicts",
    story: [
      "A farmer comes in from the fields. \"I need to harvest in the tenth month of this year,\" he says. \"Can you tell me the tendency of that season? Is it kapha, vata or pitta?\"",
      "Revati does not reach for a calendar. In the register the months are numbered 1 to 12, so she turns to the page whose `months` include 10 and reads its `tendency` line. \"Pitta,\" she tells him. \"The page says it is aggravated.\"",
      "Write the function that does this for any month.",
    ],
    concept: {
      title: "Search a list of dicts with a loop, and say so when nothing matches",
      paragraphs: [
        "Loop over `data[\"ritus\"]`. Each item is a dict, so `ritu[\"months\"]` is a list, and `month in ritu[\"months\"]` is a yes-or-no question.",
        "A search that finds nothing should say so. Returning `None` means \"no answer\", and the caller can test for it with `is None`.",
      ],
      code: String.raw`def english_name_of(data, name):
    for ritu in data["ritus"]:
        if ritu["name"] == name:
            return ritu["english"]
    return None`,
    },
    task: [
      "Write `tendency_for(data, month)`. It finds the ritu whose `months` list contains `month` and returns that ritu's `tendency` text.",
      "If no ritu has that month, it returns `None`.",
      "Print the tendency for month 10 (the farmer's harvest), then for month 8. Not every tendency names a dosha, as you will see.",
    ],
    hints: [
      "Return from inside the loop as soon as you find a match. Put `return None` after the loop.",
      "Test membership with `month in ritu[\"months\"]`, and return `ritu[\"tendency\"]`.",
    ],
    starter: String.raw`import json

with open("ritus.json", encoding="utf-8") as f:
    data = json.load(f)


def tendency_for(data, month):
    """Return the "tendency" text of the ritu whose "months" list contains month.
    Return None if no ritu has that month."""
    pass


# Print the tendency for month 10 (the farmer's harvest), then for month 8.
`,
    solution: String.raw`import json

with open("ritus.json", encoding="utf-8") as f:
    data = json.load(f)


def tendency_for(data, month):
    for ritu in data["ritus"]:
        if month in ritu["months"]:
            return ritu["tendency"]
    return None


print(tendency_for(data, 10))
print(tendency_for(data, 8))
`,
    check: String.raw`import json as _json
_truth = _json.load(open("ritus.json", encoding="utf-8"))
_expect = {m: r["tendency"] for r in _truth["ritus"] for m in r["months"]}

check("tendency_for is defined", lambda: callable(tendency_for), "Define it with def tendency_for(data, month):")
check("month 8 gives the tendency of its season",
      lambda: tendency_for(_truth, 8) == _expect[8],
      'Find the ritu with month in ritu["months"], then return ritu["tendency"].')
check("month 10 gives the tendency of its season",
      lambda: tendency_for(_truth, 10) == _expect[10],
      "The same function must work for every month, not just 8.")
check("the first and last months work too (1 and 12)",
      lambda: tendency_for(_truth, 1) == _expect[1] and tendency_for(_truth, 12) == _expect[12],
      "Check the ritus at both ends of the list.")
check("a month nobody lists (13) gives None",
      lambda: tendency_for(_truth, 13) is None,
      "Put return None after the loop, so it runs only when nothing matched.")
check("it returns the tendency text, not the whole ritu dict",
      lambda: isinstance(tendency_for(_truth, 8), str),
      'Return ritu["tendency"], not ritu.')
check("the output shows the tendencies for months 10 and 8",
      lambda: _expect[10] in __output__ and _expect[8] in __output__,
      "Print tendency_for(data, 10) and then tendency_for(data, 8).")
`,
  },

  /* ------------------------------------------------------------ 3 */
  {
    id: "torn-page",
    number: 3,
    title: "A torn page",
    teaches: "JSONDecodeError and missing keys",
    story: [
      "Rain has reached the shelf. One page has torn, and its text stops halfway through a line. Revati wants a reader that does not give up when a page is damaged.",
      "She has noticed something else. Not every page names a yoga practice, because the talk this register comes from does not give one for every season. Your code must cope with that too.",
    ],
    concept: {
      title: "Expect trouble: damaged JSON and keys that are not there",
      paragraphs: [
        "`json.loads(text)` reads JSON from a string. If the text is damaged it raises `json.JSONDecodeError`. Catch that specific error. A bare `except:` would also hide your own typos.",
        "`d[\"key\"]` raises `KeyError` when the key is missing. `d.get(\"key\", default)` returns the default instead.",
      ],
      code: String.raw`try:
    page = json.loads(text)
except json.JSONDecodeError:
    page = None

colour = settings.get("colour", "none")`,
    },
    task: [
      "Write `read_page(text)`. It returns the dict in the text, or `None` if the text is damaged.",
      "Write `yoga_for(ritu)`. It returns the ritu's `yoga` value, or `\"not recorded\"` if the page has none.",
      "Before you start, try the experiment in the starter code to see a `KeyError` for yourself.",
    ],
    hints: [
      "Put `return json.loads(text)` inside `try`, and `return None` inside `except json.JSONDecodeError`.",
      "`ritu.get(\"yoga\", \"not recorded\")` does the whole second function.",
    ],
    starter: String.raw`import json

with open("ritus.json", encoding="utf-8") as f:
    data = json.load(f)

good_page = '{"name": "Sharad", "tendency": "Pitta is aggravated"}'
torn_page = '{"name": "Sharad", "tendency": "Pitta is aggrav'

# Experiment first: remove the # below and run it to see a KeyError.
# print(data["ritus"][4]["yoga"])


def read_page(text):
    """Return the dict in text, or None if the text is damaged."""
    pass


def yoga_for(ritu):
    """Return the ritu's yoga practice, or "not recorded" if it has none."""
    pass


print(read_page(good_page))
print(read_page(torn_page))
print(yoga_for(data["ritus"][0]))
print(yoga_for(data["ritus"][4]))
`,
    solution: String.raw`import json

with open("ritus.json", encoding="utf-8") as f:
    data = json.load(f)

good_page = '{"name": "Sharad", "tendency": "Pitta is aggravated"}'
torn_page = '{"name": "Sharad", "tendency": "Pitta is aggrav'


def read_page(text):
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        return None


def yoga_for(ritu):
    return ritu.get("yoga", "not recorded")


print(read_page(good_page))
print(read_page(torn_page))
print(yoga_for(data["ritus"][0]))
print(yoga_for(data["ritus"][4]))
`,
    check: String.raw`import json as _json, re as _re
_truth = _json.load(open("ritus.json", encoding="utf-8"))

check("a good page is read into a dict",
      lambda: read_page(good_page) == {"name": "Sharad", "tendency": "Pitta is aggravated"},
      "Return json.loads(text) when the text is fine.")
check("the torn page gives None instead of crashing",
      lambda: read_page(torn_page) is None,
      "Catch json.JSONDecodeError and return None.")
check("empty text also gives None",
      lambda: read_page("") is None,
      "Empty text is damaged JSON too, and the same except block handles it.")
check("it catches a specific error, not a bare except",
      lambda: _re.search(r"except\s*\(?[\w.,\s]*(JSONDecodeError|ValueError)", __source__),
      "Write except json.JSONDecodeError: so real mistakes in your code still show up.")
check("yoga_for gives Surya namaskara for Shishira",
      lambda: yoga_for(_truth["ritus"][0]) == "Surya namaskara",
      'Use ritu.get("yoga", ...).')
check("yoga_for says not recorded for Sharad, which has no yoga key",
      lambda: yoga_for(_truth["ritus"][4]) == "not recorded",
      'ritu["yoga"] raises KeyError here. .get() takes a default.')
check("the output shows all four lines",
      lambda: "not recorded" in __output__ and "Surya namaskara" in __output__ and "None" in __output__,
      "Keep the four print lines at the bottom of the starter code.")
`,
  },

  /* ------------------------------------------------------------ 4 */
  {
    id: "daily-log",
    number: 4,
    title: "The daily log",
    teaches: "Writing CSV with DictWriter",
    story: [
      "Each evening, villagers tell Revati how many of the day's guidelines they followed. She wants those evenings on record: one row a day, in a file anyone can open in a spreadsheet.",
      "The first three days of the monsoon are already in your hands as a Python list.",
    ],
    concept: {
      title: "CSV is rows of text, and DictWriter matches dict keys to columns",
      paragraphs: [
        "A CSV file is plain text with one row per line and commas between the values. `csv.DictWriter` takes dicts and writes each value under the right column name.",
        "Open CSV files with `newline=\"\"`. The `csv` module handles line endings itself, and without it some computers end up with blank lines between rows.",
      ],
      code: String.raw`with open("pets.csv", "w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=["name", "age"])
    writer.writeheader()
    writer.writerow({"name": "Mani", "age": 3})`,
    },
    task: [
      "Write `log` to a file called `adherence.csv`.",
      "The columns are `date`, `ritu`, `followed`, `total`, in that order.",
      "Write the header row once, then all the rows.",
    ],
    hints: [
      "`fieldnames=[\"date\", \"ritu\", \"followed\", \"total\"]` fixes the column order.",
      "`writer.writeheader()` once, then `writer.writerows(log)` writes every dict.",
    ],
    starter: String.raw`import csv

log = [
    {"date": "2026-07-01", "ritu": "Varsha", "followed": 3, "total": 4},
    {"date": "2026-07-02", "ritu": "Varsha", "followed": 4, "total": 4},
    {"date": "2026-07-03", "ritu": "Varsha", "followed": 2, "total": 4},
]

# Write log to "adherence.csv":
#   - open the file for writing, with newline="" and encoding="utf-8"
#   - make a csv.DictWriter with the four column names
#   - write the header row, then all the rows
`,
    solution: String.raw`import csv

log = [
    {"date": "2026-07-01", "ritu": "Varsha", "followed": 3, "total": 4},
    {"date": "2026-07-02", "ritu": "Varsha", "followed": 4, "total": 4},
    {"date": "2026-07-03", "ritu": "Varsha", "followed": 2, "total": 4},
]

fieldnames = ["date", "ritu", "followed", "total"]
with open("adherence.csv", "w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=fieldnames)
    writer.writeheader()
    writer.writerows(log)
`,
    check: String.raw`import csv as _csv, os as _os, re as _re
_exists = _os.path.exists("adherence.csv")
_text = open("adherence.csv", encoding="utf-8", newline="").read() if _exists else ""
_lines = _text.splitlines()

check("adherence.csv has been written", lambda: _exists,
      'Open "adherence.csv" in "w" mode.')
check("the header row is date,ritu,followed,total", lambda: _lines[0] == "date,ritu,followed,total",
      "Call writer.writeheader() with those four fieldnames.")
check("there is one header and three rows", lambda: len(_lines) == 4,
      "Call writeheader() once, then writerows(log).")
check("every row matches the log",
      lambda: [dict(r) for r in _csv.DictReader(_lines)] == [{k: str(v) for k, v in row.items()} for row in log],
      "Write the rows in the same order as the log.")
check('the file was opened with newline=""',
      lambda: _re.search(r"newline\s*=\s*(\"\"|'')", __source__),
      'Add newline="" to open(...). It is the csv module\'s own rule.')
`,
  },

  /* ------------------------------------------------------------ 5 */
  {
    id: "reading-back",
    number: 5,
    title: "Reading it back",
    teaches: "Reading CSV and converting text to numbers",
    files: { "adherence.csv": SEED_LOG },
    story: [
      "Weeks pass in a single afternoon. The log now holds Varsha in July and Sharad in September, and it is in the file pane as `adherence.csv`.",
      "Revati wants a summary for each ritu: how many days were recorded, how many guidelines were followed out of how many, and the percentage.",
    ],
    concept: {
      title: "CSV gives you text, so convert before you count",
      paragraphs: [
        "`csv.DictReader` yields one dict per row, but every value is a string. `\"3\" + \"4\"` is `\"34\"`, not 7. Convert with `int()` before you add.",
        "`dict.setdefault(key, start)` returns the entry for `key`, and stores `start` first if the key is new. It saves an `if key not in ...` check.",
      ],
      code: String.raw`totals = {}
for row in csv.DictReader(f):
    entry = totals.setdefault(row["pet"], {"visits": 0})
    entry["visits"] += int(row["count"])`,
    },
    task: [
      "Read `adherence.csv` and build `summary`: one entry per ritu with `days`, `followed`, `total` and `percent`.",
      "`days` counts rows. `followed` and `total` are sums of whole numbers.",
      "`percent` is `round(100 * followed / total)`. Print `summary` at the end.",
    ],
    hints: [
      "Use `summary.setdefault(row[\"ritu\"], {\"days\": 0, \"followed\": 0, \"total\": 0})` to get the ritu's entry.",
      "Work out `percent` after the loop, once the totals are complete.",
    ],
    starter: String.raw`import csv

summary = {}   # ritu name -> {"days": ..., "followed": ..., "total": ..., "percent": ...}

with open("adherence.csv", newline="", encoding="utf-8") as f:
    reader = csv.DictReader(f)
    for row in reader:
        # Every value in row is a string. Use int() for followed and total.
        pass

# After the loop, add "percent" (a whole number) to each ritu's entry.

# Then print the summary.
`,
    solution: String.raw`import csv

summary = {}

with open("adherence.csv", newline="", encoding="utf-8") as f:
    reader = csv.DictReader(f)
    for row in reader:
        entry = summary.setdefault(row["ritu"], {"days": 0, "followed": 0, "total": 0})
        entry["days"] += 1
        entry["followed"] += int(row["followed"])
        entry["total"] += int(row["total"])

for entry in summary.values():
    entry["percent"] = round(100 * entry["followed"] / entry["total"])

print(summary)
`,
    check: String.raw`check("the summary has an entry for Varsha and one for Sharad",
      lambda: set(summary) == {"Varsha", "Sharad"},
      "Make one entry per ritu name that appears in the file.")
check("Varsha: 3 days, 9 of 12 followed, 75 percent",
      lambda: summary["Varsha"] == {"days": 3, "followed": 9, "total": 12, "percent": 75},
      "days counts rows. followed and total add up int() values.")
check("Sharad: 3 days, 12 of 15 followed, 80 percent",
      lambda: summary["Sharad"] == {"days": 3, "followed": 12, "total": 15, "percent": 80},
      "percent is round(100 * followed / total).")
check("the values are numbers, not text",
      lambda: all(isinstance(v, (int, float)) for e in summary.values() for v in e.values()),
      "Convert with int(row[...]) before adding.")
check("the output shows the summary",
      lambda: "Varsha" in __output__ and "Sharad" in __output__,
      "Finish with print(summary).")
`,
  },

  /* ------------------------------------------------------------ 6 */
  {
    id: "closing-report",
    number: 6,
    title: "The closing report",
    teaches: "Writing JSON, what it cannot store, and a round trip",
    files: { "adherence.csv": SEED_LOG },
    story: [
      "Revati wants one report to hand to the next village: the summary, the date it was made, which ritus it covers, and their names in Sanskrit.",
      "Your code from the last chapter is already written for you. The report is built too, and two of its values will not survive being saved. Find out which, and fix them.",
    ],
    concept: {
      title: "JSON cannot store everything Python can hold",
      paragraphs: [
        "`json.dump(obj, f)` writes JSON to a file. It only knows dict, list, str, int, float, bool and `None`. A `date` or a `set` raises `TypeError`.",
        "Convert first. `date.isoformat()` gives text like `\"2026-09-23\"`, and `sorted(a_set)` gives a list.",
        "`indent=2` makes the file readable. `ensure_ascii=False` keeps Sanskrit as letters instead of `\\u0935` codes. Then read the file back and compare, to prove nothing was lost.",
      ],
      code: String.raw`json.dump(report, f, indent=2, ensure_ascii=False)`,
    },
    task: [
      "Try `json.dump` on the report as it is, and read the `TypeError`.",
      "Convert `generated_on` to text and `ritus_covered` to a sorted list.",
      "Write `report.json` with `indent=2` and `ensure_ascii=False`.",
      "Read it back into `loaded` and print `loaded == report`.",
    ],
    hints: [
      "`report[\"generated_on\"] = report[\"generated_on\"].isoformat()`",
      "`report[\"ritus_covered\"] = sorted(report[\"ritus_covered\"])`",
      "Open `report.json` with `\"w\"` and `encoding=\"utf-8\"` to write, then again without `\"w\"` to read it back.",
    ],
    starter: String.raw`import csv
import json
from datetime import date

with open("ritus.json", encoding="utf-8") as f:
    data = json.load(f)

# --- From the last chapter, already written for you ---
summary = {}
with open("adherence.csv", newline="", encoding="utf-8") as f:
    for row in csv.DictReader(f):
        entry = summary.setdefault(row["ritu"], {"days": 0, "followed": 0, "total": 0})
        entry["days"] += 1
        entry["followed"] += int(row["followed"])
        entry["total"] += int(row["total"])
for entry in summary.values():
    entry["percent"] = round(100 * entry["followed"] / entry["total"])

# --- Your part ---
report = {
    "generated_on": date(2026, 9, 23),
    "ritus_covered": set(summary),
    "names_in_sanskrit": {r["name"]: r["name_sa"] for r in data["ritus"] if r["name"] in summary},
    "summary": summary,
}

# 1. Experiment: try json.dump(report, f) as it is and read the TypeError.
# 2. Convert the date and the set so JSON can store them.
# 3. Write report to "report.json", indented, with the Sanskrit kept readable.
# 4. Read report.json back into a variable called loaded, then print loaded == report.
`,
    solution: String.raw`import csv
import json
from datetime import date

with open("ritus.json", encoding="utf-8") as f:
    data = json.load(f)

summary = {}
with open("adherence.csv", newline="", encoding="utf-8") as f:
    for row in csv.DictReader(f):
        entry = summary.setdefault(row["ritu"], {"days": 0, "followed": 0, "total": 0})
        entry["days"] += 1
        entry["followed"] += int(row["followed"])
        entry["total"] += int(row["total"])
for entry in summary.values():
    entry["percent"] = round(100 * entry["followed"] / entry["total"])

report = {
    "generated_on": date(2026, 9, 23),
    "ritus_covered": set(summary),
    "names_in_sanskrit": {r["name"]: r["name_sa"] for r in data["ritus"] if r["name"] in summary},
    "summary": summary,
}

report["generated_on"] = report["generated_on"].isoformat()
report["ritus_covered"] = sorted(report["ritus_covered"])

with open("report.json", "w", encoding="utf-8") as f:
    json.dump(report, f, indent=2, ensure_ascii=False)

with open("report.json", encoding="utf-8") as f:
    loaded = json.load(f)

print(loaded == report)
`,
    check: String.raw`import json as _json, os as _os
_raw = open("report.json", encoding="utf-8").read() if _os.path.exists("report.json") else ""
try:
    _rep = _json.loads(_raw)
except Exception:
    _rep = None

check("report.json is written and is valid JSON", lambda: isinstance(_rep, dict),
      'Use json.dump(report, f, ...) inside open("report.json", "w", ...).')
check("generated_on is stored as the text 2026-09-23",
      lambda: _rep["generated_on"] == "2026-09-23",
      "A date object cannot be saved. Convert it with .isoformat().")
check("ritus_covered is the sorted list Sharad, Varsha",
      lambda: _rep["ritus_covered"] == ["Sharad", "Varsha"],
      "A set cannot be saved. Convert it with sorted(...).")
check("the summary matches the log",
      lambda: _rep["summary"] == {
          "Varsha": {"days": 3, "followed": 9, "total": 12, "percent": 75},
          "Sharad": {"days": 3, "followed": 12, "total": 15, "percent": 80}},
      "Leave the summary as the last chapter built it.")
check("the file is indented (indent=2)",
      lambda: _raw.startswith('{\n  "'),
      "Pass indent=2 to json.dump.")
check("the Sanskrit names are readable, not \\u codes",
      lambda: "वर्षा" in _raw,
      "Pass ensure_ascii=False to json.dump, and write the file with encoding=\"utf-8\".")
check("loaded was read back from the file and equals report, and the output says True",
      lambda: loaded == _rep == report and "True" in __output__,
      "Open report.json again, store json.load(f) in loaded, and print(loaded == report).")
`,
  },
];
