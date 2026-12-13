import { ArrowRight, Check } from 'lucide-react';
import { motion } from 'motion/react';
import { CARE_GUIDES } from '../data/content';
import { useStore } from '../context/StoreContext';

export function CareGuidesView() {
  const { completedGuideSteps, toggleGuideStep, setActiveSection, openFocusedInfo } = useStore();

  const totalSteps = CARE_GUIDES.reduce((sum, g) => sum + g.steps.length, 0);
  const completedCount = completedGuideSteps.length;
  const progressPct = Math.round((completedCount / totalSteps) * 100);

  return (
    <main className="py-7 sm:py-12 lg:py-16 bg-[#F6FAFC]/50 min-h-[75vh]">
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 space-y-6 sm:space-y-10">
        {/* Header & Interactive Progress Bar */}
        <div className="bg-white/95 border border-[#DCE7EE] rounded-2xl p-4 sm:p-6 lg:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6">
          <div className="max-w-2xl">
            <div className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-black">
              Beginner Care Guides
            </div>
            <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-black tracking-tight">
              Easy step-by-step guide for your first fish tank
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-black/75 leading-relaxed">
              Check off each box as you set up your tank, prepare safe water, add your new fish, and
              keep the water clean every week—or click any card to zoom in and read clearly.
            </p>
          </div>

          <div className="lg:w-72 p-3.5 sm:p-4 rounded-xl bg-[#0A2342] text-white shrink-0">
            <div className="flex items-center justify-between text-xs">
              <span className="text-white/80 font-medium">Readiness Checklist</span>
              <span className="font-bold text-white tabular-nums">
                {completedCount}/{totalSteps} Done
              </span>
            </div>
            <div className="mt-2 h-2 w-full bg-white/15 rounded-full overflow-hidden">
              <motion.div
                className="h-full w-full bg-[#14B8A6] origin-left"
                initial={false}
                animate={{ scaleX: progressPct / 100 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
            <div className="mt-2 text-[11px] sm:text-xs text-white/75">
              {progressPct === 100
                ? 'Habitat ready for healthy community fish.'
                : 'Progress saves automatically in your browser.'}
            </div>
          </div>
        </div>

        {/* Interactive Guide Modules */}
        <div className="space-y-5 sm:space-y-6">
          {CARE_GUIDES.map((guide) => {
            const doneInGuide = guide.steps.filter((s) =>
              completedGuideSteps.includes(s.id),
            ).length;

            return (
              <section
                key={guide.id}
                className="bg-white/95 border border-[#DCE7EE] rounded-2xl p-4 sm:p-6 lg:p-8"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 sm:pb-6 border-b border-[#EDF4F7]">
                  <div>
                    <div className="text-[11px] sm:text-xs font-medium text-black/65">
                      Guide {guide.stepNumber} · {guide.duration} · {guide.difficulty} ·{' '}
                      {guide.hardwareFocus}
                    </div>
                    <h2 className="mt-1 font-display text-lg sm:text-xl font-bold text-black">
                      {guide.title}
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-black/75 max-w-2xl leading-relaxed">
                      {guide.summary}
                    </p>
                  </div>

                  <div className="text-xs font-bold text-black tabular-nums shrink-0">
                    {doneInGuide} / {guide.steps.length} Steps
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {guide.steps.map((step) => {
                    const isDone = completedGuideSteps.includes(step.id);
                    return (
                      <div
                        key={step.id}
                        role="button"
                        tabIndex={0}
                        onClick={() =>
                          openFocusedInfo({
                            kicker: `Guide ${guide.stepNumber} · ${guide.title}`,
                            title: step.heading,
                            body: step.instruction,
                            detail: `Target check: ${step.targetMetric}`,
                            actionLabel: isDone ? 'Mark Step Incomplete' : 'Mark Step Complete',
                            onAction: () => toggleGuideStep(step.id),
                          })
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            openFocusedInfo({
                              kicker: `Guide ${guide.stepNumber} · ${guide.title}`,
                              title: step.heading,
                              body: step.instruction,
                              detail: `Target check: ${step.targetMetric}`,
                              actionLabel: isDone ? 'Mark Step Incomplete' : 'Mark Step Complete',
                              onAction: () => toggleGuideStep(step.id),
                            });
                          }
                        }}
                        className={`p-4 rounded-xl border text-left flex items-start gap-3.5 cursor-pointer transition-colors ${
                          isDone
                            ? 'info-glow-card-dark bg-[#0D9488] border-[#0D9488] text-white'
                            : 'info-glow-card bg-white border-[#DCE7EE] text-black'
                        }`}
                      >
                        <button
                          type="button"
                          aria-label={isDone ? `Uncheck ${step.heading}` : `Check ${step.heading}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleGuideStep(step.id);
                          }}
                          className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center border shrink-0 transition-colors cursor-pointer ${
                            isDone
                              ? 'bg-[#0A2342] border-[#0A2342] text-white'
                              : 'bg-white border-black/30 hover:border-[#0D9488]'
                          }`}
                        >
                          {isDone && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
                        </button>
                        <div className="flex-1 min-w-0">
                          <h3
                            className={`text-sm font-bold ${
                              isDone ? 'text-white' : 'text-black'
                            }`}
                          >
                            {step.heading}
                          </h3>
                          <p
                            className={`mt-1 text-xs leading-relaxed ${
                              isDone ? 'text-white/85' : 'text-black/75'
                            }`}
                          >
                            {step.instruction}
                          </p>
                          <div
                            className={`mt-2 flex items-center justify-between gap-2 font-mono text-[11px] font-bold tabular-nums ${
                              isDone ? 'text-white' : 'text-black'
                            }`}
                          >
                            <span>Target: {step.targetMetric}</span>
                            <span
                              className={`font-sans ${isDone ? 'text-white/90' : 'text-[#0D9488]'}`}
                            >
                              Click to zoom
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        {/* Helpful Bottom Link to Storefront */}
        <div className="p-6 rounded-2xl bg-[#0A2342] text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-bold text-white">
              Ready to pick your fish tank?
            </h3>
            <p className="text-sm text-white/80 mt-1">
              Our All-in-One tanks already come with the right light, oxygen pump, and heater for
              your chosen size.
            </p>
          </div>
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              setActiveSection('shop');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="glossy-clickable-dark px-5 py-2.5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-bold transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <span>Pick an All-in-One Tank</span>
            <ArrowRight className="w-4 h-4 text-white" />
          </motion.button>
        </div>
      </div>
    </main>
  );
}
