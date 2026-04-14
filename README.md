# gitreverse

Convert a GitHub (or GitLab / Bitbucket) repository URL into a "vibe coding" prompt — a high-level description of what to build, derived from the repo's README and GitHub API metadata.

---

## What it does

1. Parses a repo URL or `owner/repo` slug into owner and repo name.
2. Fetches the repo's `README.md` from `raw.githubusercontent.com` and repo metadata from the GitHub API (`api.github.com`).
3. Extracts description, tech-stack keywords, and feature hints from the README.
4. Renders a natural-language prompt suitable for use as a starting point with an AI coding assistant.

**Note on stubs:** `index.mjs`'s `getRepoMetadata` is a placeholder that returns hardcoded dummy data and performs no network call. Real fetching lives in `utils/github.mjs`. Similarly, the root-level `.pi/extensions/gitreverse.ts` generates a fully templated prompt without any GitHub fetch.

---

## Project layout

```
gitreverse/
├── index.mjs                       # Browser/Node entry point
│                                   #   parseURL, stub getRepoMetadata, gitReverse()
│                                   #   also exports window.gitReverse for browser use
├── utils/
│   ├── github.mjs                  # Live implementation: fetch README + GitHub API,
│   │                               #   extractDescription / extractFeatures / extractTechStack
│   └── llm-prompt.mjs              # Richer prompt builder: generatePrompt()
└── .pi/
    └── extensions/
        ├── gitreverse.ts           # pi-coding-agent tool (stub prompt, no fetch)
        │                           #   params: input (URL/owner/repo), language (optional)
        └── gitreverse/
            ├── gitreverse.ts       # pi-coding-agent tool (live fetch + prompt)
            │                       #   param: url
            └── README.md           # Extension-specific docs
```

There is intentional split between the core JS modules and the `.pi` extension layer:

| Layer | File | Fetch? |
|---|---|---|
| Core entry | `index.mjs` | No (stub) |
| Core utils | `utils/github.mjs` | Yes |
| Core utils | `utils/llm-prompt.mjs` | No (prompt only) |
| Extension (simple) | `.pi/extensions/gitreverse.ts` | No (stub) |
| Extension (full) | `.pi/extensions/gitreverse/gitreverse.ts` | Yes |

---

## Requirements and setup

- **Node.js** with native `fetch` support (v18+), or a browser environment.
- No `package.json` is present; there are no dependencies to install for the core JS modules.
- The `.pi` extensions import types from `@mariozechner/pi-coding-agent` (and the root extension additionally imports from `@sinclair/typebox`). These are type-only imports and are only needed when compiling TypeScript in the context of a pi-coding-agent project.

---

## Usage

### Core JS (Node.js or browser)

```js
import { gitReverse } from './index.mjs'

const prompt = await gitReverse('https://github.com/vercel/next.js')
console.log(prompt)
```

To use the real GitHub fetcher and richer prompt builder, compose the utilities directly:

```js
import { getRepoMetadata } from './utils/github.mjs'
import { generatePrompt }  from './utils/llm-prompt.mjs'

const meta   = await getRepoMetadata('vercel', 'next.js')
const prompt = generatePrompt(meta)
console.log(prompt)
```

**Supported URL formats:**
- `https://github.com/owner/repo`
- `https://gitlab.com/owner/repo`
- `https://bitbucket.org/owner/repo`
- `owner/repo` (short form, no hostname)

### .pi extension (simple — stub, no fetch)

Registered as the `gitreverse` tool inside a pi-coding-agent session.

Parameters:
- `input` (required) — GitHub URL or `owner/repo`
- `language` (optional, default `"JavaScript"`) — preferred language hint

### .pi extension (full — live fetch)

Located at `.pi/extensions/gitreverse/gitreverse.ts`.

Parameters:
- `url` (required) — GitHub URL or `owner/repo`

This variant fetches the README and GitHub API data before building the prompt.

---

## Expected output

A plain-text prompt similar to:

```
You're building a vibe for vercel/next.js
Create a vibe coding prompt to build this project.
What it should be: The React Framework for the Web
Key features to include:
1. "## Features"
Consider using tech mentioned in README: typescript, react, node, npm, webpack
Tech stack: TypeScript
This is a TypeScript project (120.5k⭐).
```

Exact content varies based on what appears in the target repo's README.

---

## Caveats / limitations

- **Stub in `index.mjs`:** `getRepoMetadata` in the main entry always returns placeholder data. Import from `utils/github.mjs` directly for live results.
- **GitHub API rate limits:** Unauthenticated requests to `api.github.com` are limited to 60 per hour. No auth token handling is implemented.
- **README heuristics are simple:** `extractDescription`, `extractFeatures`, and `extractTechStack` use basic regex/line scanning; they may produce noisy or incomplete results for non-standard READMEs.
- **GitLab / Bitbucket URLs** are parsed but metadata is always fetched from GitHub (`raw.githubusercontent.com` and `api.github.com`). Non-GitHub repos will fail the fetch step.
- **No error recovery UI:** `gitReverse()` in `index.mjs` throws on parse failure; callers must handle errors.
