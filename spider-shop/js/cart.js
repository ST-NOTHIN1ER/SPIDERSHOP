/**
 * SPIDER SHOP - Shopping Cart Module
 * Production-ready Vanilla JavaScript
 * 
 * Manages cart persistence, calculations in FCFA, real-time badge updates,
 * and dynamic rendering of the cart view.
 */

(function (window) {
  'use strict';

  const STORAGE_CART = 'spidershop_cart';

  const Cart = {
    items: [], // Array of { productId, quantity, price }

    /**
     * Load cart from localStorage
     */
    load() {
      try {
        const raw = localStorage.getItem(STORAGE_CART);
        if (raw) {
          const parsed = JSON.parse(raw);
          this.items = Array.isArray(parsed) ? parsed : [];
        } else {
          this.items = [];
        }
      } catch (e) {
        console.error('[Cart] Failed to load cart', e);
        this.items = [];
      }
      return this.items;
    },

    /**
     * Save cart to localStorage
     */
    save() {
      try {
        localStorage.setItem(STORAGE_CART, JSON.stringify(this.items));
      } catch (e) {
        console.error('[Cart] Failed to save cart', e);
      }
      this.updateUI();
      window.dispatchEvent(new CustomEvent('spidershop:cart:updated', {
        detail: { count: this.getCount(), total: this.getTotal(), items: this.items }
      }));
    },

    /**
     * Add item to cart
     */
    addItem(productId, quantity = 1) {
      if (!productId) return false;
      const qty = Math.max(1, parseInt(quantity, 10) || 1);

      // Fetch product details
      const product = window.Store ? window.Store.getProduct(productId) : null;
      if (!product) {
        if (window.App) window.App.showToast('Produit introuvable.', 'error');
        return false;
      }

      const currentPrice = window.Store.getCurrentPrice(product);
      const existingIndex = this.items.findIndex(item => item.productId === productId);

      if (existingIndex !== -1) {
        this.items[existingIndex].quantity += qty;
        this.items[existingIndex].price = currentPrice;
      } else {
        this.items.push({
          productId: product.id,
          quantity: qty,
          price: currentPrice
        });
      }

      this.save();

      if (window.App && typeof window.App.showToast === 'function') {
        window.App.showToast(`« ${product.title} » ajouté au panier !`, 'success');
      }

      // Re-render cart page if on cart view
      this.renderCartPage();
      return true;
    },

    /**
     * Remove item from cart
     */
    removeItem(productId) {
      const initialLength = this.items.length;
      this.items = this.items.filter(item => item.productId !== productId);

      if (this.items.length !== initialLength) {
        this.save();
        if (window.App && typeof window.App.showToast === 'function') {
          window.App.showToast('Article retiré du panier.', 'info');
        }
        this.renderCartPage();
        return true;
      }
      return false;
    },

    /**
     * Update quantity of an item
     */
    updateQuantity(productId, quantity) {
      const qty = parseInt(quantity, 10);
      if (isNaN(qty) || qty <= 0) {
        return this.removeItem(productId);
      }

      const item = this.items.find(it => it.productId === productId);
      if (item) {
        item.quantity = qty;
        // Refresh price from store
        if (window.Store) {
          const prod = window.Store.getProduct(productId);
          if (prod) item.price = window.Store.getCurrentPrice(prod);
        }
        this.save();
        this.renderCartPage();
        return true;
      }
      return false;
    },

    /**
     * Clear cart
     */
    clear() {
      this.items = [];
      this.save();
      this.renderCartPage();
    },

    /**
     * Get total count of items in cart
     */
    getCount() {
      return this.items.reduce((sum, item) => sum + (parseInt(item.quantity, 10) || 0), 0);
    },

    /**
     * Get total price in FCFA
     */
    getTotal() {
      return this.items.reduce((sum, item) => {
        let price = item.price;
        if (window.Store) {
          const p = window.Store.getProduct(item.productId);
          if (p) price = window.Store.getCurrentPrice(p);
        }
        return sum + (price * item.quantity);
      }, 0);
    },

    /**
     * Get cart items with product details
     */
    getItemsWithDetails() {
      return this.items.map(item => {
        const product = window.Store ? window.Store.getProduct(item.productId) : null;
        const currentPrice = product && window.Store ? window.Store.getCurrentPrice(product) : item.price;
        return {
          productId: item.productId,
          quantity: item.quantity,
          price: currentPrice,
          subtotal: currentPrice * item.quantity,
          product: product || {
            id: item.productId,
            title: 'Article SPIDER SHOP',
            price: item.price,
            image: 'assets/images/placeholder.jpg',
            platform: 'pc'
          }
        };
      });
    },

    /**
     * Update cart UI (badge count on nav icon and header)
     */
    updateUI() {
      const count = this.getCount();
      const badges = document.querySelectorAll('.cart-badge, .cart-count, #nav-cart-count, #cart-badge');
      badges.forEach(badge => {
        badge.textContent = count > 99 ? '99+' : count;
        if (count > 0) {
          badge.classList.remove('hidden', 'd-none');
          badge.style.display = 'inline-flex';
          badge.classList.add('badge-pulse');
          setTimeout(() => badge.classList.remove('badge-pulse'), 400);
        } else {
          badge.style.display = 'none';
        }
      });
    },

    /**
     * Render full cart page if cart container exists
     */
    renderCartPage() {
      const container = document.getElementById('cart-items-container') || document.getElementById('cart-items');
      const summaryContainer = document.getElementById('cart-summary') || document.getElementById('cart-total-box');
      if (!container) return;

      const itemsWithDetails = this.getItemsWithDetails();

      if (itemsWithDetails.length === 0) {
        container.innerHTML = `
          <div class="empty-cart-state" style="text-align:center; padding: 60px 20px;">
            <div style="font-size: 64px; margin-bottom: 20px; animation: float 3s ease-in-out infinite;">🕷️</div>
            <h3 style="font-size: 24px; color: #fff; margin-bottom: 10px;">Votre panier est vide</h3>
            <p style="color: #a0aec0; margin-bottom: 25px;">Découvrez nos jeux exclusifs PC et recharges Mobile au meilleur prix.</p>
            <a href="shop.html" class="btn btn-primary" style="padding: 12px 30px; font-weight: bold; background: #e50914; color: #fff; border-radius: 8px; text-decoration: none; display: inline-block;">
              Explorer la Boutique
            </a>
          </div>
        `;

        if (summaryContainer) {
          summaryContainer.innerHTML = `
            <div class="cart-summary-card" style="background: rgba(20, 20, 25, 0.8); border: 1px solid rgba(229, 9, 20, 0.2); border-radius: 12px; padding: 25px;">
              <h4 style="color: #fff; margin-bottom: 20px; font-size: 20px;">Récapitulatif</h4>
              <p style="color: #718096;">Aucun article dans le panier.</p>
            </div>
          `;
        }
        return;
      }

      // Render cart items
      let html = '<div class="cart-items-list" style="display:flex; flex-direction:column; gap:16px;">';
      itemsWithDetails.forEach(item => {
        const prod = item.product;
        const formattedPrice = (item.price || 0).toLocaleString('fr-FR') + ' FCFA';
        const formattedSubtotal = (item.subtotal || 0).toLocaleString('fr-FR') + ' FCFA';
        const platformBadge = prod.platform === 'pc' ? '🖥️ PC' : (prod.platform === 'mobile' ? '📱 Mobile' : '🎮 Multi');

        html += `
          <div class="cart-item-row" data-id="${item.productId}" style="display: flex; align-items: center; justify-content: space-between; background: rgba(18, 18, 24, 0.75); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 12px; padding: 16px; gap: 16px; flex-wrap: wrap; backdrop-filter: blur(8px);">
            <div style="display: flex; align-items: center; gap: 16px; flex: 1; min-width: 240px;">
              <img src="${prod.image || 'assets/images/placeholder.jpg'}" alt="${prod.title}" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'80\\' height=\\'80\\' viewBox=\\'0 0 80 80\\'%3E%3Crect fill=\\'%231a1a24\\' width=\\'80\\' height=\\'80\\'/%3E%3Ctext fill=\\'%23e50914\\' x=\\'50%25\\' y=\\'50%25\\' text-anchor=\\'middle\\' dy=\\'.3em\\' font-size=\\'24\\'%3E🕷️%3C/text%3E%3C/svg%3E'" style="width: 74px; height: 74px; object-fit: cover; border-radius: 8px; border: 1px solid rgba(229, 9, 20, 0.3);">
              <div>
                <span style="display: inline-block; font-size: 11px; font-weight: 700; color: #ff3344; background: rgba(229, 9, 20, 0.15); padding: 2px 8px; border-radius: 4px; margin-bottom: 4px;">${platformBadge}</span>
                <h5 style="color: #fff; margin: 0 0 6px 0; font-size: 16px; font-weight: 600;">${prod.title}</h5>
                <span style="color: #a0aec0; font-size: 13px;">Prix unitaire: <strong style="color: #fff;">${formattedPrice}</strong></span>
              </div>
            </div>

            <div style="display: flex; align-items: center; gap: 20px;">
              <!-- Quantity control -->
              <div class="quantity-controller" style="display: flex; align-items: center; background: rgba(0,0,0,0.4); border: 1px solid rgba(255,255,255,0.15); border-radius: 6px;">
                <button type="button" onclick="Cart.updateQuantity('${item.productId}', ${item.quantity - 1})" style="background: none; border: none; color: #fff; padding: 6px 12px; cursor: pointer; font-size: 16px; font-weight: bold;" aria-label="Diminuer">-</button>
                <span style="color: #fff; padding: 0 8px; font-weight: 600; min-width: 24px; text-align: center;">${item.quantity}</span>
                <button type="button" onclick="Cart.updateQuantity('${item.productId}', ${item.quantity + 1})" style="background: none; border: none; color: #fff; padding: 6px 12px; cursor: pointer; font-size: 16px; font-weight: bold;" aria-label="Augmenter">+</button>
              </div>

              <!-- Subtotal -->
              <div style="min-width: 110px; text-align: right;">
                <div style="font-size: 16px; font-weight: 700; color: #ff2a3b;">${formattedSubtotal}</div>
              </div>

              <!-- Delete button -->
              <button type="button" onclick="Cart.removeItem('${item.productId}')" style="background: rgba(229, 9, 20, 0.15); border: 1px solid rgba(229, 9, 20, 0.3); color: #ff4d5a; width: 36px; height: 36px; border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s;" title="Supprimer">
                <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              </button>
            </div>
          </div>
        `;
      });
      html += '</div>';
      container.innerHTML = html;

      // Render summary
      if (summaryContainer) {
        const total = this.getTotal();
        const formattedTotal = total.toLocaleString('fr-FR') + ' FCFA';
        summaryContainer.innerHTML = `
          <div class="cart-summary-box" style="background: rgba(18, 18, 24, 0.85); border: 1px solid rgba(229, 9, 20, 0.3); border-radius: 14px; padding: 25px; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
            <h4 style="color: #fff; margin-top: 0; margin-bottom: 20px; font-size: 20px; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 12px; display: flex; align-items: center; justify-content: space-between;">
              <span>Récapitulatif</span>
              <span style="font-size: 14px; color: #a0aec0; font-weight: normal;">${this.getCount()} article(s)</span>
            </h4>
            
            <div style="display: flex; justify-content: space-between; margin-bottom: 12px; color: #cbd5e0;">
              <span>Sous-total</span>
              <span>${formattedTotal}</span>
            </div>
            
            <div style="display: flex; justify-content: space-between; margin-bottom: 12px; color: #cbd5e0;">
              <span>Frais de livraison numérique</span>
              <span style="color: #48bb78; font-weight: 600;">Gratuit (0 FCFA)</span>
            </div>

            <div style="display: flex; justify-content: space-between; margin: 20px 0; padding-top: 15px; border-top: 1px solid rgba(255,255,255,0.1); font-size: 20px; font-weight: 800; color: #fff;">
              <span>Total</span>
              <span style="color: #e50914;">${formattedTotal}</span>
            </div>

            <button type="button" id="btn-proceed-checkout" onclick="Cart.proceedToCheckout()" style="width: 100%; padding: 14px 20px; background: linear-gradient(135deg, #e50914, #990000); color: #fff; font-size: 16px; font-weight: 700; border: none; border-radius: 8px; cursor: pointer; transition: transform 0.2s, box-shadow 0.2s; box-shadow: 0 4px 15px rgba(229, 9, 20, 0.4);">
              🕷️ Passer la Commande
            </button>

            <div style="margin-top: 15px; text-align: center;">
              <span style="color: #718096; font-size: 12px; display: flex; align-items: center; justify-content: center; gap: 6px;">
                🔒 Paiement 100% sécurisé (Wave, OM, Djamo, Push, Cartes)
              </span>
            </div>
          </div>
        `;
      }
    },

    /**
     * Trigger checkout process with payment modal
     */
    proceedToCheckout() {
      if (this.items.length === 0) {
        if (window.App) window.App.showToast('Votre panier est vide.', 'warning');
        return;
      }

      if (!window.Auth || !window.Auth.isLoggedIn()) {
        if (window.App) window.App.showToast('Veuillez vous connecter pour valider votre commande.', 'info');
        window.location.href = `auth.html?redirect=cart.html`;
        return;
      }

      const total = this.getTotal();
      if (window.Payment && typeof window.Payment.initiatePayment === 'function') {
        window.Payment.initiatePayment(this.items, total, 'Wave');
      } else {
        alert(`Commande de ${total.toLocaleString('fr-FR')} FCFA initiée.`);
      }
    },

    /**
     * Initialize cart
     */
    init() {
      this.load();
      this.updateUI();

      // Listen for cross-tab sync
      window.addEventListener('storage', (e) => {
        if (e.key === STORAGE_CART) {
          this.load();
          this.updateUI();
          this.renderCartPage();
        }
      });

      // Render cart page if elements exist
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
          this.updateUI();
          this.renderCartPage();
        });
      } else {
        this.renderCartPage();
      }
    }
  };

  // Expose
  window.Cart = Cart;
})(window);
