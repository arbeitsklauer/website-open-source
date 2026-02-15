require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const database = require('./database');
const emailService = require('./emailService');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// API Routes

// Get all products
app.get('/api/products', (req, res) => {
    database.getAllProducts((err, products) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch products' });
        }
        res.json(products);
    });
});

// Get single product
app.get('/api/products/:id', (req, res) => {
    database.getProductById(req.params.id, (err, product) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch product' });
        }
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }
        res.json(product);
    });
});

// Create product (admin)
app.post('/api/products', (req, res) => {
    database.createProduct(req.body, function (err) {
        if (err) {
            return res.status(500).json({ error: 'Failed to create product' });
        }
        res.status(201).json({ id: this.lastID, message: 'Product created successfully' });
    });
});

// Update product stock
app.put('/api/products/:id/stock', (req, res) => {
    const { stock, action } = req.body;

    if (action === 'add') {
        database.addProductStock(req.params.id, stock, (err) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to update stock' });
            }
            res.json({ message: 'Stock updated successfully' });
        });
    } else {
        database.updateProductStock(req.params.id, stock, (err) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to update stock' });
            }
            res.json({ message: 'Stock updated successfully' });
        });
    }
});

// Delete product
app.delete('/api/products/:id', (req, res) => {
    database.deleteProduct(req.params.id, (err) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to delete product' });
        }
        res.json({ message: 'Product deleted successfully' });
    });
});

// Create order
app.post('/api/orders', async (req, res) => {
    try {
        const { email, items, subtotal, total, paymentMethod } = req.body;

        // Validate request
        if (!email || !items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ error: 'Invalid order data' });
        }

        // Create order in database
        database.createOrder({ email, items, subtotal, total, paymentMethod }, async (err, orderId) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ error: 'Failed to create order' });
            }

            const order = { id: orderId, email, items, subtotal, total, paymentMethod };

            // Send confirmation email
            try {
                await emailService.sendOrderConfirmation(order);
            } catch (emailError) {
                console.error('Email error:', emailError);
                // Don't fail the order if email fails
            }

            res.status(201).json({
                orderId,
                message: 'Order created successfully',
                status: 'pending'
            });
        });
    } catch (error) {
        console.error('Order creation error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get order by ID
app.get('/api/orders/:id', (req, res) => {
    database.getOrderById(req.params.id, (err, order) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch order' });
        }
        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }
        res.json(order);
    });
});

// Get all orders
app.get('/api/orders', (req, res) => {
    database.getAllOrders((err, orders) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch orders' });
        }
        res.json(orders);
    });
});

// Approve/Reject order
app.put('/api/orders/:id/status', async (req, res) => {
    try {
        const { status } = req.body;

        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({ error: 'Invalid status' });
        }

        // Get order details first
        database.getOrderById(req.params.id, async (err, order) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to fetch order' });
            }
            if (!order) {
                return res.status(404).json({ error: 'Order not found' });
            }

            // Update status
            database.updateOrderStatus(req.params.id, status, async (err) => {
                if (err) {
                    return res.status(500).json({ error: 'Failed to update order status' });
                }

                // Send delivery email if approved
                if (status === 'approved') {
                    try {
                        await emailService.sendProductDelivery(order);
                    } catch (emailError) {
                        console.error('Email delivery error:', emailError);
                    }
                }

                res.json({ message: `Order ${status} successfully` });
            });
        });
    } catch (error) {
        console.error('Order status update error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Update Discord message ID for order
app.put('/api/orders/:id/discord', (req, res) => {
    const { messageId } = req.body;
    database.updateOrderDiscordMessage(req.params.id, messageId, (err) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to update order' });
        }
        res.json({ message: 'Discord message ID updated' });
    });
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
    console.log(`\n🚀 Server running on http://localhost:${PORT}`);
    console.log(`📦 Shop URL: ${process.env.SHOP_URL || `http://localhost:${PORT}`}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n\n🛑 Shutting down gracefully...');
    database.close();
    process.exit(0);
});
