require('dotenv').config();
const database = require('./database');

console.log('🗑️  Clearing all products from database...\n');

setTimeout(() => {
    database.db.run('DELETE FROM products', (err) => {
        if (err) {
            console.error('Error deleting products:', err);
            process.exit(1);
        }

        console.log('✅ All products deleted successfully!');
        console.log('✓ Database is now empty');
        console.log('\n💡 Use Discord Bot commands to add new products:');
        console.log('   /product add name:"Product Name" category:software price:49.99 description:"..."');
        console.log('\nDatabase connection will close in 2 seconds...\n');

        setTimeout(() => {
            database.close();
        }, 2000);
    });
}, 500);
