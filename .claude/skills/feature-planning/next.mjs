// Claude Code wrapper for the feature-planning selector.
// Logic lives only in docs/dungeon-redesign/planning/next.mjs (tested by next.test.mjs);
// this file only rewrites Codex `$skill` invocations to Claude Code `/skill` syntax.
import { fileURLToPath } from 'node:url';
import { inspectProgress } from '../../../docs/dungeon-redesign/planning/next.mjs';

const toClaude = text => text.replace(/\$(feature-planning|dungeon-planning|game-art|design-decision|handoff)\b/g, '/$1');

export function inspectProgressForClaude(root) {
  const report = inspectProgress(root);
  return { ...report, suggestedPrompt: toClaude(report.suggestedPrompt) };
}

const command = process.argv[2] ?? 'status';
if (!['next', 'status'].includes(command) || process.argv.slice(3).some(x => x !== '--json')) {
  console.error('Usage: node .claude/skills/feature-planning/next.mjs next|status [--json]');
  process.exitCode = 2;
} else {
  const report = inspectProgressForClaude(fileURLToPath(new URL('../../../', import.meta.url)));
  if (process.argv.includes('--json')) console.log(JSON.stringify(report, null, 2));
  else {
    const waitingLines = report.waitingHuman?.length
      ? `\nWaiting human (${report.waitingHuman.length}):\n${report.waitingHuman.map(w => `- ${w.id} [${w.status}]: ${w.question}${w.blockedDependents.length ? ` (chặn: ${w.blockedDependents.join(', ')})` : ''}`).join('\n')}`
      : '';
    console.log(`${report.planningOrder ? `P0: ${report.planningOrder.join(' → ')}\n` : ''}${report.milestone ?? 'REWORK'} / ${report.task ?? '-'} [${report.phase}]: ${report.action}\n${report.reasons.map(r => `- ${r}`).join('\n')}${waitingLines}\n\nPrompt:\n${report.suggestedPrompt}`);
  }
}
