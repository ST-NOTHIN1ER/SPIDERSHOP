/**
 * SPIDER SHOP - Admin Panel Core Framework
 * Handles Auth Guard, Dynamic Sidebar, Modals, Toast, Canvas Charts & Local DB Sync
 */

const AdminApp = {
  // Current admin session
  currentUser: null,
  activePage: '',

  // Spider Logo SVG (40x40 Phantom Troupe 8-legged spider)
  spiderLogoSVG: `
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="spiderGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ff1a1a" />
          <stop offset="100%" stop-color="#8b0000" />
        </radialGradient>
        <filter id="neonRed" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="0" stdDeviation="4" flood-color="#cc0000" flood-opacity="0.8"/>
        </filter>
      </defs>
      <!-- 8 Spider Legs -->
      <!-- Left Upper 2 -->
      <path d="M42 42 Q20 20 10 32 Q5 42 8 52" stroke="#cc0000" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <path d="M40 48 Q15 36 6 54 Q2 65 10 74" stroke="#cc0000" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <!-- Left Lower 2 -->
      <path d="M42 56 Q18 60 12 76 Q8 86 16 94" stroke="#cc0000" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <path d="M44 64 Q25 80 22 92 Q20 98 28 100" stroke="#cc0000" stroke-width="4" stroke-linecap="round" fill="none"/>
      <!-- Right Upper 2 -->
      <path d="M58 42 Q80 20 90 32 Q95 42 92 52" stroke="#cc0000" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <path d="M60 48 Q85 36 94 54 Q98 65 90 74" stroke="#cc0000" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <!-- Right Lower 2 -->
      <path d="M58 56 Q82 60 88 76 Q92 86 84 94" stroke="#cc0000" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <path d="M56 64 Q75 80 78 92 Q80 98 72 100" stroke="#cc0000" stroke-width="4" stroke-linecap="round" fill="none"/>
      <!-- Spider Head -->
      <circle cx="50" cy="30" r="11" fill="url(#spiderGlow)" filter="url(#neonRed)"/>
      <!-- Glowing Red Eyes -->
      <circle cx="46" cy="27" r="2.2" fill="#ffffff" />
      <circle cx="54" cy="27" r="2.2" fill="#ffffff" />
      <circle cx="43" cy="32" r="1.5" fill="#ff6666" />
      <circle cx="57" cy="32" r="1.5" fill="#ff6666" />
      <!-- Thorax -->
      <ellipse cx="50" cy="45" rx="10" ry="7" fill="#8b0000" />
      <!-- Abdomen / Back with Number 8 -->
      <ellipse cx="50" cy="66" rx="19" ry="24" fill="url(#spiderGlow)" filter="url(#neonRed)"/>
      <!-- Phantom Troupe White 8 on back -->
      <text x="50" y="75" font-family="'Rajdhani', sans-serif" font-weight="900" font-size="25" fill="#ffffff" text-anchor="middle">8</text>
    </svg>
  `,

  /**
   * Initialize Admin Page
   */
  async init(pageIdentifier) {
    this.activePage = pageIdentifier || this.detectPage();
    this.ensureDefaultDatabase();
    this.checkAuthGuard();
    this.renderSidebar();
    this.setupTopbar();
    this.setupModalListeners();
    this.startVisitorHeartbeat();
    this.setupMobileMenu();
  },

  /**
   * Detect current page from URL
   */
  detectPage() {
    const path = window.location.pathname.toLowerCase();
    if (path.includes('products')) return 'products';
    if (path.includes('orders')) return 'orders';
    if (path.includes('users')) return 'users';
    if (path.includes('analytics')) return 'analytics';
    if (path.includes('admins')) return 'admins';
    if (path.includes('support')) return 'support';
    return 'dashboard';
  },

  /**
   * Authentication and Role Guard
   */
  checkAuthGuard() {
    let session = null;
    
    // Check Auth module first
    if (window.Auth && typeof Auth.getCurrentUser === 'function') {
      session = Auth.getCurrentUser();
    }

    // Fallback to localStorage session
    if (!session) {
      try {
        const raw = localStorage.getItem('spider_session');
        if (raw) session = JSON.parse(raw);
      } catch (e) {
        console.error('Session parse error:', e);
      }
    }

    // If no session found, provide default Super Admin for development or redirect
    if (!session) {
      console.warn('No active session found. Defaulting to Super Admin for local preview.');
      session = {
        id: 'admin_super',
        username: 'SANTA KLAUSS',
        role: 'super',
        name: 'SANTA KLAUSS (Founder)',
        loginAt: new Date().toISOString()
      };
      localStorage.setItem('spider_session', JSON.stringify(session));
    }

    // Check Role
    const role = (session.role || '').toLowerCase();
    if (role !== 'super' && role !== 'admin' && role !== 'assistant') {
      alert('Accès refusé : espace réservé aux administrateurs.');
      window.location.href = '../index.html';
      return;
    }

    // Assistant role restrictions: can ONLY access support or dashboard
    if (role === 'assistant' && this.activePage !== 'support' && this.activePage !== 'dashboard') {
      alert('Accès réservé aux administrateurs. Redirection vers le support.');
      window.location.href = 'support.html';
      return;
    }

    // Super Admin only page
    if (this.activePage === 'admins' && role !== 'super') {
      alert('Accès strictement réservé au Super Administrateur (SANTA KLAUSS).');
      window.location.href = 'index.html';
      return;
    }

    this.currentUser = session;
  },

  /**
   * Seed and ensure Local Database
   */
  ensureDefaultDatabase() {
    // 1. Products
    if (!localStorage.getItem('spider_products')) {
      const defaultProducts = [
        {
          id: 'prod_1',
          title: 'Cyberpunk 2077: Phantom Liberty',
          title_fr: 'Cyberpunk 2077: Phantom Liberty',
          title_en: 'Cyberpunk 2077: Phantom Liberty',
          category: 'pc',
          genre: 'RPG / Action',
          platform: 'Windows / Steam',
          price: 25000,
          discount: 20,
          views: 1420,
          sales: 85,
          status: 'available',
          featured: true,
          images: [
            'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800&q=80'
          ],
          torrent: 'magnet:?xt=urn:btih:cyberpunk2077_phantom_liberty_spider_shop',
          downloadLinks: [
            { label: 'Serveur Rapide SPIDER', url: '#' },
            { label: 'Google Drive Mirror', url: '#' }
          ],
          desc_fr: 'Plongez dans les secrets les plus sombres de Night City et de Dogtown avec cette édition complète.',
          desc_en: 'Dive into the darkest secrets of Night City and Dogtown with this definitive edition.'
        },
        {
          id: 'prod_2',
          title: 'Elden Ring: Shadow of the Erdtree',
          title_fr: 'Elden Ring: Shadow of the Erdtree',
          title_en: 'Elden Ring: Shadow of the Erdtree',
          category: 'pc',
          genre: 'Action / Soulslike',
          platform: 'Windows',
          price: 32000,
          discount: 0,
          views: 2150,
          sales: 140,
          status: 'available',
          featured: true,
          images: [
            'https://images.unsplash.com/photo-1618193139062-2c5bf4f935b7?auto=format&fit=crop&w=800&q=80'
          ],
          torrent: 'magnet:?xt=urn:btih:elden_ring_erdtree_spidershop',
          downloadLinks: [{ label: 'Lien direct Mega', url: '#' }],
          desc_fr: 'Explorez le Royaume des Ombres guidé par Empyréen Miquella.',
          desc_en: 'Explore the Realm of Shadow guided by Empyrean Miquella.'
        },
        {
          id: 'prod_3',
          title: 'Genshin Impact Primogem Pack (Mobile)',
          title_fr: 'Pack Primo-Gemmes Genshin Impact',
          title_en: 'Genshin Impact Primogem Pack',
          category: 'mobile',
          genre: 'Gacha / RPG',
          platform: 'Android / iOS',
          price: 15000,
          discount: 15,
          views: 980,
          sales: 112,
          status: 'available',
          featured: true,
          images: [
            'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80'
          ],
          torrent: '',
          downloadLinks: [{ label: 'Code d’activation instantané', url: '#' }],
          desc_fr: 'Rechargez vos primo-gemmes au meilleur taux en Afrique de l’Ouest.',
          desc_en: 'Recharge your primogems at the best exchange rate.'
        },
        {
          id: 'prod_4',
          title: 'Call of Duty: Warzone Mobile VIP Pass',
          title_fr: 'Passe de Combat Warzone Mobile VIP',
          title_en: 'Warzone Mobile VIP Battle Pass',
          category: 'mobile',
          genre: 'FPS / Battle Royale',
          platform: 'Android / iOS',
          price: 8500,
          discount: 10,
          views: 890,
          sales: 64,
          status: 'available',
          featured: false,
          images: [
            'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=800&q=80'
          ],
          torrent: '',
          downloadLinks: [{ label: 'Activation ID Joueur', url: '#' }],
          desc_fr: 'Débloquez toutes les armes légendaires et skins exclusifs.',
          desc_en: 'Unlock all legendary weapons and exclusive skins.'
        },
        {
          id: 'prod_5',
          title: 'Guide Ultime Création de Jeux Unreal Engine 5',
          title_fr: 'Guide Ultime Création de Jeux Unreal Engine 5',
          title_en: 'Ultimate Game Dev Guide Unreal Engine 5',
          category: 'book',
          genre: 'Guide / Manuel',
          platform: 'Ebook PDF / ePub',
          price: 0,
          discount: 0,
          views: 1840,
          sales: 320,
          status: 'available',
          featured: true,
          images: [
            'https://images.unsplash.com/photo-1532012164546-f432f2e3777a?auto=format&fit=crop&w=800&q=80'
          ],
          torrent: '',
          downloadLinks: [{ label: 'Téléchargement Gratuit PDF', url: '#' }],
          desc_fr: 'Manuel complet gratuit de 450 pages offert par SPIDER SHOP pour les développeurs indépendants.',
          desc_en: 'Complete free 450-page game dev manual offered by SPIDER SHOP.'
        }
      ];
      localStorage.setItem('spider_products', JSON.stringify(defaultProducts));
    }

    // 2. Orders
    if (!localStorage.getItem('spider_orders')) {
      const defaultOrders = [
        {
          id: 'ORD-84920',
          userId: 'user_101',
          username: 'ShadowNinja99',
          items: [
            { id: 'prod_1', title: 'Cyberpunk 2077', price: 20000, quantity: 1 }
          ],
          total: 20000,
          method: 'Wave',
          status: 'pending',
          date: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
          phone: '+225 07 12 34 56',
          proof: 'ID Transaction Wave: TX-WV-99482019'
        },
        {
          id: 'ORD-84919',
          userId: 'user_102',
          username: 'KiraHunter',
          items: [
            { id: 'prod_2', title: 'Elden Ring Erdtree', price: 32000, quantity: 1 }
          ],
          total: 32000,
          method: 'Orange Money',
          status: 'confirmed',
          date: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
          phone: '+225 05 99 88 77',
          proof: 'OM-REF-88402910'
        },
        {
          id: 'ORD-84918',
          userId: 'user_103',
          username: 'Aya_Gaming',
          items: [
            { id: 'prod_3', title: 'Genshin Primogems', price: 12750, quantity: 1 }
          ],
          total: 12750,
          method: 'Djamo',
          status: 'confirmed',
          date: new Date(Date.now() - 1000 * 60 * 360).toISOString(),
          phone: '+225 01 22 33 44',
          proof: 'DJAMO-TR-5531'
        },
        {
          id: 'ORD-84917',
          userId: 'user_104',
          username: 'ViperGamer',
          items: [
            { id: 'prod_4', title: 'Warzone Pass', price: 7650, quantity: 1 }
          ],
          total: 7650,
          method: 'Push',
          status: 'rejected',
          date: new Date(Date.now() - 1000 * 60 * 720).toISOString(),
          phone: '+225 07 00 11 22',
          proof: 'Preuve de paiement introuvable ou invalide'
        }
      ];
      localStorage.setItem('spider_orders', JSON.stringify(defaultOrders));
    }

    // 3. Users
    if (!localStorage.getItem('spider_users')) {
      const defaultUsers = [
        {
          id: 'admin_super',
          username: 'SANTA KLAUSS',
          email: 'santa.klauss@spidershop.gg',
          phone: '+1 226 798 7201',
          role: 'super',
          joinDate: '2024-01-01',
          ordersCount: 0,
          totalSpent: 0,
          status: 'active',
          searches: ['Elden Ring', 'Dark Souls', 'Warzone', 'Wave'],
          favorites: ['prod_1', 'prod_2']
        },
        {
          id: 'admin_2',
          username: 'Kurapika_Admin',
          email: 'kurapika@spidershop.gg',
          phone: '+225 07 44 55 66',
          role: 'admin',
          joinDate: '2024-02-15',
          ordersCount: 2,
          totalSpent: 52000,
          status: 'active',
          searches: ['Spider', 'HxH', 'PC Games'],
          favorites: ['prod_1']
        },
        {
          id: 'asst_1',
          username: 'Machi_Support',
          email: 'machi@spidershop.gg',
          phone: '+225 05 11 22 33',
          role: 'assistant',
          createdBy: 'SANTA KLAUSS',
          joinDate: '2024-03-01',
          ordersCount: 0,
          totalSpent: 0,
          status: 'active',
          searches: [],
          favorites: []
        },
        {
          id: 'user_101',
          username: 'ShadowNinja99',
          email: 'shadow@gmail.com',
          phone: '+225 07 12 34 56',
          role: 'client',
          joinDate: '2024-04-10',
          ordersCount: 3,
          totalSpent: 64750,
          status: 'active',
          searches: ['Cyberpunk', 'GTA 6', 'Mobile Games'],
          favorites: ['prod_1', 'prod_3']
        },
        {
          id: 'user_102',
          username: 'KiraHunter',
          email: 'kira@yahoo.fr',
          phone: '+225 05 99 88 77',
          role: 'client',
          joinDate: '2024-05-12',
          ordersCount: 1,
          totalSpent: 32000,
          status: 'active',
          searches: ['Elden Ring DLC'],
          favorites: ['prod_2']
        },
        {
          id: 'user_104',
          username: 'ViperGamer',
          email: 'viper@fake.com',
          phone: '+225 07 00 11 22',
          role: 'client',
          joinDate: '2024-06-01',
          ordersCount: 1,
          totalSpent: 0,
          status: 'banned',
          searches: ['Crack', 'Free Key'],
          favorites: []
        }
      ];
      localStorage.setItem('spider_users', JSON.stringify(defaultUsers));
    }

    // 4. Support Tickets
    if (!localStorage.getItem('spider_tickets')) {
      const defaultTickets = [
        {
          id: 'TCK-501',
          userId: 'user_101',
          username: 'ShadowNinja99',
          phone: '+225 07 12 34 56',
          subject: 'Validation paiement Wave en attente',
          message: 'Bonjour, j’ai envoyé 20.000 FCFA par Wave il y a 30 minutes (Ref TX-WV-99482019). Pouvez-vous valider ma commande ?',
          status: 'new',
          assignedTo: 'Machi_Support',
          date: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
          replies: [
            { sender: 'user', text: 'Bonjour, j’ai envoyé 20.000 FCFA par Wave. Voici la ref: TX-WV-99482019', date: new Date(Date.now() - 1000 * 60 * 30).toISOString() }
          ]
        },
        {
          id: 'TCK-502',
          userId: 'user_102',
          username: 'KiraHunter',
          phone: '+225 05 99 88 77',
          subject: 'Lien de téléchargement torrent',
          message: 'Le torrent de Shadow of the Erdtree est ultra rapide merci ! Est-ce que les futures mises à jour seront ajoutées gratuitement ?',
          status: 'resolved',
          assignedTo: 'SANTA KLAUSS',
          date: new Date(Date.now() - 1000 * 60 * 200).toISOString(),
          replies: [
            { sender: 'user', text: 'Est-ce que les futures MAJ sont gratuites ?', date: new Date(Date.now() - 1000 * 60 * 200).toISOString() },
            { sender: 'admin', text: 'Bonjour KiraHunter ! Oui, tous les patchs et DLCs sont mis à jour gratuitement sur le même torrent.', date: new Date(Date.now() - 1000 * 60 * 150).toISOString() }
          ]
        },
        {
          id: 'TCK-503',
          userId: 'user_105',
          username: 'GhostRider_CI',
          phone: '+225 01 44 88 99',
          subject: 'Demande d’ajout de jeu rare (Metal Gear Solid 4 PC)',
          message: 'Bonjour l’équipe Spider Shop, serait-il possible d’ajouter MGS4 émulé PC ou Silent Hill 2 classique ?',
          status: 'in_progress',
          assignedTo: 'Machi_Support',
          date: new Date(Date.now() - 1000 * 60 * 450).toISOString(),
          replies: [
            { sender: 'user', text: 'Pouvez-vous ajouter Metal Gear Solid 4 PC ?', date: new Date(Date.now() - 1000 * 60 * 450).toISOString() },
            { sender: 'assistant', text: 'Bonjour ! Notre équipe teste actuellement la stabilité de la version RPCS3 configurée. Restez à l’écoute !', date: new Date(Date.now() - 1000 * 60 * 350).toISOString() }
          ]
        }
      ];
      localStorage.setItem('spider_tickets', JSON.stringify(defaultTickets));
    }

    // 5. Admin Activity Logs
    if (!localStorage.getItem('spider_admin_logs')) {
      const defaultLogs = [
        { id: 1, admin: 'SANTA KLAUSS', action: 'Validation de la commande #ORD-84919 (32 000 FCFA)', time: 'Il y a 2 heures' },
        { id: 2, admin: 'SANTA KLAUSS', action: 'Mise à jour du prix promo Cyberpunk 2077 (-20%)', time: 'Il y a 4 heures' },
        { id: 3, admin: 'Kurapika_Admin', action: 'Ajout de l’assistant Machi_Support (+225 05 11 22 33)', time: 'Hier à 18:30' },
        { id: 4, admin: 'SANTA KLAUSS', action: 'Bannissement de l’utilisateur frauduleux ViperGamer', time: 'Hier à 14:15' }
      ];
      localStorage.setItem('spider_admin_logs', JSON.stringify(defaultLogs));
    }
  },

  /**
   * Render Consistent Admin Sidebar
   */
  renderSidebar() {
    const sidebarEl = document.getElementById('admin-sidebar');
    if (!sidebarEl) return;

    const user = this.currentUser || { username: 'SANTA KLAUSS', role: 'super' };
    const role = (user.role || '').toLowerCase();
    const isSuper = role === 'super';
    const isAdmin = isSuper || role === 'admin';

    // Pending orders badge count
    const orders = this.getOrders();
    const pendingOrdersCount = orders.filter(o => o.status === 'pending').length;

    // Open tickets count
    const tickets = this.getTickets();
    const openTicketsCount = tickets.filter(t => t.status === 'new' || t.status === 'in_progress').length;

    let roleBadgeClass = 'role-super';
    let roleTitle = 'SUPER ADMIN';
    if (role === 'admin') {
      roleBadgeClass = 'role-admin';
      roleTitle = 'ADMIN';
    } else if (role === 'assistant') {
      roleBadgeClass = 'role-assistant';
      roleTitle = 'ASSISTANT';
    }

    sidebarEl.innerHTML = `
      <div class="sidebar-header">
        <div class="sidebar-logo">
          ${this.spiderLogoSVG}
        </div>
        <div class="sidebar-brand">
          <h1>SPIDER <span class="badge-admin">ADMIN</span></h1>
          <p>Gaming E-Commerce</p>
        </div>
      </div>

      <div class="sidebar-user">
        <div class="sidebar-user-avatar">
          ${user.username.substring(0, 2).toUpperCase()}
        </div>
        <div class="sidebar-user-info">
          <div class="sidebar-user-name" title="${user.username}">${user.username}</div>
          <span class="sidebar-user-role ${roleBadgeClass}">${roleTitle}</span>
        </div>
      </div>

      <div class="sidebar-nav">
        <div class="nav-section-title">Navigation</div>
        
        <a href="index.html" class="nav-item ${this.activePage === 'dashboard' ? 'active' : ''}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
          <span>Dashboard</span>
        </a>

        ${isAdmin ? `
          <a href="products.html" class="nav-item ${this.activePage === 'products' ? 'active' : ''}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
            <span>Produits</span>
          </a>

          <a href="orders.html" class="nav-item ${this.activePage === 'orders' ? 'active' : ''}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
            <span>Commandes</span>
            ${pendingOrdersCount > 0 ? `<span class="nav-badge danger">${pendingOrdersCount}</span>` : ''}
          </a>

          <a href="users.html" class="nav-item ${this.activePage === 'users' ? 'active' : ''}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            <span>Utilisateurs</span>
          </a>

          <a href="analytics.html" class="nav-item ${this.activePage === 'analytics' ? 'active' : ''}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
            <span>Analytics</span>
          </a>
        ` : ''}

        ${isSuper ? `
          <div class="nav-section-title">Contrôle Système</div>
          <a href="admins.html" class="nav-item ${this.activePage === 'admins' ? 'active' : ''}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            <span>Admins & Assistants</span>
          </a>
        ` : ''}

        <div class="nav-section-title">Assistance</div>
        <a href="support.html" class="nav-item ${this.activePage === 'support' ? 'active' : ''}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          <span>Tickets Support</span>
          ${openTicketsCount > 0 ? `<span class="nav-badge">${openTicketsCount}</span>` : ''}
        </a>
      </div>

      <div class="sidebar-footer">
        <a href="../index.html" class="btn btn-secondary btn-sm" style="width: 100%;">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
          <span>Retour au Site</span>
        </a>
        <button id="admin-logout-btn" class="btn btn-ghost btn-sm" style="width: 100%; color: #f87171;">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          <span>Déconnexion</span>
        </button>
      </div>
    `;

    // Logout listener
    document.getElementById('admin-logout-btn')?.addEventListener('click', () => {
      if (confirm('Voulez-vous vraiment vous déconnecter du panneau d’administration ?')) {
        localStorage.removeItem('spider_session');
        if (window.Auth && typeof Auth.logout === 'function') Auth.logout();
        window.location.href = '../auth.html';
      }
    });
  },

  /**
   * Setup Topbar components (Notifications, Search, Live counter)
   */
  setupTopbar() {
    const notifBtn = document.getElementById('notif-btn');
    const notifDropdown = document.getElementById('notif-dropdown');
    if (notifBtn && notifDropdown) {
      notifBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        notifDropdown.classList.toggle('show');
      });
      document.addEventListener('click', () => {
        notifDropdown.classList.remove('show');
      });
    }
  },

  /**
   * Setup Mobile Hamburger Toggle
   */
  setupMobileMenu() {
    const toggleBtn = document.getElementById('sidebar-toggle');
    const sidebar = document.getElementById('admin-sidebar');
    if (toggleBtn && sidebar) {
      toggleBtn.addEventListener('click', () => {
        sidebar.classList.toggle('sidebar-open');
      });
      // Close sidebar when clicking outside on mobile
      document.addEventListener('click', (e) => {
        if (!sidebar.contains(e.target) && !toggleBtn.contains(e.target)) {
          sidebar.classList.remove('sidebar-open');
        }
      });
    }
  },

  /**
   * Live Online Visitors update (every 30s)
   */
  startVisitorHeartbeat() {
    const update = () => {
      // Dynamic simulated fluctuation between 24 and 58 online users
      const count = Math.floor(32 + Math.sin(Date.now() / 60000) * 12 + Math.random() * 6);
      const els = document.querySelectorAll('.live-visitor-count');
      els.forEach(el => el.textContent = count);
    };
    update();
    setInterval(update, 30000);
  },

  /**
   * Modal Management Helpers
   */
  openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  },

  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    }
  },

  setupModalListeners() {
    // Close on clicking backdrop or close buttons
    document.querySelectorAll('.modal-overlay').forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          modal.classList.remove('active');
          document.body.style.overflow = '';
        }
      });
      modal.querySelectorAll('.modal-close, [data-dismiss="modal"]').forEach(btn => {
        btn.addEventListener('click', () => {
          modal.classList.remove('active');
          document.body.style.overflow = '';
        });
      });
    });
  },

  /**
   * Confirmation Dialog
   */
  confirmAction(title, message, onConfirm) {
    let confirmModal = document.getElementById('admin-confirm-modal');
    if (!confirmModal) {
      confirmModal = document.createElement('div');
      confirmModal.id = 'admin-confirm-modal';
      confirmModal.className = 'modal-overlay';
      confirmModal.innerHTML = `
        <div class="modal-container modal-sm">
          <div class="modal-header">
            <h3 class="modal-title" id="confirm-title" style="color: #ff6b6b;">Confirmation</h3>
            <button class="modal-close" data-dismiss="modal">&times;</button>
          </div>
          <div class="modal-body">
            <p id="confirm-message" style="color: var(--text-muted); font-size: 0.95rem;"></p>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" data-dismiss="modal">Annuler</button>
            <button class="btn btn-danger btn-sm" id="confirm-ok-btn">Confirmer</button>
          </div>
        </div>
      `;
      document.body.appendChild(confirmModal);
      this.setupModalListeners();
    }

    document.getElementById('confirm-title').textContent = title || 'Confirmation requise';
    document.getElementById('confirm-message').textContent = message || 'Êtes-vous sûr de vouloir effectuer cette action ?';
    
    const okBtn = document.getElementById('confirm-ok-btn');
    const newOkBtn = okBtn.cloneNode(true);
    okBtn.parentNode.replaceChild(newOkBtn, okBtn);

    newOkBtn.addEventListener('click', () => {
      this.closeModal('admin-confirm-modal');
      if (typeof onConfirm === 'function') onConfirm();
    });

    this.openModal('admin-confirm-modal');
  },

  /**
   * Toast Notifications
   */
  showToast(message, type = 'info') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = 'ℹ️';
    if (type === 'success') icon = '✅';
    if (type === 'error') icon = '⚠️';

    toast.innerHTML = `<span>${icon}</span><span style="flex:1;">${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(50px)';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  },

  /**
   * Format Currency (FCFA)
   */
  formatFCFA(amount) {
    return new Intl.NumberFormat('fr-FR').format(Number(amount) || 0) + ' FCFA';
  },

  /**
   * Data accessors
   */
  getProducts() {
    try {
      return JSON.parse(localStorage.getItem('spider_products') || '[]');
    } catch {
      return [];
    }
  },
  saveProducts(list) {
    localStorage.setItem('spider_products', JSON.stringify(list));
  },

  getOrders() {
    try {
      return JSON.parse(localStorage.getItem('spider_orders') || '[]');
    } catch {
      return [];
    }
  },
  saveOrders(list) {
    localStorage.setItem('spider_orders', JSON.stringify(list));
  },

  getUsers() {
    try {
      return JSON.parse(localStorage.getItem('spider_users') || '[]');
    } catch {
      return [];
    }
  },
  saveUsers(list) {
    localStorage.setItem('spider_users', JSON.stringify(list));
  },

  getTickets() {
    try {
      return JSON.parse(localStorage.getItem('spider_tickets') || '[]');
    } catch {
      return [];
    }
  },
  saveTickets(list) {
    localStorage.setItem('spider_tickets', JSON.stringify(list));
  },

  getAdminLogs() {
    try {
      return JSON.parse(localStorage.getItem('spider_admin_logs') || '[]');
    } catch {
      return [];
    }
  },
  addAdminLog(action) {
    const logs = this.getAdminLogs();
    const adminName = this.currentUser ? this.currentUser.username : 'ADMIN';
    logs.unshift({
      id: Date.now(),
      admin: adminName,
      action: action,
      time: 'À l’instant'
    });
    localStorage.setItem('spider_admin_logs', JSON.stringify(logs.slice(0, 30)));
  },

  /**
   * CSV Export Tool
   */
  exportToCSV(filename, headers, rows) {
    const csvContent = [
      headers.join(';'),
      ...rows.map(r => r.map(field => `"${String(field).replace(/"/g, '""')}"`).join(';'))
    ].join('\r\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', filename || 'export.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },

  /**
   * Pure Canvas Charts (Zero external dependencies)
   */
  drawBarChart(canvasId, labels, data, barColor = '#7c3aed') {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width = canvas.parentElement.clientWidth;
    const height = canvas.height = canvas.parentElement.clientHeight || 240;

    ctx.clearRect(0, 0, width, height);

    const padding = { top: 25, right: 20, bottom: 35, left: 55 };
    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;

    const maxVal = Math.max(...data, 1000);
    const stepY = maxVal / 4;

    // Grid lines & Y labels
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.fillStyle = '#9090a8';
    ctx.font = '11px Inter, sans-serif';
    ctx.textAlign = 'right';

    for (let i = 0; i <= 4; i++) {
      const val = Math.round(stepY * i);
      const y = padding.top + chartH - (i / 4) * chartH;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();
      ctx.fillText(val >= 1000 ? (val / 1000).toFixed(0) + 'k' : val, padding.left - 8, y + 4);
    }

    // Bars
    const barWidth = Math.min(36, (chartW / data.length) * 0.55);
    const barSpacing = chartW / data.length;

    labels.forEach((label, i) => {
      const val = data[i];
      const barH = (val / maxVal) * chartH;
      const x = padding.left + i * barSpacing + (barSpacing - barWidth) / 2;
      const y = padding.top + chartH - barH;

      // Gradient fill for bars
      const grad = ctx.createLinearGradient(0, y, 0, y + barH);
      grad.addColorStop(0, '#a855f7');
      grad.addColorStop(1, '#cc0000');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(x, y, barWidth, barH, [4, 4, 0, 0]);
      ctx.fill();

      // Top value text
      ctx.fillStyle = '#f0f0f5';
      ctx.font = '10px Inter, sans-serif';
      ctx.textAlign = 'center';
      if (barH > 15) {
        ctx.fillText(val >= 1000 ? (val / 1000).toFixed(0) + 'k' : val, x + barWidth / 2, y - 6);
      }

      // X Label
      ctx.fillStyle = '#9090a8';
      ctx.fillText(label, x + barWidth / 2, height - 12);
    });
  },

  drawHorizontalBars(containerId, items) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const maxVal = Math.max(...items.map(it => it.value), 1);

    container.innerHTML = `
      <div class="hbar-list">
        ${items.map(it => `
          <div class="hbar-item">
            <div class="hbar-labels">
              <span class="hbar-title">${it.label}</span>
              <span class="hbar-value">${it.valueText || it.value}</span>
            </div>
            <div class="hbar-track">
              <div class="hbar-fill" style="width: ${(it.value / maxVal) * 100}%;"></div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  },

  drawPieChart(canvasId, segments) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width = canvas.parentElement.clientWidth;
    const height = canvas.height = canvas.parentElement.clientHeight || 220;

    ctx.clearRect(0, 0, width, height);

    const total = segments.reduce((sum, s) => sum + s.value, 0) || 1;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(centerX, centerY) - 20;
    const innerRadius = radius * 0.55; // Donut chart style

    let startAngle = -Math.PI / 2;

    segments.forEach(segment => {
      const sliceAngle = (segment.value / total) * 2 * Math.PI;
      const endAngle = startAngle + sliceAngle;

      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.arc(centerX, centerY, innerRadius, endAngle, startAngle, true);
      ctx.closePath();

      ctx.fillStyle = segment.color;
      ctx.fill();

      startAngle = endAngle;
    });

    // Center hole text
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 16px Rajdhani, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('100%', centerX, centerY - 2);
    ctx.fillStyle = '#9090a8';
    ctx.font = '10px Inter, sans-serif';
    ctx.fillText('RÉPARTITION', centerX, centerY + 14);
  },

  drawLineChart(canvasId, labels, data) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width = canvas.parentElement.clientWidth;
    const height = canvas.height = canvas.parentElement.clientHeight || 240;

    ctx.clearRect(0, 0, width, height);

    const padding = { top: 25, right: 20, bottom: 35, left: 45 };
    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;

    const maxVal = Math.max(...data, 10);
    const stepX = chartW / (data.length - 1);

    // Grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padding.top + (i / 4) * chartH;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();
    }

    // Line Path
    const points = data.map((val, i) => ({
      x: padding.left + i * stepX,
      y: padding.top + chartH - (val / maxVal) * chartH
    }));

    // Area Gradient Fill
    const grad = ctx.createLinearGradient(0, padding.top, 0, padding.top + chartH);
    grad.addColorStop(0, 'rgba(124, 58, 237, 0.35)');
    grad.addColorStop(1, 'rgba(204, 0, 0, 0.0)');

    ctx.beginPath();
    ctx.moveTo(points[0].x, padding.top + chartH);
    points.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.lineTo(points[points.length - 1].x, padding.top + chartH);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Stroke curve
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    points.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Glowing dots
    points.forEach((p, i) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = '#cc0000';
      ctx.lineWidth = 2;
      ctx.stroke();

      // X Label
      ctx.fillStyle = '#9090a8';
      ctx.font = '10px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(labels[i], p.x, height - 10);
    });
  }
};
