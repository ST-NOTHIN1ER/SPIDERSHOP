/**
 * SPIDER SHOP - Internationalization Module (i18n)
 * Handles bilingual interface: French (default) and English
 * Version: 1.0.0
 */

const I18n = {
  currentLang: 'fr', // default French

  translations: {
    fr: {
      // Navigation
      nav_home: 'Accueil',
      nav_shop: 'Boutique',
      nav_pc: 'Jeux PC',
      nav_mobile: 'Jeux Mobile',
      nav_library: 'Bibliothèque',
      nav_support: 'Assistance',
      nav_login: 'Connexion',
      nav_register: "S'inscrire",
      nav_profile: 'Mon Profil',
      nav_cart: 'Panier',
      nav_logout: 'Déconnexion',
      nav_admin: 'Administration',

      // Hero
      hero_title: 'SPIDER SHOP',
      hero_subtitle: 'Votre univers gaming ultime',
      hero_cta: 'Explorer la Boutique',
      hero_cta2: 'Voir les Promos',

      // Shop
      shop_title: 'Boutique',
      shop_filter_all: 'Tous',
      shop_filter_pc: 'PC',
      shop_filter_mobile: 'Mobile',
      shop_filter_books: 'Livres',
      shop_sort_popular: 'Plus populaires',
      shop_sort_price_asc: 'Prix croissant',
      shop_sort_price_desc: 'Prix décroissant',
      shop_sort_newest: 'Plus récents',
      shop_empty: 'Aucun produit trouvé',
      shop_search_placeholder: 'Rechercher un jeu...',

      // Product
      product_add_cart: 'Ajouter au panier',
      product_buy_now: 'Acheter maintenant',
      product_download_torrent: 'Télécharger Torrent',
      product_reviews: 'Avis clients',
      product_no_reviews: 'Aucun avis pour ce produit',
      product_write_review: 'Écrire un avis',
      product_login_review: 'Connectez-vous pour laisser un avis',
      product_purchased_only: 'Vous devez acheter ce produit pour laisser un avis',
      product_in_stock: 'En stock',
      product_out_stock: 'Rupture de stock',
      product_discount: '% de réduction',
      product_original_price: 'Prix original',
      product_platform: 'Plateforme',
      product_genre: 'Genre',
      product_description: 'Description',
      product_files: 'Fichiers',

      // Cart
      cart_title: 'Mon Panier',
      cart_empty: 'Votre panier est vide',
      cart_total: 'Total',
      cart_checkout: 'Passer commande',
      cart_remove: 'Supprimer',
      cart_quantity: 'Quantité',
      cart_continue: 'Continuer les achats',

      // Payment
      pay_title: 'Paiement',
      pay_method: 'Mode de paiement',
      pay_wave: 'Wave',
      pay_djamo: 'Djamo',
      pay_orange: 'Orange Money',
      pay_push: 'Push',
      pay_visa: 'Carte Visa',
      pay_mastercard: 'Mastercard',
      pay_instructions: 'Instructions de paiement',
      pay_reference: 'Référence commande',
      pay_confirm: 'Confirmer le paiement',
      pay_pending: 'En attente de validation',
      pay_success: 'Paiement confirmé !',
      pay_failed: 'Paiement échoué',
      pay_amount: 'Montant à payer',
      pay_send_to: 'Envoyer à',
      pay_currency_note: 'Paiement en FCFA uniquement',

      // Auth
      auth_login: 'Connexion',
      auth_register: 'Créer un compte',
      auth_username: 'Identifiant unique',
      auth_password: 'Mot de passe',
      auth_email: 'Email (optionnel)',
      auth_phone: 'Téléphone (optionnel)',
      auth_confirm_pass: 'Confirmer le mot de passe',
      auth_forgot: 'Mot de passe oublié ?',
      auth_no_account: 'Pas encore de compte ?',
      auth_have_account: 'Déjà un compte ?',
      auth_error_invalid: 'Identifiant ou mot de passe incorrect',
      auth_error_exists: 'Cet identifiant est déjà pris',
      auth_error_pass_match: 'Les mots de passe ne correspondent pas',
      auth_error_rate: 'Trop de tentatives. Réessayez dans {time}',
      auth_success_register: 'Compte créé avec succès !',
      auth_success_login: 'Connexion réussie !',

      // Profile
      profile_title: 'Mon Profil',
      profile_history: 'Historique',
      profile_searches: 'Recherches récentes',
      profile_transactions: 'Transactions',
      profile_favorites: 'Favoris',
      profile_settings: 'Paramètres',
      profile_edit: 'Modifier le profil',

      // Support
      support_title: 'Assistance Client',
      support_bot_greeting: 'Bonjour ! Je suis le bot SPIDER SHOP. Comment puis-je vous aider ?',
      support_placeholder: 'Décrivez votre problème...',
      support_send: 'Envoyer',
      support_whatsapp: 'Contacter via WhatsApp',
      support_hours: 'Disponible 24/7',
      support_ticket_created: 'Votre demande a été transmise. Un assistant vous contactera bientôt.',

      // Library
      lib_title: 'Bibliothèque',
      lib_subtitle: 'Documents et livres gratuits',
      lib_download: 'Télécharger',
      lib_view: 'Visualiser',
      lib_categories: 'Catégories',

      // Admin
      admin_dashboard: 'Tableau de bord',
      admin_online: 'Visiteurs en ligne',
      admin_products: 'Produits',
      admin_users: 'Utilisateurs',
      admin_orders: 'Commandes',
      admin_analytics: 'Analytics',
      admin_add_product: 'Ajouter un produit',
      admin_edit_product: 'Modifier',
      admin_delete_product: 'Supprimer',
      admin_total_sales: 'Ventes totales',
      admin_pending_orders: 'Commandes en attente',
      admin_top_products: 'Articles les plus consultés',
      admin_add_admin: 'Ajouter un admin',
      admin_assistants: 'Assistants',
      admin_add_assistant: 'Ajouter un assistant',

      // PC / Mobile categories
      cat_pc: 'Jeux PC',
      cat_mobile: 'Jeux Mobile',
      cat_books: 'Livres & Documents',
      cat_action: 'Action',
      cat_rpg: 'RPG',
      cat_sport: 'Sport',
      cat_strategy: 'Stratégie',
      cat_adventure: 'Aventure',
      cat_fps: 'FPS',
      cat_simulation: 'Simulation',

      // General
      btn_save: 'Enregistrer',
      btn_cancel: 'Annuler',
      btn_close: 'Fermer',
      btn_confirm: 'Confirmer',
      btn_delete: 'Supprimer',
      btn_edit: 'Modifier',
      btn_add: 'Ajouter',
      btn_upload: 'Téléverser',
      btn_search: 'Rechercher',
      loading: 'Chargement...',
      error_generic: 'Une erreur est survenue',
      success_generic: 'Opération réussie',
      currency: 'FCFA',

      // Device selector
      device_title: 'Que cherchez-vous ?',
      device_pc: 'Jeux PC',
      device_mobile: 'Jeux Mobile',

      // Footer
      footer_about: 'À propos',
      footer_contact: 'Contact',
      footer_terms: 'Conditions d\'utilisation',
      footer_privacy: 'Politique de confidentialité',
      footer_rights: '© 2024 SPIDER SHOP. Tous droits réservés.',
    },

    en: {
      // Navigation
      nav_home: 'Home',
      nav_shop: 'Shop',
      nav_pc: 'PC Games',
      nav_mobile: 'Mobile Games',
      nav_library: 'Library',
      nav_support: 'Support',
      nav_login: 'Login',
      nav_register: 'Register',
      nav_profile: 'My Profile',
      nav_cart: 'Cart',
      nav_logout: 'Logout',
      nav_admin: 'Administration',

      // Hero
      hero_title: 'SPIDER SHOP',
      hero_subtitle: 'Your ultimate gaming universe',
      hero_cta: 'Explore Shop',
      hero_cta2: 'View Deals',

      // Shop
      shop_title: 'Shop',
      shop_filter_all: 'All',
      shop_filter_pc: 'PC',
      shop_filter_mobile: 'Mobile',
      shop_filter_books: 'Books',
      shop_sort_popular: 'Most Popular',
      shop_sort_price_asc: 'Price: Low to High',
      shop_sort_price_desc: 'Price: High to Low',
      shop_sort_newest: 'Newest',
      shop_empty: 'No products found',
      shop_search_placeholder: 'Search for a game...',

      // Product
      product_add_cart: 'Add to Cart',
      product_buy_now: 'Buy Now',
      product_download_torrent: 'Download Torrent',
      product_reviews: 'Customer Reviews',
      product_no_reviews: 'No reviews yet',
      product_write_review: 'Write a Review',
      product_login_review: 'Login to leave a review',
      product_purchased_only: 'You must purchase this product to leave a review',
      product_in_stock: 'In Stock',
      product_out_stock: 'Out of Stock',
      product_discount: '% off',
      product_original_price: 'Original Price',
      product_platform: 'Platform',
      product_genre: 'Genre',
      product_description: 'Description',
      product_files: 'Files',

      // Cart
      cart_title: 'My Cart',
      cart_empty: 'Your cart is empty',
      cart_total: 'Total',
      cart_checkout: 'Checkout',
      cart_remove: 'Remove',
      cart_quantity: 'Quantity',
      cart_continue: 'Continue Shopping',

      // Payment
      pay_title: 'Payment',
      pay_method: 'Payment Method',
      pay_wave: 'Wave',
      pay_djamo: 'Djamo',
      pay_orange: 'Orange Money',
      pay_push: 'Push',
      pay_visa: 'Visa Card',
      pay_mastercard: 'Mastercard',
      pay_instructions: 'Payment Instructions',
      pay_reference: 'Order Reference',
      pay_confirm: 'Confirm Payment',
      pay_pending: 'Awaiting Validation',
      pay_success: 'Payment Confirmed!',
      pay_failed: 'Payment Failed',
      pay_amount: 'Amount to Pay',
      pay_send_to: 'Send to',
      pay_currency_note: 'Payments in FCFA only',

      // Auth
      auth_login: 'Login',
      auth_register: 'Create Account',
      auth_username: 'Unique Username',
      auth_password: 'Password',
      auth_email: 'Email (optional)',
      auth_phone: 'Phone (optional)',
      auth_confirm_pass: 'Confirm Password',
      auth_forgot: 'Forgot password?',
      auth_no_account: 'No account yet?',
      auth_have_account: 'Already have an account?',
      auth_error_invalid: 'Invalid username or password',
      auth_error_exists: 'This username is already taken',
      auth_error_pass_match: 'Passwords do not match',
      auth_error_rate: 'Too many attempts. Try again in {time}',
      auth_success_register: 'Account created successfully!',
      auth_success_login: 'Login successful!',

      // Profile
      profile_title: 'My Profile',
      profile_history: 'History',
      profile_searches: 'Recent Searches',
      profile_transactions: 'Transactions',
      profile_favorites: 'Favorites',
      profile_settings: 'Settings',
      profile_edit: 'Edit Profile',

      // Support
      support_title: 'Customer Support',
      support_bot_greeting: 'Hello! I am the SPIDER SHOP bot. How can I help you?',
      support_placeholder: 'Describe your issue...',
      support_send: 'Send',
      support_whatsapp: 'Contact via WhatsApp',
      support_hours: 'Available 24/7',
      support_ticket_created: 'Your request has been forwarded. An assistant will contact you soon.',

      // Library
      lib_title: 'Library',
      lib_subtitle: 'Free Documents & Books',
      lib_download: 'Download',
      lib_view: 'View',
      lib_categories: 'Categories',

      // Admin
      admin_dashboard: 'Dashboard',
      admin_online: 'Visitors Online',
      admin_products: 'Products',
      admin_users: 'Users',
      admin_orders: 'Orders',
      admin_analytics: 'Analytics',
      admin_add_product: 'Add Product',
      admin_edit_product: 'Edit',
      admin_delete_product: 'Delete',
      admin_total_sales: 'Total Sales',
      admin_pending_orders: 'Pending Orders',
      admin_top_products: 'Most Viewed Items',
      admin_add_admin: 'Add Admin',
      admin_assistants: 'Assistants',
      admin_add_assistant: 'Add Assistant',

      // PC / Mobile categories
      cat_pc: 'PC Games',
      cat_mobile: 'Mobile Games',
      cat_books: 'Books & Documents',
      cat_action: 'Action',
      cat_rpg: 'RPG',
      cat_sport: 'Sports',
      cat_strategy: 'Strategy',
      cat_adventure: 'Adventure',
      cat_fps: 'FPS',
      cat_simulation: 'Simulation',

      // General
      btn_save: 'Save',
      btn_cancel: 'Cancel',
      btn_close: 'Close',
      btn_confirm: 'Confirm',
      btn_delete: 'Delete',
      btn_edit: 'Edit',
      btn_add: 'Add',
      btn_upload: 'Upload',
      btn_search: 'Search',
      loading: 'Loading...',
      error_generic: 'An error occurred',
      success_generic: 'Operation successful',
      currency: 'FCFA',

      // Device selector
      device_title: 'What are you looking for?',
      device_pc: 'PC Games',
      device_mobile: 'Mobile Games',

      // Footer
      footer_about: 'About',
      footer_contact: 'Contact',
      footer_terms: 'Terms of Service',
      footer_privacy: 'Privacy Policy',
      footer_rights: '© 2024 SPIDER SHOP. All rights reserved.',
    }
  },

  /**
   * Retrieves translated string by key with variable interpolation
   * @param {string} key - Translation key
   * @param {Object} vars - Variables to interpolate (e.g. {time: '30s'})
   * @returns {string} Translated string
   */
  t(key, vars = {}) {
    const lang = this.currentLang;
    const langDict = this.translations[lang] || this.translations['fr'];
    let str = langDict[key];

    // Fallback to French if not found in English
    if (!str && lang !== 'fr') {
      str = this.translations['fr'][key];
    }

    // If still missing, return key
    if (!str) {
      return key;
    }

    // Replace {variable} placeholders
    Object.keys(vars).forEach(varKey => {
      str = str.replace(new RegExp(`\\{${varKey}\\}`, 'g'), vars[varKey]);
    });

    return str;
  },

  /**
   * Switches active language and updates the DOM
   * @param {'fr'|'en'} lang - Language code
   */
  setLang(lang) {
    if (lang !== 'fr' && lang !== 'en') {
      lang = 'fr';
    }
    this.currentLang = lang;
    try {
      localStorage.setItem('spider_shop_lang', lang);
    } catch (e) {}

    this.applyToDOM();

    // Fire event for dynamic components
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('languageChanged', { detail: { lang } }));
    }
  },

  /**
   * Returns current active language
   * @returns {'fr'|'en'}
   */
  getLang() {
    return this.currentLang;
  },

  /**
   * Scans DOM and updates all elements with data-i18n attributes
   * @param {HTMLElement|Document} root - Context root
   */
  applyToDOM(root = (typeof document !== 'undefined' ? document : null)) {
    if (!root || !root.querySelectorAll) return;

    // Elements with data-i18n for text content
    const elements = root.querySelectorAll('[data-i18n]');
    elements.forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (key) {
        el.textContent = this.t(key);
      }
    });

    // Elements with data-i18n-html for rich HTML content
    const htmlElements = root.querySelectorAll('[data-i18n-html]');
    htmlElements.forEach(el => {
      const key = el.getAttribute('data-i18n-html');
      if (key) {
        el.innerHTML = this.t(key);
      }
    });

    // Elements with placeholder
    const placeholderElements = root.querySelectorAll('[data-i18n-placeholder]');
    placeholderElements.forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (key) {
        el.setAttribute('placeholder', this.t(key));
      }
    });

    // Elements with title attribute
    const titleElements = root.querySelectorAll('[data-i18n-title]');
    titleElements.forEach(el => {
      const key = el.getAttribute('data-i18n-title');
      if (key) {
        el.setAttribute('title', this.t(key));
      }
    });

    // Update active class on language toggle buttons
    const langButtons = root.querySelectorAll('.lang-btn');
    langButtons.forEach(btn => {
      const btnLang = btn.getAttribute('data-lang');
      if (btnLang === this.currentLang) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Update html lang attribute
    if (document.documentElement) {
      document.documentElement.lang = this.currentLang;
    }
  },

  /**
   * Initializes language from localStorage and attaches listeners to language switches
   */
  init() {
    try {
      const saved = localStorage.getItem('spider_shop_lang');
      if (saved === 'fr' || saved === 'en') {
        this.currentLang = saved;
      }
    } catch (e) {}

    // Delegate click for language switcher buttons
    if (typeof document !== 'undefined') {
      document.addEventListener('click', (e) => {
        const target = e.target.closest('.lang-btn');
        if (target) {
          const lang = target.getAttribute('data-lang');
          if (lang) {
            this.setLang(lang);
          }
        }
      });

      // Apply translations after DOM load
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => this.applyToDOM());
      } else {
        this.applyToDOM();
      }
    }
  }
};

// Initialize immediately
I18n.init();

// Export to window for global access
if (typeof window !== 'undefined') {
  window.I18n = I18n;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = I18n;
}
