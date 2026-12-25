import { META, PROLOGUE, CHAPTERS, EPILOGUE } from "./lessons.js";
import { createRunner } from "./runner.js";

const SCREENS = [PROLOGUE, ...CHAPTERS, EPILOGUE];
const main = document.getElementById("main");
const chapterList = document.getElementById("chapter-list");

/* ---------- small helpers ---------- */

function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === false || value == null) continue;
    if (key === "class") el.className = value;
    else if (key.startsWith("on")) el.addEventListener(key.slice(2), value);
    else el.setAttribute(key, value === true ? "" : value);
  }
  for (const child of children.flat()) if (child != null && child !== false) el.append(child);
  return el;
}

// `code` in lesson text becomes <code>.
function inline(text) {
  const frag = document.createDocumentFragment();
  text.split("`").forEach((part, i) => frag.append(i % 2 ? h("code", {}, part) : part));
  return frag;
}

// Progress and drafts are a convenience. The lesson works without storage.
const store = {
  get(key) {
    try {
      return localStorage.getItem("ritu-register:" + key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem("ritu-register:" + key, value);
    } catch {
      /* storage may be blocked */
    }
  },
  remove(key) {
    try {
      localStorage.removeItem("ritu-register:" + key);
    } catch {
      /* storage may be blocked */
    }
  },
};

/* ---------- data and runner ---------- */

let ritusText = "";
let activeStatus = () => {};
let runInProgress = false;

const runner = createRunner({
  onStatus(state) {
    if (state === "loading") {
      activeStatus("Loading Python. The first run downloads the runtime and can take a few seconds.");
    } else {
      activeStatus(runInProgress ? "Running…" : "");
    }
  },
});

function seedFiles(chapter) {
  return { "ritus.json": ritusText, ...(chapter.files || {}) };
}

/* ---------- editor ---------- */

function createEditor({ value, label, onInput, onRun }) {
  const gutter = h("div", { class: "gutter", "aria-hidden": "true" });
  const area = h("textarea", {
    class: "code-input",
    spellcheck: "false",
    autocapitalize: "off",
    autocomplete: "off",
    autocorrect: "off",
    wrap: "off",
    "aria-label": label,
  });
  area.value = value;
  let escapeArmed = false;

  const renumber = () => {
    const count = area.value.split("\n").length;
    gutter.textContent = Array.from({ length: count }, (_, i) => i + 1).join("\n");
  };

  const insert = (text) => {
    area.focus();
    if (!document.execCommand("insertText", false, text)) {
      area.setRangeText(text, area.selectionStart, area.selectionEnd, "end");
      area.dispatchEvent(new Event("input"));
    }
  };

  // Indent or outdent every line touched by the selection.
  const shiftLines = (outdent) => {
    const text = area.value;
    const lineStart = text.lastIndexOf("\n", area.selectionStart - 1) + 1;
    let lineEnd = text.indexOf("\n", area.selectionEnd);
    if (lineEnd === -1) lineEnd = text.length;
    const block = text.slice(lineStart, lineEnd);
    const changed = block
      .split("\n")
      .map((line) => (outdent ? line.replace(/^ {1,4}/, "") : "    " + line))
      .join("\n");
    area.setSelectionRange(lineStart, lineEnd);
    insert(changed);
    area.setSelectionRange(lineStart, lineStart + changed.length);
  };

  area.addEventListener("scroll", () => {
    gutter.scrollTop = area.scrollTop;
  });
  area.addEventListener("input", () => {
    renumber();
    onInput(area.value);
  });
  area.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      onRun();
      return;
    }
    if (event.key === "Escape") {
      escapeArmed = true;
      return;
    }
    if (event.key === "Tab") {
      if (escapeArmed) {
        escapeArmed = false;
        return; // let focus leave the editor
      }
      event.preventDefault();
      const multiLine = area.value.slice(area.selectionStart, area.selectionEnd).includes("\n");
      if (event.shiftKey || multiLine) shiftLines(event.shiftKey);
      else insert("    ");
      return;
    }
    escapeArmed = false;
    if (event.key === "Enter" && !event.shiftKey) {
      const before = area.value.slice(0, area.selectionStart);
      const line = before.slice(before.lastIndexOf("\n") + 1);
      const indent = line.match(/^\s*/)[0];
      const extra = /:\s*$/.test(line) ? "    " : "";
      event.preventDefault();
      insert("\n" + indent + extra);
    }
  });

  renumber();
  return {
    root: h("div", { class: "editor" }, gutter, area),
    value: () => area.value,
    setValue(next) {
      area.value = next;
      renumber();
      onInput(next);
    },
  };
}

/* ---------- screens ---------- */

function renderStory(screen, index) {
  const next = SCREENS[index + 1];
  const root = h("article", { class: "story-card" });
  root.append(h("p", { class: "eyebrow" }, screen.id === "prologue" ? "Prologue" : "Epilogue"));
  root.append(h("h1", {}, screen.title));

  if (screen.id === "prologue") {
    root.append(
      h("blockquote", { class: "epigraph" }, h("p", {}, META.epigraph), h("cite", {}, META.epigraphSource)),
    );
  }
  screen.paragraphs.forEach((text) => root.append(h("p", {}, inline(text))));

  if (screen.recap) {
    root.append(h("h2", {}, "What you used"));
    root.append(
      h(
        "table",
        { class: "recap" },
        h("thead", {}, h("tr", {}, h("th", { scope: "col" }, "Task"), h("th", { scope: "col" }, "Tool"))),
        h(
          "tbody",
          {},
          screen.recap.map(([task, tool]) => h("tr", {}, h("td", {}, task), h("td", {}, inline(tool)))),
        ),
      ),
    );
    screen.closing.forEach((text) => root.append(h("p", {}, text)));
    screen.sources.forEach((text) => root.append(h("p", { class: "sources" }, text)));
    root.append(h("p", {}, h("a", { class: "btn", href: "#prologue" }, "Start again")));
  }

  if (screen.action && next) {
    root.append(h("p", {}, h("a", { class: "btn primary", href: "#" + next.id }, screen.action)));
  }
  if (screen.id === "prologue") root.append(h("p", { class: "disclaimer" }, META.disclaimer));
  return root;
}

function renderChapter(chapter, index) {
  const draftKey = "code:" + chapter.id;
  const seed = seedFiles(chapter);
  const prev = SCREENS[index - 1];
  const next = SCREENS[index + 1];
  let attempted = false;
  let filesNow = seed;
  let activeFile = "ritus.json";

  /* left column: story, concept, task, hints */
  const story = h("section", { class: "story" });
  story.append(h("p", { class: "eyebrow" }, "Chapter " + chapter.number));
  story.append(h("h1", {}, chapter.title));
  story.append(h("p", { class: "teaches" }, "You will learn: " + chapter.teaches));
  chapter.story.forEach((text) => story.append(h("p", {}, inline(text))));

  story.append(
    h(
      "section",
      { class: "panel concept", "aria-label": "Concept" },
      h("h2", {}, chapter.concept.title),
      chapter.concept.paragraphs.map((text) => h("p", {}, inline(text))),
      h("pre", { class: "example" }, h("code", {}, chapter.concept.code)),
    ),
  );
  story.append(
    h(
      "section",
      { class: "panel task", "aria-label": "Your task" },
      h("h2", {}, "Your task"),
      h("ol", {}, chapter.task.map((text) => h("li", {}, inline(text)))),
    ),
  );
  chapter.hints.forEach((text, i) =>
    story.append(h("details", { class: "hint" }, h("summary", {}, "Hint " + (i + 1)), h("p", {}, inline(text)))),
  );

  /* right column: workbench */
  const statusEl = h("p", { class: "status", role: "status" });
  const setStatus = (text) => {
    statusEl.textContent = text;
  };
  activeStatus = setStatus;

  const editor = createEditor({
    value: store.get(draftKey) ?? chapter.starter,
    label: "Python code for chapter " + chapter.number,
    onInput: (value) => store.set(draftKey, value),
    onRun: () => execute(false),
  });

  const runBtn = h("button", { class: "btn primary", type: "button", onclick: () => execute(false) }, "Run");
  const checkBtn = h("button", { class: "btn", type: "button", onclick: () => execute(true) }, "Check");
  const resetBtn = h(
    "button",
    {
      class: "btn",
      type: "button",
      onclick: () => {
        if (confirm("Replace your code with the starting code?")) {
          editor.setValue(chapter.starter);
          store.remove(draftKey);
        }
      },
    },
    "Reset code",
  );
  const buttons = [runBtn, checkBtn, resetBtn];
  const setBusy = (busy) => buttons.forEach((b) => (b.disabled = busy));

  const outputEl = h("div", { "aria-live": "polite" });
  const checksEl = h("div", { "aria-live": "polite" });
  const filesEl = h("div");

  const renderOutput = (result) => {
    outputEl.replaceChildren();
    if (!result) {
      outputEl.append(h("pre", { class: "output empty" }, "Run your code to see what it prints."));
      return;
    }
    if (result.output) outputEl.append(h("pre", { class: "output" }, result.output));
    else if (!result.error) outputEl.append(h("pre", { class: "output empty" }, "The code ran and printed nothing."));
    if (result.error) {
      outputEl.append(
        h("div", { class: "error" }, h("p", { class: "error-title" }, "Python stopped with an error"), h("pre", {}, result.error)),
      );
    }
  };

  const renderChecks = (result) => {
    checksEl.replaceChildren();
    if (!result) {
      checksEl.append(h("p", { class: "check-summary" }, "Press Check to test your code against this chapter's task."));
      return;
    }
    if (result.error) {
      checksEl.append(h("p", { class: "check-summary" }, "Checks run only when the code runs without an error. Fix the error above first."));
      return;
    }
    const allPass = result.checks.length > 0 && result.checks.every((c) => c.ok);
    checksEl.append(
      h("p", { class: "check-summary" }, allPass ? "All checks pass." : "Some checks do not pass yet."),
      h(
        "ul",
        { class: "checks" },
        result.checks.map((c) =>
          h(
            "li",
            {},
            h("span", { class: "mark " + (c.ok ? "pass" : "fail") }, c.ok ? "pass" : "not yet"),
            h("span", {}, c.label, !c.ok && c.hint ? h("span", { class: "check-hint" }, c.hint) : null),
          ),
        ),
      ),
    );
    if (allPass && next) {
      checksEl.append(h("a", { class: "btn primary", href: "#" + next.id }, "Next: " + next.title));
    }
  };

  const renderFiles = (files) => {
    filesNow = files;
    const names = Object.keys(files).sort((a, b) => (a === "ritus.json" ? -1 : b === "ritus.json" ? 1 : a.localeCompare(b)));
    if (!names.includes(activeFile)) activeFile = names[0];
    filesEl.replaceChildren(
      h(
        "div",
        { class: "tabs" },
        names.map((name) =>
          h(
            "button",
            {
              class: "tab",
              type: "button",
              "aria-pressed": String(name === activeFile),
              onclick: () => {
                activeFile = name;
                renderFiles(filesNow);
              },
            },
            name + (name in seed ? "" : " (new)"),
          ),
        ),
      ),
      h("pre", { class: "file", tabindex: "0", "aria-label": "Contents of " + activeFile }, files[activeFile]),
      h("p", { class: "file-note" }, "The files your code can open. Each run starts from the same files, so new ones appear only after you run the code that writes them."),
    );
  };

  async function execute(withChecks) {
    if (runInProgress) return;
    runInProgress = true;
    setBusy(true);
    setStatus("Running…");
    const result = await runner.run({ code: editor.value(), check: withChecks ? chapter.check : null, files: seed });
    runInProgress = false;
    setBusy(false);

    if (result.failed === "timeout") {
      setStatus("The code ran for more than 10 seconds and was stopped. Look for a loop that never ends.");
      return;
    }
    if (result.failed) {
      setStatus("Python could not be loaded (" + (result.message || "unknown reason") + "). Check your connection and try again.");
      return;
    }
    attempted = true;
    setStatus("");
    renderOutput(result);
    renderChecks(withChecks ? result : null);
    renderFiles(result.files);
    if (withChecks && !result.error && result.checks.length && result.checks.every((c) => c.ok)) {
      store.set("done:" + chapter.id, "1");
      renderSidebar(index);
    }
  }

  /* worked answer */
  const answerBox = h(
    "div",
    { class: "answer", hidden: true },
    h("pre", {}, h("code", {}, chapter.solution)),
    h(
      "button",
      {
        class: "btn",
        type: "button",
        onclick: () => {
          if (confirm("Replace your code with the worked answer?")) editor.setValue(chapter.solution);
        },
      },
      "Put it in the editor",
    ),
  );
  const answerBtn = h(
    "button",
    {
      class: "btn",
      type: "button",
      onclick: () => {
        if (!attempted) {
          setStatus("Run your code once before you look at the worked answer.");
          return;
        }
        answerBox.hidden = !answerBox.hidden;
        answerBtn.textContent = answerBox.hidden ? "Show a worked answer" : "Hide the worked answer";
      },
    },
    "Show a worked answer",
  );

  renderOutput(null);
  renderChecks(null);
  renderFiles(seed);

  const bench = h(
    "section",
    { class: "workbench", "aria-label": "Workbench" },
    h("div", { class: "bar" }, h("span", { class: "filename" }, "solution.py"), runBtn, checkBtn, resetBtn),
    editor.root,
    h("p", { class: "editor-note" }, "Tab indents. To leave the editor with the keyboard, press Esc and then Tab. Ctrl or Cmd + Enter runs the code."),
    statusEl,
    h("h2", { class: "out-title" }, "Output"),
    outputEl,
    h("h2", { class: "out-title" }, "Checks"),
    checksEl,
    h("h2", { class: "out-title" }, "Files"),
    filesEl,
    h("div", { class: "answer-wrap" }, answerBtn, answerBox),
  );

  const nav = h(
    "nav",
    { class: "nav", "aria-label": "Chapter navigation" },
    prev ? h("a", { class: "btn", href: "#" + prev.id }, "Previous: " + prev.title) : h("span"),
    next ? h("a", { class: "btn", href: "#" + next.id }, "Next: " + next.title) : null,
  );

  return h("div", {}, h("div", { class: "chapter" }, story, bench), nav);
}

function renderSidebar(currentIndex) {
  chapterList.replaceChildren(
    ...SCREENS.map((screen, i) =>
      h(
        "li",
        {},
        h(
          "a",
          { href: "#" + screen.id, "aria-current": i === currentIndex ? "page" : false },
          h("span", { class: "num" }, screen.number ? String(screen.number) : "•"),
          h("span", {}, screen.title),
          store.get("done:" + screen.id) ? h("span", { class: "done" }, "done") : null,
        ),
      ),
    ),
  );
}

/* ---------- routing ---------- */

let firstRender = true;

function render() {
  const found = SCREENS.findIndex((s) => s.id === location.hash.slice(1));
  const index = found === -1 ? 0 : found;
  const screen = SCREENS[index];
  activeStatus = () => {};
  main.replaceChildren(screen.kind === "story" ? renderStory(screen, index) : renderChapter(screen, index));
  renderSidebar(index);
  document.title = (screen.number ? "Chapter " + screen.number + ": " : "") + screen.title + " · " + META.title;
  if (screen.kind !== "story") runner.warmUp();
  if (!firstRender) {
    window.scrollTo(0, 0);
    main.focus();
  }
  firstRender = false;
}

async function init() {
  try {
    const response = await fetch("data/ritus.json");
    if (!response.ok) throw new Error("HTTP " + response.status);
    ritusText = await response.text();
  } catch (err) {
    main.replaceChildren(
      h("p", { class: "notice" }, "Could not load data/ritus.json (" + err.message + "). Serve this folder with a web server and open it from there. See the README."),
    );
    return;
  }
  window.addEventListener("hashchange", render);
  render();
}

init();
