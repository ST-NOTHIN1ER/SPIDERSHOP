/**
 * SPIDER SHOP - Database Module (localStorage Engine with Encryption)
 * Simulates a relational/document database in browser storage.
 * Version: 1.0.0
 */

const DB = {
  _encryptionKey: 'SPIDER_SHOP_2024_KEY_XoR',

  // Keys used in localStorage
  _KEYS: {
    USERS: 'spider_db_users',
    PRODUCTS: 'spider_db_products',
    ORDERS: 'spider_db_orders',
    SESSION: 'spider_db_session',
    REVIEWS: 'spider_db_reviews',
    TICKETS: 'spider_db_tickets',
    LIBRARY: 'spider_db_library',
    ANALYTICS: 'spider_db_analytics',
    ADMINS: 'spider_db_admins',
    ASSISTANTS: 'spider_db_assistants'
  },

  /**
   * Generates unique ID with optional prefix
   * @param {string} prefix
   * @returns {string}
   */
  generateId(prefix = 'id') {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 8);
    return `${prefix}_${timestamp}_${random}`;
  },

  /**
   * Internal save method (encrypts data if Security module is present)
   * @param {string} key
   * @param {any} data
   */
  _save(key, data) {
    try {
      if (typeof window !== 'undefined' && window.Security && typeof window.Security.encryptData === 'function') {
        const encrypted = window.Security.encryptData(data, this._encryptionKey);
        localStorage.setItem(key, encrypted);
      } else {
        localStorage.setItem(key, JSON.stringify(data));
      }
    } catch (e) {
      console.error(`DB._save error on key [${key}]:`, e);
    }
  },

  /**
   * Internal load method (decrypts data if encrypted)
   * @param {string} key
   * @param {any} defaultVal
   * @returns {any}
   */
  _load(key, defaultVal = []) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return defaultVal;

      if (raw.startsWith('SPIDER_ENC:') && typeof window !== 'undefined' && window.Security) {
        const decrypted = window.Security.decryptData(raw, this._encryptionKey);
        return decrypted !== null ? decrypted : defaultVal;
      }

      return JSON.parse(raw);
    } catch (e) {
      console.warn(`DB._load parse fallback on key [${key}]:`, e);
      return defaultVal;
    }
  },

  /**
   * Initializes the database with default admin account, products, and library items
   */
  async init() {
    // 1. Initialize Users & Super Admin
    let users = this.getUsers();
    const adminUser = 'SANTA KLAUSS';
    const adminPassPlain = 'Edelric-1458-2250-2001-05#1';
    let adminPassHash = '4dd99b69a8abfb03eb6d56b37e34876b7055adcaef63108c0d5b819d3bec4986';

    if (typeof window !== 'undefined' && window.Security && typeof window.Security.hashPassword === 'function') {
      try {
        adminPassHash = await window.Security.hashPassword(adminPassPlain);
      } catch (e) {}
    }

    const existingAdmin = users.find(u => u.username.toLowerCase() === adminUser.toLowerCase());
    if (!existingAdmin) {
      users.push({
        id: 'admin_super',
        username: adminUser,
        email: 'santa.klauss@spider-shop.bj',
        phone: '+229 90 00 00 01',
        passwordHash: adminPassHash,
        role: 'super',
        createdAt: new Date().toISOString(),
        purchases: [],
        favorites: [],
        searches: []
      });
      this._save(this._KEYS.USERS, users);
    }

    // 2. Initialize Default Products
    const existingProducts = this.getProducts();
    if (!existingProducts || existingProducts.length === 0) {
      const defaultProducts = [
        {
          id: 'prod_cyberpunk',
          name: 'Cyberpunk 2077: Phantom Liberty',
          category: 'pc',
          genre: 'rpg',
          priceFCFA: 15000,
          originalPriceFCFA: 25000,
          discount: 40,
          inStock: true,
          rating: 4.8,
          reviewsCount: 148,
          image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80',
          description: "Plongez dans le thriller d'espionnage et de haute technologie au cœur de Dogtown. Pack complet avec toutes les armes iconiques et graphismes ray-tracing débridés.",
          fileSize: '68.4 GB',
          downloadUrl: 'magnet:?xt=urn:btih:cyberpunk2077phantomliberty',
          viewsCount: 1250,
          createdAt: new Date('2024-01-15').toISOString()
        },
        {
          id: 'prod_gta5',
          name: 'Grand Theft Auto V Premium Edition',
          category: 'pc',
          genre: 'action',
          priceFCFA: 12000,
          originalPriceFCFA: 20000,
          discount: 40,
          inStock: true,
          rating: 4.9,
          reviewsCount: 320,
          image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800&q=80',
          description: "L'expérience complète de Los Santos comprenant le mode Histoire, Grand Theft Auto Online avec tous les packs de contenu et le pack d'entrée dans le monde criminel.",
          fileSize: '95.2 GB',
          downloadUrl: 'magnet:?xt=urn:btih:gtavpremiumpc',
          viewsCount: 2450,
          createdAt: new Date('2024-01-20').toISOString()
        },
        {
          id: 'prod_warzone_mob',
          name: 'Call of Duty: Warzone Mobile Elite Pack',
          category: 'mobile',
          genre: 'fps',
          priceFCFA: 6500,
          originalPriceFCFA: 10000,
          discount: 35,
          inStock: true,
          rating: 4.6,
          reviewsCount: 92,
          image: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=800&q=80',
          description: "Débloquez les opérateurs exclusifs Ghost et Soap, 2400 CP, des camouflages d'armes légendaires et une progression partagée avec Modern Warfare.",
          fileSize: '4.8 GB',
          downloadUrl: 'https://spider-shop.storage/downloads/warzone_mobile_elite.apk',
          viewsCount: 890,
          createdAt: new Date('2024-02-01').toISOString()
        },
        {
          id: 'prod_fc24_mob',
          name: 'EA SPORTS FC 24 Mobile Kickoff Pass',
          category: 'mobile',
          genre: 'sport',
          priceFCFA: 5000,
          originalPriceFCFA: 8000,
          discount: 37,
          inStock: true,
          rating: 4.5,
          reviewsCount: 76,
          image: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=800&q=80',
          description: "Dominez le terrain avec plus de 15 000 joueurs sous licence officielle, des packs Champions League garantis et un boost d'expérience d'équipe.",
          fileSize: '3.1 GB',
          downloadUrl: 'https://spider-shop.storage/downloads/fc24_kickoff_pass.apk',
          viewsCount: 740,
          createdAt: new Date('2024-02-05').toISOString()
        },
        {
          id: 'prod_elden_ring',
          name: 'Elden Ring: Shadow of the Erdtree Edition',
          category: 'pc',
          genre: 'rpg',
          priceFCFA: 22000,
          originalPriceFCFA: 35000,
          discount: 37,
          inStock: true,
          rating: 5.0,
          reviewsCount: 215,
          image: 'https://images.unsplash.com/photo-1579373903781-fd5c0c30c4cd?auto=format&fit=crop&w=800&q=80',
          description: "Élu jeu de l'année. Parcourez le Royaume des Ombres guidé par Miquella. Combattez de nouveaux demi-dieux et maîtrisez des magies interdites inédites.",
          fileSize: '54.0 GB',
          downloadUrl: 'magnet:?xt=urn:btih:eldenringshadowerdtree',
          viewsCount: 3100,
          createdAt: new Date('2024-02-12').toISOString()
        },
        {
          id: 'prod_esport_book',
          name: 'Guide Masterclass Esport & Stratégies Pro',
          category: 'books',
          genre: 'strategy',
          priceFCFA: 3500,
          originalPriceFCFA: 6000,
          discount: 41,
          inStock: true,
          rating: 4.9,
          reviewsCount: 54,
          image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80',
          description: "Le livre de référence écrit par d'anciens champions : ergonomie de jeu, gestion du stress, analyse de replays et routines d'entraînement intensif.",
          fileSize: '42 MB',
          downloadUrl: 'https://spider-shop.storage/library/esport_masterclass_v1.pdf',
          viewsCount: 420,
          createdAt: new Date('2024-02-18').toISOString()
        }
      ];
      this._save(this._KEYS.PRODUCTS, defaultProducts);
    }

    // 3. Initialize Default Library Items
    const existingLib = this.getLibraryItems();
    if (!existingLib || existingLib.length === 0) {
      const defaultLibrary = [
        {
          id: 'lib_progamer_guide',
          title: 'Guide Ultime du Pro Gamer PC & Mobile',
          category: 'Guides',
          author: 'Spider Team',
          description: 'Techniques d\'optimisation des contrôles tactiles, macros souris et réflexes neuronaux.',
          fileSize: '15.4 MB',
          downloadCount: 340,
          fileUrl: 'https://spider-shop.storage/docs/spider_progamer_guide.pdf',
          createdAt: new Date('2024-01-10').toISOString()
        },
        {
          id: 'lib_windows_fps',
          title: 'Manuel d\'Optimisation FPS & Réseau Windows 11',
          category: 'Tutoriels',
          author: 'Santa Klauss',
          description: 'Désactivation de télémétrie inutile, déblocage des cœurs CPU et réglages de latence réseau.',
          fileSize: '8.2 MB',
          downloadCount: 580,
          fileUrl: 'https://spider-shop.storage/docs/windows_fps_tweak.pdf',
          createdAt: new Date('2024-01-18').toISOString()
        },
        {
          id: 'lib_cyberpunk_lore',
          title: 'Encyclopédie RPG & Lore Cyberpunk',
          category: 'Livres',
          author: 'Night City Archives',
          description: 'Historique des corporations Arasaka et Militech, plans d\'implants cybernétiques et légendes urbaines.',
          fileSize: '32.0 MB',
          downloadCount: 215,
          fileUrl: 'https://spider-shop.storage/docs/cyberpunk_lore.pdf',
          createdAt: new Date('2024-01-25').toISOString()
        },
        {
          id: 'lib_warzone_survival',
          title: 'Guide de Survie et Stratégies Warzone 2024',
          category: 'Stratégie',
          author: 'Ghost Squad',
          description: 'Positionnement tactique en zone finale, rotations de gaz et setups d\'armes méta.',
          fileSize: '12.6 MB',
          downloadCount: 415,
          fileUrl: 'https://spider-shop.storage/docs/warzone_survival.pdf',
          createdAt: new Date('2024-02-02').toISOString()
        }
      ];
      this._save(this._KEYS.LIBRARY, defaultLibrary);
    }

    // 4. Initialize Admins list
    const admins = this.getAdmins();
    if (!admins || admins.length === 0) {
      this._save(this._KEYS.ADMINS, [{
        id: 'admin_super',
        username: adminUser,
        role: 'super',
        addedAt: new Date().toISOString()
      }]);
    }

    // Update online status
    this.updateOnlineStatus();

    return true;
  },

  /* ------------------------------------------------------------------------
     USERS CRUD
     ------------------------------------------------------------------------ */
  getUsers() {
    return this._load(this._KEYS.USERS, []);
  },

  getUserById(id) {
    if (!id) return null;
    return this.getUsers().find(u => u.id === id) || null;
  },

  getUserByUsername(username) {
    if (!username) return null;
    const clean = username.trim().toLowerCase();
    return this.getUsers().find(u => u.username.toLowerCase() === clean) || null;
  },

  createUser(userData) {
    const users = this.getUsers();
    const cleanUsername = (userData.username || '').trim();

    if (!cleanUsername) {
      return { success: false, user: null, error: 'Nom d\'utilisateur requis' };
    }

    const existing = users.find(u => u.username.toLowerCase() === cleanUsername.toLowerCase());
    if (existing) {
      return { success: false, user: null, error: 'Cet identifiant est déjà pris' };
    }

    const newUser = {
      id: this.generateId('user'),
      username: cleanUsername,
      email: userData.email || '',
      phone: userData.phone || '',
      passwordHash: userData.passwordHash || '',
      role: userData.role || 'user',
      createdAt: new Date().toISOString(),
      purchases: [],
      favorites: [],
      searches: []
    };

    users.push(newUser);
    this._save(this._KEYS.USERS, users);
    return { success: true, user: newUser, error: null };
  },

  updateUser(id, updates) {
    const users = this.getUsers();
    const idx = users.findIndex(u => u.id === id);
    if (idx === -1) return false;

    // Preserve critical fields unless explicitly updated
    users[idx] = { ...users[idx], ...updates, id: users[idx].id };
    this._save(this._KEYS.USERS, users);
    return true;
  },

  deleteUser(id) {
    let users = this.getUsers();
    const initialLen = users.length;
    users = users.filter(u => u.id !== id);
    if (users.length !== initialLen) {
      this._save(this._KEYS.USERS, users);
      return true;
    }
    return false;
  },

  /* ------------------------------------------------------------------------
     PRODUCTS CRUD
     ------------------------------------------------------------------------ */
  getProducts(filters = {}) {
    let products = this._load(this._KEYS.PRODUCTS, []);

    if (filters.category && filters.category !== 'all') {
      products = products.filter(p => p.category.toLowerCase() === filters.category.toLowerCase());
    }

    if (filters.genre && filters.genre !== 'all') {
      products = products.filter(p => p.genre.toLowerCase() === filters.genre.toLowerCase());
    }

    if (filters.search) {
      const q = filters.search.toLowerCase().trim();
      products = products.filter(p =>
        p.name.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q)) ||
        (p.genre && p.genre.toLowerCase().includes(q))
      );
    }

    if (typeof filters.minPrice === 'number') {
      products = products.filter(p => p.priceFCFA >= filters.minPrice);
    }

    if (typeof filters.maxPrice === 'number') {
      products = products.filter(p => p.priceFCFA <= filters.maxPrice);
    }

    if (filters.onSale === true) {
      products = products.filter(p => p.discount > 0);
    }

    if (filters.sortBy) {
      switch (filters.sortBy) {
        case 'price_asc':
          products.sort((a, b) => a.priceFCFA - b.priceFCFA);
          break;
        case 'price_desc':
          products.sort((a, b) => b.priceFCFA - a.priceFCFA);
          break;
        case 'popular':
          products.sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0));
          break;
        case 'newest':
          products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
          break;
      }
    }

    return products;
  },

  getProductById(id) {
    if (!id) return null;
    return this._load(this._KEYS.PRODUCTS, []).find(p => p.id === id) || null;
  },

  createProduct(productData) {
    const products = this._load(this._KEYS.PRODUCTS, []);
    const newProduct = {
      id: this.generateId('prod'),
      name: productData.name || 'Nouveau Produit',
      category: productData.category || 'pc',
      genre: productData.genre || 'action',
      priceFCFA: Number(productData.priceFCFA) || 0,
      originalPriceFCFA: Number(productData.originalPriceFCFA) || Number(productData.priceFCFA) || 0,
      discount: Number(productData.discount) || 0,
      inStock: productData.inStock !== false,
      rating: Number(productData.rating) || 5.0,
      reviewsCount: 0,
      image: productData.image || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80',
      description: productData.description || '',
      fileSize: productData.fileSize || 'N/A',
      downloadUrl: productData.downloadUrl || '',
      viewsCount: 0,
      createdAt: new Date().toISOString()
    };
    products.unshift(newProduct);
    this._save(this._KEYS.PRODUCTS, products);
    return newProduct;
  },

  updateProduct(id, updates) {
    const products = this._load(this._KEYS.PRODUCTS, []);
    const idx = products.findIndex(p => p.id === id);
    if (idx === -1) return false;

    products[idx] = { ...products[idx], ...updates, id: products[idx].id };
    this._save(this._KEYS.PRODUCTS, products);
    return true;
  },

  deleteProduct(id) {
    let products = this._load(this._KEYS.PRODUCTS, []);
    const initialLen = products.length;
    products = products.filter(p => p.id !== id);
    if (products.length !== initialLen) {
      this._save(this._KEYS.PRODUCTS, products);
      return true;
    }
    return false;
  },

  incrementProductViews(id) {
    const products = this._load(this._KEYS.PRODUCTS, []);
    const product = products.find(p => p.id === id);
    if (product) {
      product.viewsCount = (product.viewsCount || 0) + 1;
      this._save(this._KEYS.PRODUCTS, products);
      this.trackProductView(id);
    }
  },

  /* ------------------------------------------------------------------------
     ORDERS CRUD
     ------------------------------------------------------------------------ */
  getOrders(userId = null) {
    const orders = this._load(this._KEYS.ORDERS, []);
    if (!userId) return orders;
    return orders.filter(o => o.userId === userId);
  },

  getOrderById(id) {
    if (!id) return null;
    return this._load(this._KEYS.ORDERS, []).find(o => o.id === id) || null;
  },

  createOrder(orderData) {
    const orders = this._load(this._KEYS.ORDERS, []);
    const newOrder = {
      id: this.generateId('ord'),
      userId: orderData.userId || 'guest',
      username: orderData.username || 'Anonyme',
      items: Array.isArray(orderData.items) ? orderData.items : [],
      totalFCFA: Number(orderData.totalFCFA) || 0,
      paymentMethod: orderData.paymentMethod || 'wave',
      status: orderData.status || 'pending', // pending, completed, cancelled
      reference: orderData.reference || `REF-${Math.floor(100000 + Math.random() * 900000)}`,
      customerPhone: orderData.customerPhone || '',
      createdAt: new Date().toISOString()
    };
    orders.unshift(newOrder);
    this._save(this._KEYS.ORDERS, orders);

    // If registered user, update user purchase history
    if (orderData.userId && orderData.userId !== 'guest') {
      const user = this.getUserById(orderData.userId);
      if (user) {
        user.purchases = user.purchases || [];
        user.purchases.push(newOrder.id);
        this.updateUser(user.id, { purchases: user.purchases });
      }
    }

    return newOrder;
  },

  updateOrderStatus(id, status) {
    const orders = this._load(this._KEYS.ORDERS, []);
    const order = orders.find(o => o.id === id);
    if (order) {
      order.status = status;
      order.updatedAt = new Date().toISOString();
      this._save(this._KEYS.ORDERS, orders);
      return true;
    }
    return false;
  },

  /* ------------------------------------------------------------------------
     SESSIONS MANAGEMENT
     ------------------------------------------------------------------------ */
  createSession(userId, role = 'user') {
    const token = typeof window !== 'undefined' && window.Security && typeof window.Security.generateSessionToken === 'function'
      ? window.Security.generateSessionToken()
      : `sess_${Date.now()}_${Math.random().toString(36).substr(2)}`;

    const session = {
      token,
      userId,
      role,
      createdAt: new Date().toISOString()
    };
    this._save(this._KEYS.SESSION, session);
    return session;
  },

  getSession() {
    const session = this._load(this._KEYS.SESSION, null);
    if (!session) return null;

    // Check expiration (8 hours)
    if (typeof window !== 'undefined' && window.Security && typeof window.Security.isSessionExpired === 'function') {
      if (window.Security.isSessionExpired(session.createdAt, 8)) {
        this.destroySession();
        return null;
      }
    }
    return session;
  },

  destroySession() {
    try {
      localStorage.removeItem(this._KEYS.SESSION);
    } catch (e) {}
  },

  /* ------------------------------------------------------------------------
     REVIEWS CRUD
     ------------------------------------------------------------------------ */
  getReviews(productId) {
    const reviews = this._load(this._KEYS.REVIEWS, []);
    if (!productId) return reviews;
    return reviews.filter(r => r.productId === productId);
  },

  addReview(productId, userId, rating, comment) {
    const reviews = this._load(this._KEYS.REVIEWS, []);
    const user = this.getUserById(userId);
    const username = user ? user.username : 'Gamer';

    const newReview = {
      id: this.generateId('rev'),
      productId,
      userId,
      username,
      rating: Math.min(5, Math.max(1, Number(rating) || 5)),
      comment: typeof window !== 'undefined' && window.Security ? window.Security.sanitizeInput(comment) : comment,
      createdAt: new Date().toISOString()
    };

    reviews.unshift(newReview);
    this._save(this._KEYS.REVIEWS, reviews);

    // Update product rating and reviewsCount
    const prodReviews = reviews.filter(r => r.productId === productId);
    const avgRating = prodReviews.reduce((sum, r) => sum + r.rating, 0) / prodReviews.length;
    this.updateProduct(productId, {
      rating: parseFloat(avgRating.toFixed(1)),
      reviewsCount: prodReviews.length
    });

    return newReview;
  },

  /* ------------------------------------------------------------------------
     SUPPORT TICKETS CRUD
     ------------------------------------------------------------------------ */
  getTickets(userId = null) {
    const tickets = this._load(this._KEYS.TICKETS, []);
    if (!userId) return tickets;
    return tickets.filter(t => t.userId === userId);
  },

  createTicket(userId, message, username = '') {
    const tickets = this._load(this._KEYS.TICKETS, []);
    const cleanMsg = typeof window !== 'undefined' && window.Security ? window.Security.sanitizeInput(message) : message;

    const newTicket = {
      id: this.generateId('tkt'),
      userId: userId || 'guest',
      username: username || 'Client',
      message: cleanMsg,
      status: 'open', // open, answered, closed
      response: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    tickets.unshift(newTicket);
    this._save(this._KEYS.TICKETS, tickets);
    return newTicket;
  },

  updateTicket(id, response) {
    const tickets = this._load(this._KEYS.TICKETS, []);
    const ticket = tickets.find(t => t.id === id);
    if (ticket) {
      ticket.response = response;
      ticket.status = 'answered';
      ticket.updatedAt = new Date().toISOString();
      this._save(this._KEYS.TICKETS, tickets);
      return true;
    }
    return false;
  },

  /* ------------------------------------------------------------------------
     LIBRARY ITEMS CRUD
     ------------------------------------------------------------------------ */
  getLibraryItems(category = null) {
    let items = this._load(this._KEYS.LIBRARY, []);
    if (category && category !== 'all') {
      items = items.filter(i => i.category.toLowerCase() === category.toLowerCase());
    }
    return items;
  },

  addLibraryItem(itemData) {
    const items = this._load(this._KEYS.LIBRARY, []);
    const newItem = {
      id: this.generateId('lib'),
      title: itemData.title || 'Nouveau Document',
      category: itemData.category || 'Guides',
      author: itemData.author || 'Spider Shop',
      description: itemData.description || '',
      fileSize: itemData.fileSize || '1 MB',
      downloadCount: 0,
      fileUrl: itemData.fileUrl || '#',
      createdAt: new Date().toISOString()
    };
    items.unshift(newItem);
    this._save(this._KEYS.LIBRARY, items);
    return newItem;
  },

  updateLibraryItem(id, updates) {
    const items = this._load(this._KEYS.LIBRARY, []);
    const idx = items.findIndex(i => i.id === id);
    if (idx === -1) return false;

    items[idx] = { ...items[idx], ...updates, id: items[idx].id };
    this._save(this._KEYS.LIBRARY, items);
    return true;
  },

  deleteLibraryItem(id) {
    let items = this._load(this._KEYS.LIBRARY, []);
    const initialLen = items.length;
    items = items.filter(i => i.id !== id);
    if (items.length !== initialLen) {
      this._save(this._KEYS.LIBRARY, items);
      return true;
    }
    return false;
  },

  /* ------------------------------------------------------------------------
     ANALYTICS & ONLINE VISITORS
     ------------------------------------------------------------------------ */
  trackPageView(page = 'home') {
    const analytics = this._load(this._KEYS.ANALYTICS, { pageViews: {}, productViews: {}, searches: [] });
    analytics.pageViews = analytics.pageViews || {};
    analytics.pageViews[page] = (analytics.pageViews[page] || 0) + 1;
    this._save(this._KEYS.ANALYTICS, analytics);
  },

  trackProductView(productId) {
    const analytics = this._load(this._KEYS.ANALYTICS, { pageViews: {}, productViews: {}, searches: [] });
    analytics.productViews = analytics.productViews || {};
    analytics.productViews[productId] = (analytics.productViews[productId] || 0) + 1;
    this._save(this._KEYS.ANALYTICS, analytics);
  },

  trackSearch(query) {
    if (!query) return;
    const clean = query.trim().toLowerCase();
    const analytics = this._load(this._KEYS.ANALYTICS, { pageViews: {}, productViews: {}, searches: [] });
    analytics.searches = analytics.searches || [];
    analytics.searches.unshift({ query: clean, timestamp: new Date().toISOString() });
    if (analytics.searches.length > 50) analytics.searches.pop();
    this._save(this._KEYS.ANALYTICS, analytics);
  },

  updateOnlineStatus() {
    const clientId = sessionStorage.getItem('spider_client_id') || `client_${Math.random().toString(36).substr(2, 9)}`;
    sessionStorage.setItem('spider_client_id', clientId);

    const heartbeats = JSON.parse(localStorage.getItem('spider_heartbeats') || '{}');
    heartbeats[clientId] = Date.now();

    // Clean up heartbeats older than 3 minutes
    const cutoff = Date.now() - (3 * 60 * 1000);
    Object.keys(heartbeats).forEach(id => {
      if (heartbeats[id] < cutoff) delete heartbeats[id];
    });

    localStorage.setItem('spider_heartbeats', JSON.stringify(heartbeats));
  },

  getOnlineCount() {
    try {
      const heartbeats = JSON.parse(localStorage.getItem('spider_heartbeats') || '{}');
      const cutoff = Date.now() - (3 * 60 * 1000);
      let count = 0;
      Object.keys(heartbeats).forEach(id => {
        if (heartbeats[id] >= cutoff) count++;
      });
      // Always show at least 1 (the current user) or realistic active number
      return Math.max(count, 4);
    } catch (e) {
      return 5;
    }
  },

  getTopProducts(limit = 10) {
    const products = this.getProducts();
    return [...products]
      .sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0))
      .slice(0, limit);
  },

  getAnalyticsSummary() {
    const products = this.getProducts();
    const orders = this.getOrders();
    const users = this.getUsers();

    const totalSalesFCFA = orders
      .filter(o => o.status === 'completed' || o.status === 'confirmed')
      .reduce((sum, o) => sum + (o.totalFCFA || 0), 0);

    const pendingOrdersCount = orders.filter(o => o.status === 'pending').length;

    return {
      totalProducts: products.length,
      totalUsers: users.length,
      totalOrders: orders.length,
      pendingOrders: pendingOrdersCount,
      totalSalesFCFA,
      onlineVisitors: this.getOnlineCount(),
      topProducts: this.getTopProducts(5)
    };
  },

  /* ------------------------------------------------------------------------
     ADMINS & ASSISTANTS
     ------------------------------------------------------------------------ */
  getAdmins() {
    return this._load(this._KEYS.ADMINS, []);
  },

  createAdmin(adminData) {
    const session = this.getSession();
    // Enforce only super admin can create new admins
    if (!session || session.role !== 'super') {
      return { success: false, error: 'Autorisation refusée: réservé au Super Admin' };
    }

    const admins = this.getAdmins();
    const newAdmin = {
      id: this.generateId('adm'),
      username: adminData.username,
      role: adminData.role || 'admin',
      addedBy: session.userId,
      addedAt: new Date().toISOString()
    };
    admins.push(newAdmin);
    this._save(this._KEYS.ADMINS, admins);

    // Also update role in user record
    const user = this.getUserByUsername(adminData.username);
    if (user) {
      this.updateUser(user.id, { role: newAdmin.role });
    }

    return { success: true, admin: newAdmin };
  },

  updateAdmin(id, updates) {
    const admins = this.getAdmins();
    const idx = admins.findIndex(a => a.id === id);
    if (idx === -1) return false;
    admins[idx] = { ...admins[idx], ...updates };
    this._save(this._KEYS.ADMINS, admins);
    return true;
  },

  deleteAdmin(id) {
    let admins = this.getAdmins();
    if (id === 'admin_super') return false; // Protected super admin
    admins = admins.filter(a => a.id !== id);
    this._save(this._KEYS.ADMINS, admins);
    return true;
  },

  getAssistants() {
    return this._load(this._KEYS.ASSISTANTS, []);
  },

  createAssistant(assistantData, adminId) {
    const assistants = this.getAssistants();
    const newAssistant = {
      id: this.generateId('asst'),
      name: assistantData.name,
      username: assistantData.username,
      whatsapp: assistantData.whatsapp || '',
      status: 'active',
      createdBy: adminId || 'admin_super',
      createdAt: new Date().toISOString()
    };
    assistants.push(newAssistant);
    this._save(this._KEYS.ASSISTANTS, assistants);
    return newAssistant;
  }
};

// Auto-initialize DB immediately
DB.init();

// Export to window for global access
if (typeof window !== 'undefined') {
  window.DB = DB;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = DB;
}
