import { ArrowRight, Award, Droplets, Flame, Lightbulb, MapPin, ShieldCheck, Truck, Waves } from 'lucide-react';
import { motion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { SafeImage } from './SafeImage';

const QUALITY_STANDARDS = [
  {
    icon: Flame,
    title: '01. Celsius (°C) Heater Check',
    detail:
      'Every titanium water heater is spot-checked for accurate °C readings and automatic dry-run shutoff.',
  },
  {
    icon: Lightbulb,
    title: '02. White + Blue & WRGB Remote LED',
    detail:
      'Our LED light bars come with 3-mode White + Blue double-color lighting or Built-in Adjustable WRGB with wireless remote and auto day/night sensor.',
  },
  {
    icon: Droplets,
    title: '03. Quiet Room-Ready Pumps',
    detail:
      'Our oxygen air pumps use soft vibration-damping rubber feet so they stay peaceful in bedrooms and offices.',
  },
  {
    icon: Waves,
    title: '04. Seam & Leak Inspection',
    detail:
      'Every extra-clear glass tank has its silicone seams inspected and batch water-tested before protective crating.',
  },
];

const DELIVERY_PROMISES = [
  {
    icon: ShieldCheck,
    heading: '48-Hour Breakage Replacement',
    body: 'If glass ever arrives chipped or cracked during transit, send us a photo within 48 hours and we ship a free replacement.',
  },
  {
    icon: Award,
    heading: 'Real Local Warranty',
    body: 'Every HydroLux tank includes a 3-year no-leak seal guarantee and a 1-year local replacement warranty on LED lights, air pumps, and heaters.',
  },
  {
    icon: Truck,
    heading: 'Safe Nationwide Crating',
    body: 'Double-walled cartons and thick foam corner guards protect every glass tank across Luzon, Visayas, and Mindanao. Orders ₱2,000+ ship free.',
  },
];

export function AboutView() {
  const { setActiveSection, openProductConfigurator, openFocusedInfo } = useStore();

  const goTo = (section: 'shop' | 'guides' | 'faq') => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <main className="bg-[#F6FAFC]/45">
      {/* 1. Split Hero Story */}
      <section className="border-b border-white/60 bg-white/55 backdrop-blur-[3px]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-7 sm:py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-12 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 flex flex-col justify-center"
          >
            <div className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-black">
              About HydroLux · Metro Manila, Philippines
            </div>

            <h1 className="mt-2 sm:mt-3 font-display text-2xl sm:text-4xl font-bold text-black leading-[1.12] tracking-tight [text-wrap:balance]">
              Making clean, healthy fishkeeping easy for every Filipino home.
            </h1>

            <p className="mt-3 sm:mt-5 text-xs sm:text-base text-black/80 leading-relaxed">
              HydroLux started when local fishkeepers got tired of buying bare glass tanks and
              guessing which heater, pump, or light actually matched. We engineered complete
              All-in-One aquariums where the tank, quiet oxygen pump, LED light, and Celsius (°C)
              heater fit together neatly from day one.
            </p>

            <p className="mt-2.5 sm:mt-3.5 text-xs sm:text-sm text-black/75 leading-relaxed">
              Every product is sized in liters and centimeters with realistic Philippine pricing,
              straightforward setup guides, and real replacement warranty support.
            </p>

            <div className="mt-5 sm:mt-7 flex flex-wrap items-center gap-2.5 sm:gap-3.5">
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => goTo('shop')}
                className="glossy-clickable-dark px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 sm:gap-2 whitespace-nowrap"
              >
                <span>Browse Tanks &amp; Gear</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => goTo('guides')}
                className="glossy-clickable px-4 sm:px-5 py-2.5 sm:py-3 rounded-lg bg-white border border-[#DCE7EE] hover:border-[#0D9488] text-black text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                Read Beginner Guides
              </motion.button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <div className="h-full min-h-[200px] sm:min-h-[300px] lg:min-h-[420px] rounded-2xl overflow-hidden border border-[#DCE7EE] bg-[#F6FAFC]">
              <SafeImage
                src="/src/assets/images/blog_aquascape_care_1796992506096.jpg"
                alt="Healthy freshwater aquascape built with HydroLux filtration, oxygen, and lighting"
                fallbackTitle="HydroLux Studio Workshop"
                className="w-full h-full object-cover"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. How Every System Is Checked */}
      <section className="py-10 sm:py-16 lg:py-20 bg-[#0A2342] text-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-6 sm:space-y-10">
          <div className="max-w-2xl">
            <div className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-white/85">
              Our Craft &amp; Testing
            </div>
            <h2 className="mt-1.5 sm:mt-2 font-display text-xl sm:text-3xl font-bold text-white tracking-tight [text-wrap:balance]">
              Built and inspected before it ever reaches your living room.
            </h2>
            <p className="mt-2 sm:mt-3 text-xs sm:text-sm text-white/80 leading-relaxed">
              We keep specifications honest—clear metric dimensions in cm, water capacity in
              liters, and real °C thermal protection.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {QUALITY_STANDARDS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.button
                  key={item.title}
                  type="button"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.34,
                    delay: idx * 0.04,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  onClick={() =>
                    openFocusedInfo({
                      kicker: 'Our Craft & Testing',
                      title: item.title,
                      body: item.detail,
                      actionLabel: 'Browse Tanks & Gear',
                      onAction: () => goTo('shop'),
                    })
                  }
                  className="info-glow-card-dark p-3.5 sm:p-6 rounded-xl bg-[#11325B]/85 border border-white/15 text-left cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-[#0D9488] flex items-center justify-center mb-2.5 sm:mb-4">
                      <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                    </div>
                    <h3 className="font-display text-xs sm:text-base font-bold text-white leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-[11px] sm:text-sm text-white/80 leading-snug sm:leading-relaxed line-clamp-3 sm:line-clamp-none">
                      {item.detail}
                    </p>
                  </div>
                  <span className="mt-2.5 sm:mt-4 text-[10px] sm:text-[11px] font-bold text-[#5EEAD4]">
                    Tap to zoom
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Promises, Local Dispatch Hub & Quick Contact */}
      <section className="py-10 sm:py-16 lg:py-20 bg-white/65 backdrop-blur-[2px]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-8 sm:space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {DELIVERY_PROMISES.map((promise) => {
              const Icon = promise.icon;
              return (
                <button
                  key={promise.heading}
                  type="button"
                  onClick={() =>
                    openFocusedInfo({
                      kicker: 'HydroLux Delivery & Warranty Promise',
                      title: promise.heading,
                      body: promise.body,
                    })
                  }
                  className="info-glow-card p-4 sm:p-6 rounded-2xl bg-[#F6FAFC]/90 border border-[#DCE7EE] text-left cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-[#0A2342] flex items-center justify-center mb-3 sm:mb-4">
                      <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                    </div>
                    <h3 className="font-display text-base sm:text-lg font-bold text-black">
                      {promise.heading}
                    </h3>
                    <p className="mt-1.5 text-xs sm:text-sm text-black/75 leading-relaxed">
                      {promise.body}
                    </p>
                  </div>
                  <span className="mt-3 text-[11px] font-bold text-[#0D9488]">
                    Tap to zoom &amp; read
                  </span>
                </button>
              );
            })}
          </div>

          {/* Dedicated Delivery & Shipping Schedule Information */}
          <div
            id="delivery-info"
            className="rounded-2xl border border-[#DCE7EE] bg-white/95 p-4 sm:p-6 lg:p-8 space-y-4 sm:space-y-6"
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 border-b border-[#EDF4F7] pb-4">
              <div>
                <div className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-black">
                  Delivery Information
                </div>
                <h2 className="mt-1 font-display text-lg sm:text-2xl font-bold text-black">
                  Philippine Shipping Rates, Timelines &amp; Safe Glass Packing
                </h2>
              </div>
              <span className="text-xs font-bold text-black tabular-nums">
                Free Standard Shipping on Orders ₱2,000+
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-5">
              <button
                type="button"
                onClick={() =>
                  openFocusedInfo({
                    kicker: 'Delivery Information · Shipping Rates',
                    title: 'Standard ₱120 (Free ₱2,000+) & Fast Express ₱250',
                    body: 'Standard delivery is ₱120 nationwide and automatically free for orders ₱2,000 or above. Fast Express delivery is ₱250 flat rate for Metro Manila and nearby Luzon.',
                    highlights: [
                      'Cash on Delivery (COD) accepted nationwide.',
                      'Credit and debit cards accepted at checkout.',
                    ],
                  })
                }
                className="info-glow-card p-3.5 sm:p-4 rounded-xl bg-[#F6FAFC] border border-[#DCE7EE] space-y-1 text-left cursor-pointer"
              >
                <div className="text-[11px] font-bold uppercase tracking-wide text-black/70">
                  Shipping Rates
                </div>
                <div className="text-xs sm:text-sm font-bold text-black">
                  Standard: ₱120 (Free ₱2,000+)
                </div>
                <div className="text-xs sm:text-sm font-bold text-black">
                  Fast Express: ₱250 flat rate
                </div>
                <p className="text-[11px] sm:text-xs text-black/75 leading-relaxed pt-0.5">
                  Pay safely via Cash on Delivery (COD) nationwide or Credit / Debit Card.
                </p>
              </button>

              <button
                type="button"
                onClick={() =>
                  openFocusedInfo({
                    kicker: 'Delivery Information · Estimated Arrival',
                    title: 'Philippine Delivery Timelines',
                    body: 'Orders ship from our Quezon City hub after pre-ship inspection and protective crating.',
                    highlights: [
                      'Metro Manila: 1–2 days (Express) or 2–3 days (Standard).',
                      'Provincial Luzon: 2–4 business days.',
                      'Visayas & Mindanao: 4–7 business days.',
                    ],
                  })
                }
                className="info-glow-card p-4 rounded-xl bg-[#F6FAFC] border border-[#DCE7EE] space-y-1.5 text-left cursor-pointer"
              >
                <div className="text-xs font-bold uppercase tracking-wide text-black/70">
                  Estimated Delivery Time
                </div>
                <div className="text-xs text-black leading-relaxed space-y-1 pt-0.5 tabular-nums">
                  <div>
                    <strong>Metro Manila:</strong> 1–2 days (Express) · 2–3 days (Standard)
                  </div>
                  <div>
                    <strong>Provincial Luzon:</strong> 2–4 business days
                  </div>
                  <div>
                    <strong>Visayas &amp; Mindanao:</strong> 4–7 business days
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  openFocusedInfo({
                    kicker: 'Delivery Information · Glass Protection',
                    title: 'Foam-Crated + 48-Hour Breakage Cover',
                    body: 'All glass aquariums ship in double-walled cartons with thick corner foam guards.',
                    detail:
                      'If any tank arrives chipped or cracked during transit, send us a photo within 48 hours of delivery and we ship a free replacement right away.',
                  })
                }
                className="info-glow-card p-4 rounded-xl bg-[#F6FAFC] border border-[#DCE7EE] space-y-1.5 text-left cursor-pointer"
              >
                <div className="text-xs font-bold uppercase tracking-wide text-black/70">
                  Fragile Tank Protection
                </div>
                <div className="text-sm font-bold text-black">
                  Foam-Crated + 48-Hour Breakage Cover
                </div>
                <p className="text-xs text-black/75 leading-relaxed pt-1">
                  All glass aquariums ship in double-walled boxes with thick corner foam. If any
                  tank arrives cracked, send a photo within 48 hours for a free replacement.
                </p>
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-[#DCE7EE] bg-[#F6FAFC] p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-black">
                <MapPin className="w-4 h-4 text-black" />
                <span>HydroLux Showroom &amp; Dispatch Hub</span>
              </div>
              <h2 className="font-display text-2xl font-bold text-black">
                Quezon City Studio · Nationwide Delivery
              </h2>
              <p className="text-sm text-black/75 leading-relaxed max-w-2xl">
                Questions about tank size, custom LED light modes, or keeping your first tropical
                fish healthy? Our local team answers setup and warranty inquiries Monday through
                Saturday, 9:00 AM – 6:00 PM PHT at{' '}
                <strong className="text-black">support@hydrolux.ph</strong>.
              </p>
            </div>

            <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => openProductConfigurator('hydrolux-horizon-aio')}
                className="glossy-clickable-dark px-5 py-2.5 rounded-lg bg-[#0A2342] hover:bg-[#0D9488] text-white text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                Configure a Tank
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => goTo('faq')}
                className="glossy-clickable px-5 py-2.5 rounded-lg bg-white border border-[#DCE7EE] hover:border-[#0D9488] text-black text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                Visit FAQ
              </motion.button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
