/**
 * Cloud9 Eclipse Reflex Arena — Deterministic Frame-Window, Elo Percentile & Seeded Boss Telegraph Engine
 * Built for Cloud9 x JetBrains: Sky's The Limit Hackathon ($25,000)
 */
export const BOSS_PROFILES = [
  { id: 'c9-vanguard', name: 'Vanguard Striker', windupMinMs: 520, windupMaxMs: 820, parryWindowMs: 135, feintProb: 0.12, baseScore: 150 },
  { id: 'c9-phantom', name: 'Phantom Ronin', windupMinMs: 390, windupMaxMs: 680, parryWindowMs: 105, feintProb: 0.24, baseScore: 220 },
  { id: 'c9-valkyrie', name: 'Sky-Limit Valkyrie', windupMinMs: 310, windupMaxMs: 590, parryWindowMs: 85, feintProb: 0.32, baseScore: 310 },
  { id: 'c9-shogun', name: 'Eclipse Shogun', windupMinMs: 260, windupMaxMs: 520, parryWindowMs: 68, feintProb: 0.38, baseScore: 420 },
  { id: 'c9-apex', name: 'Cloud9 Apex Sovereign', windupMinMs: 225, windupMaxMs: 470, parryWindowMs: 54, feintProb: 0.44, baseScore: 580 }
];

export function createSeededRng(seed = 20261212) {
  let state = (Number(seed) >>> 0) || 1;
  return function nextFloat() {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return ((state >>> 0) % 1_000_000) / 1_000_000;
  };
}

export function generateEncounterSchedule(seed = 20261212, rounds = 12, bossId = 'c9-phantom') {
  const boss = BOSS_PROFILES.find(b => b.id === bossId) || BOSS_PROFILES[0];
  const rng = createSeededRng(seed);
  const events = [];
  let cursorMs = 900;
  for (let i = 0; i < rounds; i++) {
    const isFeint = rng() < boss.feintProb;
    const windupMs = Math.round(boss.windupMinMs + rng() * (boss.windupMaxMs - boss.windupMinMs));
    const lane = Math.floor(rng() * 3); // 0: High, 1: Mid, 2: Low
    events.push({
      round: i + 1,
      bossId: boss.id,
      lane,
      isFeint,
      telegraphAtMs: cursorMs,
      impactAtMs: cursorMs + windupMs,
      parryWindowMs: boss.parryWindowMs
    });
    cursorMs += windupMs + (isFeint ? 540 : 780);
  }
  return { seed, boss, events };
}

export function judgeParryAttempt(event, inputAtMs, inputLane = event.lane) {
  if (event.isFeint) {
    if (inputAtMs === null || inputAtMs === undefined) {
      return { grade: 'DISCIPLINED_HOLD', deltaMs: 0, points: 180, comboBreak: false };
    }
    return { grade: 'BAITED_BY_FEINT', deltaMs: Math.round(inputAtMs - event.impactAtMs), points: -120, comboBreak: true };
  }
  if (inputAtMs === null || inputAtMs === undefined) {
    return { grade: 'MISSED', deltaMs: null, points: -150, comboBreak: true };
  }
  const deltaMs = Number((inputAtMs - event.impactAtMs).toFixed(2));
  const absDelta = Math.abs(deltaMs);
  const laneMatch = inputLane === event.lane;
  if (!laneMatch) {
    return { grade: 'WRONG_STANCE', deltaMs, points: -100, comboBreak: true };
  }
  const perfectWindow = Math.min(28, event.parryWindowMs * 0.34);
  if (absDelta <= perfectWindow) {
    return { grade: 'IAIDO_PERFECT', deltaMs, points: 350, comboBreak: false };
  }
  if (absDelta <= event.parryWindowMs) {
    return { grade: 'CLEAN_PARRY', deltaMs, points: 200, comboBreak: false };
  }
  if (absDelta <= event.parryWindowMs * 1.65) {
    return { grade: 'GUARD_GRAZE', deltaMs, points: 60, comboBreak: true };
  }
  return { grade: deltaMs < 0 ? 'EARLY_WHIFF' : 'LATE_HIT', deltaMs, points: -130, comboBreak: true };
}

export function computeProEsportsTelemetry(latenciesMs = []) {
  const valid = latenciesMs.filter(x => typeof x === 'number' && Number.isFinite(x) && x > 0);
  if (valid.length === 0) {
    return { count: 0, meanMs: 0, medianMs: 0, p95Ms: 0, jitterStdMs: 0, tier: 'UNRANKED', percentile: 0 };
  }
  const sorted = [...valid].sort((a, b) => a - b);
  const sum = sorted.reduce((a, b) => a + b, 0);
  const meanMs = Number((sum / sorted.length).toFixed(2));
  const mid = Math.floor(sorted.length / 2);
  const medianMs = Number((sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2).toFixed(2));
  const p95Idx = Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95));
  const p95Ms = Number(sorted[p95Idx].toFixed(2));
  const variance = sorted.reduce((acc, v) => acc + (v - meanMs) ** 2, 0) / sorted.length;
  const jitterStdMs = Number(Math.sqrt(variance).toFixed(2));

  let tier = 'BRONZE_INITIATE';
  let percentile = 35;
  if (medianMs <= 165 && jitterStdMs <= 22) { tier = 'CLOUD9_STAGE_PRO'; percentile = 99.2; }
  else if (medianMs <= 190 && jitterStdMs <= 30) { tier = 'CHALLENGER_FINALIST'; percentile = 95.4; }
  else if (medianMs <= 220) { tier = 'DIAMOND_STRIKER'; percentile = 84.0; }
  else if (medianMs <= 260) { tier = 'PLATINUM_VANGUARD'; percentile = 66.5; }
  else if (medianMs <= 310) { tier = 'GOLD_CONTENDER'; percentile = 48.0; }

  return { count: sorted.length, meanMs, medianMs, p95Ms, jitterStdMs, tier, percentile };
}

export function encodeReplayToken({ seed, bossId, score, medianMs, perfectCount, totalRounds }) {
  const payload = JSON.stringify({ v: 2, seed, bossId, score, medianMs, perfectCount, totalRounds });
  const b64 = typeof Buffer !== 'undefined'
    ? Buffer.from(payload, 'utf8').toString('base64url')
    : btoa(payload).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  let checksum = 2166136261;
  for (let i = 0; i < payload.length; i++) {
    checksum ^= payload.charCodeAt(i);
    checksum = Math.imul(checksum, 16777619) >>> 0;
  }
  return `C9R2.${b64}.${checksum.toString(16)}`;
}

export function decodeReplayToken(token) {
  const parts = String(token || '').split('.');
  if (parts.length !== 3 || parts[0] !== 'C9R2') throw new Error('Invalid replay token prefix');
  const json = typeof Buffer !== 'undefined'
    ? Buffer.from(parts[1], 'base64url').toString('utf8')
    : atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'));
  let checksum = 2166136261;
  for (let i = 0; i < json.length; i++) {
    checksum ^= json.charCodeAt(i);
    checksum = Math.imul(checksum, 16777619) >>> 0;
  }
  if (checksum.toString(16) !== parts[2]) throw new Error('Replay token FNV-1a checksum mismatch');
  return JSON.parse(json);
}
