const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = process.env.DB_PATH || './shop.db';

class Database {
    constructor() {
        this.db = new sqlite3.Database(DB_PATH, (err) => {
            if (err) {
                console.error('Error opening database:', err);
            } else {
                console.log('✓ Connected to SQLite database');
                this.initTables();
            }
        });
    }

    initTables() {
        this.db.serialize(() => {
            // Products table
            this.db.run(`
                CREATE TABLE IF NOT EXISTS products (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL,
                    category TEXT NOT NULL,
                    price REAL NOT NULL,
                    originalPrice REAL,
                    badge TEXT,
                    description TEXT,
                    stock INTEGER DEFAULT 999,
                    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            `);

            // Orders table
            this.db.run(`
                CREATE TABLE IF NOT EXISTS orders (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    email TEXT NOT NULL,
                    items TEXT NOT NULL,
                    subtotal REAL NOT NULL,
                    total REAL NOT NULL,
                    status TEXT DEFAULT 'pending',
                    paymentMethod TEXT DEFAULT 'crypto',
                    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
                    approvedAt DATETIME,
                    discordMessageId TEXT
                )
            `);

            console.log('✓ Database tables initialized');
        });
    }

    // Product operations
    getAllProducts(callback) {
        this.db.all('SELECT * FROM products ORDER BY id ASC', callback);
    }

    getProductById(id, callback) {
        this.db.get('SELECT * FROM products WHERE id = ?', [id], callback);
    }

    createProduct(product, callback) {
        const { name, category, price, originalPrice, badge, description, stock } = product;
        this.db.run(
            `INSERT INTO products (name, category, price, originalPrice, badge, description, stock) 
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [name, category, price, originalPrice, badge, description, stock || 999],
            callback
        );
    }

    updateProductStock(id, stock, callback) {
        this.db.run('UPDATE products SET stock = ? WHERE id = ?', [stock, id], callback);
    }

    addProductStock(id, amount, callback) {
        this.db.run('UPDATE products SET stock = stock + ? WHERE id = ?', [amount, id], callback);
    }

    deleteProduct(id, callback) {
        this.db.run('DELETE FROM products WHERE id = ?', [id], callback);
    }

    // Order operations
    createOrder(order, callback) {
        const { email, items, subtotal, total, paymentMethod } = order;
        this.db.run(
            `INSERT INTO orders (email, items, subtotal, total, paymentMethod) 
             VALUES (?, ?, ?, ?, ?)`,
            [email, JSON.stringify(items), subtotal, total, paymentMethod || 'crypto'],
            function(err) {
                callback(err, this ? this.lastID : null);
            }
        );
    }

    getOrderById(id, callback) {
        this.db.get('SELECT * FROM orders WHERE id = ?', [id], (err, row) => {
            if (err) return callback(err);
            if (row) {
                row.items = JSON.parse(row.items);
            }
            callback(null, row);
        });
    }

    getAllOrders(callback) {
        this.db.all('SELECT * FROM orders ORDER BY createdAt DESC', (err, rows) => {
            if (err) return callback(err);
            rows = rows.map(row => ({
                ...row,
                items: JSON.parse(row.items)
            }));
            callback(null, rows);
        });
    }

    updateOrderStatus(id, status, callback) {
        const approvedAt = status === 'approved' ? new Date().toISOString() : null;
        this.db.run(
            'UPDATE orders SET status = ?, approvedAt = ? WHERE id = ?',
            [status, approvedAt, id],
            callback
        );
    }

    updateOrderDiscordMessage(id, messageId, callback) {
        this.db.run(
            'UPDATE orders SET discordMessageId = ? WHERE id = ?',
            [messageId, id],
            callback
        );
    }

    close() {
        this.db.close((err) => {
            if (err) {
                console.error('Error closing database:', err);
            } else {
                console.log('✓ Database connection closed');
            }
        });
    }
}

module.exports = new Database();
