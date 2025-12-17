import { 
  Product, ProductStatus, Collection, Order, OrderStatus, User, UserRole, 
  Campaign, Coupon, ContentPage, BlogPost, Menu, Store, RMA, SystemSettings, 
  Notification, AuditLog, DashboardMetrics, SalesDataPoint, MediaFile, MediaType,
  ProductVariant
} from '../types';
import { AnalyticsService } from './analytics';

// Storage Keys
const KEYS = {
  PRODUCTS: 'nexus_products',
  COLLECTIONS: 'nexus_collections',
  ORDERS: 'nexus_orders',
  USERS: 'nexus_users',
  CAMPAIGNS: 'nexus_campaigns',
  COUPONS: 'nexus_coupons',
  PAGES: 'nexus_pages',
  BLOGS: 'nexus_blogs',
  MENUS: 'nexus_menus',
  STORES: 'nexus_stores',
  RMAS: 'nexus_rmas',
  SETTINGS: 'nexus_settings',
  NOTIFICATIONS: 'nexus_notifications',
  LOGS: 'nexus_logs',
  MEDIA: 'nexus_media'
};

// Initial Data Helpers
const INITIAL_SETTINGS: SystemSettings = {
  storeName: 'Lora Halle',
  storeEmail: 'support@lorahalle.com',
  storePhone: '+91 98765 43210',
  storeAddress: '123 Fashion Street, Mumbai, MH 400001',
  storeLogo: '',
  maintenanceMode: false,
  currency: 'INR',
  currencySymbol: '₹',
  timezone: 'Asia/Kolkata',
  weightUnit: 'kg',
  dimensionUnit: 'cm',
  taxRate: 18.0,
  taxName: 'GST',
  lowStockThreshold: 10,
  orderIdPrefix: 'ORD-',
  shippingFlatRate: 100.00,
  freeShippingThreshold: 2000,
  enableStripe: true,
  stripePublishableKey: 'pk_test_...',
  enablePaypal: true,
  enableCod: true,
  notificationsEnabled: true,
  emailSenderName: 'Lora Halle Orders',
  adminEmails: 'admin@lorahalle.com',
  seoMetaTitle: 'Lora Halle - Luxury Fashion',
  seoMetaDescription: 'Discover the latest trends in luxury fashion.',
  socialInstagram: 'https://instagram.com/lorahalle'
};

class MockBackendService {
  private products: Product[] = [];
  private collections: Collection[] = [];
  private orders: Order[] = [];
  private users: User[] = [];
  private campaigns: Campaign[] = [];
  private coupons: Coupon[] = [];
  private pages: ContentPage[] = [];
  private blogs: BlogPost[] = [];
  private menus: Menu[] = [];
  private stores: Store[] = [];
  private rmas: RMA[] = [];
  private settings: SystemSettings = INITIAL_SETTINGS;
  private notifications: Notification[] = [];
  private logs: AuditLog[] = [];
  private media: MediaFile[] = [];

  constructor() {
    this.init();
  }

  private init() {
    this.load(KEYS.PRODUCTS, 'products', []);
    this.load(KEYS.COLLECTIONS, 'collections', []);
    this.load(KEYS.ORDERS, 'orders', []);
    this.load(KEYS.USERS, 'users', []);
    this.load(KEYS.CAMPAIGNS, 'campaigns', []);
    this.load(KEYS.COUPONS, 'coupons', []);
    this.load(KEYS.PAGES, 'pages', []);
    this.load(KEYS.BLOGS, 'blogs', []);
    this.load(KEYS.MENUS, 'menus', []);
    this.load(KEYS.STORES, 'stores', []);
    this.load(KEYS.RMAS, 'rmas', []);
    this.load(KEYS.SETTINGS, 'settings', INITIAL_SETTINGS);
    this.load(KEYS.NOTIFICATIONS, 'notifications', []);
    this.load(KEYS.LOGS, 'logs', []);
    this.load(KEYS.MEDIA, 'media', []);

    // Seed Data if empty
    if (this.products.length === 0) this.seedData();
  }

  private load(key: string, prop: string, defaultVal: any) {
    const stored = localStorage.getItem(key);
    if (stored) {
      try {
        (this as any)[prop] = JSON.parse(stored);
      } catch (e) {
        (this as any)[prop] = defaultVal;
      }
    } else {
      (this as any)[prop] = defaultVal;
    }
  }

  private save(key: string, data: any) {
    localStorage.setItem(key, JSON.stringify(data));
  }

  private seedData() {
    // Basic Seeding for Demo with INR prices
    this.products = [
      { id: '1', name: 'Silk Summer Dress', productType: 'Dress', sku: 'DRS-001', description: 'Lightweight silk dress.', price: 2499, stock: 50, collection: 'Summer Collection', status: ProductStatus.ACTIVE, images: [], tags: ['summer', 'silk'], updatedAt: new Date().toISOString() },
      { id: '2', name: 'Leather Jacket', productType: 'Jacket', sku: 'JKT-009', description: 'Genuine leather.', price: 8999, stock: 15, collection: 'Winter Essentials', status: ProductStatus.ACTIVE, images: [], tags: ['leather', 'winter'], updatedAt: new Date().toISOString() }
    ];
    this.save(KEYS.PRODUCTS, this.products);

    this.collections = [
      { id: '1', name: 'Summer Collection', description: 'Breezy styles.', slug: 'summer-collection', productCount: 1 },
      { id: '2', name: 'Winter Essentials', description: 'Stay warm.', slug: 'winter-essentials', productCount: 1 }
    ];
    this.save(KEYS.COLLECTIONS, this.collections);
    
    this.users = [
      { uid: 'u1', email: 'jane@example.com', displayName: 'Jane Doe', role: UserRole.CUSTOMER, createdAt: new Date().toISOString(), lastLogin: new Date().toISOString(), stats: { firstOrderDate: null, totalSpend: 0, totalOrders: 0, lastVisitDate: new Date().toISOString(), averageOrderValue: 0 } }
    ];
    this.save(KEYS.USERS, this.users);
  }

  // --- LOGGING ---
  addLog(action: string, details: string) {
    const log: AuditLog = {
      id: Math.random().toString(36).substr(2, 9),
      action,
      user: 'Admin User',
      timestamp: new Date().toISOString(),
      details
    };
    this.logs.unshift(log);
    this.save(KEYS.LOGS, this.logs);
  }

  getLogs() { return this.logs; }

  // --- NOTIFICATIONS ---
  getNotifications() { return this.notifications; }
  
  markNotificationRead(id: string) {
    const idx = this.notifications.findIndex(n => n.id === id);
    if (idx !== -1) {
      this.notifications[idx].isRead = true;
      this.save(KEYS.NOTIFICATIONS, this.notifications);
    }
  }

  markAllNotificationsRead() {
    this.notifications.forEach(n => n.isRead = true);
    this.save(KEYS.NOTIFICATIONS, this.notifications);
  }

  private addNotification(title: string, message: string, type: 'info'|'success'|'warning'|'error' = 'info') {
    const n: Notification = {
      id: Math.random().toString(36).substr(2, 9),
      title,
      message,
      type,
      isRead: false,
      createdAt: new Date().toISOString()
    };
    this.notifications.unshift(n);
    this.save(KEYS.NOTIFICATIONS, this.notifications);
  }

  // --- DASHBOARD ---
  getDashboardStats(startDate: Date, endDate: Date) {
    return AnalyticsService.getDashboardMetrics(startDate, endDate, this.orders, this.users);
  }

  // --- PRODUCTS ---
  getProducts() { return this.products; }

  addProduct(product: Partial<Product>) {
    const newProduct: Product = {
      id: Math.random().toString(36).substr(2, 9),
      name: product.name || 'Untitled',
      productType: product.productType || 'General',
      sku: product.sku || 'N/A',
      description: product.description || '',
      price: product.price || 0,
      comparePrice: product.comparePrice,
      discountPercentage: product.discountPercentage,
      stock: product.stock || 0,
      collection: product.collection || 'Uncategorized',
      status: product.status || ProductStatus.DRAFT,
      images: product.images || [],
      variants: product.variants || [],
      tags: product.tags || [],
      metaTitle: product.metaTitle,
      metaDescription: product.metaDescription,
      updatedAt: new Date().toISOString()
    };
    this.products.unshift(newProduct);
    this.save(KEYS.PRODUCTS, this.products);
    this.addLog('Create Product', `Created product ${newProduct.sku}`);
    this.addNotification('Product Created', `${newProduct.name} has been added to the catalog.`, 'success');
    return newProduct;
  }

  updateProduct(id: string, updates: Partial<Product>) {
    const idx = this.products.findIndex(p => p.id === id);
    if (idx !== -1) {
      this.products[idx] = { ...this.products[idx], ...updates, updatedAt: new Date().toISOString() };
      this.save(KEYS.PRODUCTS, this.products);
      this.addLog('Update Product', `Updated product ${this.products[idx].sku}`);
      return true;
    }
    return false;
  }

  deleteProduct(id: string) {
    this.products = this.products.filter(p => p.id !== id);
    this.save(KEYS.PRODUCTS, this.products);
    this.addLog('Delete Product', `Deleted product ${id}`);
  }

  bulkImportProducts(csvData: any[]) {
    let count = 0;
    csvData.forEach(row => {
        if (row.name) {
            this.addProduct({
                name: row.name,
                sku: row.sku,
                description: row.description,
                price: parseFloat(row.price) || 0,
                stock: parseInt(row.stock) || 0,
                collection: row.collection,
                images: row.image_url ? row.image_url.split(';') : [],
                metaTitle: row.meta_title,
                metaDescription: row.meta_description,
                tags: row.tags ? row.tags.split(';') : [],
                status: ProductStatus.ACTIVE
            });
            count++;
        }
    });
    return count;
  }

  // --- COLLECTIONS ---
  getCollections() { return this.collections; }

  addCollection(col: Partial<Collection>) {
    const newCol: Collection = {
      id: Math.random().toString(36).substr(2, 9),
      name: col.name || 'New Collection',
      description: col.description || '',
      slug: col.slug || col.name?.toLowerCase().replace(/\s+/g, '-') || 'new-col',
      productCount: 0
    };
    this.collections.push(newCol);
    this.save(KEYS.COLLECTIONS, this.collections);
    this.addLog('Create Collection', `Created collection ${newCol.name}`);
  }

  updateCollection(id: string, updates: Partial<Collection>) {
    const idx = this.collections.findIndex(c => c.id === id);
    if (idx !== -1) {
      this.collections[idx] = { ...this.collections[idx], ...updates };
      this.save(KEYS.COLLECTIONS, this.collections);
    }
  }

  deleteCollection(id: string) {
    this.collections = this.collections.filter(c => c.id !== id);
    this.save(KEYS.COLLECTIONS, this.collections);
  }

  // --- ORDERS ---
  getOrders() { return this.orders; }

  createOrder(data: { customerName: string, customerId?: string, totalAmount: number, items: any[] }) {
    // 1. Stock Validation First
    for (const item of data.items) {
        const p = this.products.find(prod => prod.id === item.productId);
        if (!p) throw new Error(`Product not found: ${item.name}`);
        if (p.stock < item.quantity) throw new Error(`Insufficient stock for ${p.name}. Available: ${p.stock}`);
    }

    const newOrder: Order = {
      id: this.settings.orderIdPrefix + Math.floor(1000 + Math.random() * 9000),
      customerId: data.customerId || 'guest',
      customerName: data.customerName,
      customerEmail: 'guest@example.com', // In a real app, fetch from customer ID
      items: data.items,
      subtotal: data.totalAmount,
      tax: 0,
      shippingCost: 0,
      discount: 0,
      totalAmount: data.totalAmount,
      status: OrderStatus.PENDING,
      paymentStatus: 'PAID',
      paymentMethod: 'Manual',
      shippingAddress: { street: '', city: '', state: '', zipCode: '', country: '' },
      billingAddress: { street: '', city: '', state: '', zipCode: '', country: '' },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.orders.unshift(newOrder);
    this.save(KEYS.ORDERS, this.orders);
    
    // 2. Update Stock
    data.items.forEach(item => {
        const p = this.products.find(prod => prod.id === item.productId);
        if(p) {
            this.updateProduct(p.id, { stock: Math.max(0, p.stock - item.quantity) });
        }
    });

    // 3. Update Customer Analytics (If registered)
    if (data.customerId && data.customerId !== 'guest') {
        const userIdx = this.users.findIndex(u => u.uid === data.customerId);
        if (userIdx !== -1) {
            const user = this.users[userIdx];
            user.stats.totalSpend += data.totalAmount;
            user.stats.totalOrders += 1;
            user.stats.lastVisitDate = new Date().toISOString();
            if (!user.stats.firstOrderDate) user.stats.firstOrderDate = new Date().toISOString();
            
            // Recalculate AOV
            user.stats.averageOrderValue = user.stats.totalSpend / user.stats.totalOrders;
            
            this.users[userIdx] = user;
            this.save(KEYS.USERS, this.users);
        }
    }

    this.addLog('Create Order', `Created order ${newOrder.id}`);
    this.addNotification('New Order', `Order ${newOrder.id} placed manually.`, 'success');
  }

  // --- CUSTOMERS ---
  getCustomers() { return this.users; }
  
  addCustomer(data: Partial<User>) {
      const newUser: User = {
          uid: Math.random().toString(36).substr(2, 9),
          email: data.email || '',
          displayName: data.displayName || 'Customer',
          role: UserRole.CUSTOMER,
          phone: data.phone,
          createdAt: new Date().toISOString(),
          lastLogin: '',
          stats: { firstOrderDate: null, totalSpend: 0, totalOrders: 0, lastVisitDate: '', averageOrderValue: 0 }
      };
      this.users.push(newUser);
      this.save(KEYS.USERS, this.users);
      this.addLog('Create Customer', `Created customer ${newUser.email}`);
  }

  // --- MARKETING ---
  getCampaigns() { return this.campaigns; }
  addCampaign(data: Partial<Campaign>) {
      const c: Campaign = {
          id: Math.random().toString(36).substr(2, 9),
          name: data.name || 'New Campaign',
          type: data.type || 'Email',
          status: data.status || 'Scheduled',
          startDate: data.startDate || '',
          endDate: data.endDate || '',
          metrics: { clicks: 0, conversions: 0, revenue: 0 }
      };
      this.campaigns.push(c);
      this.save(KEYS.CAMPAIGNS, this.campaigns);
  }
  deleteCampaign(id: string) {
      this.campaigns = this.campaigns.filter(c => c.id !== id);
      this.save(KEYS.CAMPAIGNS, this.campaigns);
  }

  getCoupons() { return this.coupons; }
  addCoupon(data: Partial<Coupon>) {
      const c: Coupon = {
          id: Math.random().toString(36).substr(2, 9),
          code: data.code || 'CODE',
          discountType: data.discountType || 'Percentage',
          value: data.value || 0,
          usageCount: 0,
          expiryDate: data.expiryDate || '',
          status: 'Active'
      };
      this.coupons.push(c);
      this.save(KEYS.COUPONS, this.coupons);
  }
  deleteCoupon(id: string) {
      this.coupons = this.coupons.filter(c => c.id !== id);
      this.save(KEYS.COUPONS, this.coupons);
  }

  // --- CONTENT ---
  getPages() { return this.pages; }
  addPage(data: Partial<ContentPage>) {
      const p: ContentPage = {
          id: Math.random().toString(36).substr(2, 9),
          title: data.title || 'Untitled',
          slug: data.slug || 'untitled',
          content: data.content || '',
          status: data.status || 'Draft',
          updatedAt: new Date().toISOString(),
          author: 'Admin'
      };
      this.pages.push(p);
      this.save(KEYS.PAGES, this.pages);
  }
  updatePage(id: string, updates: Partial<ContentPage>) {
      const idx = this.pages.findIndex(p => p.id === id);
      if(idx !== -1) {
          this.pages[idx] = { ...this.pages[idx], ...updates, updatedAt: new Date().toISOString() };
          this.save(KEYS.PAGES, this.pages);
      }
  }
  deletePage(id: string) {
      this.pages = this.pages.filter(p => p.id !== id);
      this.save(KEYS.PAGES, this.pages);
  }

  getBlogs() { return this.blogs; }
  addBlog(data: Partial<BlogPost>) {
      const b: BlogPost = {
          id: Math.random().toString(36).substr(2, 9),
          title: data.title || 'New Post',
          slug: data.slug || 'new-post',
          content: data.content || '',
          excerpt: data.excerpt || '',
          image: data.image || '',
          status: data.status || 'Draft',
          author: 'Admin',
          publishedAt: new Date().toISOString(),
          tags: data.tags || []
      };
      this.blogs.push(b);
      this.save(KEYS.BLOGS, this.blogs);
  }
  updateBlog(id: string, updates: Partial<BlogPost>) {
      const idx = this.blogs.findIndex(b => b.id === id);
      if(idx !== -1) {
          this.blogs[idx] = { ...this.blogs[idx], ...updates };
          this.save(KEYS.BLOGS, this.blogs);
      }
  }
  deleteBlog(id: string) {
      this.blogs = this.blogs.filter(b => b.id !== id);
      this.save(KEYS.BLOGS, this.blogs);
  }

  getMenus() { return this.menus; }
  addMenu(data: Partial<Menu>) {
      const m: Menu = {
          id: Math.random().toString(36).substr(2, 9),
          name: data.name || 'Menu',
          location: data.location || 'Header',
          items: []
      };
      this.menus.push(m);
      this.save(KEYS.MENUS, this.menus);
  }
  updateMenu(id: string, updates: Partial<Menu>) {
      const idx = this.menus.findIndex(m => m.id === id);
      if(idx !== -1) {
          this.menus[idx] = { ...this.menus[idx], ...updates };
          this.save(KEYS.MENUS, this.menus);
      }
  }
  deleteMenu(id: string) {
      this.menus = this.menus.filter(m => m.id !== id);
      this.save(KEYS.MENUS, this.menus);
  }

  // --- STORES ---
  getStores() { return this.stores; }
  addStore(data: Partial<Store>) {
      const s: Store = {
          id: Math.random().toString(36).substr(2, 9),
          name: data.name || 'Store',
          location: data.location || '',
          type: data.type || 'Physical',
          manager: data.manager || '',
          contact: '',
          status: 'Active'
      };
      this.stores.push(s);
      this.save(KEYS.STORES, this.stores);
  }
  updateStore(id: string, updates: Partial<Store>) {
      const idx = this.stores.findIndex(s => s.id === id);
      if(idx !== -1) {
          this.stores[idx] = { ...this.stores[idx], ...updates };
          this.save(KEYS.STORES, this.stores);
      }
  }
  deleteStore(id: string) {
      this.stores = this.stores.filter(s => s.id !== id);
      this.save(KEYS.STORES, this.stores);
  }

  // --- RMAS ---
  getRmas() { return this.rmas; }
  updateRmaStatus(id: string, status: string) {
      // Mock implementation since RMAs are usually generated from orders
      console.log(`Updated RMA ${id} to ${status}`);
  }

  // --- SETTINGS ---
  getSettings() { return this.settings; }
  updateSettings(newSettings: SystemSettings) {
      this.settings = newSettings;
      this.save(KEYS.SETTINGS, this.settings);
      this.addLog('Update Settings', 'System settings updated');
  }

  // --- MEDIA ---
  getMedia() { return this.media; }
  
  async uploadMedia(file: File): Promise<MediaFile> {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const url = e.target?.result as string;
            const newFile: MediaFile = {
                id: Math.random().toString(36).substr(2, 9),
                name: file.name,
                url: url,
                type: file.type.startsWith('video/') ? 'video' : 'image',
                size: file.size,
                mimeType: file.type,
                createdAt: new Date().toISOString(),
                linkedProductIds: []
            };
            this.media.unshift(newFile);
            this.save(KEYS.MEDIA, this.media);
            resolve(newFile);
        };
        reader.readAsDataURL(file);
    });
  }

  deleteMedia(id: string) {
      this.media = this.media.filter(m => m.id !== id);
      this.save(KEYS.MEDIA, this.media);
  }

  updateMedia(id: string, updates: Partial<MediaFile>) {
      const idx = this.media.findIndex(m => m.id === id);
      if (idx !== -1) {
          this.media[idx] = { ...this.media[idx], ...updates };
          this.save(KEYS.MEDIA, this.media);
      }
  }

  linkMediaToProduct(mediaId: string, productId: string) {
      const mIdx = this.media.findIndex(m => m.id === mediaId);
      if (mIdx !== -1) {
          const m = this.media[mIdx];
          if (!m.linkedProductIds.includes(productId)) {
              m.linkedProductIds.push(productId);
              this.save(KEYS.MEDIA, this.media);
              
              // Also update product images
              const pIdx = this.products.findIndex(p => p.id === productId);
              if (pIdx !== -1) {
                  const p = this.products[pIdx];
                  if (!p.images.includes(m.url)) {
                      p.images.push(m.url);
                      this.save(KEYS.PRODUCTS, this.products);
                  }
              }
          }
      }
  }
  
  // Helper for Currency
  formatCurrency(amount: number) {
      // Basic detection of locale based on currency code
      const locale = this.settings.currency === 'INR' ? 'en-IN' : 'en-US';
      return new Intl.NumberFormat(locale, { 
          style: 'currency', 
          currency: this.settings.currency,
          minimumFractionDigits: 0,
          maximumFractionDigits: 2
      }).format(amount);
  }
}

export const Backend = new MockBackendService();