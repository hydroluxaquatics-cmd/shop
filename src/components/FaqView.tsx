import { useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FAQ_ITEMS } from '../data/content';
import { useStore } from '../context/StoreContext';
import { FaqItem } from '../types';

const FAQ_CATEGORIES: ('All' | FaqItem['category'])[] = [
  'All',
  'All-in-One Kits',
  'Fish Care',
  'Shipping & Warranty',
  'Sizing & Finishes',
];

export function FaqView() {
  const { openFocusedInfo } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<'All' | FaqItem['category']>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredFaqs = FAQ_ITEMS.filter((item) => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch =
      !normalizedQuery ||
      item.question.toLowerCase().includes(normalizedQuery) ||
      item.answer.toLowerCase().includes(normalizedQuery);
    return matchesCategory && matchesSearch;
  });

  return (
    <main className="py-7 sm:py-12 lg:py-16 bg-[#F6FAFC]/50 min-h-[75vh]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-5 sm:space-y-8">
        <div>
          <div className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-black">
            Frequently Asked Questions
          </div>
          <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-black tracking-tight">
            Answers on tank sizing, hardware &amp; beginner care
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-black/75">
            Everything you need to know before choosing your All-in-One system or setting up your
            first aquatic habitat.
          </p>
        </div>

        {/* Search + Category Filter */}
        <div className="space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-black/50 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search questions (e.g., oxygen, heater, shipping, tank size)..."
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm text-black bg-white border border-[#DCE7EE] rounded-lg focus:outline-none focus:border-[#0D9488]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-[#DCE7EE] rounded-lg">
            {FAQ_CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`relative px-3 py-1.5 text-xs font-bold rounded-md transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected ? 'text-white' : 'text-black hover:bg-[#F6FAFC]'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="faq-category-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-md bg-[#0A2342] z-0"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Accordion List */}
        <div className="space-y-3">
          {filteredFaqs.length === 0 ? (
            <div className="p-8 bg-white border border-[#DCE7EE] rounded-2xl text-center text-sm text-black/75">
              No matching questions found. Try clearing your search filter.
            </div>
          ) : (
            filteredFaqs.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <div
                  key={faq.id}
                  className={`info-glow-card bg-white border rounded-xl overflow-hidden transition-colors ${
                    isOpen ? 'border-[#0D9488]/65' : 'border-[#DCE7EE]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : faq.id)}
                    aria-expanded={isOpen}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer bg-white transition-colors"
                  >
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wide text-black/70">
                        {faq.category}
                      </div>
                      <div className="mt-0.5 font-display text-base font-bold text-black">
                        {faq.question}
                      </div>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-black shrink-0 transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="faq-answer"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden border-t border-[#EDF4F7]"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            openFocusedInfo({
                              kicker: `Common Question · ${faq.category}`,
                              title: faq.question,
                              body: faq.answer,
                            })
                          }
                          className="w-full text-left px-6 pb-5 pt-3 text-sm text-black/80 leading-relaxed hover:bg-[#F6FAFC]/70 transition-colors cursor-pointer"
                        >
                          <p>{faq.answer}</p>
                          <span className="mt-2 inline-block text-[11px] font-bold text-[#0D9488]">
                            Click answer to zoom &amp; read clearly
                          </span>
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })
          )}
        </div>
      </div>
    </main>
  );
}
