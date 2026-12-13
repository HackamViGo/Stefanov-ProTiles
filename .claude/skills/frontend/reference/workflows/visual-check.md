# Visual check — browser verification

Scripts only see files; none of them know how the page looks. In practice: a button with classes `btn btn-outline` and no CSS passes `check-structure.sh`, `scan-red-flags.sh`, and `run-project-verify.sh` with “core folders present”, “no red flags matched”, and “check finished”. So “done” also requires checking styles in a real browser.

## 1. When

Decide mechanically from the changed file list, not by gut feel:

```bash
git status --porcelain                 # staged + unstaged + new (untracked) files
git diff --name-only <base>...HEAD     # if the change is already committed
```

`git diff --name-only` alone does not show new (untracked) files, and a new component is the most common case.

Check is **mandatory** if the change includes any of:

- new, moved, renamed, or changed file under `src/ui/components/**`;
- any change in `src/ui/CSS/**` or in `*.css`;
- component ported from another project. Always, even if styles “should” be there: its classes may have no rules in this project.

Skip only if the whole diff is in `content/`, `src/logic/`, `src/ui/hooks/` and does not touch markup, types, or docs. Then record `n/a — <reason>`.

The criterion is by path, not “className changed”, because a file name list does not show what is inside.

## 2. Prep

1. **Route:** from the chain `content → loader → page.tsx` the workflow already traced. For a component not on a route, find the route that uses it (imports upward).
2. **Dev server:** running (`pnpm run dev`) and route returns 200. If it cannot start, result is `NOT VERIFIED`.
3. **Widths:** 1280 and 375 (`resize_page` in Chrome DevTools MCP, `browser_resize` in Playwright MCP).
4. **Theme:** if the site has light and dark (`ThemeMenu`), run the probe in both. A border visible in one may disappear in the other.
5. **Refactor:** run the probe on the same route **before** you touch code and save the result (see §6).

## 3. Tool order and roles

| Tool (Chrome DevTools MCP / Playwright MCP)                            | Answers                                                                            | Cannot                                                                    |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `navigate_page` + `wait_for` / `browser_navigate` + `browser_wait_for` | Is the route loaded?                                                               | —                                                                         |
| `take_snapshot` / `browser_snapshot`                                   | Roles, names, `disabled`; section order                                            | Styles. A11y tree has no styles: “button Bath” looks fine with no outline |
| `evaluate_script` / `browser_evaluate`                                 | Border, fill vs parent, cursor, hover/focus rules, dead classes, horizontal scroll | “Is it pretty?”                                                           |
| `list_console_messages` / `browser_console_messages`                   | Console errors                                                                     | —                                                                         |
| `take_screenshot` / `browser_take_screenshot`                          | Evidence for humans, overall look                                                  | Check: 1px borders, hover/focus lost, nothing to compare against          |

Both servers recommend snapshot before screenshot, but snapshot is for **actions** (where to click). For styles use `evaluate_script`. Screenshot last, once, for humans; never decides pass/fail.

Order: navigate → snapshot → evaluate (probe) → console → screenshot.

## 4. Probe

Pass as `function` to `evaluate_script` / `browser_evaluate`. Read-only; changes nothing.

```js
() => {
  const INTERACTIVE =
    'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=tab],[role=switch],[role=checkbox],[role=radio],[role=menuitem],[tabindex]:not([tabindex="-1"]),[aria-disabled]';
  const FORM = /^(input|select|textarea)/;
  const cv = document.createElement("canvas");
  cv.width = cv.height = 1;
  const cx = cv.getContext("2d", { willReadFrequently: true });
  const rgba = (c) => {
    cx.clearRect(0, 0, 1, 1);
    cx.fillStyle = "#000";
    cx.fillStyle = c;
    cx.fillRect(0, 0, 1, 1);
    const d = cx.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2], d[3] / 255];
  };
  const over = (t, b) => [0, 1, 2].map((i) => t[i] * t[3] + b[i] * (1 - t[3]));
  const dlt = (a, b) =>
    Math.round(Math.max(...[0, 1, 2].map((i) => Math.abs(a[i] - b[i]))));
  const bgCache = new Map();
  const bgOf = (el) => {
    if (!el) return [255, 255, 255];
    if (bgCache.has(el)) return bgCache.get(el);
    const c = rgba(getComputedStyle(el).backgroundColor),
      base = bgOf(el.parentElement);
    const out = c[3] === 0 ? base : over(c, base);
    bgCache.set(el, out);
    return out;
  };

  // 1. Stylesheets: which classes have any rule, which hover/focus rules exist
  const known = new Set(),
    stateRules = [];
  let blocked = 0;
  const HAS = { hover: /:hover/, focus: /:focus-visible|:focus(?![\w-])/ };
  const STRIP = { hover: /:hover/g, focus: /:focus-visible|:focus(?![\w-])/g };
  const walk = (rules) => {
    for (const r of rules) {
      if (r.cssRules && r.cssRules.length) walk(r.cssRules);
      const st = r.selectorText;
      if (!st) continue;
      for (const m of st.matchAll(/\.((?:\\.|[\w-])+)/g))
        known.add(m[1].replace(/\\(.)/g, "$1"));
      for (const p of ["hover", "focus"])
        if (HAS[p].test(st)) stateRules.push({ p, st, r });
    }
  };
  for (const s of document.styleSheets) {
    try {
      walk(s.cssRules);
    } catch (e) {
      blocked++;
    }
  }
  const matching = (el, p) =>
    stateRules.filter(
      (x) =>
        x.p === p &&
        x.st.split(",").some((part) => {
          if (!HAS[p].test(part)) return false;
          try {
            return el.matches(part.replace(STRIP[p], "").trim());
          } catch (e) {
            return false;
          }
        }),
    );
  const focusOf = (el) => {
    const m = matching(el, "focus");
    if (!m.length) return "ua-default";
    let custom = false,
      removed = false;
    for (const { r } of m) {
      const s = r.style;
      if (!s) continue;
      const off =
        /^(none|0|0px)\b/.test(s.outline || "") ||
        s.outlineStyle === "none" ||
        s.outlineWidth === "0px";
      const adds =
        (s.outline && !off) ||
        (s.boxShadow && s.boxShadow !== "none") ||
        s.borderColor ||
        s.backgroundColor;
      if (adds) custom = true;
      else if (off) removed = true;
    }
    return custom ? "custom" : removed ? "removed" : "ua-default";
  };

  // 2. Which elements are interactive (semantic ones + clickable divs with cursor:pointer)
  const nodes = new Set(document.querySelectorAll(INTERACTIVE));
  for (const el of document.body.querySelectorAll("*")) {
    if (
      !nodes.has(el) &&
      getComputedStyle(el).cursor === "pointer" &&
      !el.closest(INTERACTIVE)
    )
      nodes.add(el);
  }
  const shown = (el) => {
    const r = el.getBoundingClientRect(),
      cs = getComputedStyle(el);
    return (
      r.width > 0 &&
      r.height > 0 &&
      cs.visibility !== "hidden" &&
      cs.display !== "none"
    );
  };
  const textOf = (el) =>
    (
      el.getAttribute("aria-label") ||
      el.textContent ||
      el.value ||
      el.getAttribute("title") ||
      ""
    )
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 28);

  // 3. Per-element facts
  const rows = [],
    issues = [],
    facts = [];
  let total = 0;
  for (const el of nodes) {
    if (!shown(el)) continue;
    total++;
    if (rows.length >= 80) continue;
    const cs = getComputedStyle(el),
      parentBg = bgOf(el.parentElement),
      ownBg = bgOf(el);
    const role = el.getAttribute("role"),
      tag = el.tagName.toLowerCase();
    const kind =
      role || (tag === "input" ? "input:" + (el.type || "text") : tag);
    const dis =
      el.disabled === true || el.getAttribute("aria-disabled") === "true";
    const semantic = nodes.has(el) && el.matches(INTERACTIVE);
    let bw = 0,
      bd = 0,
      bdesc = "none",
      uaLook = false;
    for (const s of ["Top", "Right", "Bottom", "Left"]) {
      const w = parseFloat(cs["border" + s + "Width"]),
        st = cs["border" + s + "Style"];
      if (!w || st === "none" || st === "hidden") continue;
      if (/^(outset|inset|groove|ridge)$/.test(st)) uaLook = true;
      const c = rgba(cs["border" + s + "Color"]),
        d = dlt(c[3] === 0 ? parentBg : over(c, parentBg), parentBg);
      if (d >= bd) {
        bd = d;
        bw = w;
        bdesc = w + "px " + st + " \u0394" + d;
      }
    }
    const fillD = dlt(ownBg, parentBg),
      hasImg = cs.backgroundImage !== "none";
    const shadow = cs.boxShadow !== "none",
      outline = cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0;
    const cue = bd >= 12 || fillD >= 6 || hasImg || shadow || outline;
    const cls = [...el.classList],
      dead = known.size ? cls.filter((c) => !known.has(c)) : [];
    const hover =
      !dis && !FORM.test(kind) ? matching(el, "hover").length > 0 : null;
    const focus = dis ? "-" : focusOf(el);
    const id =
      "#" + (rows.length + 1) + " " + kind + " \u00AB" + textOf(el) + "\u00BB";
    const bad = [];
    if (!cue) {
      if (tag === "a" && !role) {
        const pc = rgba(getComputedStyle(el.parentElement || el).color),
          c = rgba(cs.color);
        if (
          !el.closest("nav,header,footer,[role=navigation]") &&
          !cs.textDecorationLine.includes("underline") &&
          dlt(c, pc) < 30
        )
          bad.push("link-no-cue");
      } else bad.push("no-affordance");
    }
    if (uaLook) bad.push("ua-default-look");
    for (const d of dead) bad.push("dead-class:" + d);
    if (hover === false && !/^(summary)/.test(kind)) bad.push("no-hover-rule");
    if (focus === "removed") bad.push("focus-removed");
    if (!dis && !FORM.test(kind) && cs.cursor !== "pointer")
      bad.push("cursor:" + cs.cursor);
    if (dis && cs.cursor === "pointer") bad.push("disabled-cursor-pointer");
    if (!semantic) bad.push("clickable-not-semantic");
    if (el.scrollWidth > el.clientWidth + 1 && cs.overflowX !== "visible")
      bad.push("text-clipped");
    if (bad.length) issues.push(id + ": " + bad.join(", "));
    facts.push({
      el,
      dis,
      key: kind + "|" + (cls[0] || ""),
      look: [cs.color, cs.opacity, cs.backgroundColor, bdesc, cs.cursor].join(
        "|",
      ),
      id,
    });
    rows.push(
      id +
        (dis ? " DISABLED" : "") +
        " | border " +
        bdesc +
        " | fill " +
        (hasImg ? "image" : "\u0394" + fillD) +
        " | cur " +
        cs.cursor +
        " | hover " +
        (hover === null ? "-" : hover) +
        " | focus " +
        focus +
        (cls.length ? " | ." + cls.join(".") : ""),
    );
  }
  // 4. A disabled control must look different from its enabled twin
  for (const f of facts) {
    if (!f.dis) continue;
    const twin = facts.find((o) => !o.dis && o.key === f.key);
    if (twin && twin.look === f.look)
      issues.push(f.id + ": disabled-looks-enabled");
  }
  const de = document.documentElement;
  return {
    page: {
      viewport: innerWidth,
      scrollWidth: de.scrollWidth,
      hOverflow: de.scrollWidth > innerWidth + 1,
      h1: document.querySelectorAll("h1").length,
      classesWithRules: known.size,
      sheetsBlocked: blocked,
      interactive: total,
      shown: rows.length,
    },
    issues,
    rows,
  };
};
```

### Reading the result

- `issues`: empty array means “clean”. Each line is `#num role «text»: code, code`.
- `rows`: one line per interactive element: border, fill (background), cursor, hover rule present, focus, classes. `Δ` is largest RGB channel delta vs effective parent background (0 = invisible).
- `page`: viewport, `hOverflow` (horizontal scroll), `h1` count, `sheetsBlocked`.

| Code                      | Means                                                                            | Fix                                                                              |
| ------------------------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `no-affordance`           | No border, fill, shadow, or outline: element looks like plain text               | Rule in theme with project tokens                                                |
| `ua-default-look`         | Control uses browser default style (outset/inset border): project styles missing | Add rules for the class                                                          |
| `dead-class:x`            | Class `x` is in no stylesheet                                                    | Missing rule or wrong name. JS flags like `is-open` are ok but explain in report |
| `no-hover-rule`           | No `:hover` rule for the interactive element                                     | Add one                                                                          |
| `focus-removed`           | Focus rule removes outline with no replacement                                   | Restore visible indicator                                                        |
| `cursor:…`                | Interactive element without `pointer`                                            | `cursor: pointer`                                                                |
| `disabled-looks-enabled`  | Looks like its enabled twin                                                      | Differentiate (color, opacity)                                                   |
| `disabled-cursor-pointer` | Disabled element with `pointer`                                                  | `not-allowed` or `default`                                                       |
| `clickable-not-semantic`  | `cursor: pointer` on something without role or tabindex                          | Use `button` / `a`                                                               |
| `link-no-cue`             | Link outside nav without underline or distinct color                             | Underline or color                                                               |
| `text-clipped`            | Text is clipped                                                                  | Check width/overflow                                                             |

### Limits

The probe is heuristic; an issue is not a verdict: fix each line or explain it in the report.

- Thresholds: border Δ ≥ 12, fill Δ ≥ 6.
- Hover and focus are read from rules, not simulated. `:is(a, b)` in hover can false `no-hover-rule`. Pseudo-elements and `:has()` are not counted.
- Cross-origin stylesheets are not read. With `sheetsBlocked > 0`, `dead-class` list is unreliable.

## 5. Criteria by layer

| Layer    | What to check                                                                                                                      |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| atom     | Interactive has visible border or fill vs parent, hover rule, focus not `removed`; disabled distinct from enabled; no `dead-class` |
| molecule | All interactive children pass atom criteria; no `text-clipped`                                                                     |
| organism | `hOverflow: false` at 375 and 1280; children pass above                                                                            |
| template | Sections in template order (from snapshot)                                                                                         |
| page     | Route 200, no console errors, `page.h1 ≥ 1`                                                                                        |

**Neighbor parity:** same role should look the same. Compare the new element’s row with an accepted one of the same role (e.g. header `Button`): border, fill, cur, hover, focus. Difference only if intentional and noted in the report.

## 6. Refactor

Run the probe before and after on the same route, size, and theme. Compare `issues` and `rows` **without** the class tail (`| .class…`) and `dead-class:` names, because CSS Modules hashes change when files move. Everything else should match: diff empty.

## 7. Report format

```
Visual check: pass | n/a — <reason> | NOT VERIFIED — <reason>
Route: /price-list   Widths: 1280, 375   Theme: dark, light
Probe: issues 0 of 7 interactive   (or: each line + fixed / explained)
Parity: ThemeMenu ≈ Button (border 1px Δ181, hover true, focus custom)
Screenshot: <path> (humans only)
```

## 8. Fixing a finding

Put the rule in `src/ui/CSS/**/*.css` with project tokens (theme is CSS/tokens only), not inline styles. Do not change or mute the probe to get clean. If the class is wrong in the component, fix the class; do not add a rule for a wrong name.
