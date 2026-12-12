import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOSS_PROFILES,
  generateEncounterSchedule,
  judgeParryAttempt,
  computeProEsportsTelemetry,
  encodeReplayToken,
  decodeReplayToken
} from '../src/reflex-engine.mjs';

test('BOSS_PROFILES defines 5 escalating esports tiers', () => {
  assert.equal(BOSS_PROFILES.length, 5);
  assert.ok(BOSS_PROFILES[0].parryWindowMs > BOSS_PROFILES[4].parryWindowMs);
});

test('generateEncounterSchedule is 100% deterministic for identical seeds', () => {
  const a = generateEncounterSchedule(777888, 10, 'c9-valkyrie');
  const b = generateEncounterSchedule(777888, 10, 'c9-valkyrie');
  assert.deepEqual(a, b);
  assert.equal(a.events.length, 10);
});

test('judgeParryAttempt grades IAIDO_PERFECT, CLEAN_PARRY, WRONG_STANCE, and FEINT discipline', () => {
  const realEvt = { lane: 1, isFeint: false, impactAtMs: 1000, parryWindowMs: 100 };
  assert.equal(judgeParryAttempt(realEvt, 1012, 1).grade, 'IAIDO_PERFECT');
  assert.equal(judgeParryAttempt(realEvt, 1075, 1).grade, 'CLEAN_PARRY');
  assert.equal(judgeParryAttempt(realEvt, 1005, 2).grade, 'WRONG_STANCE');

  const feintEvt = { lane: 0, isFeint: true, impactAtMs: 2000, parryWindowMs: 100 };
  assert.equal(judgeParryAttempt(feintEvt, null, 0).grade, 'DISCIPLINED_HOLD');
  assert.equal(judgeParryAttempt(feintEvt, 1980, 0).grade, 'BAITED_BY_FEINT');
});

test('computeProEsportsTelemetry classifies CLOUD9_STAGE_PRO for sub-165ms low-jitter reflexes', () => {
  const stats = computeProEsportsTelemetry([148, 155, 161, 152, 159, 163, 150, 158]);
  assert.equal(stats.tier, 'CLOUD9_STAGE_PRO');
  assert.ok(stats.percentile > 99);
  assert.ok(stats.jitterStdMs < 15);
});

test('encodeReplayToken and decodeReplayToken verify FNV-1a integrity and detect tampering', () => {
  const tok = encodeReplayToken({ seed: 42, bossId: 'c9-apex', score: 4120, medianMs: 158.4, perfectCount: 9, totalRounds: 12 });
  const decoded = decodeReplayToken(tok);
  assert.equal(decoded.score, 4120);
  assert.equal(decoded.bossId, 'c9-apex');
  assert.throws(() => decodeReplayToken(tok.slice(0, -1) + (tok.endsWith('a') ? 'b' : 'a')));
});
