# Stefanov ProTiles

Marketing site for **Stefanov ProTiles** (tile and finishing services in Varna,
Bulgaria). The stack is **Next.js** (App Router), **React**, and **TypeScript**.
User-facing copy lives in JSON under `content/`; UI and routing live under
`src/`.

GitHub:
[HackamViGo/Stefanov-ProTiles](https://github.com/HackamViGo/Stefanov-ProTiles).
Clone into a folder named **`Stefanov-ProTiles`**:

```bash
git clone https://github.com/HackamViGo/Stefanov-ProTiles.git Stefanov-ProTiles
cd Stefanov-ProTiles
```

Architecture uses strict **Data** (`content/`), **Logic** (`src/logic/`),
**Contracts** (`src/contracts/`), and **UI** (`src/ui/`, `src/app/`) columns.
See [ARCHITECTURE.md](ARCHITECTURE.md). Naming rules:
[docs/standards/naming.md](docs/standards/naming.md#repository-identity).

## Quick start

Requirements: **Node** `>=26.13.1 <27` and **pnpm** `>=12.18.0 <13` (see
[`.nvmrc`](.nvmrc) and `package.json` `engines`).
[docs/runbooks/setup.md](docs/runbooks/setup.md) has the full local setup guide.

```bash
pnpm install
cp .env.example .env.local   # then fill values (see docs/runbooks/setup.md)
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

**Fresh clone:** product code and Husky ship in git; local-only trees
(`.cursor/`, `.USER/`, …) do not. See
[AGENTS.md](AGENTS.md) (Clone reproducibility) and
[docs/runbooks/setup.md](docs/runbooks/setup.md) (agent directories).

## Main scripts

| Script                             | Purpose                                                                                                                                   |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm dev`                         | Next.js dev server                                                                                                                        |
| `pnpm build`                       | Production build (clears `.next` first)                                                                                                   |
| `pnpm run check:stop`              | Fast changed-files gate (types, ESLint, dependency-cruiser, vitest related) — agent stop hook                                             |
| `pnpm run check:commit`            | Full static gate (Prettier, ESLint, stylelint, markdownlint, tsc, …) — Husky **pre-commit** — [setup](docs/runbooks/setup.md#husky-hooks) |
| `pnpm run check:push`              | `check:commit` plus coverage, TSDoc, gate-adr — Husky **pre-push**                                                                        |
| `pnpm run check:ci`                | `check:push` plus `build` and Playwright — GitHub job `check`                                                                             |
| `pnpm run format` / `format:check` | Prettier                                                                                                                                  |
| `pnpm run lint:cruise`             | Dependency-cruiser architecture graph                                                                                                     |

Full list: `package.json` → `scripts`. Tier breakdown:
[docs/reference/gates.md](docs/reference/gates.md).

## Documentation map

| Doc                                                              | Audience                         |
| ---------------------------------------------------------------- | -------------------------------- |
| [ARCHITECTURE.md](ARCHITECTURE.md)                               | Layers, folders, imports, routes |
| [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md)                             | Components and CSS               |
| [AGENTS.md](AGENTS.md)                                           | Agent rules and clone caveats    |
| [docs/runbooks/setup.md](docs/runbooks/setup.md)                 | Local environment                |
| [docs/guides/content-guide.md](docs/guides/content-guide.md)     | Editing site text (no code)      |
| [docs/standards/contributing.md](docs/standards/contributing.md) | Commits, checks, new pages       |
| [docs/INDEX.md](docs/INDEX.md)                                   | Doc index by folder              |

Product images belong in `public/media/` (see
[docs/guides/images-and-media.md](docs/guides/images-and-media.md)). Do not
delete or move them without an explicit request.
