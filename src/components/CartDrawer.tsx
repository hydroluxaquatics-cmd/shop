import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { formatPhp } from '../utils/currency';
import { SafeImage } from './SafeImage';

const FREE_SHIPPING_THRESHOLD = 2000;

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
    setIsCheckoutOpen,
    orders,
    setActiveSection,
  } = useStore();

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shippingProgress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  const handleCheckout = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <motion.div
          key="cart-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex justify-end bg-[#06172D]/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Bag"
          onClick={() => setIsCartOpen(false)}
        >
          <motion.div
            key="cart-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="glass-modal w-full max-w-md h-full flex flex-col border-l border-white/80"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[#DCE7EE] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 text-black" />
                <h2 className="font-display text-base sm:text-lg font-bold text-black">Your Bag</h2>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsCartOpen(false)}
                aria-label="Close bag"
                className="glossy-clickable p-1.5 sm:p-2 rounded-lg text-black hover:bg-[#F6FAFC] cursor-pointer"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </motion.button>
            </div>

            {/* Free Shipping Meter */}
            <div className="px-4 sm:px-6 py-2.5 sm:py-3 bg-[#F6FAFC] border-b border-[#DCE7EE]">
              <div className="flex items-center gap-2 text-[11px] sm:text-xs font-medium text-black">
                <Truck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-black shrink-0" />
                {remainingForFreeShipping === 0 && cart.length > 0 ? (
                  <span>You get FREE safe delivery on this order.</span>
                ) : (
                  <span>
                    Add{' '}
                    <strong className="font-bold tabular-nums">
                      {formatPhp(remainingForFreeShipping)}
                    </strong>{' '}
                    more for FREE safe delivery.
                  </span>
                )}
              </div>
              <div className="mt-1.5 h-1.5 w-full bg-[#DCE7EE] rounded-full overflow-hidden">
                <motion.div
                  className="h-full w-full bg-[#0D9488] origin-left"
                  initial={false}
                  animate={{ scaleX: shippingProgress / 100 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                />
              </div>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3 sm:space-y-4">
              {cart.length === 0 ? (
                <div className="py-10 text-center space-y-3">
                  <div className="w-11 h-11 rounded-xl bg-[#F6FAFC] border border-[#DCE7EE] flex items-center justify-center mx-auto text-black">
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-black">
                    Your bag is empty
                  </h3>
                  <p className="text-sm text-black/70 max-w-xs mx-auto">
                    Click any fish tank or item in the shop to pick your size and frame color.
                  </p>

                  {orders.length > 0 && (
                    <div className="mt-8 pt-6 border-t border-[#DCE7EE] text-left">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold uppercase tracking-wide text-black/70">
                          Recent Orders
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setIsCartOpen(false);
                            setActiveSection('orders');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="text-xs font-bold text-[#0D9488] hover:text-black transition-colors cursor-pointer"
                        >
                          Track Order Status
                        </button>
                      </div>
                      <div className="space-y-2">
                        {orders.slice(0, 3).map((ord) => (
                          <button
                            key={ord.orderId}
                            type="button"
                            onClick={() => {
                              setIsCartOpen(false);
                              setActiveSection('orders');
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="glossy-clickable w-full p-3 rounded-lg bg-[#F6FAFC] border border-[#DCE7EE] hover:border-[#0D9488] flex items-center justify-between text-xs text-left cursor-pointer"
                          >
                            <div>
                              <div className="font-bold text-black">#{ord.orderId}</div>
                              <div className="text-black/70 mt-0.5">
                                {ord.items.reduce((s, i) => s + i.quantity, 0)} items ·{' '}
                                {ord.createdAt}
                              </div>
                            </div>
                            <span className="font-bold text-black tabular-nums">
                              {formatPhp(ord.total)}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {cart.map((item) => (
                    <motion.div
                      key={item.cartKey}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 24, scale: 0.96 }}
                      transition={{ type: 'spring', stiffness: 340, damping: 28 }}
                      className="p-4 rounded-xl border border-[#DCE7EE] bg-white flex gap-4"
                    >
                    <div className="w-20 h-20 rounded-lg overflow-hidden bg-[#F6FAFC] border border-[#DCE7EE] shrink-0">
                      <SafeImage
                        src={item.image}
                        alt={item.name}
                        fallbackTitle={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-bold text-black leading-snug">{item.name}</h3>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.88 }}
                          onClick={() => removeFromCart(item.cartKey)}
                          aria-label={`Remove ${item.name}`}
                          className="text-black/55 hover:text-black transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </motion.button>
                      </div>

                      <div className="mt-1 flex items-center gap-2 text-xs text-black/75">
                        <span>{item.sizeLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-black/25 shrink-0"
                            style={{
                              background: item.colorSecondaryHex
                                ? `linear-gradient(135deg, ${item.colorHex} 50%, ${item.colorSecondaryHex} 50%)`
                                : item.colorHex,
                            }}
                          />
                          {item.colorName}
                        </span>
                      </div>

                      {item.addons.length > 0 && (
                        <div className="mt-1 text-xs text-black/80">
                          + {item.addons.join(', ')}
                        </div>
                      )}

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#DCE7EE] rounded-md bg-[#F6FAFC]">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.88 }}
                            aria-label="Decrease quantity"
                            onClick={() => updateCartQuantity(item.cartKey, -1)}
                            className="glossy-clickable p-1.5 text-black hover:bg-white rounded-l-md cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </motion.button>
                          <span className="px-2.5 font-bold text-xs tabular-nums text-black">
                            {item.quantity}
                          </span>
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.88 }}
                            aria-label="Increase quantity"
                            onClick={() => updateCartQuantity(item.cartKey, 1)}
                            className="glossy-clickable p-1.5 text-black hover:bg-white rounded-r-md cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </motion.button>
                        </div>

                        <span className="font-bold text-sm text-black tabular-nums">
                          {formatPhp(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            {/* Footer Totals & Checkout CTA */}
            {cart.length > 0 && (
              <div className="p-6 border-t border-[#DCE7EE] bg-[#F6FAFC] space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-black/75">Subtotal</span>
                  <span className="text-base font-bold text-black tabular-nums">
                    {formatPhp(subtotal)}
                  </span>
                </div>

                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleCheckout}
                  className="glossy-clickable-dark w-full py-3.5 px-6 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-bold transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4 text-white" />
                </motion.button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
