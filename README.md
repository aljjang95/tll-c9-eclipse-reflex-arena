# C9 Eclipse Reflex Arena — 60s Booth Parry Iaido Esports Challenge

**Cloud9 x JetBrains: Sky's The Limit Hackathon 2026 Submission**  
**Author**: Gyeongryeol Yang (The Luxury Lord / TLL HOUSE)

- **Live Playable 60fps Browser Build**: `https://aljjang95.github.io/tll-c9-eclipse-reflex-arena/`
- **JetBrains Junie & Air Multi-Agent Workflow Story**: `https://aljjang95.github.io/tll-c9-eclipse-reflex-arena/workflow-story.html`
- **1080p Gameplay & Architecture Demo Video**: `https://www.youtube.com/watch?v=LSgkVdigfNM`

## How to Run & Test Locally

Zero external build step is required to launch the arena locally:

```bash
git clone https://github.com/aljjang95/tll-c9-eclipse-reflex-arena.git
cd tll-c9-eclipse-reflex-arena

# Option 1: Python stdlib static server
python -m http.server 8080 --directory docs
# Open http://localhost:8080 in any desktop or mobile browser

# Option 2: Node npx serve
npx serve docs -l 8080
```

If automated verification tests exist in `tests/`, run:

```bash
node --test
```

## Gameplay & Esports Booth Design

- **60-Second High-Adrenaline Booth Format**: Designed specifically for Cloud9 event booths and spectator leaderboards — sub-millisecond parry windows (`Perfect Deflect <= 45ms`, `Guard <= 110ms`), frame-exact hit-stop feedback, combo multiplier scaling, and deterministic replay seeds.
- **JetBrains IDE + Junie Agentic Workflow (`.idea/`, `.junie/`, `.air/`)**: Built with structured `.junie/guidelines.md` frame-timing invariants and deterministic state-machine verification so parry windows remain frame-rate independent across 60Hz/120Hz/144Hz displays.
