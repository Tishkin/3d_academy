import type { Course, Module } from './course.ts';
export const STORAGE_KEY = '3d-academy-v1';
export type Answers = Record<number, number>;
export type Work = {
    text: string;
    submitted: boolean;
    score: number | null;
    comment: string;
};
export type WorkKind = 'situations' | 'practice';
export interface Progress {
    version: 1;
    name: string;
    printer: string;
    done: Record<number, boolean>;
    notes: Record<number, string>;
    drafts: Record<number, Answers>;
    results: Record<number, {
        answers: Answers;
        date: string;
    }>;
    situations: Record<number, Work>;
    practice: Record<number, Work>;
    resolved: Record<number, boolean>;
    safe: boolean;
    theme: 'light' | 'dark';
    last: string;
}
const obj = (x: unknown): Record<string, unknown> => x && typeof x === 'object' && !Array.isArray(x) ? x as Record<string, unknown> : {};
const text = (x: unknown, max = 20000) => typeof x === 'string' ? x.slice(0, max) : '';
const entry = (x: unknown, id: number) => obj(x)[id];
function work(x: unknown, max: number): Work {
    const a = obj(x), t = text(a.text), submitted = a.submitted === true && !!t.trim();
    return { text: t, submitted, score: submitted && typeof a.score === 'number' && Number.isInteger(a.score) && a.score >= 0 && a.score <= max ? a.score : null, comment: text(a.comment, 10000) };
}
export function normalize(raw: unknown, course: Course): Progress {
    const a = obj(raw), s: Progress = { version: 1, name: text(a.name, 120), printer: ['A1 Mini', 'A1', 'Другой'].includes(String(a.printer)) ? String(a.printer) : 'A1 Mini', done: {}, notes: {}, drafts: {}, results: {}, situations: {}, practice: {}, resolved: {}, safe: a.safe === true, theme: a.theme === 'dark' ? 'dark' : 'light', last: 'lesson/1' };
    if (typeof a.last === 'string' && course.lessons.some(l => a.last === `lesson/${l.id}`))
        s.last = a.last;
    for (const l of course.lessons) {
        s.done[l.id] = entry(a.done, l.id) === true;
        s.notes[l.id] = text(entry(a.notes, l.id));
    }
    for (const m of course.modules) {
        const d = obj(entry(a.drafts, m.id)), r = obj(entry(a.results, m.id)), valid: Answers = {};
        s.drafts[m.id] = {};
        for (const q of m.questions) {
            const check = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < q.options.length;
            const dv = d[q.id], rv = entry(r.answers, q.id);
            if (check(dv))
                s.drafts[m.id][q.id] = dv;
            if (check(rv))
                valid[q.id] = rv;
            if (entry(a.resolved, q.id) === true)
                s.resolved[q.id] = true;
        }
        if (Object.keys(valid).length === m.questions.length)
            s.results[m.id] = { answers: valid, date: text(r.date, 40) };
        s.situations[m.id] = work(entry(a.situations, m.id), 2);
    }
    for (const t of course.tasks)
        s.practice[t.id] = work(entry(a.practice, t.id), t.max);
    return s;
}
export const theory = (s: Progress, m: Module) => m.questions.filter(q => s.results[m.id]?.answers[q.id] === q.correct).length;
export function metrics(s: Progress, c: Course) {
    const done = c.lessons.filter(l => s.done[l.id]).length, tested = c.modules.filter(m => s.results[m.id]).length;
    const theoryTotal = c.modules.reduce((n, m) => n + theory(s, m), 0), situationTotal = c.modules.reduce((n, m) => n + (s.situations[m.id].score ?? 0), 0), practiceTotal = c.tasks.reduce((n, t) => n + (s.practice[t.id].score ?? 0), 0);
    const total = theoryTotal + situationTotal + practiceTotal;
    const critical = c.modules.flatMap(m => s.results[m.id] ? m.questions.filter(q => q.critical && s.results[m.id].answers[q.id] !== q.correct) : []);
    const reviewed = c.modules.every(m => s.results[m.id] && s.situations[m.id].score !== null) && c.tasks.every(t => s.practice[t.id].score !== null);
    const passed = reviewed && done === c.lessons.length && total >= 80 && practiceTotal >= 36 && c.modules.every(m => theory(s, m) + (s.situations[m.id].score ?? 0) >= 4) && s.safe && critical.every(q => s.resolved[q.id]);
    return { done, tested, theoryTotal, situationTotal, practiceTotal, total, critical, reviewed, passed, pct: Math.round(done / c.lessons.length * 100) };
}
export function resume(s: Progress, c: Course) { for (const m of c.modules) {
    const unfinished = m.lessons.filter(id => !s.done[id]);
    if (unfinished.length)
        return unfinished.some(id => s.last === `lesson/${id}`) ? s.last : `lesson/${unfinished[0]}`;
    if (!s.results[m.id] || !s.situations[m.id].submitted)
        return `quiz/${m.id}`;
} return c.tasks.every(t => s.practice[t.id].submitted) ? 'review' : 'practice'; }
export function submitQuiz(s: Progress, m: Module, date: string): Progress {
    const answers = s.drafts[m.id];
    if (!m.questions.every(q => Number.isInteger(answers[q.id]) && answers[q.id] >= 0 && answers[q.id] < q.options.length))
        return s;
    const resolved = { ...s.resolved };
    m.questions.forEach(q => delete resolved[q.id]);
    return { ...s, results: { ...s.results, [m.id]: { answers: { ...answers }, date } }, resolved, safe: false };
}
export function retake(s: Progress, m: Module): Progress { const results = { ...s.results }, resolved = { ...s.resolved }; delete results[m.id]; m.questions.forEach(q => delete resolved[q.id]); return { ...s, results, resolved, drafts: { ...s.drafts, [m.id]: {} }, safe: false }; }
export function editWork(s: Progress, kind: WorkKind, id: number, value: string): Progress { const w = s[kind][id]; if (value === w.text)
    return s; return { ...s, safe: false, [kind]: { ...s[kind], [id]: { text: value, submitted: false, score: null, comment: '' } } }; }
export function submitWork(s: Progress, kind: WorkKind, id: number): Progress { const w = s[kind][id]; if (!w.text.trim())
    return s; return { ...s, safe: false, [kind]: { ...s[kind], [id]: { ...w, submitted: true, score: null, comment: '' } } }; }
export function gradeWork(s: Progress, kind: WorkKind, id: number, score: number | null, max: number): Progress { const w = s[kind][id]; if (!w.submitted || score !== null && (!Number.isInteger(score) || score < 0 || score > max))
    return s; return { ...s, safe: false, [kind]: { ...s[kind], [id]: { ...w, score } } }; }
