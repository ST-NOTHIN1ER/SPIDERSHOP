# SPIDER SHOP v2.0 — Plateforme Gaming Sécurisée
<img width="1024" height="1024" alt="spider_logo" src="https://github.com/user-attachments/assets/c5726220-d75b-4574-95bd-ec28cc757dae" />

Application full-stack prête pour la production : **Node.js + Express + SQLite (`node:sqlite`)**, authentification **bcrypt + JWT HttpOnly + CSRF**, passerelle de paiement **SasPay-ready + Webhook HMAC**, bot d'assistance réactif avec escalade vers les assistants humains, système d'échange d'articles avec ticket automatique, permissions granulaires (max 5 admins secondaires), et **chat interne temps réel** pour toute l'équipe.

---

## 1. Démarrage rapide (local)

```bash
npm install
npm start
```

Ouvrez ensuite : **http://localhost:3000**

Le fichier `.env` local a déjà été généré avec :
- Un secret `JWT_SECRET` cryptographique unique.
- Un secret `SASPAY_WEBHOOK_SECRET` unique.
- Votre compte Super Admin (`SUPER_ADMIN_USERNAME` / `SUPER_ADMIN_PASSWORD`) initialisé automatiquement en base via **bcrypt (coût 12)** au premier démarrage (aucun mot de passe en dur dans le code).
- Vos coordonnées privées (`ADMIN_WHATSAPP`, `MERCHANT_PHONE`) chargées strictement côté serveur.

---

## 2. Clés `.env` à compléter avant l'hébergement

Copiez `.env.example` vers `.env` sur votre serveur et configurez :

| Variable | Description |
| --- | --- |
| `NODE_ENV` | `production` |
| `PORT` | Port HTTP (ex. `3000` ou fourni par l'hébergeur) |
| `APP_URL` | URL publique HTTPS (ex. `https://mon-spidershop.com`) |
| `CORS_ORIGINS` | Domaines autorisés séparés par des virgules |
| `JWT_SECRET` | Chaîne aléatoire 64+ caractères (`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`) |
| `COOKIE_SECURE` | `true` en HTTPS production |
| `SUPER_ADMIN_USERNAME` | Identifiant du Super Administrateur principal |
| `SUPER_ADMIN_PASSWORD` | Mot de passe du Super Administrateur principal |
| `ADMIN_WHATSAPP` | Numéro WhatsApp privé pour l'escalade support |
| `MERCHANT_PHONE` | Numéro Mobile Money marchand privé |
| `PAYMENT_MODE` | `manual` (instructions + validation admin) ou `saspay` (API automatique) |
| `SASPAY_BASE_URL` | URL de l'API SasPay |
| `SASPAY_API_KEY` | Votre clé API secrète SasPay |
| `SASPAY_MERCHANT_ID` | Votre identifiant marchand SasPay |
| `SASPAY_WEBHOOK_SECRET` | Secret partagé pour vérifier la signature HMAC-SHA256 du webhook |
| `SASPAY_CALLBACK_URL` | `https://mon-spidershop.com/api/payments/webhook` |
| `SASPAY_RETURN_URL` | `https://mon-spidershop.com/profile.html?tab=transactions` |

---

## 3. Architecture des fonctionnalités

### Authentification & Sécurité
- Mots de passe hachés via **bcrypt** (jamais en clair, jamais côté client).
- Session par **cookie JWT HttpOnly + SameSite=Lax** + protection **CSRF double-submit (`X-CSRF-Token`)**.
- Rate limiting sur `/api/auth/*` et `/api/*`, headers **Helmet**, requêtes SQL **100% paramétrées**, échappement XSS.
- Accès direct bloqué à `/server`, `/data`, `/.env`, `package.json`.

### Paiement après inscription & SasPay / Webhooks
1. Dès la fin de l'inscription (`auth.html`), l'utilisateur est redirigé vers **`payment-setup.html`** pour choisir son moyen de paiement préféré (Wave, Djamo, Orange Money, Push, Visa, Mastercard).
2. Lors d'un achat, le serveur recalcule **le prix réel depuis SQLite** (`POST /api/orders`), crée la transaction (`POST /api/payments/create`) et retourne soit l'URL hébergée **SasPay**, soit les instructions Mobile Money.
3. Les liens torrent / téléchargement sont **verrouillés côté serveur** tant que le paiement n'est pas confirmé (table `user_purchases`).
4. Route webhook **`POST /api/payments/webhook`** : vérifie la signature HMAC-SHA256 (`x-saspay-signature`), met à jour la commande et la transaction de façon idempotente, et débloque les articles.

### Bot Réactif & Escalade Humaine
- `POST /api/support/bot` analyse les messages (FR/EN), consulte les vraies commandes/produits en base de données, et crée automatiquement un **ticket assigné en round-robin à un assistant humain** lorsque nécessaire.
- Notification automatique envoyée dans le canal interne `#support`.
- Relais WhatsApp généré côté serveur (`POST /api/support/whatsapp-link`) : aucun numéro exposé dans le code front-end.

### Permissions Granulaires & Échange d'Articles
- Le Super Admin crée jusqu'à **5 admins secondaires** et configure leurs droits (`admin/admins.html`).
- Les admins autorisés (`exchange_orders`) disposent du bouton **« Échanger / Rectifier »** dans `admin/orders.html` (`POST /api/admin/orders/:id/exchange`) qui :
  1. Crée un ticket d'échange lié à la commande.
  2. Révoque l'article acheté par erreur du compte client.
  3. Attribue le bon article au client.
  4. Enregistre la trace dans le journal d'audit et prévient `#commandes`.

### Discussion Interne Équipe (Temps Réel)
- Nouvel onglet **`admin/chat.html`** réservé au personnel (`super`, `admin`, `assistant`).
- Canaux **`#général`**, **`#commandes`** et **`#support`** avec streaming temps réel **Server-Sent Events** (`/api/staff-chat/stream`).
