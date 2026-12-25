"""Checks every chapter against real Python, using the same harness the browser uses.

Run from the study folder:   python3 tools/verify_lessons.py
Needs Python 3.10+ and Node (only to read js/lessons.js).
"""
import json
import os
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.environ["RITU_WORKDIR"] = tempfile.mkdtemp(prefix="ritu-")
sys.path.insert(0, os.path.join(ROOT, "js"))
import harness  # noqa: E402

dump = subprocess.run(
    ["node", "-e", "import('./js/lessons.js').then(m => console.log(JSON.stringify(m.CHAPTERS)))"],
    cwd=ROOT, capture_output=True, text=True, check=True,
).stdout
CHAPTERS = json.loads(dump)
RITUS = open(os.path.join(ROOT, "data", "ritus.json"), encoding="utf-8").read()

failures = []


def run(chapter, code):
    files = {"ritus.json": RITUS, **chapter.get("files", {})}
    return json.loads(harness.run_exercise(json.dumps({"code": code, "check": chapter["check"], "files": files})))


def expect(ok, message):
    print(("  ok    " if ok else "  FAIL  ") + message)
    if not ok:
        failures.append(message)


def variant(chapter, old, new):
    assert old in chapter["solution"], f"variant text not found in {chapter['id']}: {old!r}"
    return chapter["solution"].replace(old, new)


by_id = {c["id"]: c for c in CHAPTERS}

for ch in CHAPTERS:
    print(f"{ch['number']}. {ch['title']}")
    res = run(ch, ch["solution"])
    expect(res["error"] is None, "worked answer runs without an error" + (f": {res['error']}" if res["error"] else ""))
    expect(res["checks"] and all(c["ok"] for c in res["checks"]),
           "worked answer passes every check" + "".join(f"\n          not passing: {c['label']}" for c in res["checks"] if not c["ok"]))
    res = run(ch, ch["starter"])
    expect(res["error"] is None, "starter runs without an error" + (f": {res['error']}" if res["error"] else ""))
    expect(any(not c["ok"] for c in res["checks"]), "starter does not already pass every check")

print("Variants that should be caught")


def failing(res):
    return [c["label"] for c in res["checks"] if not c["ok"]]


r = run(by_id["tendency"], variant(by_id["tendency"], 'return ritu["tendency"]', "return ritu"))
expect(any("tendency text" in l for l in failing(r)), "chapter 2: returning the whole dict instead of the tendency is caught")

r = run(by_id["tendency"], variant(by_id["tendency"], 'return ritu["tendency"]', 'return ritu["name"]'))
expect(any("tendency of its season" in l for l in failing(r)), "chapter 2: returning the wrong field is caught")

r = run(by_id["torn-page"], variant(by_id["torn-page"], "except json.JSONDecodeError:", "except:"))
expect(any("specific error" in l for l in failing(r)), "chapter 3: bare except is caught")

r = run(by_id["torn-page"], by_id["torn-page"]["starter"].replace('# print(data["ritus"][4]["yoga"])', 'print(data["ritus"][4]["yoga"])'))
expect(r["error"] and "KeyError" in r["error"], "chapter 3: the experiment really raises KeyError")

r = run(by_id["daily-log"], variant(by_id["daily-log"], 'open("adherence.csv", "w", newline="", encoding="utf-8")', 'open("adherence.csv", "w", encoding="utf-8")'))
expect(any("newline" in l for l in failing(r)), 'chapter 4: missing newline="" is caught')

r = run(by_id["daily-log"], variant(by_id["daily-log"], "    writer.writeheader()\n", ""))
expect(any("header" in l for l in failing(r)), "chapter 4: missing header is caught")

r = run(by_id["reading-back"], variant(by_id["reading-back"], 'int(row["followed"])', 'row["followed"]'))
expect(r["error"] is not None, "chapter 5: forgetting int() raises an error")

r = run(by_id["closing-report"], variant(by_id["closing-report"], ', ensure_ascii=False', ""))
expect(any("Sanskrit" in l for l in failing(r)), "chapter 6: missing ensure_ascii=False is caught")

r = run(by_id["closing-report"], variant(by_id["closing-report"], 'report["generated_on"] = report["generated_on"].isoformat()\n', ""))
expect(r["error"] and "TypeError" in r["error"], "chapter 6: a date object raises TypeError")

r = run(by_id["closing-report"], variant(by_id["closing-report"], ", indent=2", ""))
expect(any("indented" in l for l in failing(r)), "chapter 6: missing indent is caught")

print()
if failures:
    print(f"{len(failures)} problem(s)")
    sys.exit(1)
print("All lesson checks behave as intended.")
