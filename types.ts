// Type Definitions based on Firestore Database Entity Mapping

export enum UserRole {
  ADMIN = 'ADMIN',
  CUSTOMER = 'CUSTOMER'
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface User {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  phone?: string;
  createdAt: string; // ISO Date
  lastLogin: string;
  
  // Customer Analytics Fields
  stats: {
    firstOrderDate: string | null;
    totalSpend: number;
    totalOrders: number;
    lastVisitDate: string;
    averageOrderValue: number;
  }
}

export enum ProductStatus {
  ACTIVE = 'ACTIVE',
  DEACTIVE = 'DEACTIVE',
  ARCHIVED = 'ARCHIVED',
  DRAFT = 'DRAFT'
}

export interface ProductVariant {
  id: string;
  color: string;
  sku: string;
  price: number;
  stock: number;
  image?: string; // Main display image
  images?: string[]; // Gallery of images for this variant
}

export interface Product {
  id: string;
  name: string;
  productType: string;
  sku: string; // Base SKU
  description: string;
  price: number; // Selling Price
  comparePrice?: number; // Original / MSRP Price
  discountPercentage?: number; // Auto-calculated or manual discount
  costPrice?: number;
  stock: number; // Total Stock (Sum of variants if exists, or standalone)
  collection: string; // This acts as the Collection/Category
  status: ProductStatus;
  images: string[]; // General Gallery
  variants?: ProductVariant[]; // Color Variants
  metaTitle?: string;
  metaDescription?: string;
  tags: string[];
  updatedAt: string;
}

export interface Collection {
  id: string;
  name: string;
  description: string;
  slug: string;
  productCount: number;
}

export enum OrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
  RETURNED = 'RETURNED'
}

export interface OrderItem {
  productId: string;
  name: string;
  sku: string;
  quantity: number;
  price: number;
  cost: number;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  shippingCost: number;
  discount: number;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: 'PAID' | 'UNPAID' | 'REFUNDED' | 'FAILED';
  paymentMethod: string;
  shippingAddress: Address;
  billingAddress: Address;
  createdAt: string;
  updatedAt: string;
}

// Marketing Types
export interface Campaign {
  id: string;
  name: string;
  type: 'Email' | 'Social' | 'Discount';
  status: 'Active' | 'Scheduled' | 'Ended';
  startDate: string;
  endDate: string;
  metrics: {
    clicks: number;
    conversions: number;
    revenue: number;
  };
}

export interface Coupon {
  id: string;
  code: string;
  discountType: 'Percentage' | 'Fixed';
  value: number;
  usageCount: number;
  expiryDate: string;
  status: 'Active' | 'Expired';
}

// Content Types
export interface ContentPage {
  id: string;
  title: string;
  slug: string;
  content: string; // HTML Body
  status: 'Published' | 'Draft';
  updatedAt: string;
  author: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  image: string;
  status: 'Published' | 'Draft';
  author: string;
  publishedAt: string;
  tags: string[];
}

export interface MenuItem {
    id: string;
    label: string;
    url: string;
    type: 'Custom' | 'Page' | 'Collection';
    target?: string;
}

export interface Menu {
    id: string;
    name: string;
    location: 'Header' | 'Footer' | 'Sidebar' | 'Mobile';
    items: MenuItem[];
}

// Media Library Types
export type MediaType = 'image' | 'video' | 'animation';

export interface MediaFile {
    id: string;
    name: string;
    url: string;
    thumbnailUrl?: string; // For videos
    type: MediaType;
    size: number; // in bytes
    mimeType: string;
    createdAt: string;
    linkedProductIds: string[]; // IDs of products using this media
}

// Store/Inventory Types
export interface Store {
  id: string;
  name: string;
  location: string;
  type: 'Physical' | 'Warehouse' | 'Virtual';
  manager: string;
  contact: string;
  status: 'Active' | 'Inactive';
}

// Returns (RMA) Types
export interface RMA {
  id: string;
  orderId: string;
  customerName: string;
  requestDate: string;
  items: { productName: string; qty: number; reason: string }[];
  status: 'Requested' | 'Approved' | 'Received' | 'Refunded' | 'Rejected';
  resolution: 'Refund' | 'Exchange' | 'Store Credit';
}

// System Settings
export interface SystemSettings {
  // General
  storeName: string;
  storeEmail: string;
  storePhone: string;
  storeAddress: string;
  storeLogo?: string;
  maintenanceMode: boolean;

  // Social Media
  socialFacebook?: string;
  socialInstagram?: string;
  socialTwitter?: string;
  
  // Localization
  currency: string;
  currencySymbol: string;
  timezone: string;
  weightUnit: 'kg' | 'lb';
  dimensionUnit: 'cm' | 'in';
  
  // Orders & Inventory
  taxRate: number;
  taxName: string; // e.g. VAT, GST
  lowStockThreshold: number;
  orderIdPrefix: string;
  
  // Shipping
  shippingFlatRate: number;
  freeShippingThreshold: number;
  
  // Payments
  enableStripe: boolean;
  stripePublishableKey?: string;
  enablePaypal: boolean;
  paypalClientId?: string;
  enableCod: boolean;
  
  // Notifications
  notificationsEnabled: boolean;
  emailSenderName: string;
  adminEmails?: string;

  // SEO & Analytics
  seoMetaTitle?: string;
  seoMetaDescription?: string;
  googleAnalyticsId?: string;
}

// Notifications & Logs
export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  isRead: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  action: string;
  user: string;
  timestamp: string;
  details: string;
}

// Analytics Interfaces
export interface SalesDataPoint {
  date: string; // YYYY-MM-DD
  revenue: number;
  orders: number;
  newCustomers: number;
  returningCustomers: number;
}

export interface DashboardMetrics {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  newCustomers: number;
  conversionRate: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}