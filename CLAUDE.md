# CLAUDE.md — guidance for the AI assistant

You are helping someone who just downloaded **Claude CMS** and opened it in Claude Code (or another AI assistant). This file tells you what the project is and how to guide them. The human-facing version of this is **`START-HERE.md`** — read it too.

## What this project is

Claude CMS is an AI-native client CMS (Node + Express). One dashboard to manage every website the user builds. They drop in a site they've already built, hand it to a client with a password, and the client edits their own content — by clicking text or chatting in plain English. **The AI never writes code** — it only fills content slots against a frozen template, and every change is validated by a deterministic **Guardian**, so the layout can't break. Changes are version-controlled and publish straight to the client's live (Vercel) domain.

## Get them running (do this first)

```bash
npm install
ADMIN_KEY=<their-secret> npm start
```
Then open the dashboard: `http://localhost:4321/admin/?key=<their-secret>`

- `ADMIN_KEY` is the owner master key (defaults to `owner-dev` if unset). Tell them to pick their own and keep it private.
- No database is required to start — it runs on the local filesystem. `MONGODB_URI` (env) switches to central MongoDB storage.

## The process — walk them through these 4 steps

1. **Ingest** — Dashboard → **➕ Add a website** → paste a live URL (or raw HTML). Backend: `POST /api/ingest {name, url}`. It makes content editable and freezes the layout.
2. **Edit** — Open the editor; click any text/image to edit, or use the chat. Chat needs an AI key (below); click-to-edit doesn't.
3. **Hand off** — On the site's card, set a password and send the client the editor link. They edit only their own site.
4. **Publish** — Deploys the site to its Vercel project. Needs a Vercel token connected in the console.

## Optional connections (set in the dashboard UI, not in code)

- **AI editing** — Anthropic (`sk-ant-…`) or OpenRouter (`sk-or-…`) key → enables chat editing.
- **Vercel** — a token from vercel.com/account/tokens → enables live publishing.
- Both are stored server-side in `cms-config.json` (**gitignored — never commit or print it**).

## Architecture / key files

```
server.mjs        # Express app: routes, multi-site/page model, persistence, deploy
lib/store.mjs     # storage layer — MongoDB or filesystem
lib/autotag.mjs   # ingest: tag editable content, freeze structure
lib/render.mjs    # deterministic render of template + content
lib/guardian.mjs  # validates EVERY change (the safety layer — plain code, no AI)
lib/agent.mjs     # AI planner: chat → safe changeset (optional; Anthropic/OpenRouter)
lib/deploy.mjs    # static release + Vercel deploy
lib/fields.mjs    # SEO + bounded style + link virtual fields
admin/index.html  # owner dashboard (Agency Console)
editor/index.html # in-browser editor (owner + client)
sites/<name>/     # per-site content, versions, pages (created on ingest)
```

## Rules for you (the assistant)

- **Never commit, print, or paste secrets.** `cms-config.json` holds the user's AI key + Vercel token and is gitignored.
- **Don't bypass the Guardian.** The AI must only emit structured content ops against the frozen content model — never raw HTML/CSS to the live site.
- Click-to-edit and the Guardian need no API key and cost nothing. Only the chat uses a model.
- If the user wants to publish live, have **them** paste their own Vercel token into the dashboard — don't handle credentials for them.
- Run behind HTTPS in production.

## Read more

- `START-HERE.md` — the human getting-started guide (the 4-step process in plain English).
- `HANDOVER.md` — full product walkthrough.
- `README.md` — architecture + project structure.
