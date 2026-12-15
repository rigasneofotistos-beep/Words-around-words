import { Link, useParams } from 'react-router-dom';
import { useI18n } from '../i18n/I18nProvider';
import { allContent } from '../content';
import type { Claim } from '../content/types';
import { NotFoundPage } from './NotFoundPage';

const LESSONS = [1, 2, 3] as const;
const WORKSHEETS = [1, 2, 3] as const;

const paras = (s: string) => s.split('\n\n').map((p, i) => <p key={i} className="mt-2 whitespace-pre-line leading-relaxed">{p}</p>);

export function TeachersPage() {
  const { t } = useI18n();
  return (
    <article className="max-w-3xl">
      <h1 className="text-3xl font-bold">{t('teachers.title')}</h1>
      {paras(t('teachers.intro'))}

      <h2 className="mt-8 text-xl font-semibold">{t('teachers.guide.title')}</h2>
      {paras(t('teachers.guide.body'))}

      <h2 className="mt-8 text-xl font-semibold">{t('teachers.lessonsTitle')}</h2>
      {LESSONS.map((n) => (
        <section key={n} className="mt-4 rounded-xl border border-space-700 bg-space-900 p-4" aria-labelledby={`lesson-${n}`}>
          <h3 id={`lesson-${n}`} className="text-lg font-semibold">{t(`teachers.lesson${n}.title`)}</h3>
          <p className="mt-1 text-sm text-ink-muted">{t(`teachers.lesson${n}.goal`)}</p>
          <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm">
            {t(`teachers.lesson${n}.steps`).split('\n').map((s, i) => <li key={i}>{s}</li>)}
          </ol>
          <p className="mt-3 text-sm">
            <Link to={`/teachers/worksheet/${n}`} className="text-accent hover:underline">{t('teachers.worksheetLink', { n })}</Link>
          </p>
        </section>
      ))}

      <h2 className="mt-8 text-xl font-semibold">{t('teachers.curriculum.title')}</h2>
      {paras(t('teachers.curriculum.body'))}
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
        {['gr', 'uk', 'us'].map((k) => (
          <li key={k}>
            <a href={t(`teachers.curriculum.${k}Url`)} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">{t(`teachers.curriculum.${k}`)}</a>
            <span className="text-ink-muted"> — {t(`teachers.curriculum.${k}Note`)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-ink-muted">{t('teachers.curriculum.checked')}</p>
      <p className="mt-8 text-sm"><Link to="/about" className="text-accent hover:underline">{t('nav.about')}</Link></p>
    </article>
  );
}

/** Pick a fixed, balanced set of approved claims for the evidence worksheet. */
function worksheetClaims(): { moon: string; claim: Claim }[] {
  const all = allContent().flatMap((c) => c.claims.filter((x) => x.review === 'approved').map((claim) => ({ moon: c.id, claim })));
  const pick = (kind: Claim['kind'], n: number) => all.filter((x) => x.claim.kind === kind).sort((a, b) => a.claim.id.localeCompare(b.claim.id)).filter((_, i, arr) => i % Math.max(1, Math.floor(arr.length / n)) === 0).slice(0, n);
  const out = [...pick('observed', 3), ...pick('inferred', 3), ...pick('hypothesis', 2)];
  return out.sort((a, b) => a.claim.id.length - b.claim.id.length);
}

export function WorksheetPage() {
  const { n = '' } = useParams();
  const { t, lang } = useI18n();
  const num = Number(n) as (typeof WORKSHEETS)[number];
  if (!WORKSHEETS.includes(num)) return <NotFoundPage />;
  const line = <span className="mt-1 block h-7 border-b border-gray-400" />;
  const field = (label: string) => <div className="mt-3"><span className="text-sm font-semibold">{label}</span>{line}</div>;
  const claims = num === 2 ? worksheetClaims() : [];

  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2 print:hidden">
        <Link to="/teachers" className="text-sm text-accent hover:underline">← {t('teachers.title')}</Link>
        <button type="button" onClick={() => window.print()} className="ml-auto min-h-11 rounded-lg bg-accent px-5 font-medium text-space-950">{t('teachers.print')}</button>
      </div>
      <div className="worksheet mx-auto max-w-[210mm] rounded bg-white p-8 text-black print:p-0">
        <div className="flex justify-between text-xs text-gray-600"><span>{t('app.name')}</span><span>{t('teachers.nameLine')} ____________________</span></div>
        <h1 className="mt-4 text-2xl font-bold">{t(`teachers.ws${num}.title`)}</h1>
        <p className="mt-1 text-sm">{t(`teachers.ws${num}.intro`)}</p>

        {num === 1 && (
          <>
            {['moon', 'planet', 'diameter', 'gravity', 'period', 'discovered'].map((k) => field(t(`teachers.ws1.f.${k}`)))}
            {(['observed', 'inferred', 'hypothesis'] as const).map((k) => <div key={k}>{field(t(`teachers.ws1.f.${k}`))}{line}</div>)}
            {field(t('teachers.ws1.f.source'))}
            <div className="mt-4 h-40 rounded border border-gray-400 p-2 text-xs text-gray-600">{t('teachers.ws1.f.draw')}</div>
          </>
        )}

        {num === 2 && (
          <>
            <table className="mt-4 w-full border-collapse text-sm">
              <thead>
                <tr><th className="border border-gray-400 p-1 text-left">#</th><th className="border border-gray-400 p-1 text-left">{t('teachers.ws2.statement')}</th>
                  {(['observed', 'inferred', 'hypothesis'] as const).map((k) => <th key={k} className="border border-gray-400 p-1">{t(`claims.${k}`)}</th>)}</tr>
              </thead>
              <tbody>
                {claims.map((c, i) => (
                  <tr key={c.claim.id}>
                    <td className="border border-gray-400 p-1 align-top">{i + 1}</td>
                    <td className="border border-gray-400 p-1">{c.claim.text[lang].explorer}</td>
                    {[0, 1, 2].map((k) => <td key={k} className="w-16 border border-gray-400 p-1 text-center">☐</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
            {field(t('teachers.ws2.why'))}{line}
            <div className="mt-8 break-before-page border-t-2 border-dashed border-gray-400 pt-3 text-xs">
              <p className="font-semibold">{t('teachers.answerKey')}</p>
              <p>{claims.map((c, i) => `${i + 1}: ${t(`claims.${c.claim.kind}`)}`).join(' · ')}</p>
            </div>
          </>
        )}

        {num === 3 && (
          <>
            <p className="mt-4 text-sm font-semibold">{t('teachers.ws3.before')}</p>
            {['p1', 'p2', 'p3'].map((k) => field(t(`teachers.ws3.f.${k}`)))}
            <p className="mt-6 text-sm font-semibold">{t('teachers.ws3.build')}</p>
            <table className="mt-2 w-full border-collapse text-sm">
              <tbody>
                {['planet', 'distance', 'radius', 'composition', 'period', 'gravity', 'roche', 'hill', 'locked'].map((k) => (
                  <tr key={k}><td className="w-1/2 border border-gray-400 p-2">{t(`teachers.ws3.row.${k}`)}</td><td className="border border-gray-400 p-2" /></tr>
                ))}
              </tbody>
            </table>
            {field(t('teachers.ws3.f.reflect'))}{line}
          </>
        )}
        <p className="mt-6 text-[10px] text-gray-500">{t('teachers.wsFooter')}</p>
      </div>
    </>
  );
}
