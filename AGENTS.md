# AGENTS.md

## How to run

- Install: `bun install`
- Start: `bun run start`, then open http://localhost:3000 (port 3000 by default; set `PORT` to change it)
- Tests: `bun test` (8 tests in `src/excuses.test.ts`, all passing when last run)
- Login: none. The app has no accounts or auth.

## Commands

- `bun install`: install dependencies
- `bun run start`: build and serve at http://localhost:3000
- `bun run build`: regenerate `public/app.js`
- `bun run typecheck`: type-check with `tsc --noEmit`
- `bun test`: run `src/excuses.test.ts` (there is no `test` script in `package.json`)

## Conventions and rules

- Edit `src/app.ts`, never `public/app.js`. The latter is git-ignored build output.
- Add excuses to `EXCUSE_TEXT` in `src/excuses.ts`, keeping 5 believable, 5 suspicious and 6 ridiculous per category. Don't hand-write ids.
- Don't reorder or insert excuses casually. Ids come from array position, and saved favourites match on id, so inserting an excuse shifts later ids and can mark the wrong excuse as saved.
- Access localStorage only through `readStorage` and `writeStorage`, because storage can throw in private mode or when blocked.
- Keep TypeScript strict, and run `bun run typecheck` and `bun test` after changing excuse content or the picking or rating logic.
- Pushes to `main` deploy to GitHub Pages automatically.
