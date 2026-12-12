# Cloud9 Eclipse Reflex Arena — 60fps Esports Booth Parry & Sub-ms Latency Profiler

[![Hackathon](https://img.shields.io/badge/Cloud9_x_JetBrains-Sky's_The_Limit_2026-0095ff)](https://cloud9.devpost.com/)
[![Live Arena](https://img.shields.io/badge/Play_Live-GitHub_Pages-2ea44f)](https://aljjang95.github.io/tll-c9-eclipse-reflex-arena/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

**Cloud9 Eclipse Reflex Arena** is a zero-install, 60fps fan-engagement & esports warm-up booth experience built with **JetBrains WebStorm, JetBrains Air, and Junie**. Players face 5 escalating bosses—from *Vanguard Striker* (`135ms` window) to *Cloud9 Apex Sovereign* (`54ms` frame window with `44%` feint discipline traps)—while the engine profiles sub-millisecond `performance.now()` reaction distributions, frame jitter (`σ`), and Cloud9 Stage Pro percentiles.

- **Live Playable Arena**: https://aljjang95.github.io/tll-c9-eclipse-reflex-arena/
- **JetBrains Air & Junie Workflow Story**: https://aljjang95.github.io/tll-c9-eclipse-reflex-arena/workflow-story.html

## Key Engineering Highlights

1. **Deterministic Seeded Boss Telegraph Scheduler (`src/reflex-engine.mjs`)**:
   - Uses xorshift32 deterministic PRNG (`createSeededRng`) so two players at an esports fan booth or online tournament sharing the same seed face **frame-identical** windups, 3-stance directional lanes (High / Mid / Low), and feint baits.
2. **4-Tier Frame-Window Grading & Feint Discipline**:
   - Distinguishes `IAIDO_PERFECT` (`<= 28ms`), `CLEAN_PARRY`, `GUARD_GRAZE`, `WRONG_STANCE`, and `DISCIPLINED_HOLD` vs `BAITED_BY_FEINT`.
3. **FNV-1a Signed Challenge & Replay Tokens (`C9R2.<payload>.<fnv1a>`)**:
   - Generates tamper-evident booth leaderboard tokens without requiring a backend database or user login.
4. **Procedural WebAudio Katana & Crowd Synth**:
   - Zero copyrighted external audio assets—every parry spark, feint warning chime, and perfect-counter sub-bass drop is synthesized in real time via WebAudio API oscillators and biquad filters.
5. **JetBrains WebStorm + Junie + Air Development Pipeline**:
   - Configured with `.idea/`, `.junie/guidelines.md`, and `.air/workflow-manifest.json` enforcing zero-dependency ES modules and deterministic `node:test` verification before every commit.

## Architecture

```
+-------------------------------------------------------------------------+
| 60fps HTML5 Canvas + WebAudio Procedural Synth (index.html)             |
|  - 3-Lane Stance Input (Q/W/E or 1/2/3 or Touch Zones)                  |
|  - Real-time Reaction Histogram & Cloud9 Pro Tier Radar                 |
+------------------------------------+------------------------------------+
                                     | imports / parity
                                     v
+-------------------------------------------------------------------------+
| Deterministic Core Engine (src/reflex-engine.mjs)                       |
|  - createSeededRng() & generateEncounterSchedule()                      |
|  - judgeParryAttempt() & computeProEsportsTelemetry()                   |
|  - encodeReplayToken() / decodeReplayToken() (FNV-1a 32-bit integrity)  |
+------------------------------------+------------------------------------+
                                     | verified by
                                     v
+-------------------------------------------------------------------------+
| Automated Test Suite (test/reflex-engine.test.mjs — node --test PASS)   |
+-------------------------------------------------------------------------+
```

## Quickstart & Verification

```bash
git clone https://github.com/aljjang95/tll-c9-eclipse-reflex-arena.git
cd tll-c9-eclipse-reflex-arena
npm test
```

Open `index.html` in any modern desktop or mobile browser (or serve via `npx serve .`) to launch the full 60fps arena.

## Controls

| Action | Keyboard | Touch / Mouse |
| :--- | :--- | :--- |
| **High Stance Parry** | `Q` or `1` or `ArrowUp` | Tap **HIGH** Guard Zone |
| **Mid Stance Parry** | `W` or `2` or `Space` | Tap **MID** Guard Zone |
| **Low Stance Parry** | `E` or `3` or `ArrowDown` | Tap **LOW** Guard Zone |
| **Feint Discipline** | **Hold / Do Not Press** on Amber Glitch Flash | Hold input until red lethal flash |

## License

MIT © TLL HOUSE (Gyeongryeol Yang)
