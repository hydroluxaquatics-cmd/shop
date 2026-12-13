import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Box,
  CheckCircle2,
  ClipboardCheck,
  Lock,
  LogOut,
  Mail,
  MapPin,
  PackageCheck,
  Phone,
  Search,
  ShieldCheck,
  Trash2,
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
  { id: 'all', label: 'All' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'inspection', label: 'Pre-Ship Check' },
  { id: 'packed', label: 'Foam-Crated' },
  { id: 'shipped', label: 'Out for Delivery' },
  { id: 'delivered', label: 'Delivered' },
  { id: 'cancelled', label: 'Cancelled' },
];

const PIPELINE_ACTIONS: {
  status: OrderStatus;
  label: string;
  shortLabel: string;
  icon: typeof ClipboardCheck;
}[] = [
  { status: 'confirmed', label: 'Confirmed', shortLabel: '01 Confirm', icon: ClipboardCheck },
  { status: 'inspection', label: 'Pre-Ship Check', shortLabel: '02 Inspect', icon: ShieldCheck },
  { status: 'packed', label: 'Foam-Crated', shortLabel: '03 Crate', icon: Box },
  { status: 'shipped', label: 'Out for Delivery', shortLabel: '04 Ship', icon: Truck },
  { status: 'delivered', label: 'Delivered', shortLabel: '05 Deliver', icon: PackageCheck },
  { status: 'cancelled', label: 'Cancelled', shortLabel: 'Cancel', icon: XCircle },
];

function getOrderStatus(order: OrderRecord): OrderStatus {
  return order.status ?? 'confirmed';
}

export function AdminView() {
  const {
    user,
    authReady,
    isAdmin,
    signInWithGoogle,
    signOutUser,
    adminOrders,
    adminOrdersLoading,
    adminUpdateOrder,
    adminDeleteOrder,
    setActiveSection,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterTab>('all');
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);
  const [trackingDrafts, setTrackingDrafts] = useState<Record<string, string>>({});

  const metrics = useMemo(() => {
    const activeOrders = adminOrders.filter((o) => getOrderStatus(o) !== 'cancelled');
    const pendingCount = adminOrders.filter((o) =>
      ['confirmed', 'inspection', 'packed'].includes(getOrderStatus(o)),
    ).length;
    const deliveredCount = adminOrders.filter((o) => getOrderStatus(o) === 'delivered').length;
    const revenue = activeOrders.reduce((sum, o) => sum + o.total, 0);
    return {
      totalCount: adminOrders.length,
      pendingCount,
      deliveredCount,
      revenue,
    };
  }, [adminOrders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return adminOrders.filter((order) => {
      const currentStatus = getOrderStatus(order);
      if (statusFilter !== 'all' && currentStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        order.orderId.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.customerEmail.toLowerCase().includes(q) ||
        (order.customerPhone ?? '').toLowerCase().includes(q) ||
        order.cityPostal.toLowerCase().includes(q) ||
        (order.trackingCode ?? '').toLowerCase().includes(q) ||
        order.items.some((item) => item.name.toLowerCase().includes(q))
      );
    });
  }, [adminOrders, searchQuery, statusFilter]);

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    setBusyOrderId(orderId);
    try {
      await adminUpdateOrder(orderId, { status: nextStatus });
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleSaveTracking = async (order: OrderRecord) => {
    const nextTracking = (trackingDrafts[order.orderId] ?? order.trackingCode ?? '').trim();
    if (!nextTracking || nextTracking.length < 4) return;
    setBusyOrderId(order.orderId);
    try {
      await adminUpdateOrder(order.orderId, { trackingCode: nextTracking });
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleDelete = async (orderId: string) => {
    setBusyOrderId(orderId);
    try {
      await adminDeleteOrder(orderId);
    } finally {
      setBusyOrderId(null);
    }
  };

  if (!authReady) {
    return (
      <main className="py-10 sm:py-16 bg-[#F6FAFC]/60 min-h-[70vh]">
        <div className="max-w-md mx-auto px-4 text-center">
          <div className="glass-panel rounded-2xl border border-[#DCE7EE] p-6 text-sm text-black/75">
            Checking administrator session...
          </div>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="py-10 sm:py-16 bg-[#F6FAFC]/60 min-h-[70vh]">
        <div className="max-w-md mx-auto px-4">
          <div className="glass-panel rounded-2xl border border-[#DCE7EE] p-6 sm:p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#0A2342] text-white flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-black/70">
                HydroLux Store Admin
              </div>
              <h1 className="mt-1 font-display text-xl sm:text-2xl font-bold text-black">
                Admin Orders Portal
              </h1>
              <p className="mt-2 text-xs sm:text-sm text-black/75 leading-relaxed">
                Sign in with your verified administrator Google account to view all customer orders,
                shipping details, and update delivery stages.
              </p>
            </div>
            <div className="flex flex-col gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="glossy-clickable-dark w-full py-2.5 px-4 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs sm:text-sm font-bold cursor-pointer"
              >
                Sign in with Google (Admin)
              </button>
              <button
                type="button"
                onClick={() => setActiveSection('shop')}
                className="glossy-clickable w-full py-2 px-4 rounded-lg bg-white border border-[#DCE7EE] text-black text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to Storefront</span>
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="py-10 sm:py-16 bg-[#F6FAFC]/60 min-h-[70vh]">
        <div className="max-w-md mx-auto px-4">
          <div className="glass-panel rounded-2xl border border-[#DCE7EE] p-6 sm:p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#0A2342] text-white flex items-center justify-center mx-auto">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-lg sm:text-xl font-bold text-black">
                Admin Access Restricted
              </h1>
              <p className="mt-2 text-xs sm:text-sm text-black/75 leading-relaxed">
                Signed in as <strong className="text-black">{user.email}</strong>. This area is
                separated for HydroLux store administrators only. Customers can track their own
                purchases on the Orders page.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setActiveSection('orders')}
                className="glossy-clickable-dark flex-1 py-2.5 px-4 rounded-lg bg-[#0D9488] text-white text-xs font-bold cursor-pointer"
              >
                View My Orders
              </button>
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="glossy-clickable flex-1 py-2.5 px-4 rounded-lg bg-white border border-[#DCE7EE] text-black text-xs font-bold cursor-pointer"
              >
                Switch Account
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="py-6 sm:py-10 lg:py-12 bg-[#F6FAFC]/60 min-h-[75vh]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-5 sm:space-y-7">
        {/* Top Admin Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#DCE7EE] pb-4 sm:pb-5">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#0D9488]">
              Admin Fulfillment Desk · Separated View
            </div>
            <h1 className="mt-1 font-display text-xl sm:text-3xl font-bold text-black tracking-tight">
              All Customer Orders
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-black/75">
              Signed in as <strong className="text-black">{user.email}</strong>. Inspect orders,
              set tracking codes, and advance customer delivery statuses in real time.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setActiveSection('orders')}
              className="glossy-clickable px-3 py-2 rounded-lg bg-white border border-[#DCE7EE] text-black text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              Customer View
            </button>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="glossy-clickable px-3 py-2 rounded-lg bg-white border border-[#DCE7EE] text-black text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* 2x2 Compact Mobile KPI Grid -> 4-Column Desktop */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="glass-panel rounded-xl border border-[#DCE7EE] p-3.5 sm:p-4">
            <div className="text-[11px] font-bold uppercase tracking-wide text-black/65">
              Total Orders
            </div>
            <div className="mt-1 text-lg sm:text-2xl font-bold text-black tabular-nums">
              {metrics.totalCount}
            </div>
          </div>

          <div className="glass-panel rounded-xl border border-[#DCE7EE] p-3.5 sm:p-4">
            <div className="text-[11px] font-bold uppercase tracking-wide text-black/65">
              Needs Action
            </div>
            <div className="mt-1 text-lg sm:text-2xl font-bold text-[#0D9488] tabular-nums">
              {metrics.pendingCount}
            </div>
          </div>

          <div className="glass-panel rounded-xl border border-[#DCE7EE] p-3.5 sm:p-4">
            <div className="text-[11px] font-bold uppercase tracking-wide text-black/65">
              Delivered
            </div>
            <div className="mt-1 text-lg sm:text-2xl font-bold text-black tabular-nums">
              {metrics.deliveredCount}
            </div>
          </div>

          <div className="glass-panel rounded-xl border border-[#DCE7EE] p-3.5 sm:p-4">
            <div className="text-[11px] font-bold uppercase tracking-wide text-black/65">
              Active Sales
            </div>
            <div className="mt-1 text-lg sm:text-2xl font-bold text-black tabular-nums">
              {formatPhp(metrics.revenue)}
            </div>
          </div>
        </div>

        {/* Search & Status Filters */}
        <div className="space-y-3">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-black/55 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search order #, buyer name, phone, city, or tracking"
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm text-black bg-white rounded-lg border border-[#DCE7EE] focus:outline-none focus:border-[#0D9488]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {STATUS_FILTER_TABS.map((tab) => {
              const isActive = statusFilter === tab.id;
              const count =
                tab.id === 'all'
                  ? adminOrders.length
                  : adminOrders.filter((o) => getOrderStatus(o) === tab.id).length;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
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

        {/* Orders List */}
        {adminOrdersLoading ? (
          <div className="glass-panel rounded-2xl border border-[#DCE7EE] p-8 text-center text-sm text-black/75">
            Loading customer orders...
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="glass-panel rounded-2xl border border-[#DCE7EE] p-8 text-center space-y-2">
            <h2 className="font-display text-base sm:text-lg font-bold text-black">
              No customer orders match this filter
            </h2>
            <p className="text-xs sm:text-sm text-black/75">
              Orders placed by any customer across devices will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence initial={false}>
              {filteredOrders.map((order) => {
                const status = getOrderStatus(order);
                const isBusy = busyOrderId === order.orderId;
                const trackingVal = trackingDrafts[order.orderId] ?? order.trackingCode ?? '';

                return (
                  <motion.article
                    key={order.orderId}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="bg-white/95 rounded-2xl border border-[#DCE7EE] overflow-hidden shadow-xs"
                  >
                    {/* Header Bar */}
                    <div className="p-4 sm:p-5 border-b border-[#DCE7EE] bg-[#F6FAFC] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] sm:text-xs text-black/75 tabular-nums">
                          <span className="font-bold text-black">#{order.orderId}</span>
                          <span>·</span>
                          <span>{order.createdAt}</span>
                          <span>·</span>
                          <span className="font-bold text-black uppercase">
                            {order.paymentMethod === 'cod' ? 'COD' : 'Card'}
                          </span>
                          <span>·</span>
                          <span>
                            {order.shippingMethod === 'express' ? 'Fast Express' : 'Standard'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <h2 className="font-display text-base sm:text-lg font-bold text-black">
                            {order.customerName}
                          </h2>
                          <span className="px-2 py-0.5 rounded bg-[#0A2342] text-white text-[11px] font-bold">
                            {formatPhp(order.total)}
                          </span>
                        </div>
                      </div>

                      {/* Admin Status Stage Buttons */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        {PIPELINE_ACTIONS.map((stage) => {
                          const StageIcon = stage.icon;
                          const isCurrent = status === stage.status;
                          return (
                            <button
                              key={stage.status}
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleStatusChange(order.orderId, stage.status)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-60 ${
                                isCurrent
                                  ? stage.status === 'cancelled'
                                    ? 'bg-black text-white'
                                    : 'bg-[#0D9488] text-white'
                                  : 'bg-white border border-[#DCE7EE] text-black hover:border-[#0D9488]'
                              }`}
                            >
                              <StageIcon className="w-3 h-3" />
                              <span>{stage.shortLabel}</span>
                            </button>
                          );
                        })}

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleDelete(order.orderId)}
                          title="Delete order record"
                          aria-label={`Delete order ${order.orderId}`}
                          className="p-1.5 rounded-md border border-[#DCE7EE] bg-white text-black/65 hover:text-black hover:border-black cursor-pointer disabled:opacity-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Customer Info + Ordered Items */}
                    <div className="p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4">
                      <div className="lg:col-span-5 p-3.5 rounded-xl bg-[#F6FAFC] border border-[#DCE7EE] space-y-2 text-xs">
                        <div className="font-bold uppercase tracking-wider text-black/70 text-[11px]">
                          Buyer &amp; Shipping Details
                        </div>
                        <div className="flex items-start gap-2 text-black">
                          <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#0D9488]" />
                          <span>
                            {order.shippingAddress}, {order.cityPostal}
                          </span>
                        </div>
                        {order.customerPhone && (
                          <div className="flex items-center gap-2 text-black tabular-nums">
                            <Phone className="w-3.5 h-3.5 shrink-0 text-[#0D9488]" />
                            <span>{order.customerPhone}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-2 text-black/80 break-all">
                          <Mail className="w-3.5 h-3.5 shrink-0 text-[#0D9488]" />
                          <span>{order.customerEmail}</span>
                        </div>

                        <div className="pt-2 border-t border-[#DCE7EE] space-y-1.5">
                          <label
                            htmlFor={`trk-${order.orderId}`}
                            className="block text-[11px] font-bold text-black/75"
                          >
                            Courier Tracking Reference
                          </label>
                          <div className="flex items-center gap-1.5">
                            <input
                              id={`trk-${order.orderId}`}
                              type="text"
                              value={trackingVal}
                              onChange={(e) =>
                                setTrackingDrafts((prev) => ({
                                  ...prev,
                                  [order.orderId]: e.target.value,
                                }))
                              }
                              className="flex-1 min-w-0 px-2.5 py-1.5 text-xs font-mono text-black bg-white rounded-md border border-[#DCE7EE] focus:outline-none focus:border-[#0D9488]"
                            />
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleSaveTracking(order)}
                              className="glossy-clickable-dark px-2.5 py-1.5 rounded-md bg-[#0A2342] text-white text-[11px] font-bold cursor-pointer whitespace-nowrap"
                            >
                              Save
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="lg:col-span-7 space-y-2">
                        <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-black/70">
                          <span>Ordered Items ({order.items.length})</span>
                          {order.statusUpdatedAt && (
                            <span className="normal-case font-medium text-black/65">
                              {order.statusUpdatedAt}
                            </span>
                          )}
                        </div>
                        <div className="space-y-2">
                          {order.items.map((item) => (
                            <div
                              key={item.cartKey}
                              className="p-2.5 rounded-xl bg-[#F6FAFC] border border-[#DCE7EE] flex items-center justify-between gap-3"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="w-10 h-10 rounded-lg overflow-hidden bg-white border border-[#DCE7EE] shrink-0">
                                  <SafeImage
                                    src={item.image}
                                    alt={item.name}
                                    fallbackTitle={item.name}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <div className="text-xs sm:text-sm font-bold text-black truncate">
                                    {item.quantity}× {item.name}
                                  </div>
                                  <div className="text-[11px] text-black/70 truncate">
                                    {item.sizeLabel} · {item.colorName}
                                    {item.addons.length > 0 ? ` · +${item.addons.join(', ')}` : ''}
                                  </div>
                                </div>
                              </div>
                              <span className="text-xs sm:text-sm font-bold text-black tabular-nums shrink-0">
                                {formatPhp(item.unitPrice * item.quantity)}
                              </span>
                            </div>
                          ))}
                        </div>
                        <div className="pt-2 flex flex-wrap items-center justify-end gap-4 text-xs text-black/75 border-t border-[#EDF4F7]">
                          <span>
                            Subtotal:{' '}
                            <strong className="text-black tabular-nums">
                              {formatPhp(order.subtotal)}
                            </strong>
                          </span>
                          <span>
                            Shipping:{' '}
                            <strong className="text-black tabular-nums">
                              {order.shippingCost === 0 ? 'Free' : formatPhp(order.shippingCost)}
                            </strong>
                          </span>
                          <span>
                            Total:{' '}
                            <strong className="text-black tabular-nums">
                              {formatPhp(order.total)}
                            </strong>
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </main>
  );
}
