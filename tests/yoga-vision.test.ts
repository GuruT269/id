import assert from 'node:assert/strict';
import test from 'node:test';
import { allCueText, breathCues, sequenceFor } from '../src/lib/yoga';
import { approximatePose, gestureAction } from '../src/lib/pose-match';

test('yoga cues never ask for a held or fast breath', () => {
  const text = allCueText().join(' ').toLowerCase();
  assert.equal(/hold your breath for|hold for \d|rapid breathing|breathe fast/.test(text), false);
  assert.match(text, /do not hold your breath/);
  assert.match(text, /ಉಸಿರನ್ನು ಹಿಡಿದಿಡಬೇಡಿ/);
  assert.match(breathCues.out.en, /no fast or hard breath/);
});

test('every age sequence has a seated line and a rest', () => {
  for (const band of ['early', 'adventure', 'creative', 'independent'] as const) {
    const steps = sequenceFor(band);
    assert.ok(steps.length >= 3);
    assert.ok(steps.every((step) => step.en.seated.length > 8 && step.kn.seated.length > 4));
    assert.equal(steps.at(-1)?.pose, 'rest');
  }
  assert.equal(sequenceFor('early').length, 3);
});

test('pose look stays approximate and ignores the face points', () => {
  const landmarks = Array.from({ length: 25 }, () => ({ x: 0.5, y: 0.5, visibility: 0.9 }));
  landmarks[11] = { x: 0.4, y: 0.4, visibility: 0.9 };
  landmarks[12] = { x: 0.6, y: 0.4, visibility: 0.9 };
  landmarks[15] = { x: 0.42, y: 0.2, visibility: 0.9 };
  landmarks[16] = { x: 0.58, y: 0.2, visibility: 0.9 };
  const raised = approximatePose(landmarks, 'reach');
  assert.equal(raised.approximate, true);
  assert.equal(raised.confident, true);
  landmarks[15].visibility = 0.1;
  assert.equal(approximatePose(landmarks, 'reach').confident, false);
});

test('low-confidence gestures do nothing', () => {
  assert.equal(gestureAction('Thumb_Up', 0.4), null);
  assert.equal(gestureAction('Thumb_Up', 0.8), 'yes');
  assert.equal(gestureAction('ILoveYou', 0.99), null);
});
