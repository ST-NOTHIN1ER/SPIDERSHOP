/**
 * SPIDER SHOP - Store & Products Management Module
 * Production-ready Vanilla JavaScript
 * 
 * Manages products, PC/Mobile categorization, discounts, reviews,
 * library documents/books, search history, and favorites.
 */

(function (window) {
  'use strict';

  const STORAGE_PRODUCTS = 'spidershop_products';
  const STORAGE_LIBRARY = 'spidershop_library';
  const STORAGE_REVIEWS = 'spidershop_reviews';
  const STORAGE_USERS = 'spidershop_users';
  const STORAGE_ORDERS = 'spidershop_orders';

  /**
   * Initial seed products for SPIDER SHOP
   */
  const SEED_PRODUCTS = [
    {
      id: 'prod_spider_01',
      title: "Marvel's Spider-Man 2 — PC Deluxe Spider Mod",
      shortDesc: "Édition Ultra optimisée 4K avec mods exclusifs Spider-Web Phantom #8.",
      description: "Incarnez Peter Parker et Miles Morales dans l'ultime version PC de Spider-Man 2. Inclus : pack de 25 costumes exclusifs, mod Phantom Troupe #8, ray-tracing optimisé et tous les DLCs de l'histoire.",
      price: 35000,
      discountPercent: 20,
      discountStartDate: '2026-01-01',
      discountEndDate: '2026-12-31',
      platform: 'pc',
      category: 'Action',
      image: 'assets/images/spiderman2.jpg',
      rating: 4.9,
      reviewCount: 142,
      views: 3480,
      salesCount: 184,
      isFeatured: true,
      isRare: true,
      hasTorrent: true,
      torrentUrl: 'assets/torrents/spiderman2-deluxe.torrent',
      torrentSize: '84.6 GB',
      tags: ['spider-man', 'action', 'open-world', 'marvel', 'mod', 'pc']
    },
    {
      id: 'prod_elden_02',
      title: "Elden Ring: Shadow of the Erdtree — Collector Edition",
      shortDesc: "L'extension légendaire de FromSoftware avec pack armes et guide secret.",
      description: "Explorez le Royaume des Ombres avec l'Édition Collector débloquée. Comprend la bande originale lossless, le livre d'art numérique et les saves optimisées NG+.",
      price: 28000,
      discountPercent: 15,
      discountStartDate: '2026-01-01',
      discountEndDate: '2026-12-31',
      platform: 'pc',
      category: 'RPG',
      image: 'assets/images/eldenring.jpg',
      rating: 5.0,
      reviewCount: 310,
      views: 5210,
      salesCount: 390,
      isFeatured: true,
      isRare: false,
      hasTorrent: true,
      torrentUrl: 'assets/torrents/elden-ring-erdtree.torrent',
      torrentSize: '62.1 GB',
      tags: ['rpg', 'souls', 'open-world', 'fromsoftware', 'pc']
    },
    {
      id: 'prod_cyberpunk_03',
      title: "Cyberpunk 2077: Phantom Liberty + Spider Netrunner Pack",
      shortDesc: "Version 2.3 avec mods graphiques photoréalistes et cyberware araignée.",
      description: "Plongez dans Dogtown avec le build ultime 'Spider Netrunner'. Téléchargement haute vitesse direct ou via fichier torrent vérifié sans virus.",
      price: 22000,
      discountPercent: 0,
      discountStartDate: null,
      discountEndDate: null,
      platform: 'pc',
      category: 'RPG',
      image: 'assets/images/cyberpunk.jpg',
      rating: 4.8,
      reviewCount: 188,
      views: 2950,
      salesCount: 220,
      isFeatured: true,
      isRare: false,
      hasTorrent: true,
      torrentUrl: 'assets/torrents/cyberpunk-phantom-liberty.torrent',
      torrentSize: '74.2 GB',
      tags: ['cyberpunk', 'rpg', 'fps', 'sci-fi', 'pc']
    },
    {
      id: 'prod_gta6_04',
      title: "Grand Theft Auto VI — Pass VIP & Early Torrent Access",
      shortDesc: "Accès prioritaire aux fichiers pré-lancement & bundle bonus exclusif Vice City.",
      description: "Le jeu le plus attendu de la décennie. Obtenez les accès VIP, les guides d'installation sécurisés et les serveurs miroirs ultra-rapides Spider Shop.",
      price: 45000,
      discountPercent: 10,
      discountStartDate: '2026-01-01',
      discountEndDate: '2026-12-31',
      platform: 'pc',
      category: 'Action',
      image: 'assets/images/gta6.jpg',
      rating: 4.9,
      reviewCount: 89,
      views: 7420,
      salesCount: 450,
      isFeatured: true,
      isRare: true,
      hasTorrent: true,
      torrentUrl: 'assets/torrents/gta-vi-vip-access.torrent',
      torrentSize: '135.0 GB',
      tags: ['gta', 'rockstar', 'open-world', 'action', 'vip', 'pc']
    },
    {
      id: 'prod_spiderman_mobile_05',
      title: "Spider-Man Unlimited Mobile — Mod APK Unlocked All Suits",
      shortDesc: "Le jeu légendaire restauré pour Android 14+ avec 150+ costumes débloqués.",
      description: "L'incontournable jeu de course et de combat mobile Spider-Man Unlimited entièrement réactivé hors ligne avec tous les serveurs simulés et ISOs débloqués.",
      price: 5000,
      discountPercent: 25,
      discountStartDate: '2026-01-01',
      discountEndDate: '2026-12-31',
      platform: 'mobile',
      category: 'Action',
      image: 'assets/images/spiderman-mobile.jpg',
      rating: 4.9,
      reviewCount: 420,
      views: 8900,
      salesCount: 810,
      isFeatured: true,
      isRare: true,
      hasTorrent: false,
      torrentUrl: null,
      torrentSize: null,
      tags: ['spider-man', 'mobile', 'apk', 'mod', 'android']
    },
    {
      id: 'prod_genshin_mobile_06',
      title: "Genshin Impact — Pack 10 000 Primogemmes Spider Delivery",
      shortDesc: "Recharge directe officielle sécurisée par UID en moins de 15 minutes.",
      description: "Livraison de vœux et cristaux primaires pour votre compte Genshin Mobile/PC via réseau officiel agréé sans risque de bannissement.",
      price: 32000,
      discountPercent: 12,
      discountStartDate: '2026-01-01',
      discountEndDate: '2026-12-31',
      platform: 'mobile',
      category: 'RPG',
      image: 'assets/images/genshin.jpg',
      rating: 4.8,
      reviewCount: 275,
      views: 4120,
      salesCount: 340,
      isFeatured: false,
      isRare: false,
      hasTorrent: false,
      torrentUrl: null,
      torrentSize: null,
      tags: ['genshin', 'gacha', 'mobile', 'primogems']
    },
    {
      id: 'prod_codm_07',
      title: "Call of Duty Mobile — Pack 10 800 CP + Battle Pass Premium",
      shortDesc: "Recharge ultra-rapide points COD Mobile pour débloquer armes mythiques.",
      description: "Créditez vos CP directement sur votre compte Activision. Service express disponible 24/7 avec assistance directe.",
      price: 25000,
      discountPercent: 0,
      discountStartDate: null,
      discountEndDate: null,
      platform: 'mobile',
      category: 'FPS',
      image: 'assets/images/codm.jpg',
      rating: 4.7,
      reviewCount: 194,
      views: 3100,
      salesCount: 260,
      isFeatured: false,
      isRare: false,
      hasTorrent: false,
      torrentUrl: null,
      torrentSize: null,
      tags: ['cod', 'codm', 'fps', 'mobile', 'cp']
    },
    {
      id: 'prod_freefire_08',
      title: "Free Fire Max — Pack 5 600 Diamants + Pass Booyah",
      shortDesc: "Diamants instantanés via Player ID pour skins légendaires.",
      description: "Top-up instantané sécurisé pour Free Fire & Free Fire Max. Valable pour tous les serveurs Afrique et Europe.",
      price: 15000,
      discountPercent: 20,
      discountStartDate: '2026-01-01',
      discountEndDate: '2026-12-31',
      platform: 'mobile',
      category: 'Action',
      image: 'assets/images/freefire.jpg',
      rating: 4.9,
      reviewCount: 512,
      views: 9400,
      salesCount: 1250,
      isFeatured: true,
      isRare: false,
      hasTorrent: false,
      torrentUrl: null,
      torrentSize: null,
      tags: ['freefire', 'battle-royale', 'mobile', 'diamonds']
    },
    {
      id: 'prod_wukong_09',
      title: "Black Myth: Wukong — Édition Suprême PC",
      shortDesc: "Chef d'œuvre d'action mythologique avec textures 8K et DLSS 3.7.",
      description: "Incarnez le Prédestiné à travers la mythologie chinoise. Fichiers pré-décompressés avec crack Steamless validé et torrent haut débit.",
      price: 30000,
      discountPercent: 10,
      discountStartDate: '2026-01-01',
      discountEndDate: '2026-12-31',
      platform: 'pc',
      category: 'Action',
      image: 'assets/images/wukong.jpg',
      rating: 4.9,
      reviewCount: 230,
      views: 4890,
      salesCount: 310,
      isFeatured: false,
      isRare: true,
      hasTorrent: true,
      torrentUrl: 'assets/torrents/black-myth-wukong.torrent',
      torrentSize: '118.4 GB',
      tags: ['wukong', 'souls', 'action', 'mythology', 'pc']
    },
    {
      id: 'prod_pubgm_10',
      title: "PUBG Mobile — Pack 8 100 UC + Caisse Glacier M416",
      shortDesc: "Recharge UC express avec bonus caisse royale offert.",
      description: "Points UC PUBG Mobile livrés en toute sécurité directement sur votre identifiant de joueur. 100% garanti sans ban.",
      price: 24000,
      discountPercent: 15,
      discountStartDate: '2026-01-01',
      discountEndDate: '2026-12-31',
      platform: 'mobile',
      category: 'FPS',
      image: 'assets/images/pubgm.jpg',
      rating: 4.6,
      reviewCount: 168,
      views: 2600,
      salesCount: 190,
      isFeatured: false,
      isRare: false,
      hasTorrent: false,
      torrentUrl: null,
      torrentSize: null,
      tags: ['pubg', 'mobile', 'fps', 'uc']
    }
  ];

  /**
   * Initial seed library items (PDFs, gaming guides, cheat sheets, lore)
   */
  const SEED_LIBRARY = [
    {
      id: 'lib_01',
      title: "Le Guide Ultime de l'Optimisation PC Gaming 2026",
      category: "Guides",
      format: "PDF",
      fileSize: "24.5 MB",
      downloadUrl: "assets/docs/guide-optimisation-pc-2026.pdf",
      description: "Réglez Windows 11, overclockez votre GPU, éliminez le shuttering et maximisez vos FPS sur tous les jeux modernes.",
      author: "SANTA KLAUSS",
      downloads: 1420,
      createdAt: '2026-01-10'
    },
    {
      id: 'lib_02',
      title: "L'Encyclopédie des Jeux Rares & Abandonware",
      category: "Histoire & Lore",
      format: "PDF",
      fileSize: "52.1 MB",
      downloadUrl: "assets/docs/encyclopedie-jeux-rares.pdf",
      description: "Plus de 200 fiches détaillées sur les jeux vidéo oubliés, les prototypes annulés et les émulateurs de légende.",
      author: "Phantom Troupe #8",
      downloads: 980,
      createdAt: '2026-01-15'
    },
    {
      id: 'lib_03',
      title: "Spider-Man Lore: De 1962 à Marvel's Spider-Man 2",
      category: "Histoire & Lore",
      format: "EPUB / PDF",
      fileSize: "38.0 MB",
      downloadUrl: "assets/docs/spider-man-lore-complete.pdf",
      description: "Analyse approfondie de la genèse de Peter Parker, des univers alternatifs du Spider-Verse et des adaptations vidéoludiques.",
      author: "Spider Archive",
      downloads: 2310,
      createdAt: '2026-01-20'
    },
    {
      id: 'lib_04',
      title: "Manuel du Torrenting Sécurisé & Protection VPN",
      category: "Sécurité",
      format: "PDF",
      fileSize: "14.2 MB",
      downloadUrl: "assets/docs/torrenting-securise-guide.pdf",
      description: "Comment configurer qBittorrent, masquer son IP, vérifier les hashs SHA-256 et télécharger à débit maximal sans risque.",
      author: "Cyber Spider",
      downloads: 3840,
      createdAt: '2026-02-01'
    },
    {
      id: 'lib_05',
      title: "Secrets & Cheat Sheets: RPGs & Souls-Like 2026",
      category: "Cheats & Astuces",
      format: "PDF",
      fileSize: "18.7 MB",
      downloadUrl: "assets/docs/rpg-souls-cheat-sheets.pdf",
      description: "Maps secrètes, emplacements d'objets rares pour Elden Ring, Black Myth Wukong et Cyberpunk 2077.",
      author: "Spider Shop Team",
      downloads: 1750,
      createdAt: '2026-02-12'
    }
  ];

  function sanitize(str) {
    if (!str || typeof str !== 'string') return '';
    return str.replace(/[<>&"'`]/g, c => ({
      '<': '&lt;',
      '>': '&gt;',
      '&': '&amp;',
      '"': '&quot;',
      "'": '&#39;',
      '`': '&#96;'
    })[c]);
  }

  const Store = {
    /**
     * Internal: Load products from localStorage with seed fallback and DB sync
     */
    _loadProducts() {
      let list = [];
      try {
        const raw = localStorage.getItem(STORAGE_PRODUCTS);
        if (raw) {
          list = JSON.parse(raw);
        } else {
          list = [...SEED_PRODUCTS];
          localStorage.setItem(STORAGE_PRODUCTS, JSON.stringify(list));
        }
      } catch (e) {
        list = [...SEED_PRODUCTS];
      }

      // Merge with DB module if present
      if (typeof window !== 'undefined' && window.DB && typeof window.DB.getProducts === 'function') {
        try {
          const dbProds = window.DB.getProducts() || [];
          dbProds.forEach(dp => {
            if (!list.some(p => p.id === dp.id)) {
              list.push(dp);
            }
          });
        } catch (e) {}
      }

      // Normalize fields so code works seamlessly with both schemas
      return list.map(item => ({
        ...item,
        title: item.title || item.name || 'Produit Spider Shop',
        price: typeof item.price === 'number' ? item.price : (item.priceFCFA || 0),
        discountPercent: typeof item.discountPercent === 'number' ? item.discountPercent : (item.discount || 0),
        platform: (item.platform || item.category || 'pc').toLowerCase(),
        image: item.image || item.imageUrl || 'assets/images/placeholder.jpg',
        shortDesc: item.shortDesc || (item.description ? item.description.substring(0, 90) + '...' : ''),
        hasTorrent: !!item.hasTorrent || (item.downloadUrl && item.downloadUrl.startsWith('magnet:')),
        torrentUrl: item.torrentUrl || item.downloadUrl || null,
        torrentSize: item.torrentSize || item.fileSize || null
      }));
    },

    /**
     * Internal: Save products to localStorage and DB
     */
    _saveProducts(products) {
      try {
        localStorage.setItem(STORAGE_PRODUCTS, JSON.stringify(products));
        if (typeof window !== 'undefined' && window.DB && window.DB._KEYS && typeof window.DB._save === 'function') {
          window.DB._save(window.DB._KEYS.PRODUCTS, products);
        }
      } catch (e) {
        console.error('[Store] Failed to save products', e);
      }
    },

    /**
     * Internal: Load library items with seed fallback
     */
    _loadLibrary() {
      try {
        const raw = localStorage.getItem(STORAGE_LIBRARY);
        if (!raw) {
          localStorage.setItem(STORAGE_LIBRARY, JSON.stringify(SEED_LIBRARY));
          return [...SEED_LIBRARY];
        }
        return JSON.parse(raw);
      } catch (e) {
        return [...SEED_LIBRARY];
      }
    },

    _saveLibrary(items) {
      try {
        localStorage.setItem(STORAGE_LIBRARY, JSON.stringify(items));
      } catch (e) {
        console.error('[Store] Failed to save library', e);
      }
    },

    /**
     * Internal: Load reviews
     */
    _loadReviews() {
      try {
        const raw = localStorage.getItem(STORAGE_REVIEWS);
        return raw ? JSON.parse(raw) : [];
      } catch (e) {
        return [];
      }
    },

    _saveReviews(reviews) {
      try {
        localStorage.setItem(STORAGE_REVIEWS, JSON.stringify(reviews));
      } catch (e) {
        console.error('[Store] Failed to save reviews', e);
      }
    },

    /**
     * Get all products with optional filters
     * filters: { platform: 'pc'|'mobile'|'all', category, minPrice, maxPrice, onSale: bool, sort: string }
     */
    getProducts(filters = {}) {
      let list = this._loadProducts();

      // Platform filter
      if (filters.platform && filters.platform !== 'all') {
        const p = filters.platform.toLowerCase();
        list = list.filter(item => item.platform === p || item.platform === 'both');
      }

      // Category / Genre filter
      if (filters.category && filters.category !== 'all') {
        const cat = filters.category.toLowerCase();
        list = list.filter(item => (item.category && item.category.toLowerCase() === cat));
      }

      // On sale filter
      if (filters.onSale) {
        list = list.filter(item => this.isOnSale(item));
      }

      // Price range
      if (typeof filters.minPrice === 'number') {
        list = list.filter(item => this.getCurrentPrice(item) >= filters.minPrice);
      }
      if (typeof filters.maxPrice === 'number') {
        list = list.filter(item => this.getCurrentPrice(item) <= filters.maxPrice);
      }

      // Query filter
      if (filters.search) {
        const q = filters.search.toLowerCase().trim();
        list = list.filter(item => {
          return item.title.toLowerCase().includes(q) ||
            item.description.toLowerCase().includes(q) ||
            (item.tags && item.tags.some(t => t.toLowerCase().includes(q)));
        });
      }

      // Sort
      if (filters.sort) {
        switch (filters.sort) {
          case 'price-asc':
            list.sort((a, b) => this.getCurrentPrice(a) - this.getCurrentPrice(b));
            break;
          case 'price-desc':
            list.sort((a, b) => this.getCurrentPrice(b) - this.getCurrentPrice(a));
            break;
          case 'rating':
            list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
            break;
          case 'popularity':
          case 'views':
            list.sort((a, b) => (b.views || 0) - (a.views || 0));
            break;
          case 'sales':
            list.sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0));
            break;
          case 'newest':
          default:
            // Preserve original or sort by id/creation
            break;
        }
      }

      return list;
    },

    /**
     * Get product by ID
     */
    getProduct(id) {
      if (!id) return null;
      const products = this._loadProducts();
      return products.find(p => p.id === id) || null;
    },

    /**
     * Search products (updates search history for logged in user)
     */
    search(query, filters = {}) {
      if (!query || typeof query !== 'string') {
        return this.getProducts(filters);
      }

      const q = query.trim().toLowerCase();

      // Track in analytics if available
      if (window.Analytics && typeof window.Analytics.trackSearch === 'function') {
        window.Analytics.trackSearch(query.trim());
      }

      // Update user search history
      if (window.Auth && window.Auth.isLoggedIn()) {
        try {
          const user = window.Auth.getCurrentUser();
          const rawUsers = localStorage.getItem(STORAGE_USERS);
          if (rawUsers && user) {
            const users = JSON.parse(rawUsers);
            const userIndex = users.findIndex(u => u.id === user.id);
            if (userIndex !== -1) {
              const history = users[userIndex].searchHistory || [];
              const cleanHistory = history.filter(item => item.toLowerCase() !== q);
              cleanHistory.unshift(query.trim());
              if (cleanHistory.length > 10) cleanHistory.pop();
              users[userIndex].searchHistory = cleanHistory;
              localStorage.setItem(STORAGE_USERS, JSON.stringify(users));
            }
          }
        } catch (e) {
          console.warn('[Store] Failed to update search history', e);
        }
      }

      return this.getProducts({ ...filters, search: q });
    },

    /**
     * Get featured/promo products
     */
    getFeaturedProducts() {
      const list = this._loadProducts();
      return list.filter(p => p.isFeatured || this.isOnSale(p));
    },

    /**
     * Get products currently on sale
     */
    getSaleProducts() {
      const list = this._loadProducts();
      return list.filter(p => this.isOnSale(p));
    },

    /**
     * Check if product is currently on sale
     */
    isOnSale(product) {
      if (!product || !product.discountPercent || product.discountPercent <= 0) {
        return false;
      }
      const now = new Date();
      if (product.discountStartDate) {
        const start = new Date(product.discountStartDate);
        if (now < start) return false;
      }
      if (product.discountEndDate) {
        const end = new Date(product.discountEndDate + 'T23:59:59');
        if (now > end) return false;
      }
      return true;
    },

    /**
     * Get current price (discounted or normal)
     */
    getCurrentPrice(product) {
      if (!product) return 0;
      if (this.isOnSale(product)) {
        const discount = (product.discountPercent || 0) / 100;
        return Math.round(product.price * (1 - discount));
      }
      return product.price;
    },

    /**
     * ADMIN: Add product
     */
    async addProduct(productData) {
      if (!window.Auth || !window.Auth.isAdmin()) {
        return { success: false, error: 'Accès non autorisé.' };
      }

      if (!productData.title || typeof productData.price !== 'number') {
        return { success: false, error: 'Titre et prix valide requis.' };
      }

      const products = this._loadProducts();
      const newProduct = {
        id: 'prod_' + Date.now().toString(36) + '_' + Math.random().toString(36).substr(2, 5),
        title: sanitize(productData.title),
        shortDesc: sanitize(productData.shortDesc || ''),
        description: sanitize(productData.description || ''),
        price: Math.max(0, parseInt(productData.price, 10) || 0),
        discountPercent: parseInt(productData.discountPercent, 10) || 0,
        discountStartDate: productData.discountStartDate || null,
        discountEndDate: productData.discountEndDate || null,
        platform: (productData.platform || 'pc').toLowerCase(),
        category: productData.category || 'Action',
        image: productData.image || 'assets/images/placeholder.jpg',
        rating: 5.0,
        reviewCount: 0,
        views: 0,
        salesCount: 0,
        isFeatured: !!productData.isFeatured,
        isRare: !!productData.isRare,
        hasTorrent: !!productData.hasTorrent,
        torrentUrl: productData.torrentUrl || null,
        torrentSize: productData.torrentSize || null,
        tags: Array.isArray(productData.tags) ? productData.tags : (productData.tags ? productData.tags.split(',').map(t => t.trim()) : []),
        createdAt: Date.now()
      };

      products.unshift(newProduct);
      this._saveProducts(products);

      window.dispatchEvent(new CustomEvent('spidershop:products:updated'));
      return { success: true, product: newProduct };
    },

    /**
     * ADMIN: Update product  
     */
    async updateProduct(id, updates) {
      if (!window.Auth || !window.Auth.isAdmin()) {
        return { success: false, error: 'Accès non autorisé.' };
      }

      const products = this._loadProducts();
      const index = products.findIndex(p => p.id === id);
      if (index === -1) {
        return { success: false, error: 'Produit introuvable.' };
      }

      const current = products[index];
      const updated = {
        ...current,
        ...updates,
        id: current.id, // Immutable ID
        updatedAt: Date.now()
      };

      if (updates.title) updated.title = sanitize(updates.title);
      if (updates.description) updated.description = sanitize(updates.description);
      if (typeof updates.price === 'number') updated.price = Math.max(0, updates.price);

      products[index] = updated;
      this._saveProducts(products);

      window.dispatchEvent(new CustomEvent('spidershop:products:updated'));
      return { success: true, product: updated };
    },

    /**
     * ADMIN: Delete product
     */
    async deleteProduct(id) {
      if (!window.Auth || !window.Auth.isAdmin()) {
        return { success: false, error: 'Accès non autorisé.' };
      }

      const products = this._loadProducts();
      const filtered = products.filter(p => p.id !== id);
      if (filtered.length === products.length) {
        return { success: false, error: 'Produit introuvable.' };
      }

      this._saveProducts(filtered);
      window.dispatchEvent(new CustomEvent('spidershop:products:updated'));
      return { success: true };
    },

    /**
     * ADMIN: Set discount
     */
    async setDiscount(id, discountPercent, startDate, endDate) {
      if (!window.Auth || !window.Auth.isAdmin()) {
        return { success: false, error: 'Accès non autorisé.' };
      }

      const pct = Math.max(0, Math.min(100, parseInt(discountPercent, 10) || 0));
      return await this.updateProduct(id, {
        discountPercent: pct,
        discountStartDate: startDate || null,
        discountEndDate: endDate || null
      });
    },

    /**
     * ADMIN: Remove discount
     */
    async removeDiscount(id) {
      return await this.setDiscount(id, 0, null, null);
    },

    /**
     * Get library items (optionally filtered by category)
     */
    getLibraryItems(category = null) {
      const items = this._loadLibrary();
      if (!category || category === 'all') {
        return items;
      }
      return items.filter(item => item.category && item.category.toLowerCase() === category.toLowerCase());
    },

    /**
     * ADMIN: Add library item
     */
    async addLibraryItem(itemData) {
      if (!window.Auth || !window.Auth.isAdmin()) {
        return { success: false, error: 'Accès non autorisé.' };
      }

      if (!itemData.title || !itemData.downloadUrl) {
        return { success: false, error: 'Titre et lien de téléchargement requis.' };
      }

      const library = this._loadLibrary();
      const newItem = {
        id: 'lib_' + Date.now().toString(36),
        title: sanitize(itemData.title),
        category: itemData.category || 'Guides',
        format: itemData.format || 'PDF',
        fileSize: itemData.fileSize || '10 MB',
        downloadUrl: itemData.downloadUrl,
        description: sanitize(itemData.description || ''),
        author: itemData.author || 'Spider Shop',
        downloads: 0,
        createdAt: new Date().toISOString().split('T')[0]
      };

      library.unshift(newItem);
      this._saveLibrary(library);

      window.dispatchEvent(new CustomEvent('spidershop:library:updated'));
      return { success: true, item: newItem };
    },

    /**
     * ADMIN: Delete library item
     */
    async deleteLibraryItem(id) {
      if (!window.Auth || !window.Auth.isAdmin()) {
        return { success: false, error: 'Accès non autorisé.' };
      }

      const library = this._loadLibrary();
      const filtered = library.filter(item => item.id !== id);
      if (filtered.length === library.length) {
        return { success: false, error: 'Document introuvable.' };
      }

      this._saveLibrary(filtered);
      window.dispatchEvent(new CustomEvent('spidershop:library:updated'));
      return { success: true };
    },

    /**
     * Add review (user must have purchased or be authenticated)
     */
    async addReview(productId, rating, comment) {
      if (!window.Auth || !window.Auth.isLoggedIn()) {
        return { success: false, error: 'Vous devez être connecté pour donner un avis.' };
      }

      const user = window.Auth.getCurrentUser();
      const numRating = Math.max(1, Math.min(5, parseInt(rating, 10) || 5));

      if (!comment || comment.trim().length < 4) {
        return { success: false, error: 'Le commentaire doit comporter au moins 4 caractères.' };
      }

      // Check if user has purchased this item (or allow if admin/demo mode)
      let hasPurchased = false;
      try {
        const rawOrders = localStorage.getItem(STORAGE_ORDERS);
        if (rawOrders) {
          const orders = JSON.parse(rawOrders);
          hasPurchased = orders.some(o => 
            o.userId === user.id &&
            (o.status === 'validated' || o.status === 'paid' || o.status === 'completed') &&
            o.items && o.items.some(it => it.productId === productId)
          );
        }
      } catch (e) {
        hasPurchased = false;
      }

      // Allow verified purchase badge or general review for admin/client
      const reviews = this._loadReviews();
      const newReview = {
        id: 'rev_' + Date.now().toString(36),
        productId,
        userId: user.id,
        username: user.username,
        rating: numRating,
        comment: sanitize(comment.trim()),
        isVerifiedBuyer: hasPurchased || user.role === 'super' || user.role === 'admin',
        createdAt: new Date().toISOString()
      };

      reviews.unshift(newReview);
      this._saveReviews(reviews);

      // Recompute average rating for product
      const productReviews = reviews.filter(r => r.productId === productId);
      const avg = (productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length).toFixed(1);

      const products = this._loadProducts();
      const pIndex = products.findIndex(p => p.id === productId);
      if (pIndex !== -1) {
        products[pIndex].rating = parseFloat(avg);
        products[pIndex].reviewCount = productReviews.length;
        this._saveProducts(products);
      }

      window.dispatchEvent(new CustomEvent('spidershop:reviews:updated', { detail: { productId } }));
      return { success: true, review: newReview };
    },

    /**
     * Get reviews for product
     */
    getReviews(productId) {
      const all = this._loadReviews();
      return all.filter(r => r.productId === productId);
    },

    /**
     * Track product view
     */
    trackView(productId) {
      if (!productId) return;
      const products = this._loadProducts();
      const p = products.find(x => x.id === productId);
      if (p) {
        p.views = (p.views || 0) + 1;
        this._saveProducts(products);
      }
      if (window.Analytics && typeof window.Analytics.trackProduct === 'function') {
        window.Analytics.trackProduct(productId);
      }
    },

    /**
     * Add to favorites
     */
    addToFavorites(productId) {
      if (!window.Auth || !window.Auth.isLoggedIn()) {
        if (window.App) window.App.showToast('Veuillez vous connecter pour ajouter aux favoris.', 'warning');
        return false;
      }

      const user = window.Auth.getCurrentUser();
      try {
        const rawUsers = localStorage.getItem(STORAGE_USERS);
        if (!rawUsers) return false;
        const users = JSON.parse(rawUsers);
        const idx = users.findIndex(u => u.id === user.id);
        if (idx !== -1) {
          const favs = users[idx].favorites || [];
          if (!favs.includes(productId)) {
            favs.push(productId);
            users[idx].favorites = favs;
            localStorage.setItem(STORAGE_USERS, JSON.stringify(users));
            if (window.App) window.App.showToast('Ajouté à vos favoris !', 'success');
            window.dispatchEvent(new CustomEvent('spidershop:favorites:updated'));
            return true;
          }
        }
      } catch (e) {
        console.error('[Store] Failed to add favorite', e);
      }
      return false;
    },

    /**
     * Remove from favorites
     */
    removeFromFavorites(productId) {
      if (!window.Auth || !window.Auth.isLoggedIn()) return false;
      const user = window.Auth.getCurrentUser();
      try {
        const rawUsers = localStorage.getItem(STORAGE_USERS);
        if (!rawUsers) return false;
        const users = JSON.parse(rawUsers);
        const idx = users.findIndex(u => u.id === user.id);
        if (idx !== -1) {
          const favs = (users[idx].favorites || []).filter(id => id !== productId);
          users[idx].favorites = favs;
          localStorage.setItem(STORAGE_USERS, JSON.stringify(users));
          if (window.App) window.App.showToast('Retiré de vos favoris.', 'info');
          window.dispatchEvent(new CustomEvent('spidershop:favorites:updated'));
          return true;
        }
      } catch (e) {
        console.error('[Store] Failed to remove favorite', e);
      }
      return false;
    },

    /**
     * Get user favorites
     */
    getFavorites() {
      if (!window.Auth || !window.Auth.isLoggedIn()) return [];
      const user = window.Auth.getCurrentUser();
      const favIds = user.favorites || [];
      const allProducts = this._loadProducts();
      return allProducts.filter(p => favIds.includes(p.id));
    }
  };

  // Expose
  window.Store = Store;
})(window);
