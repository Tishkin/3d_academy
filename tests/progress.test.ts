import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import type { Course } from '../src/model/course.ts';
import { normalize, metrics, submitQuiz, retake, editWork, submitWork, gradeWork, resume, theory } from '../src/model/progress.ts';
import { calculate, calcDefaults, videoInfo } from '../src/model/tools.ts';
const c: Course = JSON.parse(readFileSync(new URL('../src/data/course-data.json', import.meta.url), 'utf8'));
test('original course integrity', () => { assert.equal(c.lessons.length, 20); assert.equal(c.modules.length, 8); assert.equal(c.modules.flatMap(m => m.questions).length, 40); assert.equal(c.tasks.reduce((n, t) => n + t.max, 0), 44); assert.equal(c.lessons.flatMap(l => l.resources).length, 55); assert.equal(c.resources.length, 24); assert.equal(new Set(c.modules.flatMap(m => m.questions.map(q => q.id))).size, 40); for (const m of c.modules) {
    assert.equal(m.questions.length, 5);
    for (const q of m.questions)
        assert.ok(q.correct >= 0 && q.correct < q.options.length);
    for (const id of m.lessons)
        assert.ok(c.lessons.some(l => l.id === id));
} });
test('new progress and resume', () => { const s = normalize(null, c); assert.equal(metrics(s, c).total, 0); assert.equal(resume(s, c), 'lesson/1'); assert.equal(metrics(s, c).passed, false); });
test('partial quiz cannot be submitted, complete answers score correctly and retake clears result', () => { let s = normalize(null, c); const m = c.modules[0]; assert.equal(submitQuiz(s, m, 'date'), s); s.drafts[m.id] = Object.fromEntries(m.questions.map(q => [q.id, q.correct])); s = submitQuiz(s, m, 'date'); assert.equal(theory(s, m), 5); s = retake(s, m); assert.equal(theory(s, m), 0); assert.deepEqual(s.drafts[m.id], {}); });
function complete() { let s = normalize(null, c); for (const l of c.lessons)
    s.done[l.id] = true; for (const m of c.modules) {
    s.drafts[m.id] = Object.fromEntries(m.questions.map(q => [q.id, q.correct]));
    s = submitQuiz(s, m, 'date');
    s = editWork(s, 'situations', m.id, 'Отчёт');
    s = submitWork(s, 'situations', m.id);
    s = gradeWork(s, 'situations', m.id, 2, 2);
} for (const t of c.tasks) {
    s = editWork(s, 'practice', t.id, 'Отчёт');
    s = submitWork(s, 'practice', t.id);
    s = gradeWork(s, 'practice', t.id, t.max, t.max);
} s.safe = true; return s; }
test('all grades total 100 and JSON roundtrip preserves results', () => { const s = complete(); assert.equal(metrics(s, c).total, 100); assert.equal(metrics(s, c).passed, true); const restored = normalize(JSON.parse(JSON.stringify(s)), c); assert.equal(metrics(restored, c).passed, true); });
test('critical error blocks admission until verified', () => { let s = complete(); const m = c.modules.find(m => m.questions.some(q => q.critical))!, q = m.questions.find(q => q.critical)!; s.drafts[m.id][q.id] = (q.correct + 1) % q.options.length; s = submitQuiz(s, m, 'date'); s.safe = true; assert.equal(metrics(s, c).passed, false); s.resolved[q.id] = true; assert.equal(metrics(s, c).passed, true); });
test('editing a graded submission invalidates grading', () => { let s = complete(); s = editWork(s, 'practice', 1, 'new'); assert.equal(s.practice[1].score, null); assert.equal(s.practice[1].submitted, false); assert.equal(s.safe, false); assert.equal(metrics(s, c).passed, false); });
test('malformed backup is sanitized and cannot grade unsubmitted work', () => { let s = normalize({ practice: { 1: { text: '', submitted: true, score: 999 } }, theme: 'unknown' }, c); assert.equal(s.practice[1].score, null); assert.equal(s.theme, 'light'); assert.equal(gradeWork(s, 'practice', 1, 5, 5), s); });
test('calculator and video embeds', () => { const r = calculate(calcDefaults)!; assert.ok(Math.abs(r.cost - 174.7325) < 1e-8); assert.ok(Math.abs(r.profit - 129.2675) < 1e-8); assert.equal(calculate({ ...calcDefaults, life: '0' }), null); assert.equal(videoInfo('https://youtu.be/abcdefghijk')?.src, 'https://www.youtube-nocookie.com/embed/abcdefghijk'); assert.equal(videoInfo('https://evil.example/watch?v=abcdefghijk'), null); });
