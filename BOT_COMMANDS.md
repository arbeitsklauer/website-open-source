# Discord Bot - Product Management

## Verfügbare Commands

### `/product add` - Produkt hinzufügen

Erstellt ein neues Produkt in der Datenbank.

**Parameter:**
- `name` (erforderlich) - Produktname
- `category` (erforderlich) - Kategorie wählen:
  - Software
  - Accounts
  - Subscriptions
  - Tools
  - Courses
- `price` (erforderlich) - Preis in USD (z.B. 49.99)
- `description` (erforderlich) - Produktbeschreibung
- `original_price` (optional) - Originalpreis für Sale-Badge
- `badge` (optional) - Badge wählen: Hot oder Sale
- `stock` (optional) - Anfangsbestand (Standard: 999)

**Beispiel:**
```
/product add name:"Premium Software" category:software price:49.99 description:"Complete toolkit" stock:100
```

**Mit Sale Badge:**
```
/product add name:"Account Pack" category:accounts price:19.99 original_price:39.99 badge:sale description:"Starter accounts" stock:50
```

---

### `/product delete` - Produkt löschen

Löscht ein Produkt aus der Datenbank.

**Parameter:**
- `product_id` (erforderlich) - Die ID des Produkts

**Beispiel:**
```
/product delete product_id:5
```

---

### `/product list` - Produkte anzeigen

Zeigt alle Produkte an, optional gefiltert nach Kategorie.

**Parameter:**
- `category` (optional) - Kategorie filtern:
  - All (Standard)
  - Software
  - Accounts
  - Subscriptions
  - Tools
  - Courses

**Beispiele:**
```
/product list
/product list category:software
/product list category:accounts
```

---

### `/stock list` - Stock-Levels anzeigen

Zeigt alle Produkte mit Stock-Levels an.

```
/stock list
```

---

### `/stock set` - Stock setzen

Setzt den Stock eines Produkts auf einen bestimmten Wert.

**Parameter:**
- `product_id` (erforderlich)
- `amount` (erforderlich)

**Beispiel:**
```
/stock set product_id:1 amount:50
```

---

### `/stock add` - Stock hinzufügen

Fügt Stock zu einem Produkt hinzu.

**Parameter:**
- `product_id` (erforderlich)
- `amount` (erforderlich)

**Beispiel:**
```
/stock add product_id:1 amount:100
```

---

### `/stock view` - Produkt-Details

Zeigt alle Details eines Produkts an.

**Parameter:**
- `product_id` (erforderlich)

**Beispiel:**
```
/stock view product_id:1
```

---

## Workflow

### 1. Produkte hinzufügen

```
/product add name:"Pro Suite Premium" category:software price:49.99 description:"Complete toolkit for professionals" stock:100
```

### 2. Produkte anzeigen

```
/product list
```

### 3. Stock verwalten

```
/stock set product_id:1 amount:50
/stock add product_id:1 amount:25
```

### 4. Produkt löschen

```
/product delete product_id:1
```

---

## Admin-Permissions

⚠️ **Wichtig:** Nur User mit IDs in `DISCORD_ADMIN_IDS` (.env) können diese Commands verwenden!

Füge deine Discord User ID zur `.env` hinzu:
```env
DISCORD_ADMIN_IDS=1234567890123456789,9876543210987654321
```

---

## Bot starten

**Terminal 1 - Server:**
```bash
npm start
```

**Terminal 2 - Bot:**
```bash
npm run bot
```

Der Bot registriert automatisch alle Slash Commands beim Start.

---

## Kategorien

- **software** - Software, Tools, Programme
- **accounts** - Accounts, Logins, Zugänge
- **subscriptions** - Abonnements, Mitgliedschaften
- **tools** - Utilities, Bots, Extensions
- **courses** - Kurse, Tutorials, Training

---

## Tipps

💡 **Badge verwenden:**
- `badge:hot` - Zeigt "HOT" Badge (rot)
- `badge:sale` - Zeigt "SALE" Badge (blau)

💡 **Original Price:**
- Wenn du `original_price` angibst, wird dieser durchgestrichen neben dem Preis angezeigt

💡 **Stock Management:**
- Standard-Stock ist 999 wenn nicht angegeben
- Bei Stock = 0 wird Produkt als "OUT OF STOCK" angezeigt
- Bei Stock < 10 wird "Low Stock" Badge angezeigt
