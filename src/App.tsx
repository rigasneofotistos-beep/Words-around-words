import { HashRouter, Route, Routes } from 'react-router-dom';
import { I18nProvider } from './i18n/I18nProvider';
import { AppShell } from './components/layout/AppShell';
import { HomePage } from './pages/HomePage';
import { PlanetPage } from './pages/PlanetPage';
import { MoonPage } from './pages/MoonPage';
import { SourcesPage } from './pages/SourcesPage';
import { ExplorePage } from './pages/ExplorePage';
import { ComparePage } from './pages/ComparePage';
import { TeachersPage, WorksheetPage } from './pages/TeachersPage';
import { AboutPage } from './pages/AboutPage';
import { BuilderPage } from './pages/BuilderPage';
import { QuizHubPage, QuizPage, MissionLogPage } from './pages/QuizPages';
import { NotFoundPage } from './pages/NotFoundPage';

// HashRouter: works on any static host (GitHub Pages, Vercel) with no rewrite rules.
export default function App() {
  return (
    <I18nProvider>
      <HashRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<HomePage />} />
            <Route path="planet/:planetId" element={<PlanetPage />} />
            <Route path="moon/:moonId" element={<MoonPage />} />
            <Route path="moons" element={<ExplorePage />} />
            <Route path="compare" element={<ComparePage />} />
            <Route path="quiz" element={<QuizHubPage />} />
            <Route path="quiz/:kind/:id" element={<QuizPage />} />
            <Route path="build" element={<BuilderPage />} />
            <Route path="log" element={<MissionLogPage />} />
            <Route path="teachers" element={<TeachersPage />} />
            <Route path="teachers/worksheet/:n" element={<WorksheetPage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="sources" element={<SourcesPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </HashRouter>
    </I18nProvider>
  );
}
