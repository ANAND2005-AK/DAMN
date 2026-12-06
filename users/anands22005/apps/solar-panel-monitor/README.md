# Solar Panel Monitor

Interactive solar panel dashboard showcasing voltage threshold, soiling ratio, RTC details with animated working solar panel visualization

Built with Mako Apps: a real Vite + React project stored in a Mako-managed
git repository. Run `pnpm install` and `pnpm dev` locally (this app uses pnpm — do
not run `npm install`, it would write a competing `package-lock.json`),
or edit it from Mako chat.

Performance: filter and aggregate in SQL with `useDuckDB(sql)`, one query
per panel, so only the rows a panel draws reach JS. Keep `useQuery(name)`
for bindings under ~10k rows. Each panel shows a same-size skeleton while it
loads. The full rules: the workspace `AGENTS.md`, "App performance".

The card picture on the Apps home (and the link preview of a public share)
is `thumbnail.png` (or `.svg`, `.webp`,
`.jpg`) at the app's root, 1200×750. The one here is a placeholder — replace
it with a showcase of what the app does.
