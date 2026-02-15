require('dotenv').config();
const database = require('./database');

// Initial products from the HTML
const initialProducts = [
    { id: 1, name: "Pro Suite Premium", category: "software", price: 49.99, originalPrice: 99.99, badge: "hot", desc: "Complete toolkit for professionals", stock: 999 },
    { id: 2, name: "Account Manager", category: "accounts", price: 29.99, originalPrice: null, badge: null, desc: "Multi-platform account handler", stock: 999 },
    { id: 3, name: "Annual Subscription", category: "subscriptions", price: 199.99, originalPrice: 299.99, badge: "sale", desc: "Full year premium access", stock: 999 },
    { id: 4, name: "Automation Bot", category: "tools", price: 79.99, originalPrice: null, badge: null, desc: "Advanced automation scripts", stock: 999 },
    { id: 5, name: "Masterclass Bundle", category: "courses", price: 149.99, originalPrice: 249.99, badge: "hot", desc: "Complete learning package", stock: 999 },
    { id: 6, name: "Elite Package", category: "software", price: 89.99, originalPrice: null, badge: null, desc: "Professional grade software", stock: 999 },
    { id: 7, name: "Premium Account", category: "accounts", price: 39.99, originalPrice: 59.99, badge: "sale", desc: "Verified premium status", stock: 999 },
    { id: 8, name: "Monthly Pass", category: "subscriptions", price: 24.99, originalPrice: null, badge: null, desc: "30 days full access", stock: 999 },
    { id: 9, name: "Data Scraper", category: "tools", price: 59.99, originalPrice: null, badge: null, desc: "Web scraping utility", stock: 999 },
    { id: 10, name: "Beginner Course", category: "courses", price: 49.99, originalPrice: null, badge: null, desc: "Start your journey here", stock: 999 },
    { id: 11, name: "Ultimate Bundle", category: "software", price: 149.99, originalPrice: 299.99, badge: "hot", desc: "All tools included", stock: 999 },
    { id: 12, name: "Bulk Accounts x10", category: "accounts", price: 199.99, originalPrice: null, badge: null, desc: "10 verified accounts", stock: 999 },
    { id: 13, name: "Lifetime Access", category: "subscriptions", price: 499.99, originalPrice: 999.99, badge: "sale", desc: "One-time payment forever", stock: 999 },
    { id: 14, name: "API Connector", category: "tools", price: 34.99, originalPrice: null, badge: null, desc: "Universal API integration", stock: 999 },
    { id: 15, name: "Advanced Course", category: "courses", price: 99.99, originalPrice: null, badge: null, desc: "Expert level training", stock: 999 },
    { id: 16, name: "Standard License", category: "software", price: 29.99, originalPrice: null, badge: null, desc: "Single user license", stock: 999 },
    { id: 17, name: "Starter Pack", category: "accounts", price: 19.99, originalPrice: 34.99, badge: "sale", desc: "Perfect for beginners", stock: 999 },
    { id: 18, name: "Quarterly Plan", category: "subscriptions", price: 69.99, originalPrice: null, badge: null, desc: "3 months access", stock: 999 },
    { id: 19, name: "Security Suite", category: "software", price: 69.99, originalPrice: null, badge: null, desc: "Protection tools", stock: 999 },
    { id: 20, name: "VIP Account", category: "accounts", price: 59.99, originalPrice: null, badge: null, desc: "VIP status included", stock: 999 },
    { id: 21, name: "Enterprise Plan", category: "subscriptions", price: 299.99, originalPrice: 499.99, badge: "hot", desc: "Business solution", stock: 999 },
    { id: 22, name: "Optimizer Pro", category: "tools", price: 44.99, originalPrice: null, badge: null, desc: "System optimization", stock: 999 },
    { id: 23, name: "Video Course", category: "courses", price: 79.99, originalPrice: null, badge: null, desc: "HD video tutorials", stock: 999 },
    { id: 24, name: "Complete Set", category: "software", price: 249.99, originalPrice: 449.99, badge: "sale", desc: "Everything you need", stock: 999 }
];

console.log('🔧 Initializing database...\n');

// Wait for database to initialize tables
setTimeout(() => {
    // Check if products already exist
    database.getAllProducts((err, products) => {
        if (err) {
            console.error('Error checking products:', err);
            process.exit(1);
        }

        if (products.length > 0) {
            console.log(`✓ Database already initialized with ${products.length} products`);
            console.log('\n💡 Tip: Delete shop.db to reinitialize the database\n');
            database.close();
            return;
        }

        console.log('📦 Importing initial products...');
        let imported = 0;

        initialProducts.forEach((product, index) => {
            database.createProduct({
                name: product.name,
                category: product.category,
                price: product.price,
                originalPrice: product.originalPrice,
                badge: product.badge,
                description: product.desc,
                stock: product.stock
            }, (err) => {
                if (err) {
                    console.error(`Error importing product ${product.name}:`, err);
                } else {
                    imported++;
                    console.log(`  ✓ Imported: ${product.name}`);
                }

                // Close database after last product
                if (index === initialProducts.length - 1) {
                    console.log(`\n✅ Successfully imported ${imported}/${initialProducts.length} products!`);
                    console.log('✓ Database initialization complete\n');
                    database.close();
                }
            });
        });
    });
}, 500); // Wait for tables to be created
