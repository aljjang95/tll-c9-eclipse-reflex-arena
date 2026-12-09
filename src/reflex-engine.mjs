export const PERFECT_PARRY_MS = 95;
export const GUARD_PARRY_MS = 180;
export const DODGE_IFRAME_MS = 200;
export const BREAK_THRESHOLD = 100;

export const TEMPO_PRESETS = {
  val_rush: { id: "val_rush", label: "VALORANT Site-Execute Tempo", intervalMs: 1350, speedMult: 1.15 },
  lol_baron: { id: "lol_baron", label: "LoL Fearless Baron Teamfight", intervalMs: 1180, speedMult: 1.28 },
  c9_finals: { id: "c9_finals", label: "Cloud9 Booth Finals Blitz", intervalMs: 960, speedMult: 1.45 }
};

export function createBoothSession(presetId = "val_rush") {
  const preset = TEMPO_PRESETS[presetId] || TEMPO_PRESETS.val_rush;
  return {
    preset,
    timeRemainingMs: 60000,
    score: 0,
    combo: 0,
    maxCombo: 0,
    breakGauge: 0,
    bossHp: 1000,
    bossPhase: 1,
    dodgeActiveUntilMs: -1,
    reactionsMs: [],
    perfectParries: 0,
    guardDeflects: 0,
    dodgeCancels: 0,
    hitsTaken: 0,
    executions: 0
  };
}

export function evaluateParry(session, deltaMs) {
  const absDelta = Math.abs(deltaMs);
  if (absDelta <= PERFECT_PARRY_MS) {
    session.perfectParries += 1;
    session.combo += 1;
    session.maxCombo = Math.max(session.maxCombo, session.combo);
    session.reactionsMs.push(absDelta);
    session.breakGauge += 35;
    let dmg = 85 + session.combo * 12;
    let triggeredExecution = false;
    if (session.breakGauge >= BREAK_THRESHOLD) {
      session.breakGauge = 0;
      session.executions += 1;
      dmg += 220;
      triggeredExecution = true;
    }
    session.bossHp = Math.max(0, session.bossHp - dmg);
    session.score += dmg * 10;
    if (session.bossHp === 0) {
      session.bossPhase += 1;
      session.bossHp = 1000 + (session.bossPhase - 1) * 250;
    }
    return { outcome: "PERFECT_PARRY", absDeltaMs: absDelta, damage: dmg, triggeredExecution };
  }
  if (absDelta <= GUARD_PARRY_MS) {
    session.guardDeflects += 1;
    session.combo += 1;
    session.maxCombo = Math.max(session.maxCombo, session.combo);
    session.reactionsMs.push(absDelta);
    session.breakGauge += 15;
    const dmg = 35;
    session.bossHp = Math.max(0, session.bossHp - dmg);
    session.score += 250;
    return { outcome: "GUARD_DEFLECT", absDeltaMs: absDelta, damage: dmg, triggeredExecution: false };
  }
  session.hitsTaken += 1;
  session.combo = 0;
  return { outcome: "MISSED_PARRY", absDeltaMs: absDelta, damage: 0, triggeredExecution: false };
}

export function triggerIaidoDodgeCancel(session, nowMs, incomingImpactMs) {
  session.dodgeActiveUntilMs = nowMs + DODGE_IFRAME_MS;
  const evaded = incomingImpactMs >= nowMs && incomingImpactMs <= session.dodgeActiveUntilMs;
  if (evaded) {
    session.dodgeCancels += 1;
    session.combo += 1;
    session.maxCombo = Math.max(session.maxCombo, session.combo);
    const counterDmg = 110 + session.combo * 8;
    session.bossHp = Math.max(0, session.bossHp - counterDmg);
    session.score += counterDmg * 8;
    return { evaded: true, counterDamage: counterDmg };
  }
  return { evaded: false, counterDamage: 0 };
}

export function classifyEsportsReflexTier(session) {
  if (session.reactionsMs.length === 0) {
    return { avgLatencyMs: null, tier: "UNRANKED", badge: "Warming Up" };
  }
  const sum = session.reactionsMs.reduce((a, b) => a + b, 0);
  const avg = Math.round(sum / session.reactionsMs.length);
  if (avg < 115) return { avgLatencyMs: avg, tier: "C9_PRO_ROSTER", badge: "Cloud9 Pro Main-Stage Reflex (<115ms)" };
  if (avg < 145) return { avgLatencyMs: avg, tier: "CHALLENGER", badge: "Challenger Scrim Tier (<145ms)" };
  if (avg < 175) return { avgLatencyMs: avg, tier: "DIAMOND", badge: "Diamond Tactical Tier (<175ms)" };
  return { avgLatencyMs: avg, tier: "CONTENDER", badge: "Booth Contender Tier" };
}
