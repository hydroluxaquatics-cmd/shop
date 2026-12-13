import { useEffect } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useStore } from '../context/StoreContext';

export function InfoZoomModal() {
  const { focusedInfo, closeFocusedInfo } = useStore();

  useEffect(() => {
    if (!focusedInfo) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeFocusedInfo();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [focusedInfo, closeFocusedInfo]);

  return (
    <AnimatePresence>
      {focusedInfo && (
        <motion.div
          key="info-zoom-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6 bg-[#06172D]/55 backdrop-blur-sm overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="focused-info-title"
          onClick={closeFocusedInfo}
        >
          <motion.div
            key="info-zoom-card"
            initial={{ opacity: 0, scale: 0.94, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-modal w-full max-w-xl rounded-2xl border border-white/80 p-5 sm:p-8 space-y-4 my-auto"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#0D9488]">
                {focusedInfo.kicker}
              </div>
              <button
                type="button"
                onClick={closeFocusedInfo}
                aria-label="Close zoomed info"
                className="glossy-clickable p-1.5 sm:p-2 rounded-lg text-black hover:bg-[#F6FAFC] cursor-pointer -mt-1 -mr-1"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>

            <div className="space-y-2.5">
              <h2
                id="focused-info-title"
                className="font-display text-lg sm:text-2xl font-bold text-black leading-snug"
              >
                {focusedInfo.title}
              </h2>

              <p className="text-sm sm:text-[17px] text-black/85 leading-relaxed">
                {focusedInfo.body}
              </p>

              {focusedInfo.detail && (
                <p className="text-xs sm:text-sm text-black/75 leading-relaxed pt-1">
                  {focusedInfo.detail}
                </p>
              )}
            </div>

            {focusedInfo.highlights && focusedInfo.highlights.length > 0 && (
              <div className="p-4 rounded-xl bg-[#F6FAFC] border border-[#DCE7EE] space-y-2">
                {focusedInfo.highlights.map((line) => (
                  <div key={line} className="flex items-start gap-2.5 text-sm text-black/85">
                    <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                    <span>{line}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center justify-end gap-3 border-t border-[#EDF4F7]">
              {focusedInfo.actionLabel && focusedInfo.onAction && (
                <button
                  type="button"
                  onClick={() => {
                    const cb = focusedInfo.onAction;
                    closeFocusedInfo();
                    cb?.();
                  }}
                  className="glossy-clickable-dark px-5 py-2.5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-bold cursor-pointer"
                >
                  {focusedInfo.actionLabel}
                </button>
              )}
              <button
                type="button"
                onClick={closeFocusedInfo}
                className="glossy-clickable px-5 py-2.5 rounded-lg bg-[#F6FAFC] border border-[#DCE7EE] hover:border-[#0D9488] text-black text-xs font-bold cursor-pointer"
              >
                Done Reading
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
