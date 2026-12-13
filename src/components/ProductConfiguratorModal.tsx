import { useEffect, useState } from 'react';
import {
  Check,
  Droplets,
  Flame,
  Lightbulb,
  Minus,
  Plus,
  Radio,
  ShieldCheck,
  Sun,
  Waves,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { PRODUCTS } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { IncludedComponentSpec, ProductColorOption } from '../types';
import { formatPhp } from '../utils/currency';

function PillarIcon({ pillar }: { pillar: IncludedComponentSpec['pillar'] }) {
  switch (pillar) {
    case 'Aquarium':
      return <Waves className="w-4 h-4 text-white" />;
    case 'Oxygen':
      return <Droplets className="w-4 h-4 text-white" />;
    case 'Lighting':
      return <Lightbulb className="w-4 h-4 text-white" />;
    case 'Heating':
      return <Flame className="w-4 h-4 text-white" />;
  }
}

export function ProductConfiguratorModal() {
  const { selectedProductId, closeProductConfigurator, addToCart, openFocusedInfo } = useStore();
  const product = PRODUCTS.find((p) => p.id === selectedProductId) || null;

  const isLedProduct = product?.category === 'lighting';

  const STANDARD_LED_COLOR_IDS = new Set(['white-blue-dual', 'daylight-white', 'ocean-blue']);

  const [selectedSizeId, setSelectedSizeId] = useState<string>('');
  const [selectedColorId, setSelectedColorId] = useState<string>('');
  const [hasBuiltInRgb, setHasBuiltInRgb] = useState<boolean>(false);
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [quantity, setQuantity] = useState<number>(1);

  const RGB_UPGRADE_PRICE = 280;

  useEffect(() => {
    if (product) {
      setSelectedSizeId(product.sizes[0]?.id || '');
      const defaultLedColor =
        product.category === 'lighting'
          ? product.colors.find((c) => c.id === 'white-blue-dual') || product.colors[0]
          : product.colors[0];
      setSelectedColorId(defaultLedColor?.id || '');
      setHasBuiltInRgb(false);
      setSelectedAddonIds([]);
      setQuantity(1);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeProductConfigurator();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, closeProductConfigurator]);

  const activeSize = product
    ? product.sizes.find((s) => s.id === selectedSizeId) || product.sizes[0]
    : null;

  const curatedSwatches: ProductColorOption[] = product ? product.colors : [];
  const visibleSwatches: ProductColorOption[] =
    isLedProduct && !hasBuiltInRgb
      ? curatedSwatches.filter((c) => STANDARD_LED_COLOR_IDS.has(c.id))
      : curatedSwatches;

  const matchedSwatch =
    curatedSwatches.find((c) => c.id === selectedColorId) || curatedSwatches[0];
  const activeColor: ProductColorOption | null = product ? matchedSwatch : null;

  const activeAddons = product
    ? product.addons.filter((a) => selectedAddonIds.includes(a.id))
    : [];

  const activeImageSrc = activeSize?.image || product?.image || '';
  const rgbUpgradeCost = isLedProduct && hasBuiltInRgb ? RGB_UPGRADE_PRICE : 0;
  const addonsTotal = activeAddons.reduce((sum, a) => sum + a.price, 0);
  const unitPrice =
    product && activeSize
      ? product.basePrice + activeSize.priceDelta + rgbUpgradeCost + addonsTotal
      : 0;
  const lineTotal = unitPrice * quantity;

  const toggleAddon = (id: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSelectLedMode = (enableRgb: boolean) => {
    if (!isLedProduct) return;
    setHasBuiltInRgb(enableRgb);
    if (!enableRgb) {
      const targetStd =
        curatedSwatches.find(
          (c) => c.id === selectedColorId && STANDARD_LED_COLOR_IDS.has(c.id),
        ) ||
        curatedSwatches.find((c) => c.id === 'white-blue-dual') ||
        curatedSwatches[0];
      if (targetStd) {
        setSelectedColorId(targetStd.id);
      }
    } else if (STANDARD_LED_COLOR_IDS.has(selectedColorId)) {
      const dualTealPreset =
        curatedSwatches.find((c) => c.id === 'aquatic-teal-blue') || curatedSwatches[0];
      if (dualTealPreset) {
        setSelectedColorId(dualTealPreset.id);
      }
    }
  };

  const handleSelectSwatch = (swatch: ProductColorOption) => {
    setSelectedColorId(swatch.id);
  };

  const handleAdd = () => {
    if (!product || !activeSize || !activeColor) return;
    const addonKey = activeAddons
      .map((a) => a.id)
      .sort()
      .join(',');
    const rgbModeKey = isLedProduct ? (hasBuiltInRgb ? 'wrgb-remote-sensor' : 'dual-std') : 'std';
    const compiledAddons = [
      ...(isLedProduct && hasBuiltInRgb
        ? [`Built-in Adjustable WRGB + Remote & Sensor (+₱${RGB_UPGRADE_PRICE})`]
        : []),
      ...activeAddons.map((a) => a.name),
    ];

    const itemColorName = isLedProduct
      ? hasBuiltInRgb
        ? 'Built-in Adjustable WRGB (Remote & Sensor)'
        : '3-Mode White + Blue (Double Color)'
      : activeColor.name;
    const itemColorHex = isLedProduct
      ? hasBuiltInRgb
        ? '#0D9488'
        : '#F8FAFC'
      : activeColor.hex;
    const itemSecondaryHex = isLedProduct ? '#2563EB' : activeColor.secondaryHex;

    addToCart({
      cartKey: `${product.id}::${activeSize.id}::${rgbModeKey}::${isLedProduct ? rgbModeKey : activeColor.id}::${addonKey}`,
      productId: product.id,
      name: product.name,
      image: activeImageSrc,
      categoryLabel: product.categoryLabel,
      sizeLabel: activeSize.label,
      colorName: itemColorName,
      colorHex: itemColorHex,
      ...(itemSecondaryHex ? { colorSecondaryHex: itemSecondaryHex } : {}),
      addons: compiledAddons,
      unitPrice,
      quantity,
    });
  };

  const isTankProduct = product?.category === 'all-in-one';
  const frameRimHex = isTankProduct ? activeColor?.hex || '#0A2342' : '#0A2342';

  return (
    <AnimatePresence>
      {product && activeSize && activeColor && (
        <motion.div
          key="configurator-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-6 bg-[#06172D]/55 backdrop-blur-xs overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="configurator-title"
          onClick={closeProductConfigurator}
        >
          <motion.div
            key="configurator-dialog"
            initial={{ opacity: 0, scale: 0.985, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.988, y: 6 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="glass-modal relative w-full max-w-5xl rounded-2xl border border-white/80 overflow-hidden my-auto max-h-[94vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Top Bar */}
            <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-[#DCE7EE] flex items-center justify-between gap-3 bg-white/80 backdrop-blur-md shrink-0">
              <div className="text-[11px] sm:text-xs font-medium text-black/70 tracking-wide uppercase">
                {product.categoryLabel} · Code {product.sku}
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={closeProductConfigurator}
                aria-label="Close product window"
                className="glossy-clickable p-1.5 sm:p-2 rounded-lg text-black hover:bg-[#F6FAFC] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </motion.button>
            </div>

            {/* Scrollable 2-Column Contiguous Layout */}
            <div className="overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
              {/* Left Column: Realistic Framed Product Stage & Included Parts */}
              <div className="lg:col-span-6 p-4 sm:p-6 lg:p-8 bg-[#F6FAFC] border-b lg:border-b-0 lg:border-r border-[#DCE7EE] space-y-4 sm:space-y-6">
                <div className="rounded-xl border border-[#DCE7EE] bg-white p-4 sm:p-5 space-y-3">
                  {/* Capacity & Dimensions Header */}
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#0A2342] text-white font-bold tabular-nums">
                      {activeSize.capacity}
                    </span>
                    <span className="font-mono text-black/70 tabular-nums">
                      Size: {activeSize.dimensions}
                    </span>
                  </div>

                  {/* Stable Fixed-Size Studio Showcase */}
                  <div className="w-full rounded-xl border border-[#DCE7EE] bg-white p-3">
                    {isTankProduct ? (
                      <div className="w-full flex flex-col items-center">
                        {/* Realistic 3D Beveled Tank Frame Trim */}
                        <div
                          className="relative w-full rounded-t-lg pt-[7px] px-[7px] pb-0 transition-colors duration-300 shadow-md"
                          style={{
                            backgroundColor: frameRimHex,
                            backgroundImage:
                              'linear-gradient(135deg, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0.06) 35%, rgba(0,0,0,0.25) 100%)',
                            boxShadow:
                              'inset 0 1px 0 rgba(255,255,255,0.45), 0 6px 16px rgba(10,35,66,0.12)',
                          }}
                        >
                          <div className="relative aspect-[4/3] w-full rounded-t-sm overflow-hidden bg-white shadow-[inset_0_2px_6px_rgba(0,0,0,0.18)] border border-black/15">
                            <AnimatePresence mode="wait">
                              <motion.img
                                key={`${product.id}-${activeSize.id}`}
                                src={activeImageSrc}
                                alt={`${product.name} — ${activeSize.label}`}
                                referrerPolicy="no-referrer"
                                initial={{ opacity: 0.35, scale: 0.985 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0.35, scale: 0.99 }}
                                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                                className="w-full h-full object-contain bg-white block"
                              />
                            </AnimatePresence>
                            {/* Subtle beveled low-iron glass corner catchlight */}
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/25 via-transparent to-transparent"
                            />
                          </div>
                        </div>

                        {/* Realistic 3D-Shaded Bottom Frame Plinth */}
                        <div
                          className="w-full h-4 rounded-b-md border-t border-white/40 transition-colors duration-300 shadow-[0_6px_14px_rgba(0,0,0,0.14)]"
                          style={{
                            backgroundColor: frameRimHex,
                            backgroundImage:
                              'linear-gradient(180deg, rgba(255,255,255,0.26) 0%, rgba(0,0,0,0.04) 45%, rgba(0,0,0,0.28) 100%)',
                          }}
                        />
                      </div>
                    ) : (
                      <div className="w-full space-y-2.5">
                        <div className="relative aspect-[4/3] w-full rounded-lg overflow-hidden bg-[#F6FAFC] border border-[#DCE7EE]">
                          <AnimatePresence mode="wait">
                            <motion.img
                              key={`${product.id}-${activeSize.id}`}
                              src={activeImageSrc}
                              alt={`${product.name} — ${activeSize.label}`}
                              referrerPolicy="no-referrer"
                              initial={{ opacity: 0.35, scale: 0.985 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0.35, scale: 0.99 }}
                              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                              className="w-full h-full object-contain bg-white block"
                            />
                          </AnimatePresence>

                          {/* Realistic Live Single / Double-Color LED Beam Preview (Exclusive to LED Light Bar) */}
                          {isLedProduct && (
                            <>
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-x-6 top-3 h-1.5 rounded-full transition-all duration-300"
                                style={{
                                  background: activeColor.secondaryHex
                                    ? `linear-gradient(90deg, ${activeColor.hex} 0%, ${activeColor.hex} 42%, ${activeColor.secondaryHex} 58%, ${activeColor.secondaryHex} 100%)`
                                    : activeColor.hex,
                                  boxShadow: activeColor.secondaryHex
                                    ? `0 4px 18px 3px ${activeColor.secondaryHex}88, -16px 4px 16px 2px ${activeColor.hex}77`
                                    : `0 4px 18px 3px ${activeColor.hex}99`,
                                }}
                              />
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 transition-all duration-300"
                                style={{
                                  background: activeColor.secondaryHex
                                    ? `radial-gradient(ellipse at 32% 85%, ${activeColor.hex}44 0%, transparent 64%), radial-gradient(ellipse at 68% 85%, ${activeColor.secondaryHex}4A 0%, transparent 68%)`
                                    : `radial-gradient(ellipse at 50% 85%, ${activeColor.hex}52 0%, ${activeColor.hex}20 44%, transparent 78%)`,
                                  mixBlendMode: 'multiply',
                                }}
                              />
                            </>
                          )}
                        </div>

                        {/* Clean Hardware Casing / Output Strip (No fake tank cabinet around pumps or heaters) */}
                        <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#F6FAFC] border border-[#DCE7EE] text-xs">
                          <span className="inline-flex items-center gap-2 font-medium text-black">
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-black/25 shrink-0 transition-colors duration-200"
                              style={{
                                background: activeColor.secondaryHex
                                  ? `linear-gradient(135deg, ${activeColor.hex} 50%, ${activeColor.secondaryHex} 50%)`
                                  : activeColor.hex,
                              }}
                            />
                            <span>
                              {isLedProduct
                                ? hasBuiltInRgb
                                  ? `Remote Preview · ${activeColor.name}`
                                  : `3-Mode Preview · ${activeColor.name}`
                                : `Casing Finish: ${activeColor.name}`}
                            </span>
                          </span>
                          <span className="font-mono text-[11px] text-black/70 tabular-nums">
                            {isLedProduct
                              ? hasBuiltInRgb
                                ? `+₱${RGB_UPGRADE_PRICE} Remote`
                                : 'Included'
                              : activeSize.dimensions}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Relative Size Indicator Bar (Compositor-Only scaleX) */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-[11px] text-black/75">
                      <span>
                        Selected: <strong className="text-black">{activeSize.label}</strong>
                      </span>
                      <span className="font-mono tabular-nums text-black">
                        {isLedProduct && hasBuiltInRgb
                          ? `${activeSize.powerSpec} · WRGB + Sensor`
                          : activeSize.powerSpec}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#DCE7EE] overflow-hidden">
                      <motion.div
                        className="h-full w-full bg-[#0D9488] rounded-full origin-left"
                        initial={false}
                        animate={{ scaleX: activeSize.visualScale }}
                        transition={{ type: 'spring', stiffness: 280, damping: 28 }}
                      />
                    </div>
                  </div>
                </div>

                {(isTankProduct || isLedProduct) && (
                  <div className="flex items-center justify-between text-xs text-black/75 px-1">
                    <span className="inline-flex items-center gap-2">
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/25 shrink-0 transition-colors duration-200"
                        style={{
                          background: activeColor.secondaryHex
                            ? `linear-gradient(135deg, ${activeColor.hex} 50%, ${activeColor.secondaryHex} 50%)`
                            : activeColor.hex,
                        }}
                      />
                      <span>
                        {isLedProduct ? 'LED Preview:' : 'Tank Frame / Stand Finish:'}{' '}
                        <strong className="text-black">
                          {isLedProduct
                            ? hasBuiltInRgb
                              ? 'Built-in Adjustable WRGB (Remote & Sensor)'
                              : '3-Mode White + Blue (Double Color)'
                            : activeColor.name}
                        </strong>
                      </span>
                    </span>
                  </div>
                )}

                <div>
                  <h4 className="font-display text-sm font-bold text-black mb-3">
                    What&apos;s Included in the Box
                  </h4>
                  <div className="space-y-2.5">
                    {product.includedComponents.map((comp) => (
                      <button
                        key={comp.title}
                        type="button"
                        onClick={() =>
                          openFocusedInfo({
                            kicker: `${product.name} · ${comp.pillar}`,
                            title: comp.title,
                            body: comp.detail,
                            detail: `Included with ${activeSize.label} (${activeSize.powerSpec}).`,
                          })
                        }
                        className="info-glow-card w-full p-3.5 bg-white border border-[#DCE7EE] rounded-lg flex items-start gap-3 text-left cursor-pointer"
                      >
                        <div className="mt-0.5 shrink-0 w-7 h-7 rounded-md bg-[#0D9488] flex items-center justify-center">
                          <PillarIcon pillar={comp.pillar} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-black">{comp.pillar}</span>
                            <span className="text-[11px] font-medium text-[#0D9488]">
                              Click to zoom
                            </span>
                          </div>
                          <div className="text-sm font-bold text-black">{comp.title}</div>
                          <p className="text-xs text-black/75 leading-relaxed mt-0.5">
                            {comp.detail}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Clear Easy Customization Options */}
              <div className="lg:col-span-6 p-4 sm:p-6 lg:p-8 flex flex-col justify-between gap-5 bg-white">
                <div className="space-y-5">
                  <div>
                    <h2
                      id="configurator-title"
                      className="font-display text-lg sm:text-2xl font-bold text-black leading-tight"
                    >
                      {product.name}
                    </h2>
                    <div className="mt-1.5 flex items-baseline gap-2.5">
                      <motion.span
                        key={unitPrice}
                        initial={{ opacity: 0.5, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="text-xl sm:text-2xl font-bold text-black tabular-nums"
                      >
                        {formatPhp(unitPrice)}
                      </motion.span>
                      <span className="text-[11px] sm:text-xs text-black/70 font-medium">
                        {product.availability}
                      </span>
                    </div>
                    <p className="mt-2 text-xs sm:text-sm text-black/75 leading-relaxed">
                      {product.description}
                    </p>
                  </div>

                  {/* 1. Size Selector */}
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-xs font-bold uppercase tracking-wide text-black">
                        1. Pick Size
                      </span>
                      <span className="font-mono text-xs text-black/70 tabular-nums">
                        {activeSize.dimensions}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {product.sizes.map((size) => {
                        const isSelected = size.id === activeSize.id;
                        return (
                          <motion.button
                            key={size.id}
                            type="button"
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.975 }}
                            transition={{ type: 'spring', stiffness: 400, damping: 26 }}
                            onClick={() => setSelectedSizeId(size.id)}
                            className={`p-3 rounded-lg border text-left transition-colors duration-200 cursor-pointer ${
                              isSelected
                                ? 'glossy-clickable-dark border-[#0A2342] bg-[#0A2342] text-white'
                                : 'glossy-clickable border-[#DCE7EE] bg-white text-black hover:border-[#0D9488]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`text-sm font-bold ${
                                  isSelected ? 'text-white' : 'text-black'
                                }`}
                              >
                                {size.label}
                              </span>
                              <span
                                className={`text-xs font-bold tabular-nums shrink-0 ${
                                  isSelected ? 'text-white/90' : 'text-black'
                                }`}
                              >
                                {size.priceDelta === 0
                                  ? 'Base Price'
                                  : `+${formatPhp(size.priceDelta)}`}
                              </span>
                            </div>
                            <div
                              className={`mt-1 text-xs font-mono tabular-nums ${
                                isSelected ? 'text-white/80' : 'text-black/70'
                              }`}
                            >
                              {size.dimensions}
                            </div>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 2. Curated Factory Finishes (or LED Package: Standard 3-Mode vs Built-in Adjustable WRGB + Remote & Sensor) */}
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-xs font-bold uppercase tracking-wide text-black">
                        {isLedProduct
                          ? '2. Choose LED System & Controller'
                          : '2. Pick Frame / Casing Finish'}
                      </span>
                      <span className="text-xs font-medium text-black/75">
                        {isLedProduct
                          ? hasBuiltInRgb
                            ? 'WRGB + Remote & Sensor'
                            : '3-Mode White + Blue'
                          : activeColor.name}
                      </span>
                    </div>

                    {isLedProduct && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-3">
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.975 }}
                          onClick={() => handleSelectLedMode(false)}
                          className={`p-3 rounded-lg border text-left transition-colors duration-200 cursor-pointer ${
                            !hasBuiltInRgb
                              ? 'glossy-clickable-dark border-[#0A2342] bg-[#0A2342] text-white'
                              : 'glossy-clickable border-[#DCE7EE] bg-white text-black hover:border-[#0D9488]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`text-xs font-bold ${
                                !hasBuiltInRgb ? 'text-white' : 'text-black'
                              }`}
                            >
                              Standard White + Blue (3-Mode)
                            </span>
                            <span
                              className={`text-xs font-bold tabular-nums ${
                                !hasBuiltInRgb ? 'text-white/90' : 'text-black'
                              }`}
                            >
                              Included
                            </span>
                          </div>
                          <div
                            className={`mt-1 text-[11px] ${
                              !hasBuiltInRgb ? 'text-white/80' : 'text-black/70'
                            }`}
                          >
                            Inline 3-mode switch: White + Blue double, White, or Blue
                          </div>
                        </motion.button>

                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.975 }}
                          onClick={() => handleSelectLedMode(true)}
                          className={`p-3 rounded-lg border text-left transition-colors duration-200 cursor-pointer ${
                            hasBuiltInRgb
                              ? 'glossy-clickable-dark border-[#0D9488] bg-[#0D9488] text-white'
                              : 'glossy-clickable border-[#DCE7EE] bg-white text-black hover:border-[#0D9488]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`text-xs font-bold ${
                                hasBuiltInRgb ? 'text-white' : 'text-black'
                              }`}
                            >
                              Built-in Adjustable WRGB
                            </span>
                            <span
                              className={`text-xs font-bold tabular-nums ${
                                hasBuiltInRgb ? 'text-white' : 'text-black'
                              }`}
                            >
                              +{formatPhp(RGB_UPGRADE_PRICE)}
                            </span>
                          </div>
                          <div
                            className={`mt-1 text-[11px] ${
                              hasBuiltInRgb ? 'text-white/90' : 'text-black/70'
                            }`}
                          >
                            Includes 24-key wireless remote &amp; auto day/night sensor
                          </div>
                        </motion.button>
                      </div>
                    )}

                    {/* Included Remote & Auto Day/Night Sensor Hardware Card when Built-in Adjustable WRGB is chosen */}
                    {isLedProduct && hasBuiltInRgb && (
                      <div className="mb-3 p-3.5 rounded-xl bg-[#F0FDFA] border border-[#0D9488]/30 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div className="flex items-start gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-[#0D9488] text-white flex items-center justify-center shrink-0">
                            <Radio className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-black">
                              24-Key Wireless Remote Included
                            </div>
                            <p className="text-[11px] text-black/75 leading-snug mt-0.5">
                              Change WRGB colors, double-color blends, dimming (10%–100%), and speed
                              right from the box.
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-[#0A2342] text-white flex items-center justify-center shrink-0">
                            <Sun className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-black">
                              Auto Day/Night &amp; IR Sensor
                            </div>
                            <p className="text-[11px] text-black/75 leading-snug mt-0.5">
                              Built-in optical sensor smoothly dims to evening moonlight and tracks
                              your 6/8/10h cycle.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {isLedProduct && (
                      <div className="text-[11px] font-bold uppercase tracking-wide text-black/70 mb-2">
                        {hasBuiltInRgb
                          ? 'Preview Remote Modes on Tank (All Included via Remote)'
                          : 'Preview 3-Mode Switch on Tank (All 3 Included)'}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2">
                      {visibleSwatches.map((color) => {
                        const isSelected = color.id === activeColor.id;
                        return (
                          <motion.button
                            key={color.id}
                            type="button"
                            whileHover={{ y: -1.5 }}
                            whileTap={{ scale: 0.95 }}
                            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                            onClick={() => handleSelectSwatch(color)}
                            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs transition-colors duration-200 cursor-pointer ${
                              isSelected
                                ? 'glossy-clickable-dark border-[#0A2342] bg-[#0A2342] text-white font-bold'
                                : 'glossy-clickable border-[#DCE7EE] bg-white text-black font-medium hover:border-[#0D9488]'
                            }`}
                          >
                            <span
                              className={`w-3.5 h-3.5 rounded-full shrink-0 border ${
                                isSelected ? 'border-white' : 'border-black/25'
                              }`}
                              style={{
                                background: color.secondaryHex
                                  ? `linear-gradient(135deg, ${color.hex} 50%, ${color.secondaryHex} 50%)`
                                  : color.hex,
                              }}
                            />
                            <span className="whitespace-nowrap">{color.name}</span>
                          </motion.button>
                        );
                      })}
                    </div>

                    <p className="mt-2 text-xs text-black/70">{activeColor.finishNote}</p>
                  </div>

                  {/* 3. Optional Add-Ons */}
                  {product.addons.length > 0 && (
                    <div>
                      <span className="block text-xs font-bold uppercase tracking-wide text-black mb-2.5">
                        3. Add Extras (Optional)
                      </span>
                      <div className="space-y-2">
                        {product.addons.map((addon) => {
                          const checked = selectedAddonIds.includes(addon.id);
                          return (
                            <motion.button
                              key={addon.id}
                              type="button"
                              whileHover={{ y: -1 }}
                              whileTap={{ scale: 0.985 }}
                              transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                              onClick={() => toggleAddon(addon.id)}
                              className={`w-full p-3 rounded-lg border text-left flex items-start justify-between gap-3 transition-colors duration-200 cursor-pointer ${
                                checked
                                  ? 'glossy-clickable-dark border-[#0A2342] bg-[#0A2342] text-white'
                                  : 'glossy-clickable border-[#DCE7EE] bg-white text-black hover:border-[#0D9488]'
                              }`}
                            >
                              <div className="flex items-start gap-2.5">
                                <span
                                  className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-colors duration-200 ${
                                    checked
                                      ? 'bg-[#0D9488] border-[#0D9488] text-white'
                                      : 'border-black/35 bg-white'
                                  }`}
                                >
                                  {checked && <Check className="w-3 h-3" strokeWidth={2.5} />}
                                </span>
                                <div>
                                  <div
                                    className={`text-sm font-bold ${
                                      checked ? 'text-white' : 'text-black'
                                    }`}
                                  >
                                    {addon.name}
                                  </div>
                                  <div
                                    className={`text-xs ${
                                      checked ? 'text-white/80' : 'text-black/70'
                                    }`}
                                  >
                                    {addon.description}
                                  </div>
                                </div>
                              </div>
                              <span
                                className={`text-xs font-bold tabular-nums shrink-0 ${
                                  checked ? 'text-white' : 'text-black'
                                }`}
                              >
                                +{formatPhp(addon.price)}
                              </span>
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom Action Bar */}
                <div className="pt-5 border-t border-[#DCE7EE] space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="inline-flex items-center border border-[#DCE7EE] rounded-lg bg-[#F6FAFC]">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.9 }}
                        aria-label="Decrease quantity"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="glossy-clickable p-2.5 text-black hover:bg-white rounded-l-lg cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </motion.button>
                      <span className="px-4 font-bold text-sm tabular-nums text-black">
                        {quantity}
                      </span>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.9 }}
                        aria-label="Increase quantity"
                        onClick={() => setQuantity((q) => q + 1)}
                        className="glossy-clickable p-2.5 text-black hover:bg-white rounded-r-lg cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </motion.button>
                    </div>

                    <motion.button
                      type="button"
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleAdd}
                      className="glossy-clickable-dark flex-1 py-3 px-6 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-bold transition-colors duration-200 cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
                    >
                      <span>Add to Bag</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{formatPhp(lineTotal)}</span>
                    </motion.button>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-black/75 text-center">
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-black shrink-0" />
                      <span>1-Year Hardware Warranty</span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Free Delivery Over ₱2,000 (COD Available)</span>
                    <span aria-hidden="true">·</span>
                    <span>Metro Manila 1–3 days / Provincial 3–7 days</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

