import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  LayoutGrid,
  ListTree,
  Search,
} from 'lucide-react';
import { type ProjectCaseStudy, type ProjectCategory } from '../data/projects';
import { useProjects, trackProjectView } from '../hooks/useProjects';
import { ProjectMockup } from '../components/ProjectMockup';
import { CaseStudyModal } from '../components/CaseStudyModal';
import { Footer } from '../components/Footer';

const CATEGORIES: ('All' | ProjectCategory)[] = [
  'All',
  'Full-Stack',
  'Desktop & Systems',
  'Frontend',
];

export const AllProjects: React.FC = () => {
  const { projects } = useProjects();
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProjectCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'spotlight' | 'grid'>('spotlight');
  const [spotlightSlug, setSpotlightSlug] = useState<string>('');
  const [activeSlug, setActiveSlug] = useState<string | null>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('project');
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const filteredProjects = projects.filter((p) => {
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.headline.toLowerCase().includes(q) ||
      p.summary.toLowerCase().includes(q) ||
      p.tech.some((t) => t.toLowerCase().includes(q));
    return matchesCategory && matchesQuery;
  });

  const spotlightProject =
    filteredProjects.find((p) => p.slug === spotlightSlug) ?? filteredProjects[0] ?? null;

  const activeProject = activeSlug
    ? projects.find((p) => p.slug === activeSlug) ?? null
    : null;

  const openCaseStudy = (project: ProjectCaseStudy) => {
    setActiveSlug(project.slug);
    trackProjectView(project.slug);
    const url = new URL(window.location.href);
    url.searchParams.set('project', project.slug);
    window.history.replaceState({}, '', url.toString());
  };

  const closeCaseStudy = () => {
    setActiveSlug(null);
    const url = new URL(window.location.href);
    url.searchParams.delete('project');
    window.history.replaceState({}, '', url.toString());
  };

  return (
    <div className="min-h-screen bg-[#080c0d] text-slate-100 relative overflow-x-clip">
      {/* Ambient Emerald Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-16 right-1/4 w-[520px] h-[520px] rounded-full bg-emerald-500/10 blur-[140px]"
      />

      {/* Top Navigation */}
      <header className="sticky top-0 z-40 bg-[#080c0d]/90 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono text-slate-300 hover:text-emerald-300 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Portfolio
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center bg-white/[0.04] border border-white/10 rounded-full p-1">
              <button
                type="button"
                onClick={() => setViewMode('spotlight')}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono transition-colors cursor-pointer ${
                  viewMode === 'spotlight'
                    ? 'bg-white text-slate-950 font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <ListTree className="w-3 h-3" /> Index
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono transition-colors cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-white text-slate-950 font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <LayoutGrid className="w-3 h-3" /> Grid
              </button>
            </div>

            <span className="font-bold text-sm sm:text-base tracking-tight text-white">
              Shanuka<span className="text-emerald-400"> Upendra</span>
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 relative z-10 space-y-10">
        {/* Editorial Header + Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-white/10">
          <div className="space-y-2 max-w-xl">
            <div className="text-xs font-mono uppercase tracking-[0.22em] text-emerald-400">
              Engineering Archive • {projects.length} Builds
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold text-white tracking-tight">
              All{' '}
              <span className="font-editorial italic font-normal text-emerald-300">
                Projects
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">
              Select any project from the index to inspect its live UI preview, architecture, and
              full case study breakdown.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer ${
                    selectedCategory === category
                      ? 'bg-white text-slate-950 font-semibold'
                      : 'bg-white/[0.04] text-slate-300 hover:bg-white/10 border border-white/10'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="relative sm:w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search stack or name..."
                className="w-full pl-9 pr-4 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
              />
            </div>
          </div>
        </div>

        {filteredProjects.length === 0 ? (
          <div className="glass-card rounded-3xl p-12 text-center text-sm text-slate-400">
            No projects match your current filter.
          </div>
        ) : viewMode === 'spotlight' ? (
          /* UNIQUE INTERACTIVE SPLIT-PANE INDEX + STICKY STAGE */
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {/* Left: Numbered Interactive Project Index */}
            <div className="lg:col-span-5 divide-y divide-white/10 border-y border-white/10">
              {filteredProjects.map((project, idx) => {
                const isSelected = spotlightProject?.slug === project.slug;
                return (
                  <button
                    key={project.slug}
                    type="button"
                    onClick={() => setSpotlightSlug(project.slug)}
                    onMouseEnter={() => setSpotlightSlug(project.slug)}
                    className={`w-full text-left py-5 px-4 transition-all cursor-pointer flex items-start gap-4 relative ${
                      isSelected
                        ? 'bg-emerald-950/35'
                        : 'hover:bg-white/[0.03]'
                    }`}
                  >
                    {/* Active Left Accent Bar */}
                    {isSelected && (
                      <span className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-400" />
                    )}

                    <span
                      className={`text-xs font-mono pt-1 shrink-0 ${
                        isSelected ? 'text-emerald-400 font-bold' : 'text-slate-500'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <h2
                          className={`text-base sm:text-lg font-bold truncate transition-colors ${
                            isSelected ? 'text-white' : 'text-slate-200'
                          }`}
                        >
                          {project.title}
                        </h2>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/[0.05] text-slate-400 shrink-0">
                          {project.category}
                        </span>
                      </div>

                      <p className="text-xs text-slate-400 line-clamp-1">{project.headline}</p>

                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {project.tech.slice(0, 4).map((t) => (
                          <span
                            key={t}
                            className="text-[10px] font-mono text-emerald-300/80 bg-black/30 px-2 py-0.5 rounded"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right: Sticky Live Preview Stage */}
            {spotlightProject && (
              <div className="lg:col-span-7 lg:sticky lg:top-24">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={spotlightProject.slug}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="glass-card rounded-3xl overflow-hidden border border-white/12 shadow-2xl"
                  >
                    {/* Device Preview Stage */}
                    <div className="p-6 sm:p-8 bg-gradient-to-br from-[#13201d] via-[#0d1615] to-[#090e0f] border-b border-white/10 flex items-center justify-center">
                      <div className="w-full max-w-xl">
                        <ProjectMockup
                          slug={spotlightProject.slug}
                          deviceType={spotlightProject.deviceType}
                          variant="modal"
                          imageSrc={spotlightProject.heroImage}
                          imageAlt={`${spotlightProject.title} preview`}
                        />
                      </div>
                    </div>

                    {/* Spotlight Details */}
                    <div className="p-6 sm:p-8 space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-emerald-400">
                          {spotlightProject.eyebrow}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400">
                          {spotlightProject.caseStudy.status}
                        </span>
                      </div>

                      <div>
                        <h3 className="text-2xl font-bold text-white leading-snug">
                          {spotlightProject.headline}
                        </h3>
                        <p className="mt-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                          {spotlightProject.summary}
                        </p>
                      </div>

                      <ul className="space-y-1.5 pt-3 border-t border-white/10">
                        {spotlightProject.highlights.map((h) => (
                          <li
                            key={h}
                            className="flex items-start gap-2 text-xs text-slate-300"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="flex flex-wrap items-center gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => openCaseStudy(spotlightProject)}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-slate-950 font-semibold text-xs sm:text-sm hover:bg-emerald-300 transition-colors cursor-pointer"
                        >
                          Open Full Case Study <ArrowUpRight className="w-4 h-4" />
                        </button>

                        <a
                          href={spotlightProject.github}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/[0.05] hover:bg-white/10 border border-white/10 text-xs font-mono text-slate-200 transition-colors"
                        >
                          GitHub <ExternalLink className="w-3.5 h-3.5" />
                        </a>

                        {spotlightProject.demo && (
                          <a
                            href={spotlightProject.demo}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-emerald-950/70 hover:bg-emerald-900/70 border border-emerald-500/35 text-xs font-mono text-emerald-300 transition-colors"
                          >
                            Live Demo <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            )}
          </div>
        ) : (
          /* Compact Grid Mode */
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project, idx) => (
              <motion.article
                key={project.slug}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(idx * 0.04, 0.2) }}
                className="group glass-card rounded-3xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="px-4 pt-4 bg-white/[0.02] border-b border-white/8 overflow-hidden max-h-52 flex items-start justify-center">
                    <div className="w-full group-hover:-translate-y-1 transition-transform duration-300">
                      <ProjectMockup
                        slug={project.slug}
                        deviceType={project.deviceType}
                        variant="modal"
                        imageSrc={project.heroImage}
                        imageAlt={`${project.title} preview`}
                      />
                    </div>
                  </div>
                  <div className="p-5 space-y-2.5">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-400">
                      {project.title} • {project.category}
                    </div>
                    <h2 className="text-lg font-bold text-white leading-snug">
                      {project.headline}
                    </h2>
                    <p className="text-xs text-slate-400 line-clamp-2">{project.summary}</p>
                  </div>
                </div>

                <div className="px-5 pb-5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openCaseStudy(project)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-slate-950 font-semibold text-xs hover:bg-emerald-300 transition-colors cursor-pointer"
                  >
                    Case Study <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-full bg-white/[0.05] border border-white/10 text-xs font-mono text-slate-200"
                  >
                    GitHub <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </main>

      <Footer />

      <CaseStudyModal
        project={activeProject}
        onClose={closeCaseStudy}
        onSelectProject={openCaseStudy}
        allProjects={projects}
      />
    </div>
  );
};
