import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WORD_BANK,
  getQuestionsForDifficulty,
  pickNextQuestion,
  scrambleExtraLetter,
  validateSpellingQuestion,
} from './words';

test('all curated questions pass strict validation without ambiguity', () => {
  assert.ok(WORD_BANK.length >= 780, `Expected >= 780 questions, got ${WORD_BANK.length}`);
  const ids = new Set<string>();
  const words = new Set<string>();

  for (const question of WORD_BANK) {
    assert.ok(!ids.has(question.id), `Duplicate question id: ${question.id}`);
    ids.add(question.id);
    assert.ok(!words.has(question.correctWord), `Duplicate word: ${question.correctWord}`);
    words.add(question.correctWord);

    const res = validateSpellingQuestion(question);
    assert.equal(res.valid, true, `Question ${question.id} (${question.displayWord} -> ${question.correctWord}) failed: ${res.reason}`);
  }
});

test('each difficulty level has a rich pool of questions', () => {
  for (const diff of ['easy', 'medium', 'hard', 'expert', 'master', 'legendary'] as const) {
    const list = getQuestionsForDifficulty(diff);
    assert.ok(list.length >= 130, `Expected >= 130 ${diff} questions, got ${list.length}`);
  }
});

test('pickNextQuestion avoids already-used IDs until exhausted', () => {
  const easy = getQuestionsForDifficulty('easy');
  const used = new Set(easy.slice(0, easy.length - 1).map((q) => q.id));
  const picked = pickNextQuestion('easy', used, () => 0);
  assert.equal(picked.id, easy[easy.length - 1].id);
  assert.equal(validateSpellingQuestion(picked).valid, true);
});

test('pickNextQuestion randomizes extra letter across start, middle, and end zones with trickier decoys', () => {
  let seed = 42;
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  let startCount = 0;
  let middleCount = 0;
  let endCount = 0;
  let commonDecoyCount = 0;
  const COMMON = new Set(['E','A','I','O','U','H','K','W','L','R','T','N','S','C','P','B','D','G','M']);

  for (let i = 0; i < 120; i++) {
    const q = pickNextQuestion('easy', new Set(), rng);
    assert.equal(validateSpellingQuestion(q).valid, true);
    const len = q.correctWord.length;
    if (q.incorrectIndex <= 1) startCount++;
    else if (q.incorrectIndex >= len - 1) endCount++;
    else middleCount++;

    if (COMMON.has(q.incorrectLetter)) commonDecoyCount++;
  }

  assert.ok(startCount >= 18, `Expected start zone placements >= 18, got ${startCount}`);
  assert.ok(middleCount >= 18, `Expected middle zone placements >= 18, got ${middleCount}`);
  assert.ok(endCount >= 18, `Expected end zone placements >= 18, got ${endCount}`);
  assert.ok(commonDecoyCount >= 72, `Expected >= 60% common English decoy letters, got ${commonDecoyCount}/120`);

  const scrambled = scrambleExtraLetter(getQuestionsForDifficulty('medium')[0], rng);
  assert.equal(validateSpellingQuestion(scrambled).valid, true);
});

test('validateSpellingQuestion rejects ambiguous duplicate letters or double words', () => {
  const ambiguousDuplicate = validateSpellingQuestion({
    id: 'bad_1',
    correctWord: 'MONKEY',
    displayWord: 'MONKKEY',
    incorrectLetter: 'K',
    incorrectIndex: 3,
    difficulty: 'medium',
    definition: 'A monkey.',
    exampleSentence: 'A monkey climbs.',
  });
  assert.equal(ambiguousDuplicate.valid, false);

  const ambiguousWord = validateSpellingQuestion({
    id: 'bad_2',
    correctWord: 'HAT',
    displayWord: 'HATE',
    incorrectLetter: 'E',
    incorrectIndex: 3,
    difficulty: 'easy',
    definition: 'A hat.',
    exampleSentence: 'Wear a hat.',
  });
  assert.equal(ambiguousWord.valid, false);
});
