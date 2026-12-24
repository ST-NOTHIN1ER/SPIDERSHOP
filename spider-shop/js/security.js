/**
 * SPIDER SHOP - Security Module
 * Handles: SHA-256 hashing, XSS prevention, rate limiting, input sanitization,
 * CSRF tokens, session management, SQL/Script injection checking, and encryption.
 * Version: 1.0.0
 */

const Security = {
  // In-memory rate limiting cache
  _rateLimitCache: {},

  /**
   * Computes SHA-256 hash using the Web Cryptography API (SubtleCrypto)
   * @param {string} password - Raw password or text to hash
   * @returns {Promise<string>} Hexadecimal SHA-256 hash string
   */
  async hashPassword(password) {
    if (typeof password !== 'string') {
      password = String(password || '');
    }
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  },

  /**
   * Verifies a plain text password against an expected SHA-256 hash
   * @param {string} password - Input plain text password
   * @param {string} hash - Stored SHA-256 hash
   * @returns {Promise<boolean>} True if match
   */
  async verifyPassword(password, hash) {
    if (!password || !hash) return false;
    const computed = await this.hashPassword(password);
    return computed.toLowerCase() === hash.toLowerCase();
  },

  /**
   * Sanitizes HTML strings to prevent Cross-Site Scripting (XSS)
   * Converts hazardous characters into safe HTML entities
   * @param {string} str - Raw untrusted string
   * @returns {string} Sanitized string
   */
  sanitizeHTML(str) {
    if (typeof str !== 'string') return '';
    const map = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;',
      '/': '&#x2F;',
      '`': '&#x60;',
      '=': '&#x3D;'
    };
    return str.replace(/[&<>"'`=\/]/g, m => map[m]);
  },

  /**
   * Sanitizes input fields by stripping HTML tags, control characters,
   * leading/trailing whitespaces, and javascript: protocols
   * @param {string} str - Input value
   * @returns {string} Sanitized string
   */
  sanitizeInput(str) {
    if (typeof str !== 'string') {
      if (str === null || str === undefined) return '';
      str = String(str);
    }
    return str
      // Remove HTML tags
      .replace(/<[^>]*>?/gm, '')
      // Remove null bytes and control chars
      .replace(/[\x00-\x1F\x7F]/g, '')
      // Remove javascript: and data: URIs
      .replace(/javascript:/gi, '')
      .replace(/data:/gi, '')
      .trim();
  },

  /**
   * Sliding window rate limiter with persistence in sessionStorage
   * @param {string} action - Action name (e.g. 'login', 'checkout', 'review')
   * @param {string} key - Identifier (username, ip, or session id)
   * @param {number} maxAttempts - Max allowed tries in window
   * @param {number} windowMs - Window duration in milliseconds
   * @returns {{allowed: boolean, remainingAttempts: number, remainingTime: number, totalAttempts: number}}
   */
  checkRateLimit(action, key, maxAttempts = 5, windowMs = 60000) {
    const storageKey = `spider_rl_${action}_${key}`;
    const now = Date.now();
    let timestamps = [];

    // Load existing timestamps
    try {
      const stored = sessionStorage.getItem(storageKey);
      if (stored) {
        timestamps = JSON.parse(stored);
      }
    } catch (e) {
      timestamps = this._rateLimitCache[storageKey] || [];
    }

    // Filter out timestamps outside the active window
    timestamps = timestamps.filter(ts => (now - ts) < windowMs);

    if (timestamps.length >= maxAttempts) {
      const oldest = timestamps[0];
      const remainingTime = Math.max(0, windowMs - (now - oldest));
      return {
        allowed: false,
        remainingAttempts: 0,
        remainingTime: remainingTime,
        totalAttempts: timestamps.length
      };
    }

    // Append current attempt
    timestamps.push(now);

    // Save back
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(timestamps));
    } catch (e) {
      this._rateLimitCache[storageKey] = timestamps;
    }

    return {
      allowed: true,
      remainingAttempts: maxAttempts - timestamps.length,
      remainingTime: 0,
      totalAttempts: timestamps.length
    };
  },

  /**
   * Resets rate limit tracker for an action and key
   * @param {string} action - Action name
   * @param {string} key - Identifier
   */
  resetRateLimit(action, key) {
    const storageKey = `spider_rl_${action}_${key}`;
    try {
      sessionStorage.removeItem(storageKey);
    } catch (e) {
      delete this._rateLimitCache[storageKey];
    }
  },

  /**
   * Generates a cryptographically strong CSRF token and persists in sessionStorage
   * @returns {string} CSRF token
   */
  generateCSRFToken() {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    const token = Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
    try {
      sessionStorage.setItem('spider_csrf_token', token);
    } catch (e) {}
    return token;
  },

  /**
   * Validates a submitted CSRF token against the stored token
   * @param {string} token - Submitted CSRF token
   * @returns {boolean} True if token matches
   */
  validateCSRFToken(token) {
    if (!token || typeof token !== 'string') return false;
    let stored = null;
    try {
      stored = sessionStorage.getItem('spider_csrf_token');
    } catch (e) {}
    if (!stored) return false;
    return token === stored;
  },

  /**
   * Generates a cryptographically random session token
   * @returns {string} Session token string
   */
  generateSessionToken() {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    const randomHex = Array.from(array, b => b.toString(16).padStart(2, '0')).join('');
    return `spider_sess_${Date.now()}_${randomHex}`;
  },

  /**
   * Obfuscates sensitive strings (e.g. phone numbers, admin seeds)
   * Uses bitwise shift + rotating XOR mask + base64 encoding
   * @param {string} str - Raw string
   * @returns {string} Obfuscated string
   */
  obfuscate(str) {
    if (typeof str !== 'string' || !str) return '';
    const key = 'SPIDER_SECRET_MASK_981';
    let result = '';
    for (let i = 0; i < str.length; i++) {
      const charCode = str.charCodeAt(i) ^ key.charCodeAt(i % key.length);
      result += String.fromCharCode(charCode);
    }
    return '_obf_' + btoa(encodeURIComponent(result));
  },

  /**
   * Deobfuscates a string obfuscated by Security.obfuscate()
   * @param {string} str - Obfuscated string
   * @returns {string} Original plain string
   */
  deobfuscate(str) {
    if (typeof str !== 'string' || !str.startsWith('_obf_')) return str;
    const key = 'SPIDER_SECRET_MASK_981';
    try {
      const base64Str = str.slice(5);
      const decoded = decodeURIComponent(atob(base64Str));
      let original = '';
      for (let i = 0; i < decoded.length; i++) {
        const charCode = decoded.charCodeAt(i) ^ key.charCodeAt(i % key.length);
        original += String.fromCharCode(charCode);
      }
      return original;
    } catch (e) {
      return '';
    }
  },

  /**
   * Scans string for common SQL injection attack patterns
   * @param {string} str - String to inspect
   * @returns {{detected: boolean, pattern: string|null}}
   */
  checkSQLInjection(str) {
    if (typeof str !== 'string') return { detected: false, pattern: null };
    const patterns = [
      /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|ALTER|CREATE|TRUNCATE|UNION|EXEC|DECLARE)\b)/i,
      /(--|\bOR\b\s+['\d\w]+\s*=\s*['\d\w]+|\bAND\b\s+['\d\w]+\s*=\s*['\d\w]+)/i,
      /(;\s*DROP\s+TABLE|;\s*DELETE\s+FROM|;\s*SHUTDOWN)/i,
      /('|\b)OR(\b|')\s*1\s*=\s*1/i,
      /('|"|`)\s*;\s*--/i
    ];

    for (const pattern of patterns) {
      const match = str.match(pattern);
      if (match) {
        return { detected: true, pattern: match[0] };
      }
    }
    return { detected: false, pattern: null };
  },

  /**
   * Scans string for script injection (XSS) vectors
   * @param {string} str - String to inspect
   * @returns {{detected: boolean, pattern: string|null}}
   */
  checkScriptInjection(str) {
    if (typeof str !== 'string') return { detected: false, pattern: null };
    const patterns = [
      /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
      /javascript\s*:/gi,
      /vbscript\s*:/gi,
      /on(load|error|click|mouseover|mouseenter|focus|blur|change|submit)\s*=/gi,
      /eval\s*\(/gi,
      /document\.cookie/gi,
      /window\.location/gi,
      /<iframe\b[^>]*>/gi
    ];

    for (const pattern of patterns) {
      const match = str.match(pattern);
      if (match) {
        return { detected: true, pattern: match[0] };
      }
    }
    return { detected: false, pattern: null };
  },

  /**
   * Validates standard email address format
   * @param {string} email
   * @returns {boolean}
   */
  validateEmail(email) {
    if (typeof email !== 'string') return false;
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
    return emailRegex.test(email.trim());
  },

  /**
   * Validates username format (alphanumeric, spaces, hyphens, underscores, 3-30 chars)
   * @param {string} username
   * @returns {boolean}
   */
  validateUsername(username) {
    if (typeof username !== 'string') return false;
    const userRegex = /^[a-zA-Z0-9_\- ]{3,30}$/;
    return userRegex.test(username.trim());
  },

  /**
   * Validates password strength and returns a detailed scoring report
   * @param {string} password
   * @returns {{valid: boolean, score: number, message: string, rules: {minLength: boolean, hasUpper: boolean, hasLower: boolean, hasNumber: boolean, hasSpecial: boolean}}}
   */
  validatePasswordStrength(password) {
    if (typeof password !== 'string') {
      return {
        valid: false,
        score: 0,
        message: 'Mot de passe invalide / Invalid password',
        rules: { minLength: false, hasUpper: false, hasLower: false, hasNumber: false, hasSpecial: false }
      };
    }

    const rules = {
      minLength: password.length >= 8,
      hasUpper: /[A-Z]/.test(password),
      hasLower: /[a-z]/.test(password),
      hasNumber: /[0-9]/.test(password),
      hasSpecial: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
    };

    let score = 0;
    if (rules.minLength) score += 20;
    if (password.length >= 12) score += 10;
    if (rules.hasUpper) score += 20;
    if (rules.hasLower) score += 15;
    if (rules.hasNumber) score += 20;
    if (rules.hasSpecial) score += 15;

    let message = 'Faible / Weak';
    let valid = rules.minLength && (score >= 60);

    if (score >= 85) {
      message = 'Très fort / Very Strong';
    } else if (score >= 65) {
      message = 'Fort / Strong';
    } else if (score >= 45) {
      message = 'Moyen / Medium';
    }

    return {
      valid,
      score,
      message,
      rules
    };
  },

  /**
   * Checks whether a session has expired (default: 8 hours)
   * @param {number|string|Date} sessionCreatedAt - Session creation timestamp
   * @param {number} maxAgeHours - Maximum allowable lifetime in hours (default 8)
   * @returns {boolean} True if expired
   */
  isSessionExpired(sessionCreatedAt, maxAgeHours = 8) {
    if (!sessionCreatedAt) return true;
    const created = new Date(sessionCreatedAt).getTime();
    if (isNaN(created)) return true;
    const now = Date.now();
    const maxAgeMs = maxAgeHours * 60 * 60 * 1000;
    return (now - created) > maxAgeMs;
  },

  /**
   * Encrypts data for localStorage using XOR stream cipher with UTF-8 + Base64
   * Safely handles objects, strings, arrays, or primitives
   * @param {any} data - Raw data to encrypt
   * @param {string} key - Encryption key string
   * @returns {string} Encrypted Base64 string prefixed with 'SPIDER_ENC:'
   */
  encryptData(data, key = 'SPIDER_SHOP_2024_KEY_XoR') {
    try {
      const jsonStr = JSON.stringify(data);
      const utf8Bytes = new TextEncoder().encode(jsonStr);
      const keyBytes = new TextEncoder().encode(key);
      const encrypted = new Uint8Array(utf8Bytes.length);

      for (let i = 0; i < utf8Bytes.length; i++) {
        encrypted[i] = utf8Bytes[i] ^ keyBytes[i % keyBytes.length];
      }

      // Convert to binary string for btoa
      let binary = '';
      for (let i = 0; i < encrypted.length; i++) {
        binary += String.fromCharCode(encrypted[i]);
      }

      return 'SPIDER_ENC:' + btoa(binary);
    } catch (e) {
      console.error('Security.encryptData error:', e);
      return '';
    }
  },

  /**
   * Decrypts data previously encrypted by Security.encryptData
   * @param {string} encryptedString - String starting with 'SPIDER_ENC:'
   * @param {string} key - Encryption key string
   * @returns {any|null} Original parsed data or null if invalid
   */
  decryptData(encryptedString, key = 'SPIDER_SHOP_2024_KEY_XoR') {
    if (typeof encryptedString !== 'string') return null;
    if (!encryptedString.startsWith('SPIDER_ENC:')) {
      // Return as-is or try parsing JSON if unencrypted
      try {
        return JSON.parse(encryptedString);
      } catch (e) {
        return encryptedString;
      }
    }

    try {
      const base64Str = encryptedString.slice('SPIDER_ENC:'.length);
      const binary = atob(base64Str);
      const encrypted = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        encrypted[i] = binary.charCodeAt(i);
      }

      const keyBytes = new TextEncoder().encode(key);
      const decrypted = new Uint8Array(encrypted.length);

      for (let i = 0; i < encrypted.length; i++) {
        decrypted[i] = encrypted[i] ^ keyBytes[i % keyBytes.length];
      }

      const jsonStr = new TextDecoder().decode(decrypted);
      return JSON.parse(jsonStr);
    } catch (e) {
      console.error('Security.decryptData error:', e);
      return null;
    }
  }
};

// Export to window for global access
if (typeof window !== 'undefined') {
  window.Security = Security;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Security;
}
