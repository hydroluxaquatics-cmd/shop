import { useState } from 'react';
import { ArrowRight, Droplets, Flame, Lightbulb, MessageSquarePlus, Star, Waves } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { PRODUCTS } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { ProductCategory } from '../types';
import { formatPhp } from '../utils/currency';
import { ProductCard } from './ProductCard';
import { SafeImage } from './SafeImage';

const CATEGORIES: { id: ProductCategory; label: string }[] = [
  { id: 'all', label: 'All Products' },
  { id: 'all-in-one', label: 'All-in-One Tanks' },
  { id: 'lighting', label: 'LED Lighting' },
  { id: 'oxygen', label: 'Oxygen Systems' },
  { id: 'heating', label: 'Titanium Heaters' },
];

const ANATOMY_PILLARS = [
  {
    icon: Waves,
    title: '01. Clear Glass Tank',
    detail:
      'Extra-clear frameless glass with a hidden back filter section and soft bottom foam mat.',
  },
  {
    icon: Lightbulb,
    title: '02. Day & Night LED Light',
    detail:
      'Bright 6500K LED bar with preset sunrise-to-night timer for colorful fish and healthy live plants.',
  },
  {
    icon: Droplets,
    title: '03. Quiet Oxygen Air Pump',
    detail:
      'Low-noise air pump with fine-bubble airstone so your fish always get plenty of fresh oxygen.',
  },
  {
    icon: Flame,
    title: '04. Safe Digital °C Heater',
    detail:
      'Armored titanium heater with an outside Celsius screen and auto shutoff for steady warmth.',
  },
];

export function ShopView() {
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('all');
  const { openProductConfigurator, setActiveSection, reviews, openFocusedInfo } = useStore();

  const filteredProducts =
    selectedCategory === 'all'
      ? PRODUCTS
      : PRODUCTS.filter((p) => p.category === selectedCategory);

  const miniCubePrice = PRODUCTS.find((p) => p.id === 'hydrolux-desktop-cube')?.basePrice ?? 890;
  const featuredReviews = reviews.slice(0, 2);
  const averageRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : null;

  return (
    <main>
      {/* 1. Storefront Split-Screen Hero */}
      <section className="border-b border-white/50 bg-white/35 backdrop-blur-[2px]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-7 sm:py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-12 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 flex flex-col justify-center"
          >
            <div className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-black">
              HydroLux · Engineered Clarity. Living Calm.
            </div>

            <h1 className="mt-2 sm:mt-3 font-display text-2xl sm:text-4xl lg:text-[3.15rem] font-bold text-black leading-[1.12] tracking-tight [text-wrap:balance]">
              Complete all-in-one fish tanks ready for healthy fish.
            </h1>

            <p className="mt-3 sm:mt-5 text-xs sm:text-base text-black/80 leading-relaxed max-w-xl">
              Every HydroLux All-in-One tank includes clear glass, a quiet oxygen air pump, a
              bright LED light, and a safe Celsius titanium heater. Pick your size, finish, and
              extras.
            </p>

            <div className="mt-4 sm:mt-6 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-sm text-black/80">
              <span>
                Mini Cubes from{' '}
                <strong className="text-black font-bold tabular-nums">
                  {formatPhp(miniCubePrice)}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>Optional RGB LED Light</span>
              <span aria-hidden="true">·</span>
              <span>1-Year Hardware Warranty</span>
            </div>

            <div className="mt-5 sm:mt-8 flex flex-wrap items-center gap-2.5 sm:gap-3.5">
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 360, damping: 25 }}
                onClick={() => openProductConfigurator('hydrolux-horizon-aio')}
                className="glossy-clickable-dark px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs sm:text-sm font-bold transition-colors duration-200 cursor-pointer inline-flex items-center gap-1.5 sm:gap-2 whitespace-nowrap"
              >
                <span>Build Your Tank</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
              </motion.button>

              <motion.a
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 360, damping: 25 }}
                href="#catalog"
                className="glossy-clickable px-4 sm:px-5 py-2.5 sm:py-3 rounded-lg bg-white border border-[#DCE7EE] hover:border-[#0D9488] text-black text-xs sm:text-sm font-bold transition-colors duration-200 whitespace-nowrap"
              >
                See All Products
              </motion.a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <div className="h-full min-h-[200px] sm:min-h-[320px] lg:min-h-[420px] rounded-2xl overflow-hidden border border-[#DCE7EE] bg-[#F6FAFC]">
              <SafeImage
                src="/src/assets/images/hero_aquarium_studio_1796992505141.jpg"
                alt="HydroLux Horizon All-in-One Aquarium on deep navy cabinet in modern sunlit room"
                fallbackTitle="HydroLux Horizon All-in-One Aquarium"
                className="w-full h-full object-cover"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Columns & Rows Product Catalog */}
      <section
        id="catalog"
        className="relative py-8 sm:py-14 lg:py-18 bg-gradient-to-b from-[#EDF4F7]/50 via-[#F6FAFC]/45 to-[#E6F4F4]/50 backdrop-blur-[2px]"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-5 sm:mb-9">
            <div>
              <div className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-black">
                Our Products
              </div>
              <h2 className="mt-1 sm:mt-2 font-display text-xl sm:text-3xl font-bold text-black tracking-tight">
                Click any item to pick its size, finish &amp; extras
              </h2>
            </div>

            {/* Compact Responsive Filter Tabs */}
            <div
              className="flex flex-wrap items-center gap-1 p-1 bg-white/90 border border-[#DCE7EE] rounded-lg"
              role="tablist"
              aria-label="Product categories"
            >
              {CATEGORIES.map((cat) => {
                const isActive = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`relative px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold rounded-md transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive ? 'text-white' : 'text-black hover:bg-[#F6FAFC]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="shop-category-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-md bg-[#0A2342] z-0"
                      />
                    )}
                    <span className="relative z-10">{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2 Columns x 3 Rows on Mobile/Tablet · 3 Columns x 2 Rows on Desktop */}
          <motion.div
            layout
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5 lg:gap-7"
          >
            <AnimatePresence mode="popLayout">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* 3. Deep Navy All-in-One Anatomy & Customer Reviews */}
      <section className="py-10 sm:py-16 lg:py-20 bg-[#0A2342] text-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-10 sm:space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-end">
            <div className="lg:col-span-7">
              <div className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-white/85">
                4-in-1 Complete Package
              </div>
              <h2 className="mt-1.5 sm:mt-2 font-display text-xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
                Everything your fish need in one neat box.
              </h2>
            </div>
            <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-2.5 sm:gap-3">
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  setActiveSection('about');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="glossy-clickable-dark inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-lg bg-[#11325B] border border-white/25 text-xs sm:text-sm font-bold text-white transition-colors cursor-pointer"
              >
                <span>About HydroLux</span>
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  setActiveSection('guides');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="glossy-clickable-dark inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-lg bg-[#0D9488] text-xs sm:text-sm font-bold text-white transition-colors cursor-pointer"
              >
                <span>Beginner Setup Guides</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
              </motion.button>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {ANATOMY_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <button
                  key={pillar.title}
                  type="button"
                  onClick={() =>
                    openFocusedInfo({
                      kicker: '4-in-1 Complete Package',
                      title: pillar.title,
                      body: pillar.detail,
                      highlights: [
                        'Included and size-matched inside every HydroLux All-in-One tank.',
                        'Pre-ship quality checked before dispatch from Quezon City.',
                      ],
                      actionLabel: 'Configure All-in-One Tank',
                      onAction: () => openProductConfigurator('hydrolux-horizon-aio'),
                    })
                  }
                  className="info-glow-card-dark p-3.5 sm:p-6 rounded-xl bg-[#11325B]/85 border border-white/15 text-left cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-[#0D9488] flex items-center justify-center mb-2.5 sm:mb-4">
                      <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                    </div>
                    <h3 className="font-display text-xs sm:text-base font-bold text-white leading-snug">
                      {pillar.title}
                    </h3>
                    <p className="mt-1.5 sm:mt-2 text-[11px] sm:text-sm text-white/80 leading-snug sm:leading-relaxed line-clamp-3 sm:line-clamp-none">
                      {pillar.detail}
                    </p>
                  </div>
                  <span className="mt-2.5 sm:mt-4 text-[10px] sm:text-[11px] font-bold text-[#5EEAD4]">
                    Tap to zoom
                  </span>
                </button>
              );
            })}
          </div>

          {/* Adjacent Customer Reviews Strip */}
          <div className="pt-8 sm:pt-10 border-t border-white/15">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-5 sm:mb-6">
              <div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                  Customer Ratings &amp; Reviews
                </h3>
                <p className="text-xs sm:text-sm text-white/80 mt-1">
                  {averageRating
                    ? `${averageRating} / 5.0 average rating across ${reviews.length} verified HydroLux owners`
                    : 'Not yet rated — Be the first HydroLux owner to share your aquarium setup'}
                </p>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  setActiveSection('reviews');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="glossy-clickable-dark self-start sm:self-auto px-3.5 py-2 rounded-lg bg-[#0D9488] border border-white/25 text-xs font-bold text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                {reviews.length === 0 ? 'Leave a Review' : `View All ${reviews.length} Reviews`}
              </motion.button>
            </div>

            {reviews.length === 0 ? (
              <div className="p-4 sm:p-8 rounded-xl bg-[#11325B]/65 border border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-[#0D9488] flex items-center justify-center shrink-0">
                    <MessageSquarePlus className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                  </div>
                  <div>
                    <div className="font-display text-sm sm:text-base font-bold text-white">
                      No customer reviews yet
                    </div>
                    <p className="text-xs sm:text-sm text-white/80 mt-0.5">
                      Ratings will appear here as soon as our first customers review their tanks and
                      hardware.
                    </p>
                  </div>
                </div>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    setActiveSection('reviews');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="glossy-clickable-dark px-4 py-2 rounded-lg bg-[#0D9488] text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Write First Review
                </motion.button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                {featuredReviews.map((review) => (
                  <button
                    key={review.id}
                    type="button"
                    onClick={() =>
                      openFocusedInfo({
                        kicker: `${review.productName} · ${review.variantSummary}`,
                        title: review.title,
                        body: review.comment,
                        detail: `Rated ${review.rating}/5 by ${review.author} (${review.location}) · Verified Owner`,
                      })
                    }
                    className="info-glow-card-dark p-4 sm:p-6 rounded-xl bg-[#11325B]/65 border border-white/15 text-left cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div
                        className="flex items-center gap-1 text-white"
                        aria-label={`${review.rating} out of 5 stars`}
                      >
                        {Array.from({ length: review.rating }).map((_, idx) => (
                          <Star key={idx} className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current" />
                        ))}
                      </div>
                      <span className="text-[11px] sm:text-xs text-white/75 truncate">
                        {review.variantSummary}
                      </span>
                    </div>
                    <h4 className="mt-2.5 font-display text-sm sm:text-base font-bold text-white">
                      {review.title}
                    </h4>
                    <p className="mt-1.5 text-xs sm:text-sm text-white/80 leading-relaxed">
                      {review.comment}
                    </p>
                    <div className="mt-3 text-[11px] sm:text-xs text-white/75">
                      {review.author} · {review.location} · Verified Owner
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
