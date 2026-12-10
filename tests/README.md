# Tests

Vitest specs live under `tests/`. Cite spec rules with `// spec: <ID>`.

| Area                | Folder                                   |
| ------------------- | ---------------------------------------- |
| Custom gate scripts | `tests/checks/`                          |
| TSDoc gate          | `tests/check-tsdoc/`                     |
| Atoms / molecules   | `tests/ui/atoms/`, `tests/ui/molecules/` |
| Logic loaders       | `tests/logic/`                           |
| Hooks               | `tests/hooks/`                           |
| Browser smoke       | `tests/e2e/` (CI via `check:ci`)         |

Helpers: `tests/helpers/` (including temp-repo git helpers for check tests).
