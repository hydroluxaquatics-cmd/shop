import { FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, CreditCard, Lock, PackageCheck, Truck, UserCheck, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { OrderRecord } from '../types';
import { formatPhp } from '../utils/currency';

const FREE_SHIPPING_THRESHOLD = 2000;
const STANDARD_SHIPPING_FEE = 120;
const EXPRESS_SHIPPING_FEE = 250;

export function CheckoutModal() {
  const {
    user,
    signInWithGoogle,
    cart,
    isCheckoutOpen,
    setIsCheckoutOpen,
    placeOrder,
    setActiveSection,
  } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [cityPostal, setCityPostal] = useState('');
  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cod'>('card');
  const [cardLast4, setCardLast4] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.displayName || '');
      setCustomerEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const standardCost = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const shippingCost = shippingMethod === 'express' ? EXPRESS_SHIPPING_FEE : standardCost;
  const total = subtotal + shippingCost;

  const handleClose = () => {
    setConfirmedOrder(null);
    setErrorMsg(null);
    setIsCheckoutOpen(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!user) {
      setErrorMsg('Please sign in with Google below so your order saves safely for live tracking.');
      return;
    }

    if (
      !customerName.trim() ||
      !customerPhone.trim() ||
      !customerEmail.trim() ||
      !shippingAddress.trim() ||
      !cityPostal.trim()
    ) {
      setErrorMsg('Please complete all delivery contact and address fields before placing your order.');
      return;
    }

    if (!customerEmail.includes('@')) {
      setErrorMsg('Please enter a valid email address for order tracking.');
      return;
    }

    if (paymentMethod === 'card') {
      const digits = cardLast4.replace(/\s+/g, '');
      if (digits.length < 12 || !cardExpiry.trim() || cardCvc.trim().length < 3) {
        setErrorMsg('Please enter valid card details or select Cash on Delivery.');
        return;
      }
    }

    const order: OrderRecord = {
      orderId: `HL-${Math.floor(100000 + Math.random() * 900000)}`,
      customerUid: user.uid,
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: customerEmail.trim(),
      shippingAddress: shippingAddress.trim(),
      cityPostal: cityPostal.trim(),
      shippingMethod,
      paymentMethod,
      items: [...cart],
      subtotal,
      shippingCost,
      total,
      status: 'confirmed',
      statusUpdatedAt: `Confirmed ${new Date().toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
      })}`,
      estimatedWindow:
        shippingMethod === 'express'
          ? '1–2 business days (Metro Manila & nearby Luzon)'
          : '2–7 business days nationwide',
      trackingCode: `PH-${Math.floor(10000000 + Math.random() * 89999999)}`,
    };

    setSubmitting(true);
    try {
      const saved = await placeOrder(order);
      setConfirmedOrder(saved);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to save order right now. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isCheckoutOpen && (
        <motion.div
          key="checkout-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-6 bg-[#06172D]/55 backdrop-blur-xs overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Checkout"
          onClick={handleClose}
        >
          <motion.div
            key="checkout-dialog"
            initial={{ opacity: 0, scale: 0.985, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.988, y: 6 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="glass-modal w-full max-w-4xl rounded-2xl border border-white/80 overflow-hidden my-auto max-h-[94vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-[#DCE7EE] flex items-center justify-between bg-white/80 backdrop-blur-md shrink-0">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-black">
                <Lock className="w-4 h-4 text-black" />
                <span>{confirmedOrder ? 'Order Confirmed' : 'HydroLux Secure Checkout'}</span>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={handleClose}
                aria-label="Close checkout"
                className="glossy-clickable p-1.5 sm:p-2 rounded-lg text-black hover:bg-[#F6FAFC] cursor-pointer"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </motion.button>
            </div>

            {confirmedOrder ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="p-5 sm:p-10 overflow-y-auto space-y-5"
              >
                <div className="flex flex-col items-center text-center max-w-lg mx-auto">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#0D9488] flex items-center justify-center text-white mb-3">
                    <CheckCircle2 className="w-7 h-7 sm:w-8 sm:h-8" />
                  </div>
                  <div className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-black">
                    Order #{confirmedOrder.orderId} Confirmed
                  </div>
                  <h2 className="mt-1.5 font-display text-xl sm:text-2xl font-bold text-black">
                    Thank you, {confirmedOrder.customerName}
                  </h2>
                  <p className="mt-2 text-xs sm:text-sm text-black/75">
                    Your order is saved to your account and queued for inspection &amp; foam
                    crating. Receipt emailed for{' '}
                    <strong className="text-black">{confirmedOrder.customerEmail}</strong>.
                  </p>
                </div>

                <div className="max-w-2xl mx-auto p-4 sm:p-6 rounded-xl bg-[#F6FAFC] border border-[#DCE7EE] space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#DCE7EE] text-xs text-black/75">
                    <span className="inline-flex items-center gap-1.5 font-bold text-black">
                      <PackageCheck className="w-4 h-4 text-black" />
                      Preparing Shipment
                    </span>
                    <span>
                      {confirmedOrder.shippingAddress}, {confirmedOrder.cityPostal}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {confirmedOrder.items.map((item) => (
                      <div
                        key={item.cartKey}
                        className="flex items-center justify-between text-xs sm:text-sm"
                      >
                        <div>
                          <span className="font-bold text-black">
                            {item.quantity}× {item.name}
                          </span>
                          <div className="text-[11px] sm:text-xs text-black/70">
                            {item.sizeLabel} · {item.colorName}
                          </div>
                        </div>
                        <span className="font-bold text-black tabular-nums">
                          {formatPhp(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-[#DCE7EE] space-y-1.5 text-xs sm:text-sm">
                    <div className="flex justify-between text-black/75">
                      <span>Shipping ({confirmedOrder.shippingMethod})</span>
                      <span className="font-mono tabular-nums text-black">
                        {confirmedOrder.shippingCost === 0
                          ? 'Free'
                          : formatPhp(confirmedOrder.shippingCost)}
                      </span>
                    </div>
                    <div className="flex justify-between font-bold text-black text-sm sm:text-base pt-1">
                      <span>
                        Total ({confirmedOrder.paymentMethod === 'cod' ? 'COD' : 'Card'})
                      </span>
                      <span className="text-black tabular-nums">
                        {formatPhp(confirmedOrder.total)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      handleClose();
                      setActiveSection('orders');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="glossy-clickable-dark px-5 py-2.5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                  >
                    Track Order Status
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={handleClose}
                    className="glossy-clickable px-5 py-2.5 rounded-lg bg-white border border-[#DCE7EE] hover:border-[#0D9488] text-black text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                  >
                    Return to Storefront
                  </motion.button>
                </div>
              </motion.div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="overflow-y-auto grid grid-cols-1 lg:grid-cols-12"
              >
                {/* Left Form Fields */}
                <div className="lg:col-span-7 p-4 sm:p-6 lg:p-8 space-y-5">
                  {errorMsg && (
                    <div
                      role="alert"
                      className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-black"
                    >
                      {errorMsg}
                    </div>
                  )}

                  {/* Customer Account Verification */}
                  <div className="p-3 sm:p-3.5 rounded-xl bg-[#F0FDFA] border border-[#0D9488]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="flex items-start gap-2.5 text-xs">
                      <UserCheck className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                      <div>
                        {user ? (
                          <>
                            <div className="font-bold text-black">
                              Signed in as {user.displayName || user.email}
                            </div>
                            <div className="text-black/70 text-[11px]">
                              Order syncs directly to your Orders tab.
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="font-bold text-black">
                              Sign in with Google to place order
                            </div>
                            <div className="text-black/70 text-[11px]">
                              Auto-fills contact details &amp; saves live courier updates.
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {!user && (
                      <button
                        type="button"
                        onClick={() => void signInWithGoogle()}
                        className="glossy-clickable-dark px-3.5 py-2 rounded-lg bg-[#0A2342] text-white text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Sign in with Google
                      </button>
                    )}
                  </div>

                  <div>
                    <h3 className="font-display text-sm sm:text-base font-bold text-black mb-2.5">
                      1. Delivery Details
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] sm:text-xs font-medium text-black mb-1">
                          Full Name
                        </label>
                        <input
                          type="text"
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="Marco Santos"
                          className="w-full px-3 py-2 text-xs sm:text-sm text-black rounded-lg border border-[#DCE7EE] focus:outline-none focus:border-[#0D9488]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] sm:text-xs font-medium text-black mb-1">
                          Mobile Number (For Courier)
                        </label>
                        <input
                          type="tel"
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          placeholder="0917 123 4567"
                          className="w-full px-3 py-2 text-xs sm:text-sm text-black rounded-lg border border-[#DCE7EE] focus:outline-none focus:border-[#0D9488]"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] sm:text-xs font-medium text-black mb-1">
                          Email Address
                        </label>
                        <input
                          type="email"
                          value={customerEmail}
                          onChange={(e) => setCustomerEmail(e.target.value)}
                          placeholder="marco@example.ph"
                          className="w-full px-3 py-2 text-xs sm:text-sm text-black rounded-lg border border-[#DCE7EE] focus:outline-none focus:border-[#0D9488]"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] sm:text-xs font-medium text-black mb-1">
                          Street Address
                        </label>
                        <input
                          type="text"
                          value={shippingAddress}
                          onChange={(e) => setShippingAddress(e.target.value)}
                          placeholder="128 Ayala Avenue, Brgy. San Lorenzo"
                          className="w-full px-3 py-2 text-xs sm:text-sm text-black rounded-lg border border-[#DCE7EE] focus:outline-none focus:border-[#0D9488]"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] sm:text-xs font-medium text-black mb-1">
                          City, Province &amp; Postal Code
                        </label>
                        <input
                          type="text"
                          value={cityPostal}
                          onChange={(e) => setCityPostal(e.target.value)}
                          placeholder="Makati City, Metro Manila 1223"
                          className="w-full px-3 py-2 text-xs sm:text-sm text-black rounded-lg border border-[#DCE7EE] focus:outline-none focus:border-[#0D9488]"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-display text-sm sm:text-base font-bold text-black mb-2.5">
                      2. Shipping Method
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.975 }}
                        onClick={() => setShippingMethod('standard')}
                        className={`p-3 rounded-lg border text-left cursor-pointer ${
                          shippingMethod === 'standard'
                            ? 'glossy-clickable-dark border-[#0A2342] bg-[#0A2342] text-white'
                            : 'glossy-clickable border-[#DCE7EE] bg-white text-black hover:border-[#0D9488]'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs sm:text-sm font-bold">
                          <span className="inline-flex items-center gap-1.5">
                            <Truck className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                            Standard Delivery
                          </span>
                          <span className="text-xs tabular-nums">
                            {standardCost === 0 ? 'Free' : formatPhp(standardCost)}
                          </span>
                        </div>
                        <div
                          className={`mt-1 text-[11px] ${
                            shippingMethod === 'standard' ? 'text-white/80' : 'text-black/70'
                          }`}
                        >
                          Metro Manila 2–3 days · Provincial 3–7 days
                        </div>
                      </motion.button>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.975 }}
                        onClick={() => setShippingMethod('express')}
                        className={`p-3 rounded-lg border text-left cursor-pointer ${
                          shippingMethod === 'express'
                            ? 'glossy-clickable-dark border-[#0A2342] bg-[#0A2342] text-white'
                            : 'glossy-clickable border-[#DCE7EE] bg-white text-black hover:border-[#0D9488]'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs sm:text-sm font-bold">
                          <span>Fast Express Delivery</span>
                          <span className="text-xs tabular-nums">
                            {formatPhp(EXPRESS_SHIPPING_FEE)}
                          </span>
                        </div>
                        <div
                          className={`mt-1 text-[11px] ${
                            shippingMethod === 'express' ? 'text-white/80' : 'text-black/70'
                          }`}
                        >
                          1–2 days (Metro Manila &amp; nearby Luzon)
                        </div>
                      </motion.button>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-display text-sm sm:text-base font-bold text-black mb-2.5">
                      3. Payment Method
                    </h3>
                    <div className="grid grid-cols-2 gap-2.5 mb-3">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setPaymentMethod('card')}
                        className={`p-2.5 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                          paymentMethod === 'card'
                            ? 'glossy-clickable-dark border-[#0D9488] bg-[#0D9488] text-white'
                            : 'glossy-clickable border-[#DCE7EE] bg-white text-black'
                        }`}
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>Card</span>
                      </motion.button>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setPaymentMethod('cod')}
                        className={`p-2.5 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                          paymentMethod === 'cod'
                            ? 'glossy-clickable-dark border-[#0D9488] bg-[#0D9488] text-white'
                            : 'glossy-clickable border-[#DCE7EE] bg-white text-black'
                        }`}
                      >
                        <span>Cash on Delivery</span>
                      </motion.button>
                    </div>

                    {paymentMethod === 'card' ? (
                      <div className="grid grid-cols-2 gap-2.5 p-3 sm:p-4 rounded-xl bg-[#F6FAFC] border border-[#DCE7EE]">
                        <div className="col-span-2">
                          <label className="block text-[11px] font-medium text-black mb-1">
                            Card Number
                          </label>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={cardLast4}
                            onChange={(e) => setCardLast4(e.target.value)}
                            placeholder="4242 4242 4242 4242"
                            className="w-full px-3 py-1.5 text-xs sm:text-sm font-mono text-black rounded-lg bg-white border border-[#DCE7EE] focus:outline-none focus:border-[#0D9488]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-black mb-1">
                            Expiry
                          </label>
                          <input
                            type="text"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            placeholder="08/29"
                            className="w-full px-3 py-1.5 text-xs sm:text-sm font-mono text-black rounded-lg bg-white border border-[#DCE7EE] focus:outline-none focus:border-[#0D9488]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-black mb-1">
                            Security Code
                          </label>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={cardCvc}
                            onChange={(e) => setCardCvc(e.target.value)}
                            placeholder="123"
                            className="w-full px-3 py-1.5 text-xs sm:text-sm font-mono text-black rounded-lg bg-white border border-[#DCE7EE] focus:outline-none focus:border-[#0D9488]"
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 sm:p-4 rounded-xl bg-[#F6FAFC] border border-[#DCE7EE] text-xs text-black/80 leading-relaxed">
                        Pay <strong className="text-black">{formatPhp(total)}</strong> in cash (or
                        courier QR / GCash where available) upon arrival after checking the outer
                        box.
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Order Summary */}
                <div className="lg:col-span-5 p-4 sm:p-6 lg:p-8 bg-[#F6FAFC] border-t lg:border-t-0 lg:border-l border-[#DCE7EE] flex flex-col justify-between gap-4 sm:gap-6">
                  <div>
                    <h3 className="font-display text-sm sm:text-base font-bold text-black mb-3">
                      Order Summary
                    </h3>
                    <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                      {cart.map((item) => (
                        <div
                          key={item.cartKey}
                          className="flex items-start justify-between gap-3 text-xs sm:text-sm pb-2.5 border-b border-[#DCE7EE]"
                        >
                          <div>
                            <div className="font-bold text-black">
                              {item.quantity}× {item.name}
                            </div>
                            <div className="text-[11px] text-black/70">
                              {item.sizeLabel} · {item.colorName}
                            </div>
                          </div>
                          <span className="text-xs sm:text-sm font-bold text-black tabular-nums shrink-0">
                            {formatPhp(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-3 border-t border-[#DCE7EE]">
                    <div className="flex justify-between text-xs sm:text-sm text-black/75">
                      <span>Subtotal</span>
                      <span className="tabular-nums text-black">{formatPhp(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-xs sm:text-sm text-black/75">
                      <span>Insured Shipping</span>
                      <span className="tabular-nums text-black">
                        {shippingCost === 0 ? 'Free' : formatPhp(shippingCost)}
                      </span>
                    </div>
                    <div className="flex justify-between text-base sm:text-lg font-bold text-black pt-2 border-t border-[#DCE7EE]">
                      <span>Total</span>
                      <span className="text-black tabular-nums">{formatPhp(total)}</span>
                    </div>

                    <motion.button
                      type="submit"
                      disabled={submitting}
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.98 }}
                      className="glossy-clickable-dark mt-1 w-full py-3 px-5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {submitting ? 'Saving Order...' : `Place Order · ${formatPhp(total)}`}
                    </motion.button>
                  </div>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
