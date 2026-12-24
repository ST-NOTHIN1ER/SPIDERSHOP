/**
 * SPIDER SHOP - Main Application Core Module
 * Production-ready Vanilla JavaScript
 * 
 * Orchestrates all modules, global navigation, dynamic navbar,
 * notifications (toasts, loading overlay, modals), particle animations,
 * spider web canvas effects, device selection, and helpers.
 */

(function (window) {
  'use strict';

  /**
   * Safe defaults for companion modules if not yet loaded from other scripts
   */
  window.DB = window.DB || {
    async init() {
      // IndexedDB / LocalStorage hybrid abstraction
      return true;
    }
  };

  window.Security = window.Security || {
    csrfToken: null,
    generateCSRFToken() {
      if (!this.csrfToken) {
        this.csrfToken = 'csrf_' + Math.random().toString(36).substring(2) + Date.now().toString(36);
        sessionStorage.setItem('spidershop_csrf', this.csrfToken);
      }
      return this.csrfToken;
    },
    getCSRFToken() {
      return this.csrfToken || sessionStorage.getItem('spidershop_csrf') || this.generateCSRFToken();
    },
    sanitize(str) {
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
  };

  window.I18n = window.I18n || {
    lang: 'fr',
    applyToDOM() {
      document.documentElement.lang = this.lang;
    }
  };

  window.Currency = window.Currency || {
    code: 'FCFA',
    symbol: 'FCFA',
    rateToEur: 655.957,
    init() {
      // Default currency FCFA
      return true;
    },
    format(amount) {
      const num = parseInt(amount, 10) || 0;
      return num.toLocaleString('fr-FR') + ' ' + this.code;
    }
  };

  const App = {
    version: '1.0.0',
    name: 'SPIDER SHOP',
    _particlesActive: false,

    /**
     * Initialize everything
     */
    async init() {
      try {
        await window.DB.init();
        window.Security.generateCSRFToken();
        window.I18n.applyToDOM();
        window.Currency.init();

        if (window.Analytics && typeof window.Analytics.init === 'function') {
          window.Analytics.init();
        }

        if (window.Auth && typeof window.Auth.init === 'function') {
          await window.Auth.init();
        }

        if (window.Cart && typeof window.Cart.init === 'function') {
          window.Cart.init();
        }

        if (window.Bot && typeof window.Bot.init === 'function') {
          // Initialize floating bot if not explicitly containerized
          window.Bot.init();
        }

        this.setupNavbar();
        this.setupGlobalEvents();
        this.createParticles();
        this.createSpiderWeb();
        this.trackPage();

        // Listen for authentication changes to update navigation
        window.addEventListener('spidershop:auth:changed', () => {
          this.updateNavbar();
        });

        console.log(`[SPIDER SHOP] Core initialized v${this.version}`);
      } catch (err) {
        console.error('[App] Initialization error:', err);
      }
    },

    /**
     * Setup navbar with current user state
     */
    setupNavbar() {
      this.updateNavbar();
    },

    /**
     * Update navbar after login/logout
     */
    updateNavbar() {
      const user = window.Auth ? window.Auth.getCurrentUser() : null;
      const navUserContainer = document.getElementById('nav-user-area') || document.querySelector('.nav-user-container');
      const adminNavLinks = document.querySelectorAll('.nav-admin-link, #nav-admin');

      // 1. Toggle admin links in navigation
      const isAdmin = window.Auth ? window.Auth.isAdmin() : false;
      adminNavLinks.forEach(link => {
        link.style.display = isAdmin ? 'inline-flex' : 'none';
      });

      // 2. Render user badge / login button if container exists
      if (navUserContainer) {
        if (user) {
          const roleBadge = user.role === 'super'
            ? '<span style="background:#e50914; color:#fff; font-size:10px; font-weight:800; padding:2px 6px; border-radius:4px; margin-left:6px;">SUPER ADMIN</span>'
            : (user.role === 'admin'
              ? '<span style="background:#805ad5; color:#fff; font-size:10px; font-weight:800; padding:2px 6px; border-radius:4px; margin-left:6px;">ADMIN</span>'
              : (user.role === 'assistant'
                ? '<span style="background:#319795; color:#fff; font-size:10px; font-weight:800; padding:2px 6px; border-radius:4px; margin-left:6px;">ASSISTANT</span>'
                : ''));

          navUserContainer.innerHTML = `
            <div class="user-dropdown-wrapper" style="position: relative; display: inline-block;">
              <button type="button" id="user-menu-btn" onclick="App.toggleUserDropdown()" style="display: flex; align-items: center; gap: 8px; background: rgba(255,255,255,0.06); border: 1px solid rgba(229,9,20,0.3); border-radius: 8px; padding: 6px 14px; color: #fff; cursor: pointer; font-size: 14px; font-weight: 600;">
                <span style="font-size: 16px;">👤</span>
                <span>${user.username}</span>
                ${roleBadge}
                <span style="font-size: 10px; color: #a0aec0;">▼</span>
              </button>

              <div id="user-dropdown-menu" style="display: none; position: absolute; right: 0; top: calc(100% + 8px); width: 200px; background: #121218; border: 1px solid rgba(229,9,20,0.3); border-radius: 10px; box-shadow: 0 10px 30px rgba(0,0,0,0.7); overflow: hidden; z-index: 1000;">
                <a href="profile.html" style="display: flex; align-items: center; gap: 8px; padding: 10px 16px; color: #cbd5e0; text-decoration: none; font-size: 13px; border-bottom: 1px solid rgba(255,255,255,0.06);">
                  <span>📦</span> Mes Commandes & Jeux
                </a>
                <a href="profile.html#favorites" style="display: flex; align-items: center; gap: 8px; padding: 10px 16px; color: #cbd5e0; text-decoration: none; font-size: 13px; border-bottom: 1px solid rgba(255,255,255,0.06);">
                  <span>❤️</span> Mes Favoris
                </a>
                ${isAdmin ? `
                  <a href="admin/dashboard.html" style="display: flex; align-items: center; gap: 8px; padding: 10px 16px; color: #ff3344; text-decoration: none; font-size: 13px; font-weight: bold; border-bottom: 1px solid rgba(255,255,255,0.06);">
                    <span>👑</span> Panneau Admin
                  </a>
                ` : ''}
                <button type="button" onclick="window.Auth.logout()" style="width: 100%; display: flex; align-items: center; gap: 8px; padding: 10px 16px; color: #fc8181; background: none; border: none; font-size: 13px; text-align: left; cursor: pointer;">
                  <span>🚪</span> Déconnexion
                </button>
              </div>
            </div>
          `;
        } else {
          navUserContainer.innerHTML = `
            <a href="auth.html" class="btn btn-outline-spider" style="display: inline-flex; align-items: center; gap: 6px; padding: 8px 16px; border: 1px solid #e50914; background: rgba(229,9,20,0.1); color: #fff; border-radius: 8px; text-decoration: none; font-size: 14px; font-weight: 600; transition: all 0.2s;">
              <span>👤</span> Connexion
            </a>
          `;
        }
      }
    },

    /**
     * Toggle user dropdown menu
     */
    toggleUserDropdown() {
      const menu = document.getElementById('user-dropdown-menu');
      if (menu) {
        menu.style.display = menu.style.display === 'none' ? 'block' : 'none';
      }
    },

    /**
     * Show toast notification
     * types: 'success', 'error', 'warning', 'info'
     */
    showToast(message, type = 'info', duration = 3000) {
      let toastContainer = document.getElementById('spidershop-toast-container');
      if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'spidershop-toast-container';
        toastContainer.style.cssText = `
          position: fixed;
          top: 24px;
          right: 24px;
          z-index: 10000;
          display: flex;
          flex-direction: column;
          gap: 10px;
          pointer-events: none;
        `;
        document.body.appendChild(toastContainer);
      }

      const toast = document.createElement('div');
      toast.style.cssText = `
        pointer-events: auto;
        min-width: 280px;
        max-width: 420px;
        padding: 14px 18px;
        border-radius: 10px;
        background: #14141c;
        color: #fff;
        box-shadow: 0 10px 30px rgba(0,0,0,0.6);
        display: flex;
        align-items: center;
        gap: 12px;
        font-size: 14px;
        line-height: 1.4;
        opacity: 0;
        transform: translateY(-20px);
        transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      `;

      let icon = 'ℹ️';
      let borderStyle = '1px solid rgba(255,255,255,0.15)';

      switch (type) {
        case 'success':
          icon = '✅';
          borderStyle = '1px solid rgba(72, 187, 120, 0.6)';
          toast.style.boxShadow = '0 10px 30px rgba(72,187,120,0.2)';
          break;
        case 'error':
          icon = '❌';
          borderStyle = '1px solid rgba(229, 9, 20, 0.8)';
          toast.style.boxShadow = '0 10px 30px rgba(229,9,20,0.3)';
          break;
        case 'warning':
          icon = '⚠️';
          borderStyle = '1px solid rgba(237, 137, 54, 0.6)';
          break;
        case 'info':
        default:
          icon = '🕷️';
          borderStyle = '1px solid rgba(66, 153, 225, 0.6)';
          break;
      }

      toast.style.border = borderStyle;
      toast.innerHTML = `
        <span style="font-size: 18px; flex-shrink: 0;">${icon}</span>
        <div style="flex: 1;">${message}</div>
      `;

      toastContainer.appendChild(toast);

      // Trigger enter animation
      requestAnimationFrame(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateY(0)';
      });

      // Auto remove
      setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(-15px)';
        setTimeout(() => toast.remove(), 350);
      }, duration);
    },

    /**
     * Show loading overlay
     */
    showLoading(message = 'Chargement en cours...') {
      let loader = document.getElementById('spidershop-global-loader');
      if (!loader) {
        loader = document.createElement('div');
        loader.id = 'spidershop-global-loader';
        loader.style.cssText = `
          position: fixed; inset: 0; z-index: 10001;
          background: rgba(10, 10, 14, 0.88); backdrop-filter: blur(8px);
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          gap: 16px; color: #fff;
        `;
        document.body.appendChild(loader);
      }

      loader.innerHTML = `
        <div style="font-size: 54px; animation: spiderPulse 1.2s infinite alternate;">🕷️</div>
        <div id="loader-message-text" style="font-size: 16px; font-weight: 600; color: #fff; letter-spacing: 0.5px;">${message}</div>
      `;
      loader.style.display = 'flex';
    },

    /**
     * Hide loading overlay
     */
    hideLoading() {
      const loader = document.getElementById('spidershop-global-loader');
      if (loader) {
        loader.style.display = 'none';
      }
    },

    /**
     * Show confirmation modal
     */
    showConfirm(message, onConfirm, onCancel = null) {
      const modal = document.createElement('div');
      modal.style.cssText = `
        position: fixed; inset: 0; z-index: 10002;
        background: rgba(0, 0, 0, 0.8); backdrop-filter: blur(8px);
        display: flex; align-items: center; justify-content: center; padding: 20px;
      `;

      modal.innerHTML = `
        <div style="background: #14141c; border: 1px solid rgba(229,9,20,0.4); border-radius: 14px; max-width: 440px; width: 100%; padding: 25px; box-shadow: 0 20px 50px rgba(0,0,0,0.8); text-align: center; color: #fff;">
          <div style="font-size: 40px; margin-bottom: 12px;">🕷️</div>
          <h4 style="margin: 0 0 12px 0; font-size: 18px;">Confirmation</h4>
          <p style="color: #cbd5e0; font-size: 14px; line-height: 1.5; margin-bottom: 24px;">${message}</p>
          <div style="display: flex; gap: 12px; justify-content: center;">
            <button type="button" id="btn-cancel" style="padding: 10px 20px; background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2); border-radius: 6px; color: #fff; cursor: pointer; font-weight: 600;">Annuler</button>
            <button type="button" id="btn-confirm" style="padding: 10px 24px; background: #e50914; border: none; border-radius: 6px; color: #fff; cursor: pointer; font-weight: 700;">Confirmer</button>
          </div>
        </div>
      `;

      document.body.appendChild(modal);

      modal.querySelector('#btn-confirm').onclick = () => {
        modal.remove();
        if (typeof onConfirm === 'function') onConfirm();
      };

      modal.querySelector('#btn-cancel').onclick = () => {
        modal.remove();
        if (typeof onCancel === 'function') onCancel();
      };
    },

    /**
     * Create animated particles background (Canvas)
     */
    createParticles() {
      if (this._particlesActive) return;
      let canvas = document.getElementById('spider-particles-canvas');
      if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.id = 'spider-particles-canvas';
        canvas.style.cssText = `
          position: fixed; inset: 0; width: 100%; height: 100%;
          pointer-events: none; z-index: 0; opacity: 0.45;
        `;
        document.body.prepend(canvas);
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      this._particlesActive = true;
      let width = (canvas.width = window.innerWidth);
      let height = (canvas.height = window.innerHeight);

      window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
      });

      const particleCount = Math.min(50, Math.floor(width / 30));
      const particles = [];

      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.6,
          vy: (Math.random() - 0.5) * 0.6,
          radius: Math.random() * 2 + 1,
          color: Math.random() > 0.4 ? 'rgba(229, 9, 20, 0.7)' : 'rgba(150, 40, 200, 0.6)'
        });
      }

      function render() {
        ctx.clearRect(0, 0, width, height);

        // Draw connections
        for (let i = 0; i < particles.length; i++) {
          for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 110) {
              ctx.beginPath();
              ctx.strokeStyle = `rgba(229, 9, 20, ${(1 - dist / 110) * 0.25})`;
              ctx.lineWidth = 0.6;
              ctx.moveTo(particles[i].x, particles[i].y);
              ctx.lineTo(particles[j].x, particles[j].y);
              ctx.stroke();
            }
          }
        }

        // Draw particles
        particles.forEach(p => {
          p.x += p.vx;
          p.y += p.vy;

          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;
          if (p.y < 0) p.y = height;
          if (p.y > height) p.y = 0;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();
        });

        requestAnimationFrame(render);
      }

      render();
    },

    /**
     * Create spider web SVG background in top corner
     */
    createSpiderWeb() {
      if (document.getElementById('spider-web-corner')) return;

      const webContainer = document.createElement('div');
      webContainer.id = 'spider-web-corner';
      webContainer.style.cssText = `
        position: fixed;
        top: 0;
        right: 0;
        width: 200px;
        height: 200px;
        pointer-events: none;
        z-index: 1;
        opacity: 0.25;
      `;

      webContainer.innerHTML = `
        <svg viewBox="0 0 100 100" width="100%" height="100%" fill="none" stroke="#e50914" stroke-width="0.5">
          <!-- Radial lines from corner (100,0) -->
          <line x1="100" y1="0" x2="0" y2="100" />
          <line x1="100" y1="0" x2="20" y2="100" />
          <line x1="100" y1="0" x2="50" y2="100" />
          <line x1="100" y1="0" x2="75" y2="100" />
          <line x1="100" y1="0" x2="0" y2="75" />
          <line x1="100" y1="0" x2="0" y2="50" />
          <line x1="100" y1="0" x2="0" y2="20" />
          <!-- Web spirals -->
          <path d="M100,20 Q80,20 80,0" />
          <path d="M100,40 Q60,40 60,0" />
          <path d="M100,60 Q40,60 40,0" />
          <path d="M100,80 Q20,80 20,0" />
          <path d="M100,100 Q0,100 0,0" />
        </svg>
      `;

      document.body.appendChild(webContainer);
    },

    /**
     * Handle device selector modal (PC/Mobile chooser popup)
     */
    showDeviceSelector() {
      let modal = document.getElementById('spidershop-device-modal');
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'spidershop-device-modal';
        modal.style.cssText = `
          position: fixed; inset: 0; z-index: 9998;
          background: rgba(0, 0, 0, 0.85); backdrop-filter: blur(10px);
          display: flex; align-items: center; justify-content: center; padding: 20px;
        `;
        document.body.appendChild(modal);
      }

      modal.innerHTML = `
        <div style="background: #14141c; border: 1px solid rgba(229,9,20,0.4); border-radius: 16px; max-width: 520px; width: 100%; padding: 35px 25px; text-align: center; color: #fff; box-shadow: 0 20px 60px rgba(0,0,0,0.9);">
          <div style="font-size: 50px; margin-bottom: 12px;">🕷️</div>
          <h3 style="font-size: 24px; font-weight: 800; margin: 0 0 10px 0;">CHOISISSEZ VOTRE PLATEFORME</h3>
          <p style="color: #a0aec0; font-size: 14px; margin-bottom: 30px;">
            Accédez à la boutique optimisée pour votre expérience de jeu préférée.
          </p>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
            <div onclick="App.selectPlatform('pc')" style="background: rgba(255,255,255,0.04); border: 2px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 25px 15px; cursor: pointer; transition: all 0.25s;" onmouseover="this.style.borderColor='#e50914'; this.style.transform='translateY(-4px)';" onmouseout="this.style.borderColor='rgba(255,255,255,0.1)'; this.style.transform='none';">
              <div style="font-size: 44px; margin-bottom: 12px;">🖥️</div>
              <h4 style="margin: 0 0 6px 0; font-size: 18px; color: #fff;">ESPACE PC</h4>
              <p style="font-size: 12px; color: #a0aec0; margin: 0;">Jeux complets, Torrents 4K, Mods Spider & Clés VIP</p>
            </div>

            <div onclick="App.selectPlatform('mobile')" style="background: rgba(255,255,255,0.04); border: 2px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 25px 15px; cursor: pointer; transition: all 0.25s;" onmouseover="this.style.borderColor='#e50914'; this.style.transform='translateY(-4px)';" onmouseout="this.style.borderColor='rgba(255,255,255,0.1)'; this.style.transform='none';">
              <div style="font-size: 44px; margin-bottom: 12px;">📱</div>
              <h4 style="margin: 0 0 6px 0; font-size: 18px; color: #fff;">ESPACE MOBILE</h4>
              <p style="font-size: 12px; color: #a0aec0; margin: 0;">APKs débloqués, Free Fire, COD CP & Genshin</p>
            </div>
          </div>

          <button type="button" onclick="document.getElementById('spidershop-device-modal').style.display='none'" style="margin-top: 25px; background: none; border: none; color: #718096; font-size: 13px; cursor: pointer; text-decoration: underline;">
            Continuer sur la boutique mixte
          </button>
        </div>
      `;

      modal.style.display = 'flex';
    },

    /**
     * Choose platform
     */
    selectPlatform(platform) {
      localStorage.setItem('spidershop_platform_pref', platform);
      const modal = document.getElementById('spidershop-device-modal');
      if (modal) modal.style.display = 'none';
      window.location.href = `shop.html?platform=${platform}`;
    },

    /**
     * Global event listeners
     */
    setupGlobalEvents() {
      // Close dropdowns on outside click
      document.addEventListener('click', (e) => {
        const userWrapper = document.querySelector('.user-dropdown-wrapper');
        const menu = document.getElementById('user-dropdown-menu');
        if (menu && userWrapper && !userWrapper.contains(e.target)) {
          menu.style.display = 'none';
        }
      });

      // Delegate data-action buttons
      document.addEventListener('click', (e) => {
        const target = e.target.closest('[data-action]');
        if (!target) return;

        const action = target.getAttribute('data-action');
        const productId = target.getAttribute('data-product-id');

        switch (action) {
          case 'add-to-cart':
            if (productId && window.Cart) {
              window.Cart.addItem(productId, 1);
            }
            break;
          case 'device-selector':
            this.showDeviceSelector();
            break;
          case 'toggle-favorite':
            if (productId && window.Store) {
              const user = window.Auth ? window.Auth.getCurrentUser() : null;
              if (user && (user.favorites || []).includes(productId)) {
                window.Store.removeFromFavorites(productId);
              } else {
                window.Store.addToFavorites(productId);
              }
            }
            break;
          default:
            break;
        }
      });
    },

    /**
     * Track current page
     */
    trackPage() {
      if (window.Analytics && typeof window.Analytics.trackPage === 'function') {
        window.Analytics.trackPage();
      }
    },

    /**
     * Format date
     */
    formatDate(date) {
      if (!date) return '';
      const d = new Date(date);
      return d.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    },

    /**
     * Debounce helper
     */
    debounce(fn, delay = 300) {
      let timeoutId;
      return function (...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => fn.apply(this, args), delay);
      };
    },

    /**
     * Format file size
     */
    formatFileSize(bytes) {
      const b = parseInt(bytes, 10);
      if (isNaN(b) || b <= 0) return '0 B';
      const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
      const i = Math.floor(Math.log(b) / Math.log(1024));
      return (b / Math.pow(1024, i)).toFixed(1) + ' ' + sizes[i];
    }
  };

  // Expose to window
  window.App = App;

  // Auto-initialize on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => App.init());
  } else {
    App.init();
  }
})(window);
