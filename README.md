# Nick Fabiano — Career: The Game

**Live: [hirefabs.com](https://hirefabs.com)**

A scroll-driven, old-school pixel platformer that plays through Nick's career, with a
Claude-powered "digital twin" you can chat with by clicking the character.

## How it works

- `index.html` / `styles.css` — narration cards ("story text") scroll over a fixed game canvas
- `game.js` — canvas engine: scroll position drives the camera; each career chapter is a themed
  level (sky, buildings, decorations) with signposts and a flagpole finale
- `data.js` — all career content (levels, narration, facts); edit this to change the story
- `chat.js` + `api/chat.js` — chat panel posting to a Vercel serverless function that calls
  Claude (via OpenRouter) with Nick's full career context + which level the visitor is viewing

## Run locally (static, no chat)

Any static server works:

```bash
python3 -m http.server 4173
```

The game runs fully; the chat shows an "offline" message without the backend.

## Run locally with the chat backend

```bash
npm i -g vercel
vercel dev
```

Set `OPENROUTER_API_KEY` in `.env` or via `vercel env`.

## Deploy

Import the repo into [Vercel](https://vercel.com) and add the `OPENROUTER_API_KEY`
environment variable (get a key at openrouter.ai — set a spend cap there, since the
endpoint is public). Static files serve as-is; `api/chat.js` becomes a serverless
function automatically. The model is set in `api/chat.js` (`MODEL`).

## Customizing the sprite

The character is defined as pixel maps in `game.js` (`HEAD`, `TORSO`, `LEGS_*`) with a
`PALETTE` of hex colors — tweak hair/skin/outfit colors and rows there.
