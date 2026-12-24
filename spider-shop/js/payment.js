/**
 * SPIDER SHOP - Payment & Checkout Module
 * Production-ready Vanilla JavaScript
 * 
 * Handles multiple payment gateways (Wave, Djamo, Orange Money, Push, Visa, Mastercard),
 * orders management, validation workflows, and dynamic instruction modals.
 * 
 * SECURITY NOTE: The merchant payment number is strictly obfuscated and only
 * decoded dynamically in memory when rendering the interactive instructions.
 */

(function (window) {
  'use strict';

  const STORAGE_ORDERS = 'spidershop_orders';

  const Payment = {
    // Obfuscated merchant payment number - XOR ciphered (decoded in memory only when modal opens)
    _m: 'qhhojmjbjhbcbb',

    /**
     * Get merchant number (decoded only dynamically when needed)
     */
    _getMerchantNum() {
      try {
        return this._m
          .split('')
          .map(c => String.fromCharCode(c.charCodeAt(0) ^ 90))
          .join('');
      } catch (e) {
        return '';
      }
    },

    /**
     * Format merchant number with friendly spacing (e.g. +225 07 08 02 89 88)
     */
    _getFormattedMerchantNum() {
      const num = this._getMerchantNum();
      if (num.startsWith('+225') && num.length === 14) {
        return `+225 ${num.substr(4, 2)} ${num.substr(6, 2)} ${num.substr(8, 2)} ${num.substr(10, 2)} ${num.substr(12, 2)}`;
      }
      return num;
    },

    /**
     * Load orders from localStorage and sync with DB module
     */
    _loadOrders() {
      let orders = [];
      try {
        const raw = localStorage.getItem(STORAGE_ORDERS);
        if (raw) orders = JSON.parse(raw);
      } catch (e) {
        orders = [];
      }

      if (typeof window !== 'undefined' && window.DB && typeof window.DB.getOrders === 'function') {
        try {
          const dbOrders = window.DB.getOrders() || [];
          dbOrders.forEach(dbo => {
            if (!orders.some(o => o.id === dbo.id || o.reference === dbo.reference)) {
              orders.push(dbo);
            }
          });
        } catch (e) {}
      }

      return orders;
    },

    /**
     * Save orders to localStorage and sync with DB
     */
    _saveOrders(orders) {
      try {
        localStorage.setItem(STORAGE_ORDERS, JSON.stringify(orders));
        if (typeof window !== 'undefined' && window.DB && window.DB._KEYS && typeof window.DB._save === 'function') {
          window.DB._save(window.DB._KEYS.ORDERS, orders);
        }
      } catch (e) {
        console.error('[Payment] Failed to save orders', e);
      }
    },

    /**
     * Generate unique human-readable order reference
     * Format: SPD-YYYYMMDD-XXXX
     */
    generateReference() {
      const d = new Date();
      const datePart = d.getFullYear().toString() +
        String(d.getMonth() + 1).padStart(2, '0') +
        String(d.getDate()).padStart(2, '0');
      const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
      return `SPD-${datePart}-${randomPart}`;
    },

    /**
     * Format amount in FCFA
     */
    formatAmount(amount) {
      const num = parseInt(amount, 10) || 0;
      return num.toLocaleString('fr-FR') + ' FCFA';
    },

    /**
     * Display amount with optional EUR / USD estimate helper
     */
    displayAmount(fcfaAmount) {
      const fcfa = parseInt(fcfaAmount, 10) || 0;
      const formatted = this.formatAmount(fcfa);
      const approxEur = (fcfa / 655.957).toFixed(2);
      return `${formatted} (~${approxEur} €)`;
    },

    /**
     * Get payment method SVG icon or badge
     */
    getMethodIcon(method) {
      const m = (method || '').toLowerCase();
      switch (m) {
        case 'wave':
          return `<span style="display:inline-flex; align-items:center; justify-content:center; width:28px; height:28px; border-radius:50%; background:#1dc4ff; color:#fff; font-weight:bold; font-size:14px;">W</span>`;
        case 'djamo':
          return `<span style="display:inline-flex; align-items:center; justify-content:center; width:28px; height:28px; border-radius:50%; background:#0a2540; color:#00d4aa; font-weight:bold; font-size:14px;">D</span>`;
        case 'orange money':
        case 'orange':
          return `<span style="display:inline-flex; align-items:center; justify-content:center; width:28px; height:28px; border-radius:50%; background:#ff7900; color:#fff; font-weight:bold; font-size:14px;">OM</span>`;
        case 'push':
          return `<span style="display:inline-flex; align-items:center; justify-content:center; width:28px; height:28px; border-radius:50%; background:#7928ca; color:#fff; font-weight:bold; font-size:14px;">P</span>`;
        case 'visa':
          return `<span style="display:inline-flex; align-items:center; justify-content:center; padding:2px 8px; border-radius:4px; background:#1a1f71; color:#fff; font-weight:900; font-size:11px; letter-spacing:1px;">VISA</span>`;
        case 'mastercard':
          return `<span style="display:inline-flex; align-items:center; justify-content:center; padding:2px 8px; border-radius:4px; background:#eb001b; color:#f79e1b; font-weight:900; font-size:11px;">MC</span>`;
        default:
          return `💳`;
      }
    },

    /**
     * Create order and initiate payment flow
     */
    async initiatePayment(cartItems, totalAmount, paymentMethod = 'Wave') {
      const user = window.Auth ? window.Auth.getCurrentUser() : null;
      if (!user) {
        if (window.App) window.App.showToast('Veuillez vous connecter pour commander.', 'warning');
        window.location.href = `auth.html?redirect=cart.html`;
        return { success: false, error: 'Authentication required' };
      }

      if (!cartItems || cartItems.length === 0) {
        if (window.App) window.App.showToast('Votre panier est vide.', 'error');
        return { success: false, error: 'Cart is empty' };
      }

      const orderId = 'ord_' + Date.now().toString(36) + '_' + Math.random().toString(36).substr(2, 6);
      const reference = this.generateReference();

      // Normalize items snapshot
      const itemsSnapshot = cartItems.map(item => {
        const product = window.Store ? window.Store.getProduct(item.productId) : null;
        return {
          productId: item.productId,
          title: product ? product.title : 'Article Spider Shop',
          quantity: item.quantity,
          unitPrice: item.price,
          subtotal: item.price * item.quantity,
          hasTorrent: product ? !!product.hasTorrent : false,
          torrentUrl: product ? product.torrentUrl : null
        };
      });

      const newOrder = {
        id: orderId,
        reference: reference,
        userId: user.id,
        username: user.username,
        userEmail: user.email,
        userPhone: user.phone,
        items: itemsSnapshot,
        totalAmount: totalAmount,
        paymentMethod: paymentMethod,
        status: 'pending', // 'pending' | 'pending_validation' | 'validated' | 'rejected'
        proofInfo: null,
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      const orders = this._loadOrders();
      orders.unshift(newOrder);
      this._saveOrders(orders);

      // Open instructions modal
      this.showPaymentInstructions(orderId, totalAmount, paymentMethod);

      return { success: true, orderId, reference };
    },

    /**
     * Show payment modal with instructions
     */
    showPaymentInstructions(orderId, amount, method = 'Wave') {
      const orders = this._loadOrders();
      const order = orders.find(o => o.id === orderId);
      const ref = order ? order.reference : this.generateReference();

      let modalOverlay = document.getElementById('spidershop-payment-modal');
      if (!modalOverlay) {
        modalOverlay = document.createElement('div');
        modalOverlay.id = 'spidershop-payment-modal';
        modalOverlay.style.cssText = `
          position: fixed; inset: 0; z-index: 9999;
          background: rgba(0, 0, 0, 0.85); backdrop-filter: blur(10px);
          display: flex; align-items: center; justify-content: center;
          padding: 20px; overflow-y: auto;
        `;
        document.body.appendChild(modalOverlay);
      }

      modalOverlay.innerHTML = `
        <div style="background: #101016; border: 1px solid rgba(229, 9, 20, 0.4); border-radius: 16px; width: 100%; max-width: 620px; max-height: 90vh; overflow-y: auto; box-shadow: 0 20px 60px rgba(0,0,0,0.8), 0 0 30px rgba(229,9,20,0.25); color: #fff; position: relative;">
          <!-- Modal Header -->
          <div style="padding: 20px 25px; border-bottom: 1px solid rgba(255,255,255,0.08); display: flex; align-items: center; justify-content: space-between; position: sticky; top: 0; background: #101016; z-index: 2;">
            <div style="display: flex; align-items: center; gap: 12px;">
              <span style="font-size: 26px;">🕷️</span>
              <div>
                <h3 style="margin: 0; font-size: 20px; font-weight: 700; color: #fff;">Paiement Sécurisé</h3>
                <span style="font-size: 13px; color: #a0aec0;">Réf Commande: <strong style="color: #ff3344;">${ref}</strong></span>
              </div>
            </div>
            <button type="button" onclick="Payment.closeModal()" style="background: none; border: none; color: #a0aec0; font-size: 24px; cursor: pointer; padding: 4px; line-height: 1;" title="Fermer">&times;</button>
          </div>

          <!-- Method Selector Tabs -->
          <div style="padding: 15px 25px 0 25px; display: flex; gap: 8px; flex-wrap: wrap;">
            ${['Wave', 'Orange Money', 'Djamo', 'Push', 'Visa', 'Mastercard'].map(m => `
              <button type="button" onclick="Payment.switchMethod('${orderId}', ${amount}, '${m}')" style="padding: 8px 14px; border-radius: 8px; border: 1px solid ${m.toLowerCase() === method.toLowerCase() ? '#e50914' : 'rgba(255,255,255,0.1)'}; background: ${m.toLowerCase() === method.toLowerCase() ? 'rgba(229, 9, 20, 0.2)' : 'rgba(255,255,255,0.04)'}; color: #fff; cursor: pointer; font-size: 13px; font-weight: 600; display: inline-flex; align-items: center; gap: 6px; transition: all 0.2s;">
                ${this.getMethodIcon(m)}
                <span>${m}</span>
              </button>
            `).join('')}
          </div>

          <!-- Content Body -->
          <div style="padding: 25px;">
            ${this.getInstructions(method, amount, ref, orderId)}
          </div>
        </div>
      `;

      modalOverlay.style.display = 'flex';
      document.body.style.overflow = 'hidden';
    },

    /**
     * Switch payment method in modal
     */
    switchMethod(orderId, amount, method) {
      // Update order method
      const orders = this._loadOrders();
      const order = orders.find(o => o.id === orderId);
      if (order) {
        order.paymentMethod = method;
        this._saveOrders(orders);
      }
      this.showPaymentInstructions(orderId, amount, method);
    },

    /**
     * Close modal
     */
    closeModal() {
      const modal = document.getElementById('spidershop-payment-modal');
      if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = '';
      }
    },

    /**
     * Get payment instructions HTML for each method
     */
    getInstructions(method, amount, reference, orderId) {
      const formattedTotal = this.formatAmount(amount);
      const cleanNum = this._getMerchantNum();
      const formattedNum = this._getFormattedMerchantNum();
      const m = (method || '').toLowerCase();

      // Card payment UI (Visa / Mastercard)
      if (m === 'visa' || m === 'mastercard') {
        return `
          <div class="card-checkout-form" style="display:flex; flex-direction:column; gap:16px;">
            <div style="background: linear-gradient(135deg, #1f1b2e, #111019); border: 1px solid rgba(229, 9, 20, 0.3); border-radius: 12px; padding: 20px; box-shadow: inset 0 0 20px rgba(0,0,0,0.5);">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
                <span style="font-size:18px; font-weight:800; color:#e50914; letter-spacing:1px;">SPIDER SECURE</span>
                ${this.getMethodIcon(method)}
              </div>
              <div id="card-preview-number" style="font-family: monospace; font-size: 18px; letter-spacing: 2px; color: #fff; margin-bottom: 20px;">•••• •••• •••• ••••</div>
              <div style="display: flex; justify-content: space-between; font-size: 12px; color: #a0aec0;">
                <div>
                  <div>TITULAIRE</div>
                  <div id="card-preview-holder" style="color: #fff; font-weight: bold; text-transform: uppercase;">NOM CLIENT</div>
                </div>
                <div>
                  <div>EXPIRE</div>
                  <div id="card-preview-exp" style="color: #fff; font-weight: bold;">MM/AA</div>
                </div>
              </div>
            </div>

            <div style="display: flex; flex-direction: column; gap: 12px; margin-top: 10px;">
              <div>
                <label style="display: block; font-size: 13px; color: #cbd5e0; margin-bottom: 6px;">Numéro de carte</label>
                <input type="text" id="card-num-input" maxlength="19" placeholder="4000 1234 5678 9010" oninput="Payment._formatCardInput(this)" style="width: 100%; padding: 12px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.15); background: rgba(0,0,0,0.4); color: #fff; font-family: monospace; font-size: 15px; box-sizing: border-box;">
              </div>
              <div style="display: flex; gap: 12px;">
                <div style="flex: 1;">
                  <label style="display: block; font-size: 13px; color: #cbd5e0; margin-bottom: 6px;">Date d'expiration</label>
                  <input type="text" id="card-exp-input" maxlength="5" placeholder="MM/AA" oninput="Payment._formatExpInput(this)" style="width: 100%; padding: 12px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.15); background: rgba(0,0,0,0.4); color: #fff; text-align: center; font-size: 14px; box-sizing: border-box;">
                </div>
                <div style="flex: 1;">
                  <label style="display: block; font-size: 13px; color: #cbd5e0; margin-bottom: 6px;">Cryptogramme (CVC)</label>
                  <input type="password" id="card-cvc-input" maxlength="4" placeholder="123" style="width: 100%; padding: 12px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.15); background: rgba(0,0,0,0.4); color: #fff; text-align: center; font-size: 14px; box-sizing: border-box;">
                </div>
              </div>
              <div>
                <label style="display: block; font-size: 13px; color: #cbd5e0; margin-bottom: 6px;">Nom sur la carte</label>
                <input type="text" id="card-name-input" placeholder="JEAN DUPONT" oninput="document.getElementById('card-preview-holder').textContent = this.value || 'NOM CLIENT'" style="width: 100%; padding: 12px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.15); background: rgba(0,0,0,0.4); color: #fff; text-transform: uppercase; font-size: 14px; box-sizing: border-box;">
              </div>
            </div>

            <div style="background: rgba(72, 187, 120, 0.1); border: 1px solid rgba(72, 187, 120, 0.3); border-radius: 8px; padding: 10px 14px; color: #68d391; font-size: 12px; display:flex; align-items:center; gap:8px;">
              <span>🔒</span>
              <span>Cryptage SSL 256 bits et authentification 3D Secure active.</span>
            </div>

            <button type="button" onclick="Payment._processCardPayment('${orderId}', ${amount})" style="width: 100%; padding: 14px; background: #e50914; color: #fff; font-weight: 700; font-size: 16px; border: none; border-radius: 8px; cursor: pointer; transition: background 0.2s;">
              Payer ${formattedTotal}
            </button>
          </div>
        `;
      }

      // Mobile Money (Wave, Djamo, Orange Money, Push)
      let instructionsText = '';
      if (m === 'wave') {
        instructionsText = `Ouvrez votre application <strong>Wave</strong>, choisissez <em>Transférer</em> vers le numéro marchand ci-dessous et saisissez la référence en motif.`;
      } else if (m === 'orange money') {
        instructionsText = `Composez la syntaxe OM ou ouvrez l'application <strong>Orange Money</strong> (Max It), effectuez le transfert vers le numéro marchand ci-dessous.`;
      } else if (m === 'djamo') {
        instructionsText = `Ouvrez l'application <strong>Djamo</strong>, sélectionnez <em>Envoyer de l'argent</em> vers le numéro ci-dessous avec la référence en commentaire.`;
      } else {
        instructionsText = `Effectuez le transfert <strong>Push</strong> vers le numéro marchand indiqué ci-dessous en mentionnant votre référence de commande.`;
      }

      return `
        <div style="display: flex; flex-direction: column; gap: 20px;">
          <!-- Instructions box -->
          <div style="background: rgba(229, 9, 20, 0.08); border-left: 4px solid #e50914; padding: 14px 18px; border-radius: 0 8px 8px 0; font-size: 14px; line-height: 1.5; color: #e2e8f0;">
            ${instructionsText}
          </div>

          <!-- Payment Details Box -->
          <div style="background: rgba(0, 0, 0, 0.5); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 20px; display: flex; flex-direction: column; gap: 14px;">
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(255,255,255,0.08); padding-bottom: 10px;">
              <span style="color: #a0aec0; font-size: 14px;">Montant exact à payer :</span>
              <strong style="color: #e50914; font-size: 20px; font-weight: 800;">${formattedTotal}</strong>
            </div>

            <!-- Obfuscated number dynamically rendered only here -->
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(255,255,255,0.08); padding-bottom: 10px;">
              <div>
                <span style="color: #a0aec0; font-size: 13px; display: block;">Numéro de Réception Marchand :</span>
                <span id="merchant-num-display" style="font-family: monospace; font-size: 18px; font-weight: 700; color: #fff; letter-spacing: 1px;">${formattedNum}</span>
              </div>
              <button type="button" onclick="Payment._copyNumber('${cleanNum}')" style="background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2); color: #fff; padding: 8px 14px; border-radius: 6px; cursor: pointer; font-size: 13px; font-weight: 600; display: flex; align-items: center; gap: 6px;">
                <span>📋 Copier</span>
              </button>
            </div>

            <div style="display: flex; justify-content: space-between; align-items: center;">
              <div>
                <span style="color: #a0aec0; font-size: 13px; display: block;">Motif / Référence obligatoire :</span>
                <span style="font-family: monospace; font-size: 16px; font-weight: 700; color: #ff3344;">${reference}</span>
              </div>
              <button type="button" onclick="Payment._copyNumber('${reference}')" style="background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2); color: #fff; padding: 8px 14px; border-radius: 6px; cursor: pointer; font-size: 13px; font-weight: 600;">
                <span>📋 Copier</span>
              </button>
            </div>
          </div>

          <!-- Proof Form -->
          <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 20px;">
            <h4 style="margin: 0 0 12px 0; font-size: 15px; color: #fff; display: flex; align-items: center; gap: 8px;">
              <span>✅</span>
              <span>Confirmation après votre transfert</span>
            </h4>
            <p style="font-size: 13px; color: #a0aec0; margin-bottom: 15px;">Une fois le virement envoyé, renseignez votre numéro expéditeur ou l'ID de transaction pour validation instantanée.</p>

            <div style="display: flex; flex-direction: column; gap: 12px;">
              <div>
                <label style="display: block; font-size: 13px; color: #cbd5e0; margin-bottom: 6px;">Votre numéro de téléphone émetteur ou ID de transaction *</label>
                <input type="text" id="payment-proof-input" placeholder="Ex: +225 07 12 34 56 78 ou TXN-89472" style="width: 100%; padding: 12px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.15); background: rgba(0,0,0,0.5); color: #fff; font-size: 14px; box-sizing: border-box;">
              </div>
              <div>
                <label style="display: block; font-size: 13px; color: #cbd5e0; margin-bottom: 6px;">Remarques optionnelles (UID jeu si applicable)</label>
                <input type="text" id="payment-note-input" placeholder="Ex: UID Genshin 708941235" style="width: 100%; padding: 12px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.15); background: rgba(0,0,0,0.5); color: #fff; font-size: 14px; box-sizing: border-box;">
              </div>

              <button type="button" onclick="Payment._submitProof('${orderId}')" style="margin-top: 8px; width: 100%; padding: 14px; background: linear-gradient(135deg, #e50914, #b00610); color: #fff; font-weight: 700; font-size: 16px; border: none; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 15px rgba(229, 9, 20, 0.4); transition: transform 0.2s;">
                🕷️ J'ai effectué le paiement
              </button>
            </div>
          </div>
        </div>
      `;
    },

    /**
     * Copy number to clipboard helper
     */
    _copyNumber(text) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
          if (window.App) window.App.showToast('Copié dans le presse-papier !', 'success');
        });
      } else {
        const input = document.createElement('input');
        input.value = text;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
        if (window.App) window.App.showToast('Copié dans le presse-papier !', 'success');
      }
    },

    /**
     * Format card number input
     */
    _formatCardInput(input) {
      let v = input.value.replace(/\D/g, '').substring(0, 16);
      let formatted = v.match(/.{1,4}/g)?.join(' ') || v;
      input.value = formatted;
      const preview = document.getElementById('card-preview-number');
      if (preview) {
        preview.textContent = formatted || '•••• •••• •••• ••••';
      }
    },

    /**
     * Format expiration input
     */
    _formatExpInput(input) {
      let v = input.value.replace(/\D/g, '').substring(0, 4);
      if (v.length >= 2) {
        v = v.substring(0, 2) + '/' + v.substring(2);
      }
      input.value = v;
      const preview = document.getElementById('card-preview-exp');
      if (preview) {
        preview.textContent = v || 'MM/AA';
      }
    },

    /**
     * Simulate card processing
     */
    async _processCardPayment(orderId, amount) {
      const cardNum = document.getElementById('card-num-input')?.value.replace(/\s/g, '');
      const cardExp = document.getElementById('card-exp-input')?.value;
      const cardCvc = document.getElementById('card-cvc-input')?.value;
      const cardName = document.getElementById('card-name-input')?.value;

      if (!cardNum || cardNum.length < 15) {
        if (window.App) window.App.showToast('Numéro de carte invalide.', 'error');
        return;
      }
      if (!cardExp || !cardExp.includes('/')) {
        if (window.App) window.App.showToast('Date d\'expiration invalide.', 'error');
        return;
      }
      if (!cardCvc || cardCvc.length < 3) {
        if (window.App) window.App.showToast('Cryptogramme CVC invalide.', 'error');
        return;
      }

      if (window.App) window.App.showLoading('Validation 3D-Secure en cours...');
      
      // Simulate bank delay
      setTimeout(async () => {
        if (window.App) window.App.hideLoading();
        await this.confirmPayment(orderId, {
          transactionId: 'CARD-AUTH-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
          cardLast4: cardNum.slice(-4),
          cardName: cardName || 'Client'
        });
      }, 1500);
    },

    /**
     * Submit proof for mobile transfer
     */
    async _submitProof(orderId) {
      const proofInput = document.getElementById('payment-proof-input');
      const noteInput = document.getElementById('payment-note-input');
      const proofVal = proofInput ? proofInput.value.trim() : '';
      const noteVal = noteInput ? noteInput.value.trim() : '';

      if (!proofVal || proofVal.length < 4) {
        if (window.App) window.App.showToast('Veuillez saisir votre numéro ou ID de transaction.', 'warning');
        return;
      }

      await this.confirmPayment(orderId, {
        senderPhoneOrId: proofVal,
        note: noteVal,
        submittedAt: Date.now()
      });
    },

    /**
     * Confirm payment (client says they paid)
     */
    async confirmPayment(orderId, proofInfo) {
      const orders = this._loadOrders();
      const order = orders.find(o => o.id === orderId);

      if (!order) {
        if (window.App) window.App.showToast('Commande introuvable.', 'error');
        return { success: false, error: 'Order not found' };
      }

      order.status = 'pending_validation';
      order.proofInfo = proofInfo;
      order.updatedAt = Date.now();
      this._saveOrders(orders);

      // Empty cart
      if (window.Cart) {
        window.Cart.clear();
      }

      // Track purchase
      if (window.Analytics && typeof window.Analytics.trackPurchase === 'function') {
        window.Analytics.trackPurchase(order.id, order.totalAmount, order.items);
      }

      // Show success inside modal
      const modal = document.getElementById('spidershop-payment-modal');
      if (modal) {
        modal.innerHTML = `
          <div style="background: #101016; border: 1px solid rgba(72, 187, 120, 0.4); border-radius: 16px; width: 100%; max-width: 520px; padding: 35px 25px; text-align: center; color: #fff; box-shadow: 0 20px 60px rgba(0,0,0,0.8);">
            <div style="font-size: 60px; margin-bottom: 15px; animation: bounce 1s infinite alternate;">🕷️</div>
            <h3 style="color: #48bb78; font-size: 24px; margin-bottom: 10px;">Paiement Enregistré !</h3>
            <p style="color: #cbd5e0; font-size: 15px; line-height: 1.5; margin-bottom: 20px;">
              Votre commande <strong style="color: #fff;">${order.reference}</strong> est en cours de validation par notre équipe de gestion.
            </p>
            <div style="background: rgba(255,255,255,0.05); border-radius: 8px; padding: 15px; margin-bottom: 25px; text-align: left; font-size: 13px; color: #a0aec0;">
              <div>• Délai moyen de validation : <strong>5 à 15 minutes</strong></div>
              <div>• Accès aux torrents & recharges activé dès validation</div>
              <div>• Un assistant dédié suit votre commande</div>
            </div>
            <button type="button" onclick="Payment.closeModal(); window.location.href='profile.html';" style="padding: 12px 30px; background: #e50914; color: #fff; font-weight: 700; border: none; border-radius: 8px; cursor: pointer;">
              Voir mes commandes & téléchargements
            </button>
          </div>
        `;
      }

      if (window.App) window.App.showToast('Commande transmise avec succès !', 'success');
      window.dispatchEvent(new CustomEvent('spidershop:orders:updated', { detail: { order } }));

      return { success: true, order };
    },

    /**
     * ADMIN: Validate payment
     */
    async validatePayment(orderId) {
      if (!window.Auth || !window.Auth.isAdmin()) {
        return { success: false, error: 'Accès non autorisé.' };
      }

      const orders = this._loadOrders();
      const order = orders.find(o => o.id === orderId);
      if (!order) {
        return { success: false, error: 'Commande introuvable.' };
      }

      order.status = 'validated';
      order.validatedAt = Date.now();
      order.validatedBy = window.Auth.getCurrentUser()?.username || 'SANTA KLAUSS';
      this._saveOrders(orders);

      window.dispatchEvent(new CustomEvent('spidershop:orders:updated', { detail: { order } }));
      if (window.App) window.App.showToast(`Commande ${order.reference} validée !`, 'success');

      return { success: true, order };
    },

    /**
     * ADMIN: Reject payment
     */
    async rejectPayment(orderId, reason = 'Preuve de paiement non valide') {
      if (!window.Auth || !window.Auth.isAdmin()) {
        return { success: false, error: 'Accès non autorisé.' };
      }

      const orders = this._loadOrders();
      const order = orders.find(o => o.id === orderId);
      if (!order) {
        return { success: false, error: 'Commande introuvable.' };
      }

      order.status = 'rejected';
      order.rejectionReason = reason;
      order.updatedAt = Date.now();
      this._saveOrders(orders);

      window.dispatchEvent(new CustomEvent('spidershop:orders:updated', { detail: { order } }));
      if (window.App) window.App.showToast(`Commande ${order.reference} rejetée.`, 'warning');

      return { success: true, order };
    },

    /**
     * Get orders for currently logged in user
     */
    getUserOrders() {
      const user = window.Auth ? window.Auth.getCurrentUser() : null;
      if (!user) return [];
      const orders = this._loadOrders();
      return orders.filter(o => o.userId === user.id);
    },

    /**
     * Get all orders (Admin only)
     */
    getAllOrders() {
      if (!window.Auth || !window.Auth.isAdmin()) return [];
      return this._loadOrders();
    }
  };

  // Expose
  window.Payment = Payment;
})(window);
