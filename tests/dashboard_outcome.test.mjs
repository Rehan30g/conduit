import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const source = fs.readFileSync(new URL('../templates/dashboard.js', import.meta.url), 'utf8');
const match = source.match(/  function outcome\(r\) \{[\s\S]*?\n  \}/);
assert.ok(match, 'dashboard outcome function should be present');
const outcome = eval('(' + match[0].trim() + ')');

test('labels a command that ran and exited non-zero as failed', () => {
  assert.deepEqual(outcome({ status: 'ERROR', exit_code: 1 }), { label: 'failed', cls: ' err' });
});

test('keeps engine errors separate from command failures', () => {
  assert.deepEqual(outcome({ status: 'ERROR', exit_code: -1 }), { label: 'error', cls: ' err' });
  assert.deepEqual(outcome({ status: 'DENIED', exit_code: -1 }), { label: 'denied', cls: ' denied' });
  assert.deepEqual(outcome({ status: 'SUCCESS', exit_code: 0 }), { label: 'ok', cls: '' });
});
