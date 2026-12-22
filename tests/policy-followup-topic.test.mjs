import assert from 'node:assert/strict';
import test from 'node:test';
import { policyEvidenceMatches, resolvePolicyQuestion } from '../src/policy/coverage.ts';

const previous = 'What are the telehealth consent rules?';
const question = 'Which page covers record retention?';

test('a named topic takes precedence over the previous policy question', () => {
  const result = resolvePolicyQuestion(question, previous);
  assert.equal(result.resolvedQuery, question);
  assert.equal(result.topic?.id, 'retention');
});

test('citations from the previous topic cannot support the new question', () => {
  const documentId = 'DHA-TELEHEALTH-4';
  const stale = { documentId, pdfPage: 40, passage: 'Example consent clause' };
  const current = { documentId, pdfPage: 46, passage: '11.10. Example retention clause' };
  assert.equal(policyEvidenceMatches(question, previous, [stale]), false);
  assert.equal(policyEvidenceMatches(question, previous, [current]), true);
});

test('a bare source request still inherits the previous policy question', () => {
  assert.deepEqual(resolvePolicyQuestion('Which page?', previous), resolvePolicyQuestion(previous));
});

test('a question outside reviewed scope cannot inherit consent evidence', () => {
  const unsupported = 'Does that cover 12 beds?';
  assert.deepEqual(resolvePolicyQuestion(unsupported, previous), { resolvedQuery: unsupported, topic: undefined });
});
