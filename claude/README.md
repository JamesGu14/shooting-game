# 机器人大战

A kid-friendly 3D wave shooter built with Three.js, Vite, and Howler.js.

## Dev Commands

```bash
npm install
npm run dev        # Start dev server on http://localhost:3000
npm run build      # Production build
npm run preview    # Preview production build
```

## Asset Setup

Download Kenney asset packs into `public/assets/`:
- Robot Pack
- Space Kit
- Blaster Kit
- UI Pack

Place `.glb` models under `public/assets/models/` and `.wav` SFX under `public/assets/sfx/`.
See `public/assets/manifest.json` for the slot-to-filename mapping.

If assets are missing, the game substitutes tinted placeholder cubes and continues running.

## Tuning

All gameplay constants live in `src/config/constants.js`. Adjust numbers there without touching gameplay code.

Key tunable values:
- `SCORE_BASE_PER_KILL` — base points per kill (default 50)
- `MOUSE_SENSITIVITY_DEFAULT` — camera sensitivity
- `AIM_ASSIST_STRENGTH` / `AIM_ASSIST_MAX_ADJUST` — aim assist tuning
- `ENEMY_BASE_SPEED` — enemy walk speed
- `PLAYER_MAX_SPEED` — player movement speed
- `WAVE_REST_SECONDS` — breath time between waves

## Dev Cheats

Append to URL:
- `?dev=1` — Show FPS / wave / enemy count overlay
- `?wave=N` — Start at wave N (1–10)
- `?noaim=1` — Disable aim assist

In dev mode (`import.meta.env.DEV`), press **Ctrl + 1~9** during gameplay to jump to that wave.

## Storage Fallback

If `localStorage` is unavailable (private browsing, quota exceeded, policy-disabled), the game falls back to an in-memory store. A one-time HUD notice indicates that progress will not persist across reloads.

## License

Code: MIT.  
Assets: CC0 (Kenney.nl packs). See `public/assets/LICENSES.md`.
