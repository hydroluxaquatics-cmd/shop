import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Box,
  CheckCircle2,
  ClipboardCheck,
  LogOut,
  MapPin,
  PackageCheck,
  Search,
  ShieldCheck,
  ShoppingBag,
  Truck,
  XCircle,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { OrderRecord, OrderStatus } from '../types';
import { formatPhp } from '../utils/currency';
import { SafeImage } from './SafeImage';

type FilterTab = 'all' | OrderStatus;

const STATUS_FILTER_TABS: { id: FilterTab; label: string }[] = [
  { id: 'all', label: 'All Orders' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'inspection', label: 'Pre-Ship Check' },
  { id: 'packed', label: 'Foam-Crated' },
  { id: 'shipped', label: 'Out for Delivery' },
  { id: 'delivered', label: 'Delivered' },
  { id: 'cancelled', label: 'Cancelled' },
];

const FULFILLMENT_STEPS: {
  status: Exclude<OrderStatus, 'cancelled'>;
  step: string;
  label: string;
  detail: string;
  icon: typeof ClipboardCheck;
}[] = [
  {
    status: 'confirmed',
    step: '01',
    label: 'Confirmed',
    detail: 'Payment or Cash on Delivery verified.',
    icon: ClipboardCheck,
  },
  {
    status: 'inspection',
    step: '02',
    label: 'Pre-Ship Check',
    detail: 'Glass seams, °C heater readout, and air pump tested.',
    icon: ShieldCheck,
  },
  {
    status: 'packed',
    step: '03',
    label: 'Foam-Crated',
    detail: 'Packed in corner-guarded double-walled box.',
    icon: Box,
  },
  {
    status: 'shipped',
    step: '04',
    label: 'Out for Delivery',
    detail: 'In transit with fragile glass handling.',
    icon: Truck,
  },
  {
    status: 'delivered',
    step: '05',
    label: 'Delivered',
    detail: 'Arrived safely. 48-hour breakage cover active.',
    icon: PackageCheck,
  },
];

const STATUS_META: Record<OrderStatus, { label: string; summary: string }> = {
  confirmed: {
    label: 'Order Confirmed',
    summary: 'Queued at our Quezon City hub for tank and hardware inspection.',
  },
  inspection: {
    label: 'Pre-Ship Quality Check',
    summary: 'Technicians are checking glass seams, pump flow, and °C heater safety cutoff.',
  },
  packed: {
    label: 'Foam-Crated & Ready',
    summary: 'Sealed with thick corner foam and waiting for courier pickup.',
  },
  shipped: {
    label: 'Out for Delivery',
    summary: 'On the road to your delivery address with fragile handling.',
  },
  delivered: {
    label: 'Delivered',
    summary: 'Delivered safely. Inspect glass within 48 hours for free breakage cover.',
  },
  cancelled: {
    label: 'Cancelled',
    summary: 'This order was cancelled before courier dispatch.',
  },
};

function getOrderStatus(order: OrderRecord): OrderStatus {
  return order.status ?? 'confirmed';
}

export function OrdersView() {
  const {
    user,
    authReady,
    isAdmin,
    signInWithGoogle,
    signOutUser,
    orders,
    ordersLoading,
    cancelMyOrder,
    confirmOrderReceived,
    setActiveSection,
    openProductConfigurator,
    openFocusedInfo,
  } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterTab>('all');

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      const currentStatus = getOrderStatus(order);
      if (statusFilter !== 'all' && currentStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        order.orderId.toLowerCase().includes(q) ||
        order.customerEmail.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        (order.trackingCode ?? '').toLowerCase().includes(q) ||
        order.items.some((item) => item.name.toLowerCase().includes(q))
      );
    });
  }, [orders, searchQuery, statusFilter]);

  const goTo = (section: 'shop' | 'about' | 'reviews' | 'admin') => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <main className="py-7 sm:py-12 lg:py-16 bg-[#F6FAFC]/60 min-h-[75vh]">
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6 space-y-5 sm:space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#DCE7EE] pb-5">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-black">
              My Order Status &amp; Delivery Tracking
            </div>
            <h1 className="mt-1.5 font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-black tracking-tight [text-wrap:balance]">
              Follow your tank from safety check to your door
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-black/75 max-w-2xl leading-relaxed">
              Your personal orders stay private to your signed-in account. Dispatch updates are
              posted live by our Quezon City team.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {isAdmin && (
              <button
                type="button"
                onClick={() => goTo('admin')}
                className="glossy-clickable-dark px-3.5 py-2 rounded-lg bg-[#0A2342] text-white text-xs font-bold whitespace-nowrap cursor-pointer"
              >
                Open Admin Panel
              </button>
            )}
            <button
              type="button"
              onClick={() => goTo('about')}
              className="glossy-clickable px-3.5 py-2 rounded-lg bg-white border border-[#DCE7EE] hover:border-[#0D9488] text-black text-xs font-bold whitespace-nowrap cursor-pointer"
            >
              Shipping Rates
            </button>
            {user && (
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="glossy-clickable px-3 py-2 rounded-lg bg-white border border-[#DCE7EE] text-black text-xs font-bold whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </div>

        {/* Auth Gate or Order Feed */}
        {!authReady ? (
          <div className="glass-panel rounded-2xl border border-[#DCE7EE] p-8 text-center text-sm text-black/75">
            Loading your order history...
          </div>
        ) : !user ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel rounded-2xl border border-[#DCE7EE] p-6 sm:p-10 text-center space-y-4 max-w-lg mx-auto"
          >
            <div className="w-12 h-12 rounded-xl bg-[#0D9488] text-white flex items-center justify-center mx-auto">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h2 className="font-display text-lg sm:text-xl font-bold text-black">
                Sign in to view your orders
              </h2>
              <p className="text-xs sm:text-sm text-black/75 leading-relaxed">
                For privacy and live courier sync across devices, sign in with the Google account
                used at checkout.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="glossy-clickable-dark w-full sm:w-auto px-5 py-2.5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs sm:text-sm font-bold cursor-pointer"
              >
                Sign in with Google
              </button>
              <button
                type="button"
                onClick={() => goTo('shop')}
                className="glossy-clickable w-full sm:w-auto px-5 py-2.5 rounded-lg bg-white border border-[#DCE7EE] text-black text-xs sm:text-sm font-bold cursor-pointer"
              >
                Browse Aquariums
              </button>
            </div>
          </motion.div>
        ) : ordersLoading ? (
          <div className="glass-panel rounded-2xl border border-[#DCE7EE] p-8 text-center text-sm text-black/75">
            Syncing orders for {user.email}...
          </div>
        ) : orders.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/95 rounded-2xl border border-[#DCE7EE] p-6 sm:p-10 text-center space-y-4"
          >
            <div className="w-12 h-12 rounded-xl bg-[#F6FAFC] border border-[#DCE7EE] flex items-center justify-center mx-auto text-black">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div className="space-y-1.5 max-w-md mx-auto">
              <h2 className="font-display text-lg sm:text-2xl font-bold text-black">
                No orders placed on this account yet
              </h2>
              <p className="text-xs sm:text-sm text-black/75 leading-relaxed">
                Signed in as <strong className="text-black">{user.email}</strong>. Once you
                complete checkout, your live 5-stage tracker and receipt will appear here.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => goTo('shop')}
                className="glossy-clickable-dark px-5 py-2.5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Shop Aquariums &amp; Gear</span>
                <ArrowRight className="w-4 h-4 text-white" />
              </button>
            </div>
          </motion.div>
        ) : (
          <>
            {/* Search & Filter */}
            <div className="space-y-3">
              <div className="relative max-w-md">
                <Search
                  className="w-4 h-4 text-black/55 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by Order ID or item name"
                  aria-label="Search placed orders"
                  className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm text-black bg-white rounded-lg border border-[#DCE7EE] focus:outline-none focus:border-[#0D9488]"
                />
              </div>

              <div
                className="flex flex-wrap items-center gap-1.5"
                role="tablist"
                aria-label="Filter orders by status"
              >
                {STATUS_FILTER_TABS.map((tab) => {
                  const isActive = statusFilter === tab.id;
                  const count =
                    tab.id === 'all'
                      ? orders.length
                      : orders.filter((o) => getOrderStatus(o) === tab.id).length;

                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setStatusFilter(tab.id)}
                      className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                        isActive
                          ? 'glossy-clickable-dark bg-[#0A2342] text-white'
                          : 'glossy-clickable bg-white border border-[#DCE7EE] text-black hover:border-[#0D9488]'
                      }`}
                    >
                      {tab.label} ({count})
                    </button>
                  );
                })}
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#DCE7EE] p-6 text-center space-y-2.5">
                <h2 className="font-display text-base font-bold text-black">
                  No matching orders found
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('all');
                  }}
                  className="glossy-clickable px-4 py-2 rounded-lg bg-[#F6FAFC] border border-[#DCE7EE] text-xs font-bold text-black cursor-pointer"
                >
                  Reset Filter
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                <AnimatePresence initial={false}>
                  {filteredOrders.map((order) => {
                    const status = getOrderStatus(order);
                    const meta = STATUS_META[status];
                    const activeStepIdx = FULFILLMENT_STEPS.findIndex((s) => s.status === status);
                    const progressRatio =
                      status === 'cancelled'
                        ? 0
                        : activeStepIdx <= 0
                          ? 0.1
                          : (activeStepIdx + 1) / FULFILLMENT_STEPS.length;
                    const canCancel = status === 'confirmed' || status === 'inspection';

                    return (
                      <motion.article
                        key={order.orderId}
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                        className="bg-white/95 rounded-2xl border border-[#DCE7EE] overflow-hidden"
                      >
                        {/* Card Header */}
                        <div className="p-4 sm:p-6 border-b border-[#DCE7EE] flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-[#F6FAFC]">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2 text-[11px] sm:text-xs text-black/75 tabular-nums">
                              <span className="font-bold text-black">Order #{order.orderId}</span>
                              <span aria-hidden="true">·</span>
                              <span>Placed {order.createdAt}</span>
                              {order.trackingCode && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono text-black">
                                    Ref {order.trackingCode}
                                  </span>
                                </>
                              )}
                            </div>
                            <h2 className="font-display text-lg sm:text-xl font-bold text-black flex items-center gap-2">
                              {status === 'cancelled' ? (
                                <XCircle className="w-5 h-5 text-black shrink-0" />
                              ) : status === 'delivered' ? (
                                <CheckCircle2 className="w-5 h-5 text-[#0D9488] shrink-0" />
                              ) : (
                                <Truck className="w-5 h-5 text-[#0D9488] shrink-0" />
                              )}
                              <span>{meta.label}</span>
                            </h2>
                            <p className="text-xs text-black/75">{meta.summary}</p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {status === 'shipped' && (
                              <button
                                type="button"
                                onClick={() => void confirmOrderReceived(order.orderId)}
                                className="glossy-clickable-dark px-3.5 py-2 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                              >
                                Confirm Package Received
                              </button>
                            )}

                            {canCancel && (
                              <button
                                type="button"
                                onClick={() => void cancelMyOrder(order.orderId)}
                                className="glossy-clickable px-3.5 py-2 rounded-lg bg-white border border-[#DCE7EE] hover:border-black text-black text-xs font-bold cursor-pointer whitespace-nowrap"
                              >
                                Cancel Order
                              </button>
                            )}

                            {status === 'delivered' && (
                              <button
                                type="button"
                                onClick={() => goTo('reviews')}
                                className="glossy-clickable px-3.5 py-2 rounded-lg bg-white border border-[#DCE7EE] hover:border-[#0D9488] text-black text-xs font-bold cursor-pointer whitespace-nowrap"
                              >
                                Write a Review
                              </button>
                            )}
                          </div>
                        </div>

                        {/* 5-Stage Progress Tracker */}
                        {status !== 'cancelled' && (
                          <div className="p-4 sm:p-6 border-b border-[#EDF4F7] space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                              <span className="font-bold text-black">
                                Estimated Arrival:{' '}
                                <span className="font-medium text-black/80">
                                  {order.estimatedWindow ??
                                    (order.shippingMethod === 'express'
                                      ? '1–2 business days (Metro Manila & Luzon)'
                                      : '2–7 business days nationwide')}
                                </span>
                              </span>
                              {order.statusUpdatedAt && (
                                <span className="text-[11px] text-black/65 tabular-nums">
                                  {order.statusUpdatedAt}
                                </span>
                              )}
                            </div>

                            <div className="h-1.5 w-full rounded-full bg-[#DCE7EE] overflow-hidden">
                              <motion.div
                                className="h-full w-full bg-[#0D9488] origin-left"
                                initial={false}
                                animate={{ scaleX: progressRatio }}
                                transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                              />
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 pt-1">
                              {FULFILLMENT_STEPS.map((stepItem, idx) => {
                                const StepIcon = stepItem.icon;
                                const isDone = activeStepIdx >= idx;
                                const isCurrent = activeStepIdx === idx;
                                return (
                                  <button
                                    key={stepItem.status}
                                    type="button"
                                    onClick={() =>
                                      openFocusedInfo({
                                        kicker: `Order #${order.orderId} · Step ${stepItem.step}`,
                                        title: stepItem.label,
                                        body: stepItem.detail,
                                        detail: isCurrent
                                          ? 'This is your current active stage.'
                                          : isDone
                                            ? 'This stage has already been completed.'
                                            : 'Upcoming stage in your delivery schedule.',
                                      })
                                    }
                                    className={`info-glow-card p-2.5 sm:p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                                      isCurrent
                                        ? 'bg-[#F0FDFA] border-[#0D9488]'
                                        : isDone
                                          ? 'bg-[#F6FAFC] border-[#DCE7EE]'
                                          : 'bg-white border-[#EDF4F7] opacity-75'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between">
                                      <span className="text-[10px] font-bold text-black/65 tabular-nums">
                                        {stepItem.step}
                                      </span>
                                      <StepIcon
                                        className={`w-3.5 h-3.5 ${
                                          isDone ? 'text-[#0D9488]' : 'text-black/45'
                                        }`}
                                      />
                                    </div>
                                    <div className="mt-1 text-xs font-bold text-black">
                                      {stepItem.label}
                                    </div>
                                    <div className="mt-0.5 text-[10px] sm:text-[11px] text-black/70 leading-snug line-clamp-2">
                                      {stepItem.detail}
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Items & Receipt */}
                        <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
                          <div className="lg:col-span-7 space-y-2.5">
                            <div className="text-[11px] font-bold uppercase tracking-wider text-black/70">
                              Items in This Order
                            </div>
                            <div className="space-y-2">
                              {order.items.map((item) => (
                                <div
                                  key={item.cartKey}
                                  className="p-2.5 sm:p-3 rounded-xl bg-[#F6FAFC] border border-[#DCE7EE] flex items-center justify-between gap-3"
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <div className="w-11 h-11 rounded-lg overflow-hidden bg-white border border-[#DCE7EE] shrink-0">
                                      <SafeImage
                                        src={item.image}
                                        alt={item.name}
                                        fallbackTitle={item.name}
                                        className="w-full h-full object-cover"
                                      />
                                    </div>
                                    <div className="min-w-0">
                                      <button
                                        type="button"
                                        onClick={() => openProductConfigurator(item.productId)}
                                        className="text-xs sm:text-sm font-bold text-black hover:text-[#0D9488] transition-colors text-left cursor-pointer"
                                      >
                                        {item.quantity}× {item.name}
                                      </button>
                                      <div className="text-[11px] text-black/70 truncate">
                                        {item.sizeLabel} · {item.colorName}
                                        {item.addons.length > 0
                                          ? ` · +${item.addons.join(', ')}`
                                          : ''}
                                      </div>
                                    </div>
                                  </div>

                                  <span className="text-xs sm:text-sm font-bold text-black tabular-nums shrink-0">
                                    {formatPhp(item.unitPrice * item.quantity)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="lg:col-span-5 p-3.5 sm:p-4 rounded-xl bg-[#F6FAFC] border border-[#DCE7EE] flex flex-col justify-between gap-3">
                            <div className="space-y-1.5 text-xs text-black/80">
                              <div className="font-bold uppercase tracking-wider text-black/70 text-[11px]">
                                Shipping &amp; Payment
                              </div>
                              <div className="flex items-start gap-2 text-black pt-0.5">
                                <MapPin className="w-4 h-4 text-black shrink-0 mt-0.5" />
                                <div>
                                  <div className="font-bold">{order.customerName}</div>
                                  <div className="text-black/75">
                                    {order.shippingAddress}, {order.cityPostal}
                                  </div>
                                  {order.customerPhone && (
                                    <div className="text-black/75 tabular-nums mt-0.5">
                                      {order.customerPhone}
                                    </div>
                                  )}
                                  <div className="text-black/65 mt-0.5">{order.customerEmail}</div>
                                </div>
                              </div>
                            </div>

                            <div className="pt-2.5 border-t border-[#DCE7EE] space-y-1 text-xs">
                              <div className="flex justify-between text-black/75">
                                <span>Subtotal</span>
                                <span className="tabular-nums text-black">
                                  {formatPhp(order.subtotal)}
                                </span>
                              </div>
                              <div className="flex justify-between text-black/75">
                                <span>
                                  Shipping (
                                  {order.shippingMethod === 'express' ? 'Fast Express' : 'Standard'}
                                  )
                                </span>
                                <span className="tabular-nums text-black">
                                  {order.shippingCost === 0
                                    ? 'Free'
                                    : formatPhp(order.shippingCost)}
                                </span>
                              </div>
                              <div className="flex justify-between text-sm font-bold text-black pt-1.5 border-t border-[#DCE7EE]">
                                <span>
                                  Total ({order.paymentMethod === 'cod' ? 'COD' : 'Card'})
                                </span>
                                <span className="tabular-nums">{formatPhp(order.total)}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
