import assert from 'node:assert/strict';
import test from 'node:test';
import { onRequestPost } from '../functions/api/policy.ts';

async function post(body, forwarded) {
  const request = new Request('https://demo.example/api/policy', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const env = { POLICY_SERVICE_URL: 'https://policy.example', POLICY_SERVICE_TOKEN: 'fictional' };
  return onRequestPost({ request, env }, async (_, init) => {
    forwarded.push(JSON.parse(init.body));
    return Response.json({ ok: true });
  });
}

test('rejects array actions before forwarding any policy request', async () => {
  for (const action of [['search'], ['assess']]) {
    const forwarded = [];
    const response = await post({ action }, forwarded);
    assert.equal(response.status, 400);
    assert.deepEqual(forwarded, []);
  }
});

for (const payload of [
  { action: 'search', query: 'Example clinic hours' },
  { action: 'assess', stageId: 'example-stage', adjustments: {} },
]) {
  test(`forwards a valid ${payload.action} action unchanged`, async () => {
    const forwarded = [];
    const response = await post(payload, forwarded);
    assert.equal(response.status, 200);
    assert.deepEqual(forwarded, [payload]);
  });
}
