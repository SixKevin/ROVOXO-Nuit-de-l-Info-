import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { PrefsProvider } from './hooks/usePrefs.jsx';
import { I18nProvider } from './i18n/index.jsx';
import { VisitorProvider } from './hooks/useVisitor.jsx';
import { GuideProvider } from './components/Guide.jsx';
import { challengeRoutes } from './lib/extensions.js';
import Home from './pages/Home.jsx';
import Halls from './pages/Halls.jsx';
import Hall from './pages/Hall.jsx';
import Exhibit from './pages/Exhibit.jsx';
import Timeline from './pages/Timeline.jsx';
import Tours from './pages/Tours.jsx';
import Tour from './pages/Tour.jsx';
import Search from './pages/Search.jsx';
import Accessibility from './pages/Accessibility.jsx';
import Build from './pages/Build.jsx';
import About from './pages/About.jsx';
import SecretRoom from './pages/SecretRoom.jsx';
import NotFound from './pages/NotFound.jsx';
import { LegalNotice, Privacy } from './pages/Legal.jsx';

export default function App() {
  return (
    <I18nProvider>
    <PrefsProvider>
      <VisitorProvider>
        <GuideProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="salles" element={<Halls />} />
                <Route path="salles/:id" element={<Hall />} />
                <Route path="pieces/:id" element={<Exhibit />} />
                <Route path="frise" element={<Timeline />} />
                <Route path="visites" element={<Tours />} />
                <Route path="visites/:id" element={<Tour />} />
                <Route path="recherche" element={<Search />} />
                <Route path="accessibilite" element={<Accessibility />} />
                <Route path="construire" element={<Build />} />
                <Route path="a-propos" element={<About />} />
                <Route path="salle-secrete" element={<SecretRoom />} />
                <Route path="mentions-legales" element={<LegalNotice />} />
                <Route path="confidentialite" element={<Privacy />} />
                {challengeRoutes.map((r) => (
                  <Route key={r.path} path={r.path.replace(/^\//, '')} element={r.element} />
                ))}
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </GuideProvider>
      </VisitorProvider>
    </PrefsProvider>
    </I18nProvider>
  );
}
