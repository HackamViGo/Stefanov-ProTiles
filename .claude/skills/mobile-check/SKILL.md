---
name: mobile-check
description: >-
  Use when the owner asks to check the site on a phone, before the launch, or
  after a change to layout or CSS. Opens every route at 375px in the browser
  pane and reports broken layout, console errors and dead buttons.
---

# Mobile check

Report only. Fix nothing unless the owner asks.

1. Start the `dev` entry of `.claude/launch.json` with `preview_start`.
2. `resize_window` with `preset: "mobile"` (375x812), then reload.
3. Take the routes from `ui.routes` in `project.config.json`. A page argument
   limits the run to that route.
4. On each route:
   - `javascript_tool`: list what is wider than the screen.

     ```js
     [...document.querySelectorAll("body *")]
       .filter((el) => el.getBoundingClientRect().right > innerWidth + 1)
       .map((el) => `${el.tagName}.${el.className}`)
       .slice(0, 10);
     ```

     An element inside a horizontal scroller or a closed drawer is not a
     finding. A page whose `document.documentElement.scrollWidth` is over
     `innerWidth` is.

   - `read_console_messages` with `onlyErrors: true`.
   - Screenshot, scroll to the bottom, screenshot again: overlap, cut text,
     buttons too small to tap.
   - Open the menu once on the first route; tap the main button of each page.
     Do not send the contact form.

5. `resize_window` with `preset: "desktop"` and stop the server you started
   (`preview_stop`).
6. Report to the owner in Bulgarian: one row per route (route, works or not,
   what is broken), verdict first. Name the routes you did not check.

A step that fails twice stops the run (`AGENTS.md`, "Fail loud").
