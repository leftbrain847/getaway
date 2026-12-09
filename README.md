# Getaway

A rain-soaked night city in the browser. Run as the racer and lose the cops, or play the cop and bust him: spike strips, PIT maneuvers, nitro, drifting, and a transparent minimap top right. One self-contained page (three.js bundled in).

## Run
```
npm install
npm run build        # writes dist/Getaway.html; open it in a browser
```
Keys: W/↑ gas · S/↓ brake · A D steer · Space drift · Shift nitro · E spike strip (cop) · Esc pause. Phones: gas is automatic, the stick steers (left by default; ⚙ settings moves it right and can invert steering), the d-pad does ▲ NOS · ▼ brake · ◀ drift · ▶ spike strip; ⛶ goes full screen and locks landscape where the browser allows.

## Test
```
npm test
```

## Deployed
- Day snapshot: `2026-12-08 - Getaway` (frozen; never edited)
- Living version: `live/Getaway.html` (updated by every later change)

## Code
- `src/sim.js`: pure, deterministic sim (car physics, collisions with PIT detection, spike strips, line of sight, AI, bust/escape rules). All tuning in `CFG`.
- `src/main.js`: three.js renderer (bloom, ACES, shadows, wet-road reflections, rain, cop lights). Look settings in `LOOK`.
- `src/frontage.js`: the street buildings, from 3D_engine's building system (`vendor/3d_engine`, vendored with its `scripts/vendor.mjs`, never edited by hand).
- `scripts/build.mjs`: bundles everything into one HTML file.

## Ship a sprint day
`node scripts/snapshot.mjs dist/Getaway.html --public`; after the day, `--live --public`.
