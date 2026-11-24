import React from 'react';
import { motion } from 'framer-motion';
import { Database, Layout, Rocket, ShieldCheck } from 'lucide-react';

const PHASES = [
  {
    step: '01',
    title: 'Understand & Model',
    description:
      'Define core user workflows and design clean database schemas before writing application code.',
    icon: <Database className="w-5 h-5" />,
  },
  {
    step: '02',
    title: 'Build & Secure',
    description:
      'Develop modular APIs with role-based authentication, input validation, and server-side guardrails.',
    icon: <ShieldCheck className="w-5 h-5" />,
  },
  {
    step: '03',
    title: 'Craft Fast UX',
    description:
      'Create clean, responsive, and offline-capable interfaces across web, mobile, and desktop apps.',
    icon: <Layout className="w-5 h-5" />,
  },
  {
    step: '04',
    title: 'Test & Ship',
    description:
      'Run type and lint checks, separate dev/prod environments, and deploy reliably to the cloud.',
    icon: <Rocket className="w-5 h-5" />,
  },
];

export const EngineeringApproach: React.FC = () => {
  return (
    <section id="approach" className="py-24 relative z-10 border-t border-white/5">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-xs font-mono uppercase tracking-[0.22em] text-emerald-400 mb-2">
            07. My Approach
          </h2>
          <p className="text-3xl sm:text-5xl font-bold text-white tracking-tight">
            How I{' '}
            <span className="font-editorial italic font-normal text-emerald-300">Work</span>
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PHASES.map((phase, idx) => (
            <motion.div
              key={phase.step}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08 }}
              viewport={{ once: true }}
              className="glass-card rounded-3xl p-6 space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="p-2.5 rounded-xl bg-emerald-950/70 border border-emerald-500/30 text-emerald-400">
                    {phase.icon}
                  </div>
                  <span className="text-xs font-mono text-emerald-400/80">{phase.step}</span>
                </div>

                <h3 className="text-lg font-bold text-white">{phase.title}</h3>

                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  {phase.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
