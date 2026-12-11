# Excuse-O-Matic 3000 🤖

A fun, playful web app that generates hilarious excuses for everyday situations.
Written in TypeScript, run with Bun. No backend, no APIs, no API keys.

![Excuse-O-Matic 3000 screenshot](docs/screenshot.png)

## Run it

```bash
bun install
bun run start
```

Then open http://localhost:3000.

## Project layout

```
public/index.html   Page layout
public/styles.css   Styles, gradients, light/dark theme
src/excuses.ts      Excuse content, random picking, rating generator
src/app.ts          UI logic (buttons, slider, favorites, confetti, sound)
serve.ts            Tiny static server for public/
```

## Features

- 6 categories with 16 excuses each (5 believable, 5 suspicious, 6 ridiculous)
- Intensity slider: Believable / Suspicious / Absolutely Ridiculous
- Never shows the same excuse twice in a row
- Animated loading messages and excuse reveal
- Random believability, creativity and "boss believes it" ratings
- Copy, Try Again, Save to Favorites (stored in localStorage), Share
- Emergency Excuse button (always the most ridiculous)
- Confetti and fanfare for ridiculous excuses
- Sound effects with a mute toggle
- Light / dark mode (follows your system setting by default)

## Adding excuses

Open `src/excuses.ts` and add lines to `EXCUSE_TEXT` under the right category and intensity.
Ids are generated automatically.
