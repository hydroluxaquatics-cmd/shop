export type NavSection = 'shop' | 'about' | 'guides' | 'reviews' | 'faq' | 'orders' | 'admin';

export type OrderStatus =
  | 'confirmed'
  | 'inspection'
  | 'packed'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type ProductCategory = 'all' | 'all-in-one' | 'lighting' | 'oxygen' | 'heating';

export interface ProductSizeOption {
  id: string;
  label: string;
  capacity: string;
  dimensions: string;
  powerSpec: string;
  priceDelta: number;
  visualScale: number;
  visualAspect: string;
  image?: string;
}

export interface ProductColorOption {
  id: string;
  name: string;
  hex: string;
  secondaryHex?: string;
  finishNote: string;
}

export interface ProductAddon {
  id: string;
  name: string;
  description: string;
  price: number;
}

export interface IncludedComponentSpec {
  pillar: 'Aquarium' | 'Oxygen' | 'Lighting' | 'Heating';
  title: string;
  detail: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabel: string;
  tagline: string;
  description: string;
  basePrice: number;
  image: string;
  availability: string;
  sizes: ProductSizeOption[];
  colors: ProductColorOption[];
  addons: ProductAddon[];
  includedComponents: IncludedComponentSpec[];
}

export interface CartItem {
  cartKey: string;
  productId: string;
  name: string;
  image: string;
  categoryLabel: string;
  sizeLabel: string;
  colorName: string;
  colorHex: string;
  colorSecondaryHex?: string;
  addons: string[];
  unitPrice: number;
  quantity: number;
}

export interface OrderRecord {
  orderId: string;
  customerUid?: string;
  createdAt: string;
  customerName: string;
  customerPhone?: string;
  customerEmail: string;
  shippingAddress: string;
  cityPostal: string;
  shippingMethod: 'standard' | 'express';
  paymentMethod: 'card' | 'cod';
  items: CartItem[];
  subtotal: number;
  shippingCost: number;
  total: number;
  status?: OrderStatus;
  statusUpdatedAt?: string;
  estimatedWindow?: string;
  trackingCode?: string;
}

export interface CustomerReview {
  id: string;
  authorUid?: string;
  author: string;
  location: string;
  productName: string;
  variantSummary: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
  verified: boolean;
}

export interface CareGuide {
  id: string;
  stepNumber: string;
  title: string;
  duration: string;
  difficulty: string;
  summary: string;
  hardwareFocus: string;
  steps: {
    id: string;
    heading: string;
    instruction: string;
    targetMetric: string;
  }[];
}

export interface FaqItem {
  id: string;
  category: 'All-in-One Kits' | 'Sizing & Finishes' | 'Fish Care' | 'Shipping & Warranty';
  question: string;
  answer: string;
}

export interface FocusedInfoPayload {
  kicker: string;
  title: string;
  body: string;
  detail?: string;
  highlights?: string[];
  actionLabel?: string;
  onAction?: () => void;
}
