/**
 * SPIDER SHOP - Customer Support Bot Module
 * Production-ready Vanilla JavaScript
 * 
 * Provides automated AI-like responses for payments, downloads, torrents, accounts,
 * tickets notification for assistants, and seamless redirection to WhatsApp support.
 * 
 * SECURITY NOTE: The Admin WhatsApp number is strictly obfuscated and never
 * displayed as plain text in the client DOM.
 */

(function (window) {
  'use strict';

  const STORAGE_TICKETS = 'spidershop_support_tickets';
  const STORAGE_BOT_MESSAGES = 'spidershop_bot_chat_history';

  const Bot = {
    // Encoded admin WhatsApp bot recipient - byte shifted (decoded in memory only when redirecting)
    _w: [73, 79, 80, 80, 84, 85, 87, 86, 85, 80, 78, 79],

    /**
     * Get WhatsApp number (decoded dynamically in memory only)
     */
    _getWA() {
      try {
        return this._w.map(code => String.fromCharCode(code - 30)).join('');
      } catch (e) {
        return '';
      }
    },

    messages: [], // { sender: 'bot'|'user'|'system', text: string, timestamp: number, actions?: [] }

    /**
     * Initialize bot widget
     */
    init(containerId = null) {
      this.loadHistory();

      const target = containerId ? document.getElementById(containerId) : null;
      if (target) {
        this.renderEmbeddedChat(target);
      } else {
        this.createFloatingWidget();
      }

      // If empty conversation, add welcome greeting
      if (this.messages.length === 0) {
        this.addMessage(
          "🕷️ Bonjour ! Je suis **Spider-Bot**, votre assistant gaming 24/7. " +
          "Comment puis-je vous aider ? (Problème de paiement, téléchargement de torrent, recharge mobile ou question sur un jeu ?)",
          'bot'
        );
      }

      return true;
    },

    /**
     * Load message history
     */
    loadHistory() {
      try {
        const raw = sessionStorage.getItem(STORAGE_BOT_MESSAGES);
        this.messages = raw ? JSON.parse(raw) : [];
      } catch (e) {
        this.messages = [];
      }
    },

    /**
     * Save message history
     */
    saveHistory() {
      try {
        sessionStorage.setItem(STORAGE_BOT_MESSAGES, JSON.stringify(this.messages));
      } catch (e) {
        console.warn('[Bot] Failed to save history', e);
      }
    },

    /**
     * Clear chat
     */
    clear() {
      this.messages = [];
      sessionStorage.removeItem(STORAGE_BOT_MESSAGES);
      const list = document.getElementById('bot-messages-list') || document.getElementById('bot-chat-stream');
      if (list) list.innerHTML = '';
      this.addMessage("🕷️ Chat réinitialisé. Comment puis-je vous assister ?", 'bot');
    },

    /**
     * Send message to bot
     */
    async sendMessage(userMessage, userName = null, userId = null) {
      if (!userMessage || !userMessage.trim()) return;

      const cleanMsg = userMessage.trim();
      const current = window.Auth ? window.Auth.getCurrentUser() : null;
      const effectiveName = userName || (current ? current.username : 'Gamer');
      const effectiveId = userId || (current ? current.id : 'guest');

      // 1. Render user message
      this.addMessage(cleanMsg, 'user');

      // 2. Show typing indicator
      this.showTyping();

      // 3. Process bot response with natural delay
      setTimeout(async () => {
        const responseData = await this.getBotResponse(cleanMsg);
        this.hideTyping();
        this.addMessage(responseData.text, 'bot', responseData.actions);

        // Auto-create assistant ticket if user needs human help
        if (responseData.notifyHuman) {
          this.notifyAssistant({
            id: 'tkt_' + Date.now().toString(36),
            userId: effectiveId,
            username: effectiveName,
            query: cleanMsg,
            category: responseData.category || 'General',
            status: 'open',
            createdAt: Date.now()
          });
        }
      }, 700);
    },

    /**
     * Bot response logic
     */
    async getBotResponse(message) {
      const lower = message.toLowerCase();

      // 1. Payment issues
      if (
        lower.includes('paiement') || lower.includes('payer') || lower.includes('argent') ||
        lower.includes('wave') || lower.includes('orange') || lower.includes('djamo') ||
        lower.includes('push') || lower.includes('carte') || lower.includes('visa') ||
        lower.includes('echec') || lower.includes('valider') || lower.includes('attente')
      ) {
        return {
          category: 'Paiement',
          notifyHuman: true,
          text: "💳 **Validation des Paiements :**\n" +
            "• Les virements Wave, Orange Money, Djamo et Push sont vérifiés en 5 à 15 minutes par notre équipe.\n" +
            "• Avez-vous bien saisi la **référence de votre commande** lors de l'envoi ?\n" +
            "• Si vous avez déjà envoyé les fonds, cliquez sur *« J'ai effectué le paiement »* dans votre panier avec votre numéro de transaction.\n\n" +
            "Si le délai dépasse 20 minutes, un administrateur peut valider manuellement votre commande.",
          actions: [
            { label: '📲 Transférer au Support WhatsApp', action: 'whatsapp' },
            { label: '📋 Voir mes commandes', link: 'profile.html' }
          ]
        };
      }

      // 2. Download & Torrent issues
      if (
        lower.includes('torrent') || lower.includes('télécharge') || lower.includes('telecharge') ||
        lower.includes('download') || lower.includes('qbittorrent') || lower.includes('vitesse') ||
        lower.includes('seed') || lower.includes('fichier') || lower.includes('bloqué')
      ) {
        return {
          category: 'Téléchargement',
          notifyHuman: false,
          text: "🚀 **Guide Téléchargement & Torrent :**\n" +
            "1. Téléchargez et installez **qBittorrent** (recommandé et sans pub).\n" +
            "2. Vos liens torrent vérifiés sont disponibles sur votre profil après validation de la commande.\n" +
            "3. Nos serveurs seedbox garantissent un débit optimal (50 à 100 Mo/s).\n" +
            "4. Consultez également notre guide gratuit dans la section **Livres / Docs**.",
          actions: [
            { label: '📚 Consulter la Bibliothèque Gratuite', link: 'library.html' },
            { label: '📲 Aide configuration avec un Assistant', action: 'whatsapp' }
          ]
        };
      }

      // 3. Account / Login issues
      if (
        lower.includes('compte') || lower.includes('mot de passe') || lower.includes('connecter') ||
        lower.includes('connexion') || lower.includes('inscription') || lower.includes('pseudo') ||
        lower.includes('bloqué') || lower.includes('reinitialiser')
      ) {
        return {
          category: 'Compte',
          notifyHuman: false,
          text: "👤 **Gestion de Compte SPIDER SHOP :**\n" +
            "• Votre compte est protégé par votre identifiant unique.\n" +
            "• La sécurité limite les tentatives de connexion à 5 essais toutes les 15 minutes.\n" +
            "• Si vous avez oublié votre mot de passe, un administrateur peut réinitialiser votre accès sur présentation de votre dernier reçu de paiement.",
          actions: [
            { label: '🔑 Se Connecter / S\'inscrire', link: 'auth.html' },
            { label: '📲 Contacter un Administrateur', action: 'whatsapp' }
          ]
        };
      }

      // 4. Product inquiries (PC, Mobile, APK, Diamond, CP)
      if (
        lower.includes('jeu') || lower.includes('jeux') || lower.includes('pc') ||
        lower.includes('mobile') || lower.includes('apk') || lower.includes('prix') ||
        lower.includes('promo') || lower.includes('reduction') || lower.includes('remise') ||
        lower.includes('genshin') || lower.includes('codm') || lower.includes('free fire') ||
        lower.includes('wukong') || lower.includes('spider-man')
      ) {
        return {
          category: 'Produits',
          notifyHuman: false,
          text: "🕷️ **Catalogue & Offres SPIDER SHOP :**\n" +
            "• **Jeux PC :** Fichiers complets, repack vérifiés, mods exclusifs Spider-Web.\n" +
            "• **Mobile Gaming :** APKs débloqués et recharges directes (Free Fire Diamonds, COD Mobile CP, Genshin Primogems).\n" +
            "• Profitez des promotions jusqu'à **-25%** actuellement en vedette !",
          actions: [
            { label: '🛒 Ouvrir la Boutique', link: 'shop.html' },
            { label: '🔥 Voir les Promotions', link: 'shop.html?promo=1' }
          ]
        };
      }

      // 5. Return & refund policy
      if (
        lower.includes('rembours') || lower.includes('remboursement') ||
        lower.includes('retour') || lower.includes('annuler')
      ) {
        return {
          category: 'Remboursement',
          notifyHuman: true,
          text: "🛡️ **Garantie & Remboursement :**\n" +
            "• Si un fichier ou une recharge s'avère non fonctionnel après vérification par un assistant, nous garantissons un remplacement immédiat ou un remboursement sous 24h via Wave/Mobile Money.\n" +
            "• Pour ouvrir une demande, fournissez votre référence de commande.",
          actions: [
            { label: '📲 Ouvrir dossier de réclamation WhatsApp', action: 'whatsapp' }
          ]
        };
      }

      // 6. Default fallback: forward to human
      return {
        category: 'Support Général',
        notifyHuman: true,
        text: "🕷️ J'ai bien noté votre message. Pour une prise en charge sur mesure, je vous mets immédiatement en relation avec notre équipe d'assistance ou l'un de nos administrateurs disponibles.",
        actions: [
          { label: '📲 Discuter avec un Assistant sur WhatsApp', action: 'whatsapp' },
          { label: '🛒 Continuer mes achats', link: 'shop.html' }
        ]
      };
    },

    /**
     * Forward to human support via WhatsApp
     * The phone number is NEVER visible in the UI
     */
    forwardToWhatsApp(userName = null, userId = null, message = null) {
      const current = window.Auth ? window.Auth.getCurrentUser() : null;
      const name = userName || (current ? current.username : 'Gamer');
      const id = userId || (current ? current.id : 'Non connecté');
      const question = message || 'Demande d\'assistance Spider Shop';

      const waNum = this._getWA().replace(/\D/g, '');
      const text = `🕷️ *[SPIDER SHOP SUPPORT]*\n` +
        `👤 Client : ${name} (ID: ${id})\n` +
        `💬 Question : ${question}\n` +
        `📅 Date : ${new Date().toLocaleString('fr-FR')}`;

      const url = `https://wa.me/${waNum}?text=${encodeURIComponent(text)}`;
      window.open(url, '_blank');

      if (window.App) {
        window.App.showToast('Redirection vers WhatsApp sécurisé...', 'info');
      }
    },

    /**
     * Notify assigned assistant (saves ticket to localStorage)
     */
    notifyAssistant(ticket) {
      try {
        const raw = localStorage.getItem(STORAGE_TICKETS);
        const tickets = raw ? JSON.parse(raw) : [];
        tickets.unshift(ticket);
        if (tickets.length > 200) tickets.length = 200;
        localStorage.setItem(STORAGE_TICKETS, JSON.stringify(tickets));
        window.dispatchEvent(new CustomEvent('spidershop:ticket:new', { detail: { ticket } }));
      } catch (e) {
        console.error('[Bot] Failed to save ticket', e);
      }
    },

    /**
     * Add message to history and DOM
     */
    addMessage(text, sender = 'bot', actions = null) {
      const msgObj = {
        sender,
        text,
        actions,
        timestamp: Date.now()
      };
      this.messages.push(msgObj);
      this.saveHistory();
      this.renderMessage(msgObj);
    },

    /**
     * Render chat message into DOM
     */
    renderMessage(msg) {
      const stream = document.getElementById('bot-messages-stream') || document.getElementById('bot-chat-stream');
      if (!stream) return;

      const isBot = msg.sender === 'bot';
      const timeStr = new Date(msg.timestamp || Date.now()).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

      // Convert simple markdown to HTML safely
      let formattedText = (msg.text || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/\n/g, '<br>');

      const msgDiv = document.createElement('div');
      msgDiv.style.cssText = `
        display: flex;
        gap: 10px;
        margin-bottom: 14px;
        align-items: flex-start;
        flex-direction: ${isBot ? 'row' : 'row-reverse'};
        animation: fadeIn 0.3s ease-in-out;
      `;

      let actionsHtml = '';
      if (isBot && Array.isArray(msg.actions) && msg.actions.length > 0) {
        actionsHtml = `
          <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-top: 10px;">
            ${msg.actions.map(act => {
              if (act.action === 'whatsapp') {
                return `
                  <button type="button" onclick="Bot.forwardToWhatsApp(null, null, '${encodeURIComponent(msg.text.substring(0, 80))}')" style="background: #25d366; color: #fff; border: none; padding: 6px 12px; border-radius: 6px; font-size: 12px; font-weight: bold; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;">
                    ${act.label}
                  </button>
                `;
              }
              if (act.link) {
                return `
                  <a href="${act.link}" style="background: rgba(229,9,20,0.2); border: 1px solid rgba(229,9,20,0.4); color: #fff; text-decoration: none; padding: 6px 12px; border-radius: 6px; font-size: 12px; font-weight: 600; display: inline-block;">
                    ${act.label}
                  </a>
                `;
              }
              return '';
            }).join('')}
          </div>
        `;
      }

      msgDiv.innerHTML = `
        <div style="width: 34px; height: 34px; border-radius: 50%; background: ${isBot ? '#e50914' : '#2b6cb0'}; display: flex; align-items: center; justify-content: center; font-size: 16px; flex-shrink: 0; box-shadow: 0 2px 8px rgba(0,0,0,0.4);">
          ${isBot ? '🕷️' : '👤'}
        </div>
        <div style="max-width: 80%;">
          <div style="background: ${isBot ? 'rgba(25, 25, 35, 0.95)' : 'rgba(229, 9, 20, 0.85)'}; color: #fff; padding: 12px 16px; border-radius: ${isBot ? '4px 14px 14px 14px' : '14px 4px 14px 14px'}; border: 1px solid ${isBot ? 'rgba(255,255,255,0.08)' : 'rgba(229,9,20,0.5)'}; font-size: 13.5px; line-height: 1.5; word-break: break-word;">
            ${formattedText}
            ${actionsHtml}
          </div>
          <div style="font-size: 10px; color: #718096; margin-top: 4px; text-align: ${isBot ? 'left' : 'right'}; padding: 0 4px;">
            ${timeStr}
          </div>
        </div>
      `;

      stream.appendChild(msgDiv);
      stream.scrollTop = stream.scrollHeight;
    },

    /**
     * Show typing indicator
     */
    showTyping() {
      let typingEl = document.getElementById('bot-typing-indicator');
      const stream = document.getElementById('bot-messages-stream') || document.getElementById('bot-chat-stream');
      if (!typingEl && stream) {
        typingEl = document.createElement('div');
        typingEl.id = 'bot-typing-indicator';
        typingEl.style.cssText = `
          display: flex; gap: 8px; align-items: center; margin-bottom: 12px;
          background: rgba(25, 25, 35, 0.8); padding: 8px 14px; border-radius: 12px;
          width: fit-content; border: 1px solid rgba(255,255,255,0.05);
        `;
        typingEl.innerHTML = `
          <span style="font-size: 12px; color: #a0aec0;">Spider-Bot écrit</span>
          <span class="typing-dot" style="width: 5px; height: 5px; background: #e50914; border-radius: 50%; display: inline-block; animation: pulse 0.8s infinite alternate;"></span>
          <span class="typing-dot" style="width: 5px; height: 5px; background: #e50914; border-radius: 50%; display: inline-block; animation: pulse 0.8s infinite alternate 0.2s;"></span>
          <span class="typing-dot" style="width: 5px; height: 5px; background: #e50914; border-radius: 50%; display: inline-block; animation: pulse 0.8s infinite alternate 0.4s;"></span>
        `;
        stream.appendChild(typingEl);
        stream.scrollTop = stream.scrollHeight;
      }
    },

    /**
     * Hide typing indicator
     */
    hideTyping() {
      const typingEl = document.getElementById('bot-typing-indicator');
      if (typingEl) {
        typingEl.remove();
      }
    },

    /**
     * Render embedded chat in page container (e.g. support.html)
     */
    renderEmbeddedChat(container) {
      container.innerHTML = `
        <div style="background: rgba(18, 18, 24, 0.9); border: 1px solid rgba(229, 9, 20, 0.3); border-radius: 14px; display: flex; flex-direction: column; height: 550px; overflow: hidden; box-shadow: 0 10px 40px rgba(0,0,0,0.6);">
          <!-- Header -->
          <div style="background: rgba(25, 25, 35, 0.95); padding: 14px 20px; border-bottom: 1px solid rgba(255,255,255,0.08); display: flex; align-items: center; justify-content: space-between;">
            <div style="display: flex; align-items: center; gap: 10px;">
              <span style="font-size: 24px;">🕷️</span>
              <div>
                <strong style="color: #fff; font-size: 16px;">Spider-Bot Support 24/7</strong>
                <span style="font-size: 11px; color: #48bb78; display: block;">● En ligne • Réponse instantanée</span>
              </div>
            </div>
            <button type="button" onclick="Bot.clear()" style="background: none; border: 1px solid rgba(255,255,255,0.15); color: #a0aec0; padding: 4px 10px; border-radius: 6px; cursor: pointer; font-size: 12px;">Effacer</button>
          </div>

          <!-- Message stream -->
          <div id="bot-messages-stream" style="flex: 1; padding: 20px; overflow-y: auto; display: flex; flex-direction: column;"></div>

          <!-- Input bar -->
          <form onsubmit="event.preventDefault(); const inp=document.getElementById('bot-text-input'); Bot.sendMessage(inp.value); inp.value='';" style="padding: 12px 16px; background: rgba(14, 14, 18, 0.95); border-top: 1px solid rgba(255,255,255,0.08); display: flex; gap: 10px;">
            <input type="text" id="bot-text-input" placeholder="Posez votre question (Paiement, Torrent, Compte...)" autocomplete="off" style="flex: 1; padding: 12px 16px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; color: #fff; font-size: 14px; outline: none;">
            <button type="submit" style="padding: 0 20px; background: #e50914; color: #fff; font-weight: bold; border: none; border-radius: 8px; cursor: pointer; transition: background 0.2s;">Envoyer</button>
          </form>
        </div>
      `;

      // Render historical messages
      this.messages.forEach(m => this.renderMessage(m));
    },

    /**
     * Create floating bot widget on any page
     */
    createFloatingWidget() {
      if (document.getElementById('spidershop-bot-floating')) return;

      const widget = document.createElement('div');
      widget.id = 'spidershop-bot-floating';
      widget.style.cssText = `
        position: fixed;
        bottom: 24px;
        right: 24px;
        z-index: 9990;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
      `;

      widget.innerHTML = `
        <!-- Floating chat box -->
        <div id="bot-floating-panel" style="display: none; width: 360px; height: 480px; background: #121218; border: 1px solid rgba(229,9,20,0.4); border-radius: 14px; box-shadow: 0 10px 40px rgba(0,0,0,0.8), 0 0 25px rgba(229,9,20,0.25); flex-direction: column; overflow: hidden; margin-bottom: 12px;">
          <!-- Panel Header -->
          <div style="background: #1a1a24; padding: 12px 16px; border-bottom: 1px solid rgba(255,255,255,0.08); display: flex; align-items: center; justify-content: space-between;">
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="font-size: 20px;">🕷️</span>
              <strong style="color: #fff; font-size: 14px;">Spider-Bot Assistant</strong>
            </div>
            <button type="button" onclick="Bot.toggleFloating()" style="background: none; border: none; color: #a0aec0; font-size: 18px; cursor: pointer;">&times;</button>
          </div>

          <!-- Messages -->
          <div id="bot-messages-stream" style="flex: 1; padding: 14px; overflow-y: auto; display: flex; flex-direction: column;"></div>

          <!-- Input -->
          <form onsubmit="event.preventDefault(); const inp=document.getElementById('bot-float-input'); Bot.sendMessage(inp.value); inp.value='';" style="padding: 10px; background: #15151c; border-top: 1px solid rgba(255,255,255,0.08); display: flex; gap: 8px;">
            <input type="text" id="bot-float-input" placeholder="Votre message..." autocomplete="off" style="flex: 1; padding: 8px 12px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 6px; color: #fff; font-size: 13px; outline: none;">
            <button type="submit" style="padding: 0 12px; background: #e50914; color: #fff; font-weight: bold; border: none; border-radius: 6px; cursor: pointer; font-size: 13px;">➔</button>
          </form>
        </div>

        <!-- Floating Action Button -->
        <button type="button" id="bot-trigger-btn" onclick="Bot.toggleFloating()" style="width: 58px; height: 58px; border-radius: 50%; background: linear-gradient(135deg, #e50914, #8b0000); border: 2px solid rgba(255,255,255,0.2); box-shadow: 0 4px 20px rgba(229, 9, 20, 0.6); cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 26px; transition: transform 0.2s;" title="Assistance Spider-Bot">
          🕷️
        </button>
      `;

      document.body.appendChild(widget);

      // Render existing messages into floating stream
      this.messages.forEach(m => this.renderMessage(m));
    },

    /**
     * Toggle floating widget open / close
     */
    toggleFloating() {
      const panel = document.getElementById('bot-floating-panel');
      if (panel) {
        const isHidden = panel.style.display === 'none';
        panel.style.display = isHidden ? 'flex' : 'none';
        if (isHidden) {
          const stream = document.getElementById('bot-messages-stream');
          if (stream) stream.scrollTop = stream.scrollHeight;
          const inp = document.getElementById('bot-float-input');
          if (inp) inp.focus();
        }
      }
    }
  };

  // Expose
  window.Bot = Bot;
})(window);
