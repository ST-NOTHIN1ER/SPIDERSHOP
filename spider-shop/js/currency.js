/**
 * SPIDER SHOP - Currency Conversion Module
 * Handles multi-currency support: FCFA (base), EUR, USD, GBP, XOF
 * Version: 1.0.0
 */

const Currency = {
  // Exchange rates relative to 1 FCFA
  rates: {
    FCFA: 1,
    XOF: 1,
    EUR: 1 / 655.957,
    USD: 1 / 600,
    GBP: 1 / 760
  },

  symbols: {
    FCFA: 'FCFA',
    XOF: 'FCFA',
    EUR: '€',
    USD: '$',
    GBP: '£'
  },

  names: {
    FCFA: 'Franc CFA (BCEAO/BEAC)',
    XOF: 'Franc CFA (UEMOA)',
    EUR: 'Euro',
    USD: 'US Dollar',
    GBP: 'British Pound'
  },

  current: 'FCFA',

  /**
   * Converts an amount from FCFA base into a target currency
   * @param {number} amountFCFA - Base price in FCFA
   * @param {string} to - Target currency code (defaults to current)
   * @returns {number} Converted numerical value
   */
  convert(amountFCFA, to = this.current) {
    const num = Number(amountFCFA) || 0;
    const rate = this.rates[to] !== undefined ? this.rates[to] : 1;
    return num * rate;
  },

  /**
   * Formats a FCFA amount into a localized string according to current currency
   * @param {number} amountFCFA - Base price in FCFA
   * @param {string} targetCurrency - Optional currency override
   * @returns {string} Formatted string (e.g. "15 000 FCFA" or "€22.87" or "$25.00")
   */
  format(amountFCFA, targetCurrency = this.current) {
    const curr = targetCurrency || this.current;
    const converted = this.convert(amountFCFA, curr);
    const symbol = this.symbols[curr] || curr;

    if (curr === 'FCFA' || curr === 'XOF') {
      // Rounded integer with non-breaking spaces as thousand separators
      const rounded = Math.round(converted);
      const formattedNum = rounded.toLocaleString('fr-FR');
      return `${formattedNum} ${symbol}`;
    }

    // 2 decimal places for EUR, USD, GBP
    const formattedNum = converted.toLocaleString(curr === 'USD' ? 'en-US' : (curr === 'GBP' ? 'en-GB' : 'fr-FR'), {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

    if (curr === 'USD' || curr === 'GBP') {
      return `${symbol}${formattedNum}`;
    }

    // EUR typically has symbol on right in French/European locales
    return `${formattedNum} ${symbol}`;
  },

  /**
   * Changes the active currency, saves to localStorage, and updates DOM
   * @param {string} code - Currency code ('FCFA', 'EUR', 'USD', 'GBP', 'XOF')
   */
  setCurrency(code) {
    if (!this.rates[code]) {
      console.warn(`Unsupported currency code: ${code}. Defaulting to FCFA.`);
      code = 'FCFA';
    }

    this.current = code;
    try {
      localStorage.setItem('spider_shop_currency', code);
    } catch (e) {}

    this.updateAllPrices();

    // Fire event for external listeners
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('currencyChanged', { detail: { currency: code } }));
    }
  },

  /**
   * Returns current active currency
   * @returns {string}
   */
  getCurrency() {
    return this.current;
  },

  /**
   * Scans the document and updates all elements with .price-display or [data-price-fcfa]
   * @param {HTMLElement|Document} root
   */
  updateAllPrices(root = (typeof document !== 'undefined' ? document : null)) {
    if (!root || !root.querySelectorAll) return;

    // Elements with data-price-fcfa
    const priceElements = root.querySelectorAll('[data-price-fcfa]');
    priceElements.forEach(el => {
      const fcfa = parseFloat(el.getAttribute('data-price-fcfa'));
      if (!isNaN(fcfa)) {
        el.textContent = this.format(fcfa);
      }
    });

    // Update active state in currency selectors/dropdowns
    const selectorItems = root.querySelectorAll('[data-currency-code]');
    selectorItems.forEach(item => {
      const code = item.getAttribute('data-currency-code');
      if (code === this.current) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    // Update any label displaying active currency name or symbol
    const currentLabel = root.querySelectorAll('.current-currency-symbol');
    currentLabel.forEach(el => {
      el.textContent = this.symbols[this.current] || this.current;
    });
  },

  /**
   * Generates HTML for a currency selector dropdown or pill group
   * @param {string} containerId - Element ID where selector should be rendered
   */
  renderCurrencySelector(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const currencies = [
      { code: 'FCFA', label: 'FCFA (XOF)', flag: '🌍' },
      { code: 'EUR', label: 'EUR (€)', flag: '🇪🇺' },
      { code: 'USD', label: 'USD ($)', flag: '🇺🇸' },
      { code: 'GBP', label: 'GBP (£)', flag: '🇬🇧' }
    ];

    container.innerHTML = `
      <div class="currency-dropdown dropdown">
        <button class="btn btn-ghost btn-sm dropdown-toggle" id="currencyToggleBtn" type="button" aria-expanded="false">
          <span class="current-currency-symbol">${this.symbols[this.current]}</span>
          <span class="currency-code">${this.current}</span>
          <span style="font-size:0.7rem; margin-left:4px;">▼</span>
        </button>
        <div class="dropdown-menu" id="currencyDropdownMenu">
          ${currencies.map(c => `
            <div class="dropdown-item ${c.code === this.current ? 'active' : ''}" data-currency-code="${c.code}">
              <span>${c.flag}</span>
              <span>${c.label}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    // Dropdown toggle handler
    const toggleBtn = container.querySelector('#currencyToggleBtn');
    const dropdown = container.querySelector('.currency-dropdown');
    if (toggleBtn && dropdown) {
      toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('open');
      });

      // Item selection handler
      container.querySelectorAll('[data-currency-code]').forEach(item => {
        item.addEventListener('click', () => {
          const code = item.getAttribute('data-currency-code');
          if (code) {
            this.setCurrency(code);
            dropdown.classList.remove('open');
          }
        });
      });

      // Close when clicking outside
      document.addEventListener('click', () => {
        dropdown.classList.remove('open');
      });
    }
  },

  /**
   * Initializes saved currency from storage and sets up event listeners
   */
  init() {
    try {
      const saved = localStorage.getItem('spider_shop_currency');
      if (saved && this.rates[saved]) {
        this.current = saved;
      }
    } catch (e) {}

    // Delegate click events on any element with data-set-currency
    if (typeof document !== 'undefined') {
      document.addEventListener('click', (e) => {
        const target = e.target.closest('[data-set-currency]');
        if (target) {
          const code = target.getAttribute('data-set-currency');
          if (code) {
            this.setCurrency(code);
          }
        }
      });

      // Initial price update on DOM load
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => this.updateAllPrices());
      } else {
        this.updateAllPrices();
      }
    }
  }
};

// Initialize immediately
Currency.init();

// Export to window for global access
if (typeof window !== 'undefined') {
  window.Currency = Currency;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Currency;
}
