const nodemailer = require('nodemailer');

class EmailService {
    constructor() {
        this.transporter = nodemailer.createTransport({
            host: process.env.EMAIL_HOST,
            port: parseInt(process.env.EMAIL_PORT),
            secure: process.env.EMAIL_SECURE === 'true',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });
    }

    async sendOrderConfirmation(order) {
        const itemsList = order.items.map(item =>
            `<tr>
                <td style="padding: 10px; border-bottom: 1px solid #1f1f1f;">${item.name}</td>
                <td style="padding: 10px; border-bottom: 1px solid #1f1f1f; text-align: center;">${item.quantity}</td>
                <td style="padding: 10px; border-bottom: 1px solid #1f1f1f; text-align: right;">$${(item.price * item.quantity).toFixed(2)}</td>
            </tr>`
        ).join('');

        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #0a0a0a; color: #ffffff; margin: 0; padding: 0; }
                    .container { max-width: 600px; margin: 40px auto; background: #141414; border: 1px solid #1f1f1f; border-radius: 12px; overflow: hidden; }
                    .header { background: linear-gradient(135deg, #4fc3f7 0%, #29b6f6 100%); padding: 30px; text-align: center; }
                    .header h1 { margin: 0; font-size: 28px; color: #0a0a0a; }
                    .content { padding: 30px; }
                    .order-id { background: rgba(79, 195, 247, 0.1); border: 1px solid rgba(79, 195, 247, 0.3); border-radius: 8px; padding: 15px; margin: 20px 0; text-align: center; }
                    .order-id span { color: #4fc3f7; font-size: 20px; font-weight: bold; }
                    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                    th { background: #1f1f1f; padding: 10px; text-align: left; font-weight: 600; }
                    .total { background: #1f1f1f; padding: 15px; border-radius: 8px; margin-top: 20px; }
                    .total-row { display: flex; justify-content: space-between; font-size: 18px; font-weight: bold; color: #4fc3f7; }
                    .footer { background: #0a0a0a; padding: 20px; text-align: center; color: #888888; font-size: 14px; }
                    .status { display: inline-block; padding: 8px 16px; background: rgba(255, 193, 7, 0.2); color: #ffc107; border-radius: 20px; font-size: 14px; font-weight: bold; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>🎉 Order Confirmed!</h1>
                    </div>
                    <div class="content">
                        <p>Hi there,</p>
                        <p>Thank you for your order! We've received your purchase and it's currently being processed.</p>
                        
                        <div class="order-id">
                            Order ID: <span>#${order.id}</span>
                        </div>

                        <p><strong>Status:</strong> <span class="status">⏳ Pending Approval</span></p>

                        <h3 style="margin-top: 30px; color: #4fc3f7;">Order Details</h3>
                        <table>
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th style="text-align: center;">Quantity</th>
                                    <th style="text-align: right;">Price</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${itemsList}
                            </tbody>
                        </table>

                        <div class="total">
                            <div class="total-row">
                                <span>Total:</span>
                                <span>$${order.total.toFixed(2)}</span>
                            </div>
                        </div>

                        <p style="margin-top: 30px;">Once your order is approved, you'll receive another email with your products/licenses.</p>
                    </div>
                    <div class="footer">
                        <p>© ${new Date().getFullYear()} ${process.env.SHOP_NAME || 'Silent Products'}. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `;

        try {
            await this.transporter.sendMail({
                from: process.env.EMAIL_FROM,
                to: order.email,
                subject: `Order Confirmation #${order.id} - ${process.env.SHOP_NAME || 'Silent Products'}`,
                html: html
            });
            console.log(`✓ Confirmation email sent to ${order.email}`);
        } catch (error) {
            console.error('Error sending confirmation email:', error);
            throw error;
        }
    }

    async sendProductDelivery(order) {
        const itemsList = order.items.map(item =>
            `<div style="background: #1f1f1f; border-radius: 8px; padding: 20px; margin: 15px 0;">
                <h3 style="color: #4fc3f7; margin: 0 0 10px 0;">${item.name}</h3>
                <p style="color: #888; margin: 0 0 15px 0;">${item.description || ''}</p>
                <div style="background: #0a0a0a; border: 1px solid #4fc3f7; border-radius: 6px; padding: 15px; font-family: monospace; color: #4fc3f7;">
                    <strong>License Key:</strong> XXXX-XXXX-XXXX-XXXX<br>
                    <strong>Download:</strong> <a href="#" style="color: #4fc3f7;">Click here to download</a>
                </div>
            </div>`
        ).join('');

        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #0a0a0a; color: #ffffff; margin: 0; padding: 0; }
                    .container { max-width: 600px; margin: 40px auto; background: #141414; border: 1px solid #1f1f1f; border-radius: 12px; overflow: hidden; }
                    .header { background: linear-gradient(135deg, #4fc3f7 0%, #29b6f6 100%); padding: 30px; text-align: center; }
                    .header h1 { margin: 0; font-size: 28px; color: #0a0a0a; }
                    .content { padding: 30px; }
                    .status { display: inline-block; padding: 8px 16px; background: rgba(76, 175, 80, 0.2); color: #4caf50; border-radius: 20px; font-size: 14px; font-weight: bold; }
                    .footer { background: #0a0a0a; padding: 20px; text-align: center; color: #888888; font-size: 14px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>✅ Order Approved!</h1>
                    </div>
                    <div class="content">
                        <p>Hi there,</p>
                        <p>Great news! Your order has been approved and is ready for use.</p>

                        <p><strong>Order ID:</strong> #${order.id} | <strong>Status:</strong> <span class="status">✓ Approved</span></p>

                        <h3 style="margin-top: 30px; color: #4fc3f7;">Your Products</h3>
                        ${itemsList}

                        <p style="margin-top: 30px; padding: 15px; background: rgba(79, 195, 247, 0.1); border-left: 3px solid #4fc3f7; border-radius: 4px;">
                            <strong>💡 Tip:</strong> Save this email for your records. You can download your products at any time using the links above.
                        </p>
                    </div>
                    <div class="footer">
                        <p>© ${new Date().getFullYear()} ${process.env.SHOP_NAME || 'Silent Products'}. All rights reserved.</p>
                        <p>Need help? Contact us at ${process.env.EMAIL_FROM}</p>
                    </div>
                </div>
            </body>
            </html>
        `;

        try {
            await this.transporter.sendMail({
                from: process.env.EMAIL_FROM,
                to: order.email,
                subject: `Your Products Are Ready! Order #${order.id}`,
                html: html
            });
            console.log(`✓ Product delivery email sent to ${order.email}`);
        } catch (error) {
            console.error('Error sending delivery email:', error);
            throw error;
        }
    }
}

module.exports = new EmailService();
