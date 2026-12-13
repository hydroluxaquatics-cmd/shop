import { useState } from 'react';
import { Menu, ShieldCheck, ShoppingBag, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { NavSection } from '../types';
import { BrandLogo } from './BrandLogo';

const NAV_ITEMS: { id: NavSection; label: string }[] = [
  { id: 'shop', label: 'Shop' },
  { id: 'about', label: 'About Us' },
  { id: 'guides', label: 'Care Guides' },
  { id: 'faq', label: 'FAQ' },
  { id: 'orders', label: 'Orders' },
  { id: 'reviews', label: 'Reviews' },
];

export function Header() {
  const { activeSection, setActiveSection, cart, setIsCartOpen, isAdmin } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleNavigate = (section: NavSection) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const visibleNavItems = isAdmin
    ? [...NAV_ITEMS, { id: 'admin' as NavSection, label: 'Admin' }]
    : NAV_ITEMS;

  return (
    <header className="sticky top-0 z-40 glass-header border-b border-white/75">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Transparent HydroLux Logo */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() => handleNavigate('shop')}
          aria-label="HydroLux Home"
          className="inline-flex items-center shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] rounded-lg bg-transparent p-0 transition-opacity hover:opacity-85"
        >
          <BrandLogo variant="light" className="h-8 sm:h-11 w-auto" />
        </motion.button>

        {/* Zone 2: Concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-4 lg:gap-6" aria-label="Primary">
          {visibleNavItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`relative text-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] rounded px-1 py-1 inline-flex items-center gap-1 ${
                  isActive ? 'text-black font-bold' : 'text-black/75 font-medium hover:text-black'
                }`}
              >
                {item.id === 'admin' && <ShieldCheck className="w-3.5 h-3.5 text-[#0D9488]" />}
                <span>{item.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="header-nav-underline"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full bg-[#0D9488]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Bag + mobile menu toggle */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setIsCartOpen(true)}
            className="glossy-clickable-dark inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 text-[11px] sm:text-xs font-semibold text-white bg-[#0A2342] hover:bg-[#0D9488] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] focus-visible:ring-offset-2"
          >
            <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={1.8} />
            <span className="tabular-nums">Bag ({itemCount})</span>
          </motion.button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden p-1.5 sm:p-2 text-black hover:bg-[#F6FAFC] rounded-lg cursor-pointer glossy-clickable"
          >
            {mobileMenuOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Menu className="w-4 h-4 sm:w-5 sm:h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden border-t border-[#DCE7EE] bg-white/95 backdrop-blur-md px-4 py-3 grid grid-cols-2 gap-1.5"
        >
          {visibleNavItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`text-left py-2 px-3 rounded-lg text-xs transition-colors flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-[#0D9488] text-white font-bold'
                    : 'text-black font-medium bg-[#F6FAFC] hover:bg-[#EDF4F7]'
                }`}
              >
                {item.id === 'admin' && <ShieldCheck className="w-3.5 h-3.5 shrink-0" />}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
