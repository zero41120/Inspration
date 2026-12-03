# Inspiration collection

Read `CLAUDE.md` and the workspace rule books. This is a static browsing app. No ingestion backend, database, URL form, or provider SDK.

## When the user supplies a URL

Follow `prompts/collect-reference.md`. It needs a harness with subagents: a smart main AI and a cheap subagent that reads images.

The user grants standing permission in this project to run `bun run capture` (isolated Chrome) on user-supplied public HTTP(S) URLs, then analyze and publish them. Do not ask again for this routine collection. The user can revoke this. It does not cover signed-in profiles, local services, forms, downloads, or other browser use. Never start a dev server as part of collection.

## Storage

`src/data/reference.ts` defines the entry format and categories. `src/data/references.json` and `public/screenshots/` are durable; keep older screenshots. `captures/` is ignored working material. Nothing validates the JSON in code, so the checks in the prompt are required.

## UI

For style and visual-structure remakes, implement directly without a planning round; the user prefers visual feedback. Keep CSS Modules and `development.hmr: false`, matching SyncSpaceOnlinePortal. The user refreshes manually.

Read `/home/yanhn/workspace/sync_space/SyncSpaceVault/docs/radui.md`. Use per-component Rad UI imports, installed declarations, light Theme with classNamespace and Jade accent, CSS modules, lucide-react, and react-i18next for en_US/zh_TW. No Tailwind. No automated UI tests unless requested.
