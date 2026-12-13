import { CheckCircle2 } from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AboutView } from './components/AboutView';
import { AdminView } from './components/AdminView';
import { CareGuidesView } from './components/CareGuidesView';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FaqView } from './components/FaqView';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { InfoZoomModal } from './components/InfoZoomModal';
import { OrdersView } from './components/OrdersView';
import { ProductConfiguratorModal } from './components/ProductConfiguratorModal';
import { ReviewsView } from './components/ReviewsView';
import { ShopView } from './components/ShopView';
import { StoreProvider, useStore } from './context/StoreContext';

function AppShell() {
  const { activeSection, toastMessage } = useStore();

  return (
    <div className="relative min-h-screen flex flex-col bg-[#EDF4F7] text-black">
      {/* Glossy Glass HydroLux Logo Backdrop */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none flex items-center justify-center overflow-hidden select-none glass-logo-stage"
      >
        <div className="relative flex items-center justify-center">
          <img
            src="/assets/aistudio/hydrolux_logo_transparent.png"
            alt=""
            className="w-[min(88vw,780px)] h-auto object-contain opacity-[0.28] blur-[1px] saturate-125 drop-shadow-[0_12px_36px_rgba(13,148,136,0.22)]"
          />
          <div className="absolute inset-0 glass-logo-sheen mix-blend-screen" />
        </div>
      </div>

      <Header />

      <div className="flex-1 relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
          >
            {activeSection === 'shop' && <ShopView />}
            {activeSection === 'about' && <AboutView />}
            {activeSection === 'guides' && <CareGuidesView />}
            {activeSection === 'reviews' && <ReviewsView />}
            {activeSection === 'faq' && <FaqView />}
            {activeSection === 'orders' && <OrdersView />}
            {activeSection === 'admin' && <AdminView />}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="relative z-10">
        <Footer />
      </div>

      <ProductConfiguratorModal />
      <CartDrawer />
      <CheckoutModal />
      <InfoZoomModal />

      <AnimatePresence>
        {toastMessage && (
          <motion.div
            key="toast"
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.985 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-4 right-4 z-50 px-3.5 py-2.5 rounded-xl bg-[#0A2342] text-white text-xs font-medium shadow-xl border border-[#14B8A6]/40 flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-white shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <StoreProvider>
          <AppShell />
        </StoreProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
