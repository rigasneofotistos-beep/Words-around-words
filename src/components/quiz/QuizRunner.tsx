import { useState } from 'react';
import { claimRef, isCorrect, type Label, type Question } from '../../lib/quiz';
import { imageById } from '../../content';
import { useI18n } from '../../i18n/I18nProvider';
import { Icon } from '../ui/Icon';
import evidenceQuestions from '../../content/evidenceQuestions.json';

const EVQ = evidenceQuestions as unknown as Record<string, { en: string; el: string }>;

/** Resolve a Label: params starting with "@" are i18n keys, "#moon#claim" is a claim text,
 *  "a|b;c|d" lists become "A (b km), C (d km)". */
function useLabel() {
  const { t, lang, level, locale } = useI18n();
  const nf = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const val = (v: string | number): string => {
    if (typeof v === 'number') return nf.format(v);
    if (v.includes(';') || v.includes('|')) return v.split(';').map((p) => { const [n, d] = p.split('|'); return `${val(n)} (${nf.format(Number(d))} km)`; }).join(' > ');
    if (v.startsWith('@')) return t(v.slice(1));
    if (v.startsWith('#')) return claimRef(v)?.text[lang][level] ?? '';
    if (v.startsWith('?')) return EVQ[v.slice(1)]?.[lang] ?? '';
    return v;
  };
  return (l: Label) => t(l.key, l.params ? Object.fromEntries(Object.entries(l.params).map(([k, v]) => [k, val(v)])) : undefined);
}

const btn = 'min-h-11 rounded-lg border px-4 text-left text-sm';

function QuestionView({ q, onDone }: { q: Question; onDone: (ok: boolean) => void }) {
  const { t, locale } = useI18n();
  const L = useLabel();
  const [given, setGiven] = useState<unknown>(q.type === 'order' ? q.items.map((i) => i.id) : q.type === 'slider' ? q.min : null);
  const [checked, setChecked] = useState(false);
  const [drag, setDrag] = useState<number | null>(null);
  const ok = checked && isCorrect(q, given);

  const pickBtn = (id: unknown, label: string) => {
    const sel = given === id;
    const right = checked && ((q.type === 'mc' && id === q.answer) || (q.type === 'tf' && id === q.answer));
    const wrong = checked && sel && !right;
    return (
      <button key={String(id)} type="button" disabled={checked} aria-pressed={sel} onClick={() => setGiven(id)}
        className={`${btn} ${right ? 'border-observed bg-space-800' : wrong ? 'border-hypothesis' : sel ? 'border-accent bg-space-700' : 'border-space-600 hover:border-accent'}`}>
        {right ? <Icon name="check" size={16} className="mr-1.5 inline align-[-3px]" /> : wrong ? <Icon name="x" size={16} className="mr-1.5 inline align-[-3px]" /> : null}{label}
      </button>
    );
  };

  const order = (given as string[]) ?? [];
  const move = (from: number, to: number) => {
    if (to < 0 || to >= order.length) return;
    const x = [...order];
    const [it] = x.splice(from, 1);
    x.splice(to, 0, it);
    setGiven(x);
  };

  return (
    <div>
      <p className="text-lg font-medium">{L(q.prompt)}</p>
      {q.type === 'mc' && q.imageId && (() => {
        const img = imageById(q.imageId);
        return img ? <img src={`${import.meta.env.BASE_URL}${img.file}`} alt={t('quiz.imageAlt')} className="mt-3 max-h-64 rounded-lg" /> : null;
      })()}

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {q.type === 'mc' && q.choices.map((c) => pickBtn(c.id, L(c.label)))}
        {q.type === 'tf' && [pickBtn(true, t('quiz.true')), pickBtn(false, t('quiz.false'))]}
      </div>

      {q.type === 'order' && (
        <>
          <p className="text-sm text-ink-muted">{t('quiz.orderHelp')}</p>
          <ol className="mt-2 grid max-w-md gap-2">
            {order.map((id, i) => {
              const item = q.items.find((x) => x.id === id)!;
              const right = checked && q.answer[i] === id;
              return (
                <li key={id} draggable={!checked} onDragStart={() => setDrag(i)} onDragOver={(e) => e.preventDefault()} onDrop={() => { if (drag != null) move(drag, i); setDrag(null); }}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-1 ${checked ? (right ? 'border-observed' : 'border-hypothesis') : 'cursor-grab border-space-600 bg-space-900'}`}>
                  <span className="num w-5 text-ink-muted">{i + 1}.</span>
                  <span className="flex-1">{L(item.label)}</span>
                  {!checked && (
                    <>
                      <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label={t('quiz.up', { item: L(item.label) })} className="grid min-h-10 min-w-10 place-items-center rounded border border-space-600 disabled:opacity-30"><Icon name="up" size={16} /></button>
                      <button type="button" onClick={() => move(i, i + 1)} disabled={i === order.length - 1} aria-label={t('quiz.down', { item: L(item.label) })} className="grid min-h-10 min-w-10 place-items-center rounded border border-space-600 disabled:opacity-30"><Icon name="down" size={16} /></button>
                    </>
                  )}
                </li>
              );
            })}
          </ol>
        </>
      )}

      {q.type === 'slider' && (
        <label className="mt-2 block max-w-md">
          <span className="num text-2xl">{new Intl.NumberFormat(locale).format(given as number)}</span>
          <input type="range" min={q.min} max={q.max} step={q.step} value={given as number} disabled={checked}
            onChange={(e) => setGiven(Number(e.target.value))} className="mt-2 w-full accent-[var(--color-accent)]" aria-label={t('quiz.estimate')} />
          <span className="flex justify-between text-xs text-ink-muted"><span>{q.min}</span><span>{q.max}</span></span>
        </label>
      )}

      {!checked ? (
        <button type="button" onClick={() => setChecked(true)} disabled={given == null}
          className="mt-5 min-h-11 rounded-lg bg-accent px-5 font-medium text-space-950 disabled:opacity-40">{t('quiz.check')}</button>
      ) : (
        <div className="mt-5" role="status">
          <p className={`font-semibold ${ok ? 'text-observed' : 'text-hypothesis'}`}>{ok ? t('quiz.right') : t('quiz.notQuite')}</p>
          {q.type === 'slider' && <p className="mt-1 text-sm">{t('quiz.answerWas', { n: new Intl.NumberFormat(locale).format(q.answer) })}</p>}
          <p className="mt-2 max-w-2xl text-sm">{L(q.explain)}</p>
          <button type="button" autoFocus onClick={() => onDone(ok)} className="mt-4 min-h-11 rounded-lg bg-accent px-5 font-medium text-space-950">{t('quiz.next')}</button>
        </div>
      )}
    </div>
  );
}

export function QuizRunner({ questions, onFinish }: { questions: Question[]; onFinish: (score: number) => void }) {
  const { t } = useI18n();
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const done = i >= questions.length;
  if (!questions.length) return <p className="text-ink-muted">{t('quiz.empty')}</p>;
  if (done) {
    return (
      <div className="rounded-xl border border-space-700 bg-space-900 p-5">
        <p className="text-2xl font-bold">{t('quiz.score', { score, total: questions.length })}</p>
        <p className="mt-2 text-ink-muted">{score === questions.length ? t('quiz.perfect') : t('quiz.keepGoing')}</p>
      </div>
    );
  }
  return (
    <div className="rounded-xl border border-space-700 bg-space-900 p-5">
      <p className="mb-3 text-sm text-ink-muted">{t('quiz.progress', { n: i + 1, total: questions.length })}</p>
      <QuestionView key={questions[i].id} q={questions[i]} onDone={(ok) => {
        const s = score + (ok ? 1 : 0);
        setScore(s);
        if (i + 1 >= questions.length) onFinish(s);
        setI(i + 1);
      }} />
    </div>
  );
}
