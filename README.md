# Trivia demo

Open [index.html](index.html) in a browser. It is a complete offline copy of the game. No server or account is needed. The opening line “Ready for trivia?” is an invitation. The final name, character, music and branding are still open.

## Play

Click **Quick play** or the red buzzer to start a five-question solo round. **Choose a mode** lets you mix three example packs, enter a round length and set an optional timer.

- **Solo** scores the first choice and waits for Next.
- **Pass & play** gives 2–10 people equal turns with different questions. Pass the device before selecting Ready.
- **All together** lets everyone answer the same prompt off-screen. Reveal the answer, then tap each player who scored. Tap again to undo.
- **Quizmaster** lets a host show or hide the choices and use an optional scoreboard.

Use A–D to answer, Enter to advance and Escape to go back. The exit dialog defaults to **Keep playing**. **Leave round** ends the current round. The clock pauses while the dialog is open.

Each correct answer earns one point. Ties stand. Timeouts score zero in automatic modes and serve as a cue in the other modes. There is no automatic advance.

The game remembers seen question IDs, timer preference and reduced motion in browser storage when available. Names and scores stay in memory. File-based storage varies by browser and file location. The demo is silent, contains 20 English sample questions and makes no store or network requests.

## Development

Use Node.js 20 or later. Run these commands in the repository root.

```sh
npm ci
npm run typecheck
npm run build
```

Edit the source files and rebuild. Refresh the browser after a build. Commit the regenerated `index.html` alongside source changes to keep the demo directly playable.

- `src/template.html` and `src/styles.css` hold the page and responsive layout.
- `src/art.ts` contains the SVG lettering, decorations and icons.
- `src/round.ts` manages the draw, scores, history and preferences.
- `src/menus.ts` and `src/play.ts` render menus, dialogs, questions and results.
- `src/events.ts` handles keyboard, pointer and form events.
- `content/questions.json` includes a reference URL per question. These are sample items, separate from the production question IDs and editorial workflow.
- `scripts/build.mjs` validates the content and embeds the compiled script, fonts, CSS and artwork into the single HTML file.

## Browser tests

Install the Playwright browsers once if they are missing.

```sh
npx playwright install chromium webkit
npm test
npm run test:webkit
```

The tests cover turn-taking, keyboard and pointer input, scoring, draw history, timeouts, the leave dialog and responsive layouts. The WebKit command uses macOS or a POSIX shell. On Windows PowerShell, use `$env:BROWSER = 'webkit'` before `npm test`.

## Artwork and scope

The two original host studies are stored as transparent PNGs under `assets/source` and as WebP files used at runtime. [Art direction](assets/Art-direction.txt) contains the prompts used with OpenAI image generation.

[Titan One](assets/fonts/TitanOne-OFL.txt) and [Nunito](assets/fonts/Nunito-OFL.txt) are supplied under the SIL Open Font License. The font files and licences are included in this repository.

This is an independent design prototype. Keep the native game's question IDs, platform connectors and signing credentials separate. This repository contains no Steam or Google Play integration.
