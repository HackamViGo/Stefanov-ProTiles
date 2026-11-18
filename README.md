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
See [ARCHITECTURE.md](ARCHITECTURE.md) and
[ADR-0003](docs/decisions/ADR-0003-src-layer-architecture.md). Naming rules:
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
(`.cursor/`, `.USER/`, `docs/plan/archive/`, …) do not. See
[AGENTS.md](AGENTS.md) (Clone reproducibility) and
[docs/runbooks/setup.md](docs/runbooks/setup.md) (agent directories).

## Main scripts

| Script                             | Purpose                                                                                                                                                    |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm dev`                         | Next.js dev server                                                                                                                                         |
| `pnpm build`                       | Production build (clears `.next` first)                                                                                                                    |
| `pnpm run check:light`             | Full-repo light gate (no build, no e2e); optional manual dry run                                                                                           |
| `pnpm run check`                   | Tier 2: all checks, frontmatter, audits, one clean `build`, e2e (Husky **pre-commit**, **pre-push**, and CI) — [setup](docs/runbooks/setup.md#husky-hooks) |
| `pnpm run check:commit`            | Tier 1 path-scoped gate (staged paths); **not** the Husky pre-commit command                                                                               |
| `pnpm run audit:localize`          | Content audit after JSON copy changes                                                                                                                      |
| `pnpm run format` / `format:check` | Prettier                                                                                                                                                   |
| `pnpm cruise`                      | Dependency-cruiser architecture graph                                                                                                                      |

Full list: `package.json` → `scripts`.

## Documentation map

| Doc                                                              | Audience                         |
| ---------------------------------------------------------------- | -------------------------------- |
| [ARCHITECTURE.md](ARCHITECTURE.md)                               | Layer model, routes, conventions |
| [UI-LOGIC-DATA.md](UI-LOGIC-DATA.md)                             | Data, Logic, Contracts, UI split |
| [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md)                             | Components and CSS               |
| [TREE.md](TREE.md)                                               | Folder responsibilities          |
| [AGENTS.md](AGENTS.md)                                           | Agent rules and clone caveats    |
| [docs/runbooks/setup.md](docs/runbooks/setup.md)                 | Local environment                |
| [docs/guides/content-guide.md](docs/guides/content-guide.md)     | Editing site text (no code)      |
| [docs/standards/contributing.md](docs/standards/contributing.md) | Commits, checks, new pages       |
| [docs/README.md](docs/README.md)                                 | Doc index by folder              |

Product images belong in `public/media/` (see
[docs/guides/images-and-media.md](docs/guides/images-and-media.md)). Do not
delete or move them without an explicit request.
