import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../firebase';
import { INITIAL_REVIEWS } from '../data/content';
import {
  CartItem,
  CustomerReview,
  FocusedInfoPayload,
  NavSection,
  OrderRecord,
  OrderStatus,
} from '../types';

interface AdminOrderPatch {
  status?: OrderStatus;
  trackingCode?: string;
  estimatedWindow?: string;
}

interface StoreContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
  activeSection: NavSection;
  setActiveSection: (section: NavSection) => void;
  cart: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
  selectedProductId: string | null;
  openProductConfigurator: (productId: string) => void;
  closeProductConfigurator: () => void;
  addToCart: (item: CartItem) => void;
  updateCartQuantity: (cartKey: string, delta: number) => void;
  removeFromCart: (cartKey: string) => void;
  clearCart: () => void;
  orders: OrderRecord[];
  ordersLoading: boolean;
  adminOrders: OrderRecord[];
  adminOrdersLoading: boolean;
  placeOrder: (order: OrderRecord) => Promise<OrderRecord>;
  cancelMyOrder: (orderId: string) => Promise<void>;
  confirmOrderReceived: (orderId: string) => Promise<void>;
  adminUpdateOrder: (orderId: string, patch: AdminOrderPatch) => Promise<void>;
  adminDeleteOrder: (orderId: string) => Promise<void>;
  reviews: CustomerReview[];
  addReview: (review: Omit<CustomerReview, 'id' | 'createdAt' | 'verified'>) => Promise<boolean>;
  completedGuideSteps: string[];
  toggleGuideStep: (stepId: string) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  focusedInfo: FocusedInfoPayload | null;
  openFocusedInfo: (info: FocusedInfoPayload) => void;
  closeFocusedInfo: () => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const STORAGE_KEYS = {
  cart: 'hydrolux_cart_php_v9',
  guideSteps: 'hydrolux_guide_steps_v1',
};

const STATUS_LABELS: Record<OrderStatus, string> = {
  confirmed: 'Order Confirmed',
  inspection: 'Pre-Ship Quality Check',
  packed: 'Foam-Crated & Ready',
  shipped: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function getTimeMillis(value: unknown): number {
  if (
    value &&
    typeof value === 'object' &&
    'toMillis' in value &&
    typeof (value as { toMillis: () => number }).toMillis === 'function'
  ) {
    return (value as { toMillis: () => number }).toMillis();
  }
  return 0;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const [activeSection, setActiveSection] = useState<NavSection>(() =>
    typeof window !== 'undefined' && window.location.hash === '#admin' ? 'admin' : 'shop',
  );
  const [cart, setCart] = useState<CartItem[]>(() => readStorage<CartItem[]>(STORAGE_KEYS.cart, []));
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [adminOrders, setAdminOrders] = useState<OrderRecord[]>([]);
  const [adminOrdersLoading, setAdminOrdersLoading] = useState(false);
  const [reviews, setReviews] = useState<CustomerReview[]>(INITIAL_REVIEWS);
  const [completedGuideSteps, setCompletedGuideSteps] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.guideSteps, []),
  );

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [focusedInfo, setFocusedInfo] = useState<FocusedInfoPayload | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.guideSteps, JSON.stringify(completedGuideSteps));
    } catch {
      // Ignore storage quota errors
    }
  }, [completedGuideSteps]);

  // Listen to Firebase Authentication state & determine Admin capability
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      const matchesOwnerEmail =
        Boolean(nextUser.emailVerified) &&
        nextUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

      if (matchesOwnerEmail) {
        setIsAdmin(true);
        setAuthReady(true);
        return;
      }

      try {
        const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
        setIsAdmin(adminSnap.exists());
      } catch {
        setIsAdmin(false);
      } finally {
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, []);

  // Subscribe to customer's own orders
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setOrders([]);
      setOrdersLoading(false);
      return;
    }

    setOrdersLoading(true);
    const path = 'orders';
    const customerOrdersQuery = query(
      collection(db, path),
      where('customerUid', '==', user.uid),
      limit(50),
    );

    const unsubscribe = onSnapshot(
      customerOrdersQuery,
      (snapshot) => {
        const list = snapshot.docs
          .map((d) => ({ data: d.data() as OrderRecord & { createdAtTimestamp?: unknown } }))
          .sort(
            (a, b) =>
              getTimeMillis(b.data.createdAtTimestamp) - getTimeMillis(a.data.createdAtTimestamp),
          )
          .map(({ data }) => data);
        setOrders(list);
        setOrdersLoading(false);
      },
      (error) => {
        setOrdersLoading(false);
        handleFirestoreError(error, OperationType.LIST, path);
      },
    );

    return unsubscribe;
  }, [authReady, user]);

  // Subscribe to all store orders ONLY for verified Admin users
  useEffect(() => {
    if (!authReady || !user || !isAdmin) {
      setAdminOrders([]);
      setAdminOrdersLoading(false);
      return;
    }

    setAdminOrdersLoading(true);
    const path = 'orders';
    const allOrdersQuery = query(collection(db, path), limit(100));

    const unsubscribe = onSnapshot(
      allOrdersQuery,
      (snapshot) => {
        const list = snapshot.docs
          .map((d) => ({ data: d.data() as OrderRecord & { createdAtTimestamp?: unknown } }))
          .sort(
            (a, b) =>
              getTimeMillis(b.data.createdAtTimestamp) - getTimeMillis(a.data.createdAtTimestamp),
          )
          .map(({ data }) => data);
        setAdminOrders(list);
        setAdminOrdersLoading(false);
      },
      (error) => {
        setAdminOrdersLoading(false);
        handleFirestoreError(error, OperationType.LIST, path);
      },
    );

    return unsubscribe;
  }, [authReady, user, isAdmin]);

  // Subscribe to public storefront customer reviews
  useEffect(() => {
    const path = 'reviews';
    const reviewsQuery = query(collection(db, path), limit(50));
    const unsubscribe = onSnapshot(
      reviewsQuery,
      (snapshot) => {
        const list = snapshot.docs
          .map((d) => ({ data: d.data() as CustomerReview & { createdAtTimestamp?: unknown } }))
          .sort(
            (a, b) =>
              getTimeMillis(b.data.createdAtTimestamp) - getTimeMillis(a.data.createdAtTimestamp),
          )
          .map(({ data }) => data);
        setReviews(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      },
    );
    return unsubscribe;
  }, []);

  const signInWithGoogle = async (): Promise<User | null> => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      showToast(`Signed in as ${cred.user.displayName || cred.user.email}`);
      return cred.user;
    } catch (error) {
      const code = (error as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return null;
      }
      showToast('Could not complete Google sign-in. Please allow popups and retry.');
      return null;
    }
  };

  const signOutUser = async () => {
    await signOut(auth);
    showToast('Signed out of HydroLux.');
  };

  const openProductConfigurator = (productId: string) => {
    setSelectedProductId(productId);
  };

  const closeProductConfigurator = () => {
    setSelectedProductId(null);
  };

  const openFocusedInfo = (info: FocusedInfoPayload) => {
    setFocusedInfo(info);
  };

  const closeFocusedInfo = () => {
    setFocusedInfo(null);
  };

  const addToCart = (item: CartItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.cartKey === item.cartKey);
      if (existing) {
        return prev.map((c) =>
          c.cartKey === item.cartKey ? { ...c, quantity: c.quantity + item.quantity } : c,
        );
      }
      return [...prev, item];
    });
    setSelectedProductId(null);
    setIsCartOpen(true);
    showToast(`Added ${item.name} (${item.sizeLabel}) to bag`);
  };

  const updateCartQuantity = (cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.cartKey === cartKey ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0),
    );
  };

  const removeFromCart = (cartKey: string) => {
    setCart((prev) => prev.filter((c) => c.cartKey !== cartKey));
  };

  const clearCart = () => {
    setCart([]);
  };

  const placeOrder = async (order: OrderRecord): Promise<OrderRecord> => {
    const activeUser = auth.currentUser;
    if (!activeUser) {
      throw new Error('Please sign in with Google before placing an order.');
    }

    const normalizedOrder: OrderRecord = {
      ...order,
      customerUid: activeUser.uid,
      customerPhone: order.customerPhone ?? '',
      status: 'confirmed',
      statusUpdatedAt:
        order.statusUpdatedAt ??
        `Confirmed ${new Date().toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
        })}`,
      estimatedWindow:
        order.estimatedWindow ??
        (order.shippingMethod === 'express'
          ? '1–2 business days (Metro Manila & nearby Luzon)'
          : '2–7 business days nationwide'),
      trackingCode:
        order.trackingCode ?? `PH-${Math.floor(10000000 + Math.random() * 89999999)}`,
    };

    const path = `orders/${normalizedOrder.orderId}`;
    try {
      await setDoc(doc(db, 'orders', normalizedOrder.orderId), {
        ...normalizedOrder,
        createdAtTimestamp: serverTimestamp(),
        updatedAtTimestamp: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }

    setCart([]);
    showToast(`Order #${normalizedOrder.orderId} saved and confirmed.`);
    return normalizedOrder;
  };

  const cancelMyOrder = async (orderId: string) => {
    const nowLabel = new Date().toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
    const path = `orders/${orderId}`;
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: 'cancelled',
        statusUpdatedAt: `Cancelled by customer at ${nowLabel}`,
        updatedAtTimestamp: serverTimestamp(),
      });
      showToast(`Order #${orderId} cancelled.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const confirmOrderReceived = async (orderId: string) => {
    const nowLabel = new Date().toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
    const path = `orders/${orderId}`;
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: 'delivered',
        statusUpdatedAt: `Confirmed received at ${nowLabel}`,
        updatedAtTimestamp: serverTimestamp(),
      });
      showToast(`Order #${orderId} marked delivered.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const adminUpdateOrder = async (orderId: string, patch: AdminOrderPatch) => {
    const nowLabel = new Date().toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
    const payload: Record<string, unknown> = {
      updatedAtTimestamp: serverTimestamp(),
    };
    if (patch.status) {
      payload.status = patch.status;
      payload.statusUpdatedAt = `${STATUS_LABELS[patch.status]} · ${nowLabel}`;
    } else {
      payload.statusUpdatedAt = `Dispatch details updated · ${nowLabel}`;
    }
    if (patch.trackingCode !== undefined) {
      payload.trackingCode = patch.trackingCode;
    }
    if (patch.estimatedWindow !== undefined) {
      payload.estimatedWindow = patch.estimatedWindow;
    }

    const path = `orders/${orderId}`;
    try {
      await updateDoc(doc(db, 'orders', orderId), payload);
      showToast(
        patch.status
          ? `Order #${orderId} → ${STATUS_LABELS[patch.status]}`
          : `Order #${orderId} updated`,
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const adminDeleteOrder = async (orderId: string) => {
    const path = `orders/${orderId}`;
    try {
      await deleteDoc(doc(db, 'orders', orderId));
      showToast(`Order #${orderId} removed.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const addReview = async (
    reviewInput: Omit<CustomerReview, 'id' | 'createdAt' | 'verified'>,
  ): Promise<boolean> => {
    let activeUser = auth.currentUser;
    if (!activeUser) {
      activeUser = await signInWithGoogle();
      if (!activeUser) return false;
    }

    const reviewId = `rev-${Date.now()}`;
    const newReview: CustomerReview = {
      ...reviewInput,
      id: reviewId,
      authorUid: activeUser.uid,
      createdAt: new Date().toISOString().slice(0, 10),
      verified: true,
    };
    const path = `reviews/${reviewId}`;
    try {
      await setDoc(doc(db, 'reviews', reviewId), {
        ...newReview,
        createdAtTimestamp: serverTimestamp(),
      });
      showToast('Thank you — your review is now live.');
      return true;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const toggleGuideStep = (stepId: string) => {
    setCompletedGuideSteps((prev) =>
      prev.includes(stepId) ? prev.filter((id) => id !== stepId) : [...prev, stepId],
    );
  };

  return (
    <StoreContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        signInWithGoogle,
        signOutUser,
        activeSection,
        setActiveSection,
        cart,
        isCartOpen,
        setIsCartOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
        selectedProductId,
        openProductConfigurator,
        closeProductConfigurator,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        orders,
        ordersLoading,
        adminOrders,
        adminOrdersLoading,
        placeOrder,
        cancelMyOrder,
        confirmOrderReceived,
        adminUpdateOrder,
        adminDeleteOrder,
        reviews,
        addReview,
        completedGuideSteps,
        toggleGuideStep,
        toastMessage,
        showToast,
        focusedInfo,
        openFocusedInfo,
        closeFocusedInfo,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return ctx;
}
