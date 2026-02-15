# Silent Products - Premium Shop

Ein vollständiges E-Commerce-System mit Node.js Backend, Discord Bot Integration, Email-Benachrichtigungen und Datenbank-Verwaltung.

## Features

✅ **Backend API** - Express.js Server mit REST API  
✅ **Discord Bot** - Bestellbenachrichtigungen & Stock Management  
✅ **Email-System** - Automatische Bestätigungen und Produktlieferung  
✅ **Datenbank** - SQLite für Produkte, Bestellungen und Stock  
✅ **Frontend** - Moderne Shop-Oberfläche mit API-Integration  
✅ **Zahlungsmethoden** - Krypto, Karte und PayPal (Konfigurierbar)

## Installation

### 1. Dependencies installieren

```bash
npm install
```

### 2. Umgebungsvariablen konfigurieren

Kopiere `.env.example` zu `.env` und fülle die Werte aus:

```bash
copy .env.example .env
```

**Notwendige Konfiguration:**

- `DISCORD_TOKEN` - Dein Discord Bot Token
- `DISCORD_GUILD_ID` - Deine Discord Server ID
- `DISCORD_ORDER_CHANNEL_ID` - Channel ID für Bestellbenachrichtigungen
- `DISCORD_ADMIN_IDS` - Komma-getrennte Discord User IDs (Admins)
- `EMAIL_USER` - Deine Email-Adresse (z.B. Gmail)
- `EMAIL_PASS` - App-Passwort für Email (siehe unten)

### 3. Datenbank initialisieren

```bash
npm run init-db
```

Dies erstellt die SQLite Datenbank und importiert alle 24 Produkte.

### 4. Server starten

```bash
npm start
```

Server läuft auf `http://localhost:3000`

### 5. Discord Bot starten

Öffne ein **neues Terminal** und starte den Bot:

```bash
npm run bot
```

## PayPal Konfiguration

Um PayPal-Zahlungen zu empfangen, musst du die `index.html` Datei bearbeiten:

1.  Öffne `index.html`.
2.  Suche nach **YOUR_PAYPAL_EMAIL@EXAMPLE.COM** und ersetze es mit deiner PayPal-Emailadresse (Zeigt dem Kunden, wohin das Geld gesendet werden soll).
3.  Suche nach **https://paypal.me/YOURUSERNAME** und ersetze es mit deinem persönlichen PayPal.me-Link (für den Button).

## Email-Konfiguration

### Gmail Setup

1. Gehe zu [Google Account](https://myaccount.google.com/)
2. Aktiviere **2-Faktor-Authentifizierung**
3. Erstelle ein **App-Passwort**:
   - Gehe zu Security → 2-Step Verification → App passwords
   - Generiere ein neues App-Passwort
   - Kopiere es in `.env` als `EMAIL_PASS`

### Andere Email-Provider

Für Outlook/Hotmail:
```env
EMAIL_HOST=smtp-mail.outlook.com
EMAIL_PORT=587
```

Für eigenen SMTP Server, passe `EMAIL_HOST` und `EMAIL_PORT` an.

## Discord Bot Setup

### Bot erstellen

1. Gehe zu [Discord Developer Portal](https://discord.com/developers/applications)
2. Erstelle eine neue Application
3. Gehe zu "Bot" und klicke "Add Bot"
4. Kopiere den Token und füge ihn in `.env` ein
5. Aktiviere unter "Privileged Gateway Intents":
   - MESSAGE CONTENT INTENT
   - SERVER MEMBERS INTENT

### Bot einladen

Verwende diesen Link (ersetze CLIENT_ID mit deiner Application ID):

```
https://discord.com/oauth2/authorize?client_id=CLIENT_ID&permissions=2147485696&scope=bot%20applications.commands
```

## Discord Bot Commands

Der Bot bietet folgende Slash Commands (nur für Admins):

### `/stock list`
Zeigt alle Produkte mit Stock-Levels an

### `/stock view <product_id>`
Zeigt Details zu einem Produkt

### `/stock set <product_id> <amount>`
Setzt den Stock eines Produkts

### `/stock add <product_id> <amount>`
Fügt Stock zu einem Produkt hinzu

## Bestellablauf

1. **Kunde** kauft Produkte im Shop
2. **Backend** erstellt Bestellung in Datenbank
3. **Email** - Bestätigungsmail wird automatisch gesendet
4. **Discord Bot** - Benachrichtigung im konfigurierten Channel mit Approve/Reject Buttons
5. **Admin** klickt Approve in Discord
6. **Backend** aktualisiert Status
7. **Email** - Produktlieferung mit License Keys wird gesendet

## API Endpoints

### Products
- `GET /api/products` - Alle Produkte abrufen
- `GET /api/products/:id` - Einzelnes Produkt
- `POST /api/products` - Neues Produkt erstellen
- `PUT /api/products/:id/stock` - Stock aktualisieren
- `DELETE /api/products/:id` - Produkt löschen

### Orders
- `GET /api/orders` - Alle Bestellungen
- `GET /api/orders/:id` - Einzelne Bestellung
- `POST /api/orders` - Neue Bestellung erstellen
- `PUT /api/orders/:id/status` - Bestellung approve/reject

## Projektstruktur

```
shop/
├── index.html          # Frontend Shop
├── server.js           # Express Backend
├── bot.js              # Discord Bot
├── database.js         # SQLite Datenbank
├── emailService.js     # Email-Funktionalität
├── initDatabase.js     # DB-Initialisierung
├── package.json        # Dependencies
├── .env                # Umgebungsvariablen (nicht im Repo)
└── shop.db             # SQLite Datenbank (wird erstellt)
```

## Produkt-Management

### Stock hinzufügen (Discord)

```
/stock add 5 100
```

Fügt 100 Einheiten zu Produkt #5 hinzu

### Stock setzen (Discord)

```
/stock set 5 50
```

Setzt Stock von Produkt #5 auf 50 Einheiten

### Produkte anzeigen

```
/stock list
```

## Troubleshooting

### "Error loading products"
- Stelle sicher dass der Server läuft (`npm start`)
- Überprüfe dass die Datenbank initialisiert wurde (`npm run init-db`)

### Emails werden nicht gesendet
- Überprüfe `EMAIL_USER` und `EMAIL_PASS` in `.env`
- Stelle sicher dass du ein App-Passwort verwendest (nicht dein normales Passwort)
- Aktiviere "Less secure apps" bei manchen Email-Providern

### Discord Bot antwortet nicht
- Überprüfe `DISCORD_TOKEN` in `.env`
- Stelle sicher dass der Bot auf deinem Server ist
- Verifiziere dass Intents aktiviert sind im Developer Portal
- Überprüfe `DISCORD_ADMIN_IDS` - deine User ID muss dort stehen

### Datenbank neu initialisieren

```bash
# Datenbank löschen
del shop.db

# Neu initialisieren
npm run init-db
```

## Lizenz

MIT License - Created by Silent

## Support

Bei Fragen oder Problemen, erstelle ein Issue oder kontaktiere den Support.
