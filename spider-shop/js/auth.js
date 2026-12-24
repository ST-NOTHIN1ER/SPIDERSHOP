/**
 * SPIDER SHOP - Authentication & User Management Module
 * Production-ready Vanilla JavaScript
 * 
 * Manages user accounts, sessions, RBAC (SuperAdmin, Admin, Assistant, Client),
 * rate limiting, client-side password hashing, and security guards.
 */

(function (window) {
  'use strict';

  // Storage keys
  const STORAGE_USERS = 'spidershop_users';
  const STORAGE_SESSION = 'spidershop_session';
  const STORAGE_RATE_LIMIT = 'spidershop_auth_ratelimit';

  // Constants
  const MAX_LOGIN_ATTEMPTS = 5;
  const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
  const SESSION_TTL_MS = 24 * 60 * 60 * 1000;  // 24 hours
  const MAX_ADMINS = 5; // Max sub-admins created by super admin

  // Default Super Admin credentials
  const SUPER_ADMIN_USER = 'SANTA KLAUSS';
  const SUPER_ADMIN_DEFAULT_PASS = 'Edelric-1458-2250-2001-05#1';

  /**
   * Helper: Fast, secure SHA-256 hashing (Native subtle with pure JS fallback)
   */
  async function sha256(message) {
    if (window.crypto && window.crypto.subtle) {
      try {
        const msgBuffer = new TextEncoder().encode(message);
        const hashBuffer = await window.crypto.subtle.digest('SHA-256', msgBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
      } catch (e) {
        // Fallback below
      }
    }
    // Synchronous pure JS SHA-256 fallback
    return sha256Fallback(message);
  }

  function sha256Fallback(ascii) {
    function rightRotate(value, amount) {
      return (value >>> amount) | (value << (32 - amount));
    }
    const mathPow = Math.pow;
    const maxWord = mathPow(2, 32);
    let lengthProperty = 'length';
    let i, j;
    let result = '';
    const words = [];
    const asciiBitLength = ascii[lengthProperty] * 8;
    let hash = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    const k = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    let compositeClear = '\x80';
    while ((compositeClear[lengthProperty] + ascii[lengthProperty]) % 64 !== 56) {
      compositeClear += '\x00';
    }
    ascii += compositeClear;
    for (i = 0; i < ascii[lengthProperty]; i++) {
      j = ascii.charCodeAt(i);
      words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words[lengthProperty]] = (asciiBitLength / maxWord) | 0;
    words[words[lengthProperty]] = asciiBitLength;
    for (j = 0; j < words[lengthProperty];) {
      const w = words.slice(j, j += 16);
      const oldHash = hash.slice(0);
      hash = hash.slice(0, 8);
      for (i = 0; i < 64; i++) {
        const i2 = i + j;
        const w15 = w[i - 15], w2 = w[i - 2];
        const a = hash[0], e = hash[4];
        const temp1 = hash[7]
          + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25))
          + ((e & hash[5]) ^ ((~e) & hash[6]))
          + k[i]
          + (w[i] = (i < 16) ? w[i] : (
            w[i - 16]
            + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3))
            + w[i - 7]
            + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))
          ) | 0);
        const temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22))
          + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [(temp1 + temp2) | 0, a, hash[1], hash[2], (hash[3] + temp1) | 0, hash[4], hash[5], hash[6]];
      }
      for (i = 0; i < 8; i++) {
        hash[i] = (hash[i] + oldHash[i]) | 0;
      }
    }
    for (i = 0; i < 8; i++) {
      for (j = 3; j + 1; j--) {
        const b = (hash[i] >> (j * 8)) & 255;
        result += ((b < 16) ? '0' : '') + b.toString(16);
      }
    }
    return result;
  }

  /**
   * Helper: Generate unique UUID / token
   */
  function generateToken() {
    return 'tk_' + Date.now().toString(36) + '_' + Math.random().toString(36).substr(2, 9);
  }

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

  /**
   * The Auth Object
   */
  const Auth = {
    /**
     * Get all users from storage (syncs with DB module if present)
     */
    _getAllUsers() {
      let users = [];
      try {
        const raw = localStorage.getItem(STORAGE_USERS);
        if (raw) users = JSON.parse(raw);
      } catch (e) {
        users = [];
      }

      // Merge with DB module if available
      if (typeof window !== 'undefined' && window.DB && typeof window.DB.getUsers === 'function') {
        try {
          const dbUsers = window.DB.getUsers() || [];
          dbUsers.forEach(du => {
            if (!users.some(u => u.username.toLowerCase() === du.username.toLowerCase())) {
              users.push({
                id: du.id,
                username: du.username,
                passwordHash: du.passwordHash,
                role: du.role === 'admin' && du.id === 'admin_super' ? 'super' : du.role,
                email: du.email || null,
                phone: du.phone || null,
                status: 'active',
                favorites: du.favorites || [],
                searchHistory: du.searches || [],
                createdAt: du.createdAt ? new Date(du.createdAt).getTime() : Date.now()
              });
            }
          });
        } catch (e) {}
      }

      return users;
    },

    /**
     * Save all users to storage and sync with DB module
     */
    _saveAllUsers(users) {
      try {
        localStorage.setItem(STORAGE_USERS, JSON.stringify(users));
        if (typeof window !== 'undefined' && window.DB && window.DB._KEYS && typeof window.DB._save === 'function') {
          window.DB._save(window.DB._KEYS.USERS, users);
        }
      } catch (e) {
        console.error('[Auth] Failed to save users', e);
      }
    },

    /**
     * Rate limiter for login attempts (Max 5 attempts / 15 minutes)
     */
    _checkRateLimit(key) {
      const now = Date.now();
      let records = {};
      try {
        records = JSON.parse(localStorage.getItem(STORAGE_RATE_LIMIT) || '{}');
      } catch (e) {
        records = {};
      }

      const attempts = (records[key] || []).filter(ts => (now - ts) < RATE_LIMIT_WINDOW_MS);
      if (attempts.length >= MAX_LOGIN_ATTEMPTS) {
        const oldest = attempts[0];
        const waitMinutes = Math.ceil((RATE_LIMIT_WINDOW_MS - (now - oldest)) / 60000);
        return {
          allowed: false,
          waitMinutes: waitMinutes > 0 ? waitMinutes : 1
        };
      }
      return { allowed: true, remaining: MAX_LOGIN_ATTEMPTS - attempts.length };
    },

    _recordLoginAttempt(key, success) {
      const now = Date.now();
      let records = {};
      try {
        records = JSON.parse(localStorage.getItem(STORAGE_RATE_LIMIT) || '{}');
      } catch (e) {
        records = {};
      }

      if (success) {
        delete records[key];
      } else {
        const attempts = (records[key] || []).filter(ts => (now - ts) < RATE_LIMIT_WINDOW_MS);
        attempts.push(now);
        records[key] = attempts;
      }
      localStorage.setItem(STORAGE_RATE_LIMIT, JSON.stringify(records));
    },

    /**
     * Login: checks credentials, creates session, rate limited
     */
    async login(username, password) {
      if (!username || !password) {
        return { success: false, user: null, error: 'Identifiant et mot de passe requis.' };
      }

      const cleanUser = username.trim();
      const rateCheck = this._checkRateLimit(cleanUser.toLowerCase());
      if (!rateCheck.allowed) {
        return {
          success: false,
          user: null,
          error: `Trop de tentatives échouées. Réessayez dans ${rateCheck.waitMinutes} minute(s).`
        };
      }

      const users = this._getAllUsers();
      const user = users.find(u => u.username.toLowerCase() === cleanUser.toLowerCase());

      if (!user) {
        this._recordLoginAttempt(cleanUser.toLowerCase(), false);
        return { success: false, user: null, error: 'Identifiants invalides.' };
      }

      if (user.status === 'banned') {
        return { success: false, user: null, error: 'Ce compte a été suspendu.' };
      }

      const hash = await sha256(password);
      if (user.passwordHash !== hash) {
        this._recordLoginAttempt(cleanUser.toLowerCase(), false);
        return { success: false, user: null, error: 'Identifiants invalides.' };
      }

      // Login success
      this._recordLoginAttempt(cleanUser.toLowerCase(), true);
      const session = {
        userId: user.id,
        username: user.username,
        role: user.role,
        token: generateToken(),
        loginAt: Date.now(),
        lastActivity: Date.now()
      };

      try {
        localStorage.setItem(STORAGE_SESSION, JSON.stringify(session));
      } catch (e) {
        console.error('[Auth] Failed to set session', e);
      }

      // Update lastLogin on user record
      user.lastLogin = Date.now();
      this._saveAllUsers(users);

      // Dispatch login event
      window.dispatchEvent(new CustomEvent('spidershop:auth:changed', { detail: { user } }));

      return {
        success: true,
        user: {
          id: user.id,
          username: user.username,
          role: user.role,
          email: user.email,
          phone: user.phone,
          whatsapp: user.whatsapp
        },
        error: null
      };
    },

    /**
     * Register new client user
     */
    async register(username, password, email = null, phone = null) {
      if (!username || typeof username !== 'string' || username.trim().length < 3) {
        return { success: false, user: null, error: "Le nom d'utilisateur doit contenir au moins 3 caractères." };
      }
      if (!password || password.length < 6) {
        return { success: false, user: null, error: 'Le mot de passe doit contenir au moins 6 caractères.' };
      }

      const cleanUser = username.trim();
      const users = this._getAllUsers();

      if (users.some(u => u.username.toLowerCase() === cleanUser.toLowerCase())) {
        return { success: false, user: null, error: "Ce nom d'utilisateur est déjà utilisé." };
      }

      if (email && users.some(u => u.email && u.email.toLowerCase() === email.trim().toLowerCase())) {
        return { success: false, user: null, error: 'Cette adresse email est déjà enregistrée.' };
      }

      const passwordHash = await sha256(password);
      const newUser = {
        id: 'usr_' + Date.now().toString(36) + '_' + Math.random().toString(36).substr(2, 6),
        username: cleanUser,
        passwordHash: passwordHash,
        email: email ? email.trim() : null,
        phone: phone ? phone.trim() : null,
        role: 'client',
        status: 'active',
        favorites: [],
        searchHistory: [],
        createdAt: Date.now(),
        lastLogin: Date.now()
      };

      users.push(newUser);
      this._saveAllUsers(users);

      // Auto login after registration
      return await this.login(cleanUser, password);
    },

    /**
     * Logout: destroys session
     */
    logout() {
      try {
        localStorage.removeItem(STORAGE_SESSION);
      } catch (e) {
        console.error('[Auth] Failed to clear session', e);
      }
      window.dispatchEvent(new CustomEvent('spidershop:auth:changed', { detail: { user: null } }));
      if (window.App && typeof window.App.updateNavbar === 'function') {
        window.App.updateNavbar();
      }
      // If currently on an admin page or profile page, redirect
      const path = window.location.pathname;
      if (path.includes('/admin/') || path.includes('profile.html')) {
        window.location.href = '/index.html';
      }
    },

    /**
     * Get current logged in user object or null
     */
    getCurrentUser() {
      try {
        const raw = localStorage.getItem(STORAGE_SESSION);
        if (!raw) return null;
        const session = JSON.parse(raw);

        // Check expiration
        const now = Date.now();
        if (now - session.lastActivity > SESSION_TTL_MS) {
          this.logout();
          return null;
        }

        // Retrieve full user record
        const users = this._getAllUsers();
        const user = users.find(u => u.id === session.userId);
        if (!user || user.status === 'banned') {
          this.logout();
          return null;
        }

        return {
          id: user.id,
          username: user.username,
          role: user.role,
          email: user.email,
          phone: user.phone,
          whatsapp: user.whatsapp,
          favorites: user.favorites || [],
          searchHistory: user.searchHistory || [],
          createdAt: user.createdAt
        };
      } catch (e) {
        return null;
      }
    },

    /**
     * Check if logged in
     */
    isLoggedIn() {
      return this.getCurrentUser() !== null;
    },

    /**
     * Check if admin (role: admin or super)
     */
    isAdmin() {
      const u = this.getCurrentUser();
      return !!u && (u.role === 'admin' || u.role === 'super');
    },

    /**
     * Check if super admin (role: super)
     */
    isSuperAdmin() {
      const u = this.getCurrentUser();
      return !!u && u.role === 'super';
    },

    /**
     * Check if assistant (role: assistant)
     */
    isAssistant() {
      const u = this.getCurrentUser();
      return !!u && (u.role === 'assistant' || u.role === 'admin' || u.role === 'super');
    },

    /**
     * Redirect if not logged in
     */
    requireLogin(redirectUrl = '/auth.html') {
      if (!this.isLoggedIn()) {
        const current = encodeURIComponent(window.location.pathname + window.location.search);
        window.location.href = `${redirectUrl}?redirect=${current}`;
        return false;
      }
      return true;
    },

    /**
     * Redirect if not admin
     */
    requireAdmin(redirectUrl = '/index.html') {
      if (!this.isAdmin()) {
        window.location.href = redirectUrl;
        return false;
      }
      return true;
    },

    /**
     * Change password
     */
    async changePassword(userId, oldPassword, newPassword) {
      if (!newPassword || newPassword.length < 6) {
        return { success: false, error: 'Le nouveau mot de passe doit comporter au moins 6 caractères.' };
      }

      const users = this._getAllUsers();
      const user = users.find(u => u.id === userId);
      if (!user) {
        return { success: false, error: 'Utilisateur introuvable.' };
      }

      const oldHash = await sha256(oldPassword);
      if (user.passwordHash !== oldHash) {
        return { success: false, error: 'Le mot de passe actuel est incorrect.' };
      }

      user.passwordHash = await sha256(newPassword);
      user.updatedAt = Date.now();
      this._saveAllUsers(users);

      return { success: true, message: 'Mot de passe modifié avec succès.' };
    },

    /**
     * Admin creates sub-admin (super admin only, max 5 admins)
     */
    async createAdmin(username, password, whatsapp = null) {
      if (!this.isSuperAdmin()) {
        return { success: false, error: 'Action réservée au Super Administrateur.' };
      }

      const users = this._getAllUsers();
      const adminCount = users.filter(u => u.role === 'admin').length;
      if (adminCount >= MAX_ADMINS) {
        return {
          success: false,
          error: `Nombre maximum d'administrateurs atteint (${MAX_ADMINS} max).`
        };
      }

      if (!username || username.trim().length < 3) {
        return { success: false, error: "Nom d'utilisateur trop court (min 3 car)." };
      }
      if (!password || password.length < 6) {
        return { success: false, error: 'Mot de passe trop court (min 6 car).' };
      }

      const cleanUser = username.trim();
      if (users.some(u => u.username.toLowerCase() === cleanUser.toLowerCase())) {
        return { success: false, error: "Ce nom d'utilisateur est déjà utilisé." };
      }

      const currentUser = this.getCurrentUser();
      const newAdmin = {
        id: 'usr_admin_' + Date.now().toString(36),
        username: cleanUser,
        passwordHash: await sha256(password),
        whatsapp: whatsapp ? whatsapp.trim() : null,
        role: 'admin',
        status: 'active',
        createdBy: currentUser ? currentUser.id : 'usr_superadmin',
        createdAt: Date.now()
      };

      users.push(newAdmin);
      this._saveAllUsers(users);

      return { success: true, user: newAdmin };
    },

    /**
     * Admin creates assistant (admin only)
     */
    async createAssistant(username, password, whatsapp = null, adminId = null) {
      if (!this.isAdmin()) {
        return { success: false, error: 'Action réservée aux administrateurs.' };
      }

      if (!username || username.trim().length < 3) {
        return { success: false, error: "Nom d'utilisateur trop court (min 3 car)." };
      }
      if (!password || password.length < 6) {
        return { success: false, error: 'Mot de passe trop court (min 6 car).' };
      }

      const cleanUser = username.trim();
      const users = this._getAllUsers();
      if (users.some(u => u.username.toLowerCase() === cleanUser.toLowerCase())) {
        return { success: false, error: "Ce nom d'utilisateur est déjà utilisé." };
      }

      const current = this.getCurrentUser();
      const creatorId = adminId || (current ? current.id : 'usr_superadmin');

      const newAssistant = {
        id: 'usr_asst_' + Date.now().toString(36),
        username: cleanUser,
        passwordHash: await sha256(password),
        whatsapp: whatsapp ? whatsapp.trim() : null,
        role: 'assistant',
        status: 'active',
        createdBy: creatorId,
        createdAt: Date.now()
      };

      users.push(newAssistant);
      this._saveAllUsers(users);

      return { success: true, user: newAssistant };
    },

    /**
     * Update session heartbeat
     */
    heartbeat() {
      try {
        const raw = localStorage.getItem(STORAGE_SESSION);
        if (!raw) return;
        const session = JSON.parse(raw);
        session.lastActivity = Date.now();
        localStorage.setItem(STORAGE_SESSION, JSON.stringify(session));
      } catch (e) {
        // Ignore storage errors during heartbeat
      }
    },

    /**
     * Helper: Get list of users (Admin only)
     */
    getUsersList() {
      if (!this.isAdmin()) return [];
      return this._getAllUsers().map(u => ({
        id: u.id,
        username: u.username,
        role: u.role,
        email: u.email,
        phone: u.phone,
        whatsapp: u.whatsapp,
        status: u.status,
        createdAt: u.createdAt,
        lastLogin: u.lastLogin,
        createdBy: u.createdBy
      }));
    },

    /**
     * Helper: Delete user (Super admin or Admin)
     */
    deleteUser(userId) {
      if (!this.isAdmin()) return { success: false, error: 'Non autorisé.' };
      const users = this._getAllUsers();
      const target = users.find(u => u.id === userId);
      if (!target) return { success: false, error: 'Utilisateur introuvable.' };

      if (target.role === 'super') {
        return { success: false, error: 'Impossible de supprimer le Super Administrateur.' };
      }

      if (target.role === 'admin' && !this.isSuperAdmin()) {
        return { success: false, error: 'Seul le Super Admin peut supprimer un administrateur.' };
      }

      const updated = users.filter(u => u.id !== userId);
      this._saveAllUsers(updated);
      return { success: true };
    },

    /**
     * Init: check session validity on page load and ensure super admin exists
     */
    async init() {
      let users = this._getAllUsers();

      // Ensure Super Admin exists
      const superAdminExists = users.some(u => u.role === 'super' || u.username === SUPER_ADMIN_USER);
      if (!superAdminExists) {
        const defaultHash = await sha256(SUPER_ADMIN_DEFAULT_PASS);
        const superAdmin = {
          id: 'usr_superadmin',
          username: SUPER_ADMIN_USER,
          passwordHash: defaultHash,
          email: 'admin@spidershop.gg',
          phone: null,
          whatsapp: null, // Private bot WhatsApp configured separately
          role: 'super',
          status: 'active',
          favorites: [],
          searchHistory: [],
          createdAt: Date.now()
        };
        users.unshift(superAdmin);
        this._saveAllUsers(users);
      }

      // Check session validity
      this.getCurrentUser();

      // Setup periodic heartbeat every 60s
      if (!window.__spidershop_heartbeat_installed) {
        window.__spidershop_heartbeat_installed = true;
        setInterval(() => {
          Auth.heartbeat();
        }, 60000);
      }

      return true;
    }
  };

  // Expose to window
  window.Auth = Auth;
})(window);
