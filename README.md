# Dynasty Draft War Room 🏈

A real-time draft board for **Sleeper** dynasty startup drafts. It connects to your live draft,
keeps a Best-Player-Available board that updates as picks come in, and ranks players with a
creator-weighted board tuned for a specific scoring format.

It's a single self-contained `index.html` (React is bundled in — no build step needed to run it)
plus one tiny serverless function for optional cross-device sync.

## Features

- **Live Sleeper integration** — auto-connects to a league, polls every ~8s, and removes drafted
  players from the board in real time. On the clock + "you're up in N picks" countdown.
- **Creator-*leaning* rankings** — an original, synthesized dynasty Superflex board that leans in
  the general *direction* of creator boards like the Flock Fantasy network (youth-forward, QBs-up in
  Superflex), anchored loosely to KeepTradeCut's public crowdsourced values. It is **not** a copy of
  Flock's (paywalled) numbers. ~327 players deep (veterans + 2025 class; no rookies), grouped into tiers.
  Use the in-app rank editor to overlay any rankings you subscribe to.
- **Tuned to the league's scoring** — Superflex, 6-pt passing TDs, full PPR, TE premium (+0.5),
  and 100/300-yard game bonuses are all reflected in the order (see the in-app scoring panel).
- **Editable rankings** — open *Rankings → Overall → Edit ranks* to move players, type an exact
  rank, or reset. Your edits sit on top of the defaults and never overwrite them.
- **Your roster + lineup** — fills your QB/RB/RB/WR/WR/TE/FLX/FLX/SFLX starters and flags open slots.
- **★ Highlights, compact/comfortable density, search, position filters, by-position rankings.**
- **Cross-device sync** (optional) — highlights and custom ranks follow you across devices via
  Netlify Blobs. Without the function it falls back to per-browser local storage.

## Run it

Just open `index.html` in a browser, or host it anywhere static. It's fully self-contained.

## Deploy to Netlify

**Simplest — one file (no cross-device sync).** Grab `standalone/index.html` and drag that single
file onto Netlify (*Deploys* tab → drop zone). It's fully self-contained, so the app works
immediately. Highlights and custom ranks save per-browser only; the sync indicator will read
"local only" because the sync function isn't deployed.

**Full — whole folder (keeps cross-device sync).** Deploy the *unzipped folder* (drag the folder
itself, not a `.zip`). This includes `netlify/functions/state.mjs`, which powers cross-device sync
via Netlify Blobs automatically — no keys, no build command needed.

> Tip: if a deploy ever shows a tiny ~1 KB `index.html`, the wrong/old file went up. The real one
> is ~220 KB. And never upload the `.zip` itself — Netlify won't unzip it; upload the *contents*.

To track your roster and the on-the-clock countdown, enter your Sleeper username in the app.

## Point it at *your* league

The app auto-connects to a default league on first load. To use your own:

- **Easiest:** open the connect panel (gear icon) and paste your own
  `https://sleeper.com/leagues/...` link. Sync is keyed per league, so your board stays separate.
- **Permanent default:** edit `PRESET_LEAGUE` near the top of `src/draft-war-room.jsx`, then rebuild
  (below). You can also change the starting lineup, rankings, and scoring there.

## Develop / rebuild

```bash
npm install
npm run build      # regenerates index.html from src/draft-war-room.jsx
```

The rankings, tiers, scoring weights, and roster format all live in `src/draft-war-room.jsx`.

## Notes

- No API keys or secrets are stored in this repo — safe to make public.
- Rankings are an original synthesized consensus for personal use, not a copy of any paid product.

## License

MIT
