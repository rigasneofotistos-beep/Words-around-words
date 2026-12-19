import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { moonById, moons } from '../data';
import { useI18n } from '../i18n/I18nProvider';
import { moonQuiz, themeQuiz, THEMES, type Theme } from '../lib/quiz';
import { badges, moonQuizUnlocked, quizResults, resetProgress, saveQuizResult, themeProgress, visitedMoons } from '../lib/progress';
import { QuizRunner } from '../components/quiz/QuizRunner';
import { Icon } from '../components/ui/Icon';
import { NotFoundPage } from './NotFoundPage';

const card = 'block rounded-lg border border-space-700 bg-space-900 px-4 py-3';

export function QuizHubPage() {
  const { t } = useI18n();
  const visited = visitedMoons();
  const results = quizResults();
  const scoreOf = (id: string) => results[id] && t('quiz.best', { best: results[id].best, total: results[id].total });

  return (
    <>
      <h1 className="text-3xl font-bold">{t('quiz.title')}</h1>
      <p className="mt-2 max-w-2xl text-ink-muted">{t('quiz.intro')}</p>

      <h2 className="mt-8 text-xl font-semibold">{t('quiz.themes')}</h2>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {THEMES.map(({ id }) => {
          const p = themeProgress(id, visited);
          return (
            <li key={id}>
              {p.unlocked ? (
                <Link to={`/quiz/theme/${id}`} className={`${card} hover:border-accent`}>
                  <span className="font-medium">{t(`quiz.theme.${id}`)}</span>
                  <span className="block text-sm text-ink-muted">{scoreOf(`theme:${id}`) || t('quiz.ready')}</span>
                </Link>
              ) : (
                <div className={`${card} opacity-70`}>
                  <span className="font-medium"><Icon name="lock" size={15} className="mr-1.5 inline align-[-2px]" />{t(`quiz.theme.${id}`)}</span>
                  <span className="block text-sm text-ink-muted">{t(`quiz.unlockTheme.${id}`, { have: p.have, need: p.need })}</span>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <h2 className="mt-8 text-xl font-semibold">{t('quiz.moons')}</h2>
      <p className="mt-1 text-sm text-ink-muted">{t('quiz.unlockMoon')}</p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-3">
        {[...moons].sort((a, b) => t(`moons.${a.id}`).localeCompare(t(`moons.${b.id}`))).map((m) => (
          <li key={m.id}>
            {moonQuizUnlocked(m.id, visited) ? (
              <Link to={`/quiz/moon/${m.id}`} className={`${card} hover:border-accent`}>
                <span className="font-medium">{t(`moons.${m.id}`)}</span>
                <span className="block text-sm text-ink-muted">{scoreOf(`moon:${m.id}`) || t('quiz.ready')}</span>
              </Link>
            ) : (
              <Link to={`/moon/${m.id}`} className={`${card} opacity-70 hover:border-accent`}>
                <span className="font-medium"><Icon name="lock" size={15} className="mr-1.5 inline align-[-2px]" />{t(`moons.${m.id}`)}</span>
                <span className="block text-sm text-ink-muted">{t('quiz.visitFirst')}</span>
              </Link>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

export function QuizPage() {
  const { kind = '', id = '' } = useParams();
  const { t } = useI18n();
  const [seed, setSeed] = useState(1);
  const [round, setRound] = useState(0);
  const isTheme = kind === 'theme';
  const theme = THEMES.find((x) => x.id === id);
  if ((isTheme && !theme) || (!isTheme && (kind !== 'moon' || !moonById(id)))) return <NotFoundPage />;
  const unlocked = isTheme ? themeProgress(id as Theme).unlocked : moonQuizUnlocked(id);
  const title = isTheme ? t(`quiz.theme.${id}`) : t('quiz.moonTitle', { moon: t(`moons.${id}`) });
  const qs = isTheme ? themeQuiz(id as Theme, seed) : moonQuiz(id, seed);
  const quizId = `${kind}:${id}`;

  return (
    <>
      <Link to="/quiz" className="text-sm text-accent hover:underline">← {t('quiz.back')}</Link>
      <h1 className="mt-3 text-3xl font-bold">{title}</h1>
      <p className="mt-1 text-sm text-ink-muted">{t('quiz.noTimer')}</p>
      <div className="mt-5">
        {unlocked ? (
          <>
            <QuizRunner key={`${seed}-${round}`} questions={qs} onFinish={(s) => saveQuizResult(quizId, s, qs.length)} />
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={() => setRound((r) => r + 1)} className="min-h-11 rounded-lg border border-space-600 px-4 text-sm hover:border-accent">{t('quiz.retry')}</button>
              <button type="button" onClick={() => setSeed((s) => s + 1)} className="min-h-11 rounded-lg border border-space-600 px-4 text-sm hover:border-accent">{t('quiz.newQuestions')}</button>
              {!isTheme && <Link to={`/moon/${id}`} className="inline-flex min-h-11 items-center rounded-lg border border-space-600 px-4 text-sm hover:border-accent">{t('quiz.backToMoon')}</Link>}
            </div>
          </>
        ) : (
          <p className="rounded-lg border border-dashed border-space-600 p-4">{t('quiz.locked')}</p>
        )}
      </div>
    </>
  );
}

export function MissionLogPage() {
  const { t } = useI18n();
  const [, force] = useState(0);
  const visited = visitedMoons();
  const results = quizResults();
  const list = badges();

  return (
    <>
      <h1 className="text-3xl font-bold">{t('log.title')}</h1>
      <p className="mt-2 max-w-2xl text-ink-muted">{t('log.intro')}</p>

      <h2 className="mt-8 text-xl font-semibold">{t('log.badges')}</h2>
      <ul className="mt-3 grid gap-2 sm:grid-cols-3">
        {list.map((b) => (
          <li key={b.id} className={`${card} ${b.earned ? 'border-amber' : 'opacity-60'}`}>
            <span className="font-medium"><Icon name="star" size={16} className={`mr-1.5 inline align-[-3px] ${b.earned ? 'fill text-amber' : 'text-ink-muted'}`} />{t(`log.badge.${b.id}.name`)}</span>
            <span className="block text-sm text-ink-muted">{t(`log.badge.${b.id}.how`)}</span>
            {b.progress && !b.earned && <span className="num block text-xs text-ink-muted">{b.progress[0]} / {b.progress[1]}</span>}
          </li>
        ))}
      </ul>

      <h2 className="mt-8 text-xl font-semibold">{t('log.visited', { count: visited.length, total: moons.length })}</h2>
      <p className="mt-2 text-sm">
        {visited.length ? visited.map((id, i) => <span key={id}>{i > 0 && ', '}<Link to={`/moon/${id}`} className="text-accent hover:underline">{t(`moons.${id}`)}</Link></span>) : <span className="text-ink-muted">{t('log.none')}</span>}
      </p>

      <h2 className="mt-8 text-xl font-semibold">{t('log.quizzes')}</h2>
      {Object.keys(results).length ? (
        <ul className="mt-2 text-sm">
          {Object.entries(results).map(([qid, r]) => {
            const [kind, id] = qid.split(':');
            return <li key={qid}>{kind === 'theme' ? t(`quiz.theme.${id}`) : t(`moons.${id}`)}: <span className="num">{r.best}/{r.total}</span></li>;
          })}
        </ul>
      ) : <p className="mt-2 text-sm text-ink-muted">{t('log.none')}</p>}

      <p className="mt-8 text-xs text-ink-muted">{t('log.privacy')}</p>
      <button type="button" onClick={() => { if (window.confirm(t('log.resetConfirm'))) { resetProgress(); force((x) => x + 1); } }}
        className="mt-2 min-h-11 rounded-lg border border-space-600 px-4 text-sm hover:border-hypothesis">{t('log.reset')}</button>
    </>
  );
}
