import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types';
import { formatPhp } from '../utils/currency';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { openProductConfigurator } = useStore();
  const minPrice = product.basePrice;
  const maxPrice =
    product.basePrice + Math.max(...product.sizes.map((s) => s.priceDelta), 0);

  return (
    <motion.button
      type="button"
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.985 }}
      onClick={() => openProductConfigurator(product.id)}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.988 }}
      transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
      className="glossy-clickable group text-left flex flex-col bg-white/90 hover:bg-white/80 backdrop-blur-md border border-[#DCE7EE] hover:border-[#0D9488] rounded-xl overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] h-full"
    >
      {/* Responsive image stage sized cleanly for 2-column mobile rows & 3-column desktop */}
      <div className="relative aspect-[4/3] w-full bg-[#F6FAFC] overflow-hidden border-b border-[#DCE7EE]">
        <SafeImage
          src={product.image}
          alt={product.name}
          fallbackTitle={product.name}
          className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
        />
      </div>

      {/* Clean unboxed metadata + pure black typography */}
      <div className="p-3 sm:p-5 flex-1 flex flex-col justify-between gap-2.5 sm:gap-4 relative z-10">
        <div>
          <div className="flex items-center justify-between gap-1.5 text-[10px] sm:text-xs text-black/70 font-medium tracking-wide uppercase">
            <span className="truncate">
              {product.categoryLabel} · {product.sizes.length}
              {product.sizes.length === 1 ? ' Size' : ' Sizes'}
            </span>
            <span className="hidden sm:inline text-black normal-case tracking-normal font-medium shrink-0">
              {product.availability}
            </span>
          </div>

          <h3 className="mt-1 sm:mt-2 font-display text-xs sm:text-[17px] font-bold text-black leading-snug">
            {product.name}
          </h3>

          <p className="mt-1 sm:mt-1.5 text-[11px] sm:text-sm text-black/75 leading-snug sm:leading-relaxed line-clamp-2">
            {product.tagline}
          </p>
        </div>

        <div className="pt-2 sm:pt-3 border-t border-[#EDF4F7] flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-3">
          <div>
            <span className="font-bold text-xs sm:text-[15px] text-black tabular-nums">
              {formatPhp(minPrice)}
              {maxPrice > minPrice ? `–${formatPhp(maxPrice)}` : ''}
            </span>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-3">
            <div className="flex items-center gap-0.5 sm:gap-1" aria-label="Available finishes">
              {product.colors.slice(0, 4).map((c) => (
                <span
                  key={c.id}
                  title={c.name}
                  className="w-2 h-2 sm:w-3 sm:h-3 rounded-full border border-black/25"
                  style={{
                    background: c.secondaryHex
                      ? `linear-gradient(135deg, ${c.hex} 50%, ${c.secondaryHex} 50%)`
                      : c.hex,
                  }}
                />
              ))}
            </div>

            <span className="inline-flex items-center gap-0.5 text-[10px] sm:text-xs font-bold text-black group-hover:translate-x-0.5 transition-transform duration-200 whitespace-nowrap">
              <span className="sm:hidden">Configure</span>
              <span className="hidden sm:inline">
                {product.category === 'lighting' ? 'Pick Size & Light' : 'Pick Size & Finish'}
              </span>
              <ArrowUpRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-black" />
            </span>
          </div>
        </div>
      </div>
    </motion.button>
  );
}
