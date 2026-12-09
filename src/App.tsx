import React, { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Skills } from './components/Skills';
import { Experience } from './components/Experience';
import { Education } from './components/Education';
import { Certifications } from './components/Certifications';
import { Projects } from './components/Projects';
import { EngineeringApproach } from './components/EngineeringApproach';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { ParticlesBackground } from './components/ParticlesBackground';
import { ScrollToTop } from './components/ScrollToTop';

const AdminLogin = lazy(() =>
  import('./pages/AdminLogin').then((m) => ({ default: m.AdminLogin }))
);
const AdminDashboard = lazy(() =>
  import('./pages/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const AllProjects = lazy(() =>
  import('./pages/AllProjects').then((m) => ({ default: m.AllProjects }))
);
const GitHubActivity3D = lazy(() =>
  import('./components/GitHubActivity3D').then((m) => ({ default: m.GitHubActivity3D }))
);

const PortfolioHome: React.FC = () => {
  const [fadingOut, setFadingOut] = useState(false);
  const [showLoader, setShowLoader] = useState(true);

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });

    let done = false;
    let fadeTimer: number | undefined;

    const finish = () => {
      if (done) return;
      done = true;
      setFadingOut(true);
      fadeTimer = window.setTimeout(() => setShowLoader(false), 260);
    };

    // Mount the whole app immediately behind the overlay and reveal as soon as ready (max 450ms)
    const maxTimer = window.setTimeout(finish, 450);

    if (document.readyState === 'complete') {
      window.setTimeout(finish, 180);
    } else {
      window.addEventListener('load', finish, { once: true });
    }

    return () => {
      window.clearTimeout(maxTimer);
      if (fadeTimer !== undefined) window.clearTimeout(fadeTimer);
      window.removeEventListener('load', finish);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#080c0d] text-slate-100 relative selection:bg-emerald-600 selection:text-white">
      {showLoader && (
        <div
          aria-hidden="true"
          className={`fixed inset-0 bg-[#080c0d] flex items-center justify-center z-50 transition-opacity duration-250 ${
            fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          <div className="flex flex-col items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-600/20 border border-emerald-500 flex items-center justify-center">
              <div className="w-3.5 h-3.5 bg-emerald-400 rounded-full animate-ping" />
            </div>
            <span className="font-mono text-[11px] text-emerald-400 tracking-widest uppercase">
              Initializing...
            </span>
          </div>
        </div>
      )}
      <ParticlesBackground />
      <Navbar />
      <main>
        <Hero />
        <About />
        <Skills />
        <Experience />
        <Education />
        <Projects />
        <Certifications />
        <EngineeringApproach />
        <Suspense fallback={<div className="py-24" />}>
          <GitHubActivity3D />
        </Suspense>
        <Contact />
      </main>
      <Footer />
      <ScrollToTop />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#080c0d] flex items-center justify-center text-xs font-mono text-emerald-400">
            Loading...
          </div>
        }
      >
        <Routes>
          <Route path="/" element={<PortfolioHome />} />
          <Route path="/projects" element={<AllProjects />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

export default App;
