import { lazy, Suspense } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { I18nProvider } from './i18n/I18nProvider';
import { AppShell } from './components/layout/AppShell';
import { HomePage } from './pages/HomePage';
import { PlanetPage } from './pages/PlanetPage';
import { MoonPage } from './pages/MoonPage';
import { NotFoundPage } from './pages/NotFoundPage';

// Less-visited pages load on demand (smaller first download on school computers).
const SourcesPage = lazy(() => import('./pages/SourcesPage').then((m) => ({ default: m.SourcesPage })));
const ExplorePage = lazy(() => import('./pages/ExplorePage').then((m) => ({ default: m.ExplorePage })));
const ComparePage = lazy(() => import('./pages/ComparePage').then((m) => ({ default: m.ComparePage })));
const TeachersPage = lazy(() => import('./pages/TeachersPage').then((m) => ({ default: m.TeachersPage })));
const WorksheetPage = lazy(() => import('./pages/TeachersPage').then((m) => ({ default: m.WorksheetPage })));
const GlossaryPage = lazy(() => import('./pages/GlossaryPage').then((m) => ({ default: m.GlossaryPage })));
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const BuilderPage = lazy(() => import('./pages/BuilderPage').then((m) => ({ default: m.BuilderPage })));
const QuizHubPage = lazy(() => import('./pages/QuizPages').then((m) => ({ default: m.QuizHubPage })));
const QuizPage = lazy(() => import('./pages/QuizPages').then((m) => ({ default: m.QuizPage })));
const MissionsPage = lazy(() => import('./pages/MissionsPages').then((m) => ({ default: m.MissionsPage })));
const MissionPage = lazy(() => import('./pages/MissionsPages').then((m) => ({ default: m.MissionPage })));
const MissionLogPage = lazy(() => import('./pages/QuizPages').then((m) => ({ default: m.MissionLogPage })));

// HashRouter: works on any static host (GitHub Pages, Vercel) with no rewrite rules.
export default function App() {
  return (
    <I18nProvider>
      <HashRouter>
        <Suspense fallback={<p className="p-6 text-ink-muted">…</p>}>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<HomePage />} />
            <Route path="planet/:planetId" element={<PlanetPage />} />
            <Route path="moon/:moonId" element={<MoonPage />} />
            <Route path="moons" element={<ExplorePage />} />
            <Route path="missions" element={<MissionsPage />} />
            <Route path="mission/:slug" element={<MissionPage />} />
            <Route path="compare" element={<ComparePage />} />
            <Route path="quiz" element={<QuizHubPage />} />
            <Route path="quiz/:kind/:id" element={<QuizPage />} />
            <Route path="build" element={<BuilderPage />} />
            <Route path="log" element={<MissionLogPage />} />
            <Route path="teachers" element={<TeachersPage />} />
            <Route path="teachers/worksheet/:n" element={<WorksheetPage />} />
            <Route path="glossary" element={<GlossaryPage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="sources" element={<SourcesPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
        </Suspense>
      </HashRouter>
    </I18nProvider>
  );
}
