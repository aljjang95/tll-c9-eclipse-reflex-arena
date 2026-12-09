import test from "node:test";
import assert from "node:assert/strict";
import {
  createBoothSession,
  evaluateParry,
  triggerIaidoDodgeCancel,
  classifyEsportsReflexTier
} from "../src/reflex-engine.mjs";

test("Perfect Parry (<95ms) builds break gauge and detonates Eclipse Execution at 100+", () => {
  const s = createBoothSession("c9_finals");
  const r1 = evaluateParry(s, 42);
  assert.equal(r1.outcome, "PERFECT_PARRY");
  assert.equal(r1.triggeredExecution, false);
  evaluateParry(s, 58);
  const r3 = evaluateParry(s, 31); // 35 * 3 = 105 >= 100 -> Eclipse Execution!
  assert.equal(r3.triggeredExecution, true);
  assert.equal(s.executions, 1);
  assert.ok(s.score > 4000);
});

test("0.2s Iaido Dodge-Cancel grants 200ms i-frame counter slash", () => {
  const s = createBoothSession("val_rush");
  const hit = triggerIaidoDodgeCancel(s, 1000, 1140);
  assert.equal(hit.evaded, true);
  assert.ok(hit.counterDamage >= 118);
  const late = triggerIaidoDodgeCancel(s, 2000, 2350);
  assert.equal(late.evaded, false);
});

test("Pro Esports Reflex Profiler classifies sub-115ms average as C9_PRO_ROSTER", () => {
  const s = createBoothSession("lol_baron");
  evaluateParry(s, 64);
  evaluateParry(s, 78);
  evaluateParry(s, 82);
  const profile = classifyEsportsReflexTier(s);
  assert.equal(profile.tier, "C9_PRO_ROSTER");
  assert.ok(profile.avgLatencyMs < 115);
});
