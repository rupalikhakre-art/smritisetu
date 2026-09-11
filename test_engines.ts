// Automated verification test of Smriti Setu's deterministic engines
import { DynamicDifficultyEngine } from './src/engine/dda/ddaEngine';
import { CognitiveStabilityEngine } from './src/engine/scoring/cognitiveStability';
import { BehavioralDriftEngine } from './src/engine/alerts/behavioralDrift';
import { DEMO_PATIENT, DEMO_ROUTINES, DEMO_ROUTINE_COMPLETIONS, DEMO_GAME_SESSIONS } from './src/data/seedData';
import { GameAttempt } from './src/types/game';

console.log('====================================================');
console.log('SMRITI SETU DETERMINISTIC ENGINES VERIFICATION SUITE');
console.log('====================================================\n');

// TEST 1: DDA ENGINE TEST
console.log('--- TEST 1: Dynamic Difficulty Engine ---');
const dda = new DynamicDifficultyEngine(1);
console.log('Initial state level:', dda.getState().currentLevel);
if (dda.getState().currentLevel !== 1) throw new Error('Expected initial level 1');

// Simulate 3 clean wins
for (let i = 0; i < 3; i++) {
  const attempt: GameAttempt = {
    attemptIndex: i,
    targetItemId: 'muga_silk',
    presentedOptionIds: ['muga_silk', 'tea_leaves'],
    selectedItemId: 'muga_silk',
    isCorrect: true,
    responseTimeMs: 2200,
    hesitationCount: 0,
    assistanceTriggered: false,
    timestamp: new Date().toISOString(),
  };
  const res = dda.evaluateAttempt(attempt);
  console.log(`Round ${i + 1} clean win -> Next Level: ${res.nextLevel}, Reason: ${res.reason}`);
}

console.log('Level after 3 clean wins:', dda.getState().currentLevel);
if (dda.getState().currentLevel !== 2) throw new Error('Expected progression to level 2');

// Simulate 2 assisted attempts
const assistedAttempt: GameAttempt = {
  attemptIndex: 3,
  targetItemId: 'majuli_mask',
  presentedOptionIds: ['majuli_mask', 'tea_leaves', 'jaapi'],
  selectedItemId: 'tea_leaves',
  isCorrect: false,
  responseTimeMs: 5200,
  hesitationCount: 1,
  assistanceTriggered: true,
  timestamp: new Date().toISOString(),
};
dda.evaluateAttempt(assistedAttempt);
const resAfterSecondAssist = dda.evaluateAttempt(assistedAttempt);
console.log('Level after 2 assists -> Next Level:', resAfterSecondAssist.nextLevel, 'Reason:', resAfterSecondAssist.reason);
if (resAfterSecondAssist.nextLevel !== 1) throw new Error('Expected gentle decrease back to level 1');
console.log('✅ DDA Engine Test Passed!\n');

// TEST 2: COGNITIVE STABILITY ENGINE TEST
console.log('--- TEST 2: Cognitive Stability Engine ---');
const css = CognitiveStabilityEngine.calculate({
  patientId: DEMO_PATIENT.id,
  date: '2026-09-10',
  sessions: DEMO_GAME_SESSIONS,
  routineCompletions: DEMO_ROUTINE_COMPLETIONS,
  totalScheduledRoutines: DEMO_ROUTINES.length,
});

console.log('Calculated Overall Stability Score:', css.overallScore, '/ 100');
console.log('Breakdown:', css.breakdown);
console.log('Supporting Metrics:', css.metrics);
console.log('Disclaimer included:', Boolean(css.disclaimer));

if (css.overallScore < 0 || css.overallScore > 100) throw new Error('Score out of 0-100 range');
if (!css.disclaimer.toLowerCase().includes('diagnosis')) throw new Error('Missing disclaimer');
console.log('✅ Cognitive Stability Score Test Passed!\n');

// TEST 3: BEHAVIORAL DRIFT / SUNDOWNING ENGINE TEST
console.log('--- TEST 3: Behavioral Drift & Sundowning Engine ---');
const alerts = BehavioralDriftEngine.evaluate(
  DEMO_PATIENT.id,
  DEMO_GAME_SESSIONS,
  DEMO_ROUTINE_COMPLETIONS
);

console.log(`Generated Alerts Count: ${alerts.length}`);
alerts.forEach((alt, idx) => {
  console.log(`Alert [${idx + 1}] Category: ${alt.category} | Severity: ${alt.severity}`);
  console.log(`Title: ${alt.title}`);
  console.log(`Description: ${alt.description}`);
  console.log(`Action: ${alt.suggestedAction}\n`);
});

const sundownAlert = alerts.find(a => a.category === 'sundowning_drift');
if (!sundownAlert) throw new Error('Expected sundowning alert from demo evening latency drift');
console.log('✅ Behavioral Drift & Sundowning Engine Test Passed!\n');

console.log('====================================================');
console.log('ALL VERIFICATION TESTS COMPLETED SUCCESSFULLY (3/3)');
console.log('====================================================');
