# JetBrains Junie & Air Engineering Guidelines — C9 Eclipse Reflex Arena
- **Deterministic Combat Timing**: Preserve sub-millisecond reaction evaluation (`PERFECT_PARRY_MS = 95`, `GUARD_PARRY_MS = 180`, `DODGE_IFRAME_MS = 200`).
- **Booth Kiosk Resilience**: Every match runs a strict 60.0-second countdown with zero memory leaks, instant `SPACE` restart, and offline-safe Top-10 local leaderboard persistence.
- **Verification Gate**: Always run `node --test test/reflex-engine.test.mjs` after modifying `src/reflex-engine.mjs`.
