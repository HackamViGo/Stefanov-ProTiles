# Visual check — проверка в браузър

Скриптовете виждат само файлове; никой от тях не знае как изглежда страницата. Доказано на практика: бутон с класове `btn btn-outline`, за които няма CSS, минава през `check-structure.sh`, `scan-red-flags.sh` и `run-project-verify.sh` с „core folders present“, „no red flags matched“ и „check finished“. Затова „готово“ изисква и проверка на стиловете в истински браузър.

## 1. Кога

Решава се механично, по списъка с променени файлове, а не по усещане:

```bash
git status --porcelain                 # staged + unstaged + нови (untracked) файлове
git diff --name-only <base>...HEAD     # ако промяната вече е commit-ната
```

`git diff --name-only` сам не показва нови (untracked) файлове, а нов компонент е най-честият случай.

Проверката е **задължителна**, ако промяната съдържа поне едно от:

- нов, преместен, преименуван или променен файл в `src/ui/components/**`;
- каквато и да е промяна в `src/ui/CSS/**` или в `*.css`;
- компонент, пренесен от друг проект. Винаги, дори стиловете му „би трябвало“ да са налице: класовете му може да нямат правила в този проект.

Пропуска се само ако целият diff е в `content/`, `src/logic/`, `src/ui/hooks/` и не пипа разметка, типове или документи. Тогава запиши `n/a — <причина>`.

Критерият е по път, а не по „промени се className“, защото списък с имена на файлове не показва какво е вътре.

## 2. Подготовка

1. **Route:** от веригата `content → loader → page.tsx`, която workflow-ът вече проследява. За компонент, който не е закачен към route, намери route-а, който го ползва (импортите нагоре).
2. **Dev сървър:** върви (`pnpm run dev`) и route-ът връща 200. Ако не може да се стартира, резултатът е `NOT VERIFIED`.
3. **Размери:** 1280 и 375 (`resize_page` в Chrome DevTools MCP, `browser_resize` в Playwright MCP).
4. **Тема:** ако сайтът има светла и тъмна тема (`ThemeMenu`), пусни пробата и в двете. Граница, която се вижда в едната, може да изчезне в другата.
5. **Рефактор:** пусни пробата върху същия route **преди** да пипаш кода и запази резултата (виж §6).

## 3. Ред и роли на инструментите

| Инструмент (Chrome DevTools MCP / Playwright MCP)                      | Отговаря на                                                                                       | Не може                                                                               |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `navigate_page` + `wait_for` / `browser_navigate` + `browser_wait_for` | Зареден ли е route-ът                                                                             | —                                                                                     |
| `take_snapshot` / `browser_snapshot`                                   | Има ли роля, име, `disabled`; ред на секциите                                                     | Стилове. A11y дървото ги няма: „button Баня“ изглежда наред и при бутон без очертания |
| `evaluate_script` / `browser_evaluate`                                 | Граница, фон срещу родителя, cursor, hover/focus правила, класове без правило, хоризонтален скрол | „Красиво ли е“                                                                        |
| `list_console_messages` / `browser_console_messages`                   | Грешки в конзолата                                                                                | —                                                                                     |
| `take_screenshot` / `browser_take_screenshot`                          | Доказателство за човека, общ вид                                                                  | Проверка: 1px граници, hover и focus се губят, няма с какво да се сравни              |

Двата сървъра препоръчват snapshot пред screenshot, но snapshot е за **действия** (къде да кликнеш). За стилове се ползва `evaluate_script`. Screenshot се прави най-накрая, веднъж, за човека, и никога не решава pass/fail.

Ред: navigate → snapshot → evaluate (пробата) → console → screenshot.

## 4. Пробата

Подава се като `function` на `evaluate_script` / `browser_evaluate`. Само чете, нищо не променя.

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

### Как се чете резултатът

- `issues`: празен масив значи „чисто“. Всеки ред е `#номер роля «текст»: код, код`.
- `rows`: по един ред за интерактивен елемент: граница, fill (фон), cursor, дали има hover правило, focus, класове. `Δ` е най-голямата разлика на RGB канал спрямо ефективния фон на родителя (0 = невидимо).
- `page`: viewport, `hOverflow` (хоризонтален скрол), брой `h1`, `sheetsBlocked`.

| Код                       | Значи                                                                                            | Поправка                                                                                     |
| ------------------------- | ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| `no-affordance`           | Няма граница, фон, сянка или outline: елементът прилича на текст                                 | Правило в theme с токените на проекта                                                        |
| `ua-default-look`         | Контролът е със стила по подразбиране на браузъра (outset/inset рамка): неговите стилове липсват | Добави правилата за класа                                                                    |
| `dead-class:x`            | Класът `x` не е в нито една stylesheet                                                           | Липсва правило или името е сгрешено. JS флагове като `is-open` са допустими, но се обясняват |
| `no-hover-rule`           | За интерактивния елемент няма `:hover` правило                                                   | Добави                                                                                       |
| `focus-removed`           | Focus правило маха outline без замяна                                                            | Върни видим индикатор                                                                        |
| `cursor:…`                | Интерактивен елемент без `pointer`                                                               | `cursor: pointer`                                                                            |
| `disabled-looks-enabled`  | Изглежда като активния си близнак                                                                | Различи го (цвят, opacity)                                                                   |
| `disabled-cursor-pointer` | Неактивен елемент с `pointer`                                                                    | `not-allowed` или `default`                                                                  |
| `clickable-not-semantic`  | `cursor: pointer` върху нещо без роля или tabindex                                               | Ползвай `button` / `a`                                                                       |
| `link-no-cue`             | Връзка извън навигацията без подчертаване и без различен цвят                                    | Подчертаване или цвят                                                                        |
| `text-clipped`            | Текстът е отрязан                                                                                | Прегледай ширината/overflow                                                                  |

### Ограничения

Пробата е евристика, затова issue не е присъда: всеки ред се поправя или се обяснява в отчета.

- Прагове: граница Δ ≥ 12, фон Δ ≥ 6.
- Hover и focus се четат от правилата, не се симулират. Селектор с `:is(a, b)` в hover може да даде фалшиво `no-hover-rule`. Псевдо-елементи и `:has()` не се броят.
- Stylesheet от друг origin не се чете. При `sheetsBlocked > 0` списъкът с `dead-class` е ненадежден.

## 5. Критерии по слой

| Слой     | Какво се гледа                                                                                                                                              |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| atom     | Интерактивният има видима граница или фон спрямо родителя, hover правило, focus различен от `removed`; disabled се различава от активния; няма `dead-class` |
| molecule | Всички интерактивни деца минават критериите на атома; няма `text-clipped`                                                                                   |
| organism | `hOverflow: false` на 375 и на 1280; децата минават горните критерии                                                                                        |
| template | Секциите са в реда на шаблона (от snapshot)                                                                                                                 |
| page     | Route 200, няма грешки в конзолата, `page.h1 ≥ 1`                                                                                                           |

**Паритет със съсед:** същата роля трябва да има същия видим вид. Сравни реда на новия елемент с вече приет елемент от същата роля (напр. `Button` в хедъра): граница, fill, cur, hover, focus. Разлика е допустима само ако е умишлена и е записана в отчета.

## 6. Рефактор

Пусни пробата преди и след промяната, на същия route, същия размер и същата тема. Сравнява се `issues` и `rows` **без** частта с класове (`| .клас…`) и без имената в `dead-class:`, защото при CSS Modules и хеширани класове те се менят при преместване на файл. Останалото трябва да е идентично: разликата е празна.

## 7. Формат на отчета

```
Visual check: pass | n/a — <причина> | NOT VERIFIED — <причина>
Route: /price-list   Размери: 1280, 375   Тема: тъмна, светла
Probe: issues 0 от 7 интерактивни   (или: всеки ред + поправено / обяснено)
Паритет: ThemeMenu ≈ Button (border 1px Δ181, hover true, focus custom)
Screenshot: <път> (само за човека)
```

## 8. Как се поправя находка

Правилото отива в `src/ui/CSS/**/*.css` с токените на проекта (theme е само CSS/токени), не като inline стил. Не променяй и не заглушавай пробата, за да стане чисто. Ако класът е грешен в компонента, поправи класа, не добавяй правило за грешно име.
