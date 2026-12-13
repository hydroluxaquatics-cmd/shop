import { ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { NavSection } from '../types';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  const { isAdmin, setActiveSection, openProductConfigurator } = useStore();

  const go = (section: NavSection) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#06172D] text-white border-t border-white/10">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 sm:py-12 grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8">
        <div className="md:col-span-5">
          <div className="inline-flex items-center">
            <BrandLogo variant="dark" className="h-10 sm:h-14 w-auto" />
          </div>
          <div className="mt-2.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-white/95">
            Engineered Clarity. Living Calm.
          </div>
          <p className="mt-2.5 text-xs sm:text-sm text-white/75 leading-relaxed max-w-sm">
            Complete all-in-one fish tanks that already include clear glass, a quiet oxygen pump,
            LED light, and water heater.
          </p>
        </div>

        <div className="md:col-span-3 space-y-2">
          <div className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-white">
            Product Lineup
          </div>
          <ul className="space-y-1.5 text-xs sm:text-sm text-white/80">
            <li>
              <button
                type="button"
                onClick={() => openProductConfigurator('hydrolux-horizon-aio')}
                className="hover:text-white transition-colors cursor-pointer text-left"
              >
                All-in-One Glass Tank
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => openProductConfigurator('hydrolux-bioscape-bundle')}
                className="hover:text-white transition-colors cursor-pointer text-left"
              >
                All-in-One Tank with Stand
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => openProductConfigurator('solis-led-bar')}
                className="hover:text-white transition-colors cursor-pointer text-left"
              >
                Aquarium LED Light Bar
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => openProductConfigurator('thermocore-heater')}
                className="hover:text-white transition-colors cursor-pointer text-left"
              >
                Digital Aquarium Heater
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => openProductConfigurator('hydrolux-desktop-cube')}
                className="hover:text-white transition-colors cursor-pointer text-left"
              >
                Mini Cube Fish Tank
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => openProductConfigurator('aquapulse-oxygen-pro')}
                className="hover:text-white transition-colors cursor-pointer text-left"
              >
                Quiet Oxygen Air Pump
              </button>
            </li>
          </ul>
        </div>

        <div className="md:col-span-4 space-y-2">
          <div className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-white">
            Explore &amp; Care
          </div>
          <ul className="grid grid-cols-2 gap-1.5 sm:gap-2 text-xs sm:text-sm text-white/80">
            <li>
              <button
                type="button"
                onClick={() => go('about')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                About Us
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => go('guides')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Care Guides
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => go('faq')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Common Questions
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => go('reviews')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Customer Reviews
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => go('orders')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Order Status
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => go('shop')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Shop Catalog
              </button>
            </li>
            {isAdmin && (
              <li>
                <button
                  type="button"
                  onClick={() => go('admin')}
                  className="inline-flex items-center gap-1 text-[#5EEAD4] hover:text-white transition-colors cursor-pointer font-bold"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Admin Panel</span>
                </button>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] sm:text-xs text-white/65 text-center sm:text-left">
          <span onDoubleClick={() => go('admin')} className="select-none">
            © {new Date().getFullYear()} HydroLux. All rights reserved.
          </span>
          <span>3-Year Glass Seal Guarantee · 1-Year Hardware Warranty</span>
        </div>
      </div>
    </footer>
  );
}
