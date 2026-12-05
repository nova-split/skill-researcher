# AGENTS.md

fuck you always working at tmux session `prompt-working`

fuck you local test use  `~/download/aws/lattice-cast$ docker compose up -d`

Read `.agent-skills` first (a local, git-ignored link; never commit its content).
For Svelte work follow `.agent-skills/developing/svelte`.

## This is a PUBLIC site

Served at https://novasplit.ai/skill-researcher/. Treat everything in this
repository, its git history, its GitHub Actions logs and the built bundle as
readable by anyone.

**While developing, never put sensitive data (機敏資料) anywhere in this repo** —
not in tracked files, not temporarily, not as an example. If unsure whether
something is sensitive, leave it out.

- Sensitive data includes credentials, personal data, customer data, internal
  business information and anything copied from private repos or production.
- Copy code from private repos only after the user approves it.
- Scratch files, logs and screenshots go in `.tmp/` (git-ignored).
- Check `git diff --staged` before every commit. If sensitive data was already
  committed or pushed, stop and tell the user: deleting the file does not remove
  it from history, and a leaked secret must be rotated.
- Never commit secrets: API keys, tokens, passwords, certificates, `.env` files.
- `VITE_*` variables are compiled into the bundle. Put only public values in them.
- No internal details in code, comments, docs, fixtures or commit messages:
  private repo contents, infrastructure, internal hostnames, account names,
  customer or user data.
- Exception, approved by the owner: the stage backend hostnames may appear here
  and in the bundle.
- Test data and screenshots must be made up. Do not commit real prompts, outputs
  or rows from the backend.
- A login screen does not hide the code. Access control must be enforced by the
  backend, never only by the frontend.
- Never put an LLM provider key in the frontend source or build.
- `localStorage` is shared by every page on `novasplit.ai`, including the login
  token. Sanitize rendered model output and avoid third-party scripts.

## Project

A skill experimenter: run different prompts / skills on the same input and
compare how the AI output differs.

- Frontend: Svelte 5 + SvelteKit (`adapter-static`, `ssr = false`). No Jekyll.
- Base path: `/skill-researcher`; SPA fallback is `404.html`.
- Backend: Lattice Cast at `https://stage-table.novasplit.ai` (login and data);
  jobs are queued through `https://stage-ai.novasplit.ai`.
- Deploy: every push to `main` builds and publishes through GitHub Actions to
  GitHub Pages.

## Verify

- Lint and types: `npm run lint:check` and `npm run check` inside the image.
- E2E: `docker compose up -d --build frontend`, then
  `docker compose --profile test run --rm --build e2e`. Pass a test account in
  `E2E_USER` / `E2E_PASSWORD`; never write it into a file in this repo.
- Screenshots land in `.browser/` (git-ignored). Open and inspect them.
