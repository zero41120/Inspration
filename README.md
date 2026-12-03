# Inspiration

A static collection of creative references. Paste URLs into your coding agent; the website only browses saved entries.

## Collecting

The agent follows `prompts/collect-reference.md`:

1. A smart AI starts one cheap subagent per URL.
2. The subagent runs `bun run capture <url>`, reads the page text and screenshot, and returns one small JSON object.
3. The smart AI checks it, updates `src/data/references.json` and `public/screenshots/`, then runs `bun check` and `bun run build`.

Any harness with subagents works. Run `bun install` first. Chrome must be at `/usr/bin/google-chrome`.

## Capture

`scripts/capture-reference.ts` loads the page in isolated headless Chrome at 1440 × 1000, waits 6 seconds, and saves the screenshot, page text, and manifest under `captures/`.

It rejects non-public addresses before navigation and on redirects. This is not a network sandbox: DNS rebinding and some Chromium network traffic are not confined.

## Browsing locally

`bun run dev` starts the localhost app. `bun run build` creates static `dist/`. `bun run start` disables development features. CSS Modules need `hmr: false` in this Bun version, so refresh by hand after edits.
