require('dotenv').config();
const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, SlashCommandBuilder, REST, Routes } = require('discord.js');
const axios = require('axios').default;

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages
    ]
});

const API_URL = process.env.SHOP_URL || 'http://localhost:3000';
const ADMIN_IDS = (process.env.DISCORD_ADMIN_IDS || '').split(',').map(id => id.trim());

// Slash commands
const commands = [
    new SlashCommandBuilder()
        .setName('stock')
        .setDescription('Manage product stock')
        .addSubcommand(subcommand =>
            subcommand
                .setName('list')
                .setDescription('List all products with stock levels')
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('view')
                .setDescription('View product details')
                .addIntegerOption(option =>
                    option.setName('product_id')
                        .setDescription('Product ID')
                        .setRequired(true)
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('set')
                .setDescription('Set product stock level')
                .addIntegerOption(option =>
                    option.setName('product_id')
                        .setDescription('Product ID')
                        .setRequired(true)
                )
                .addIntegerOption(option =>
                    option.setName('amount')
                        .setDescription('Stock amount')
                        .setRequired(true)
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('add')
                .setDescription('Add stock to product')
                .addIntegerOption(option =>
                    option.setName('product_id')
                        .setDescription('Product ID')
                        .setRequired(true)
                )
                .addIntegerOption(option =>
                    option.setName('amount')
                        .setDescription('Amount to add')
                        .setRequired(true)
                )
        ),
    new SlashCommandBuilder()
        .setName('product')
        .setDescription('Manage products')
        .addSubcommand(subcommand =>
            subcommand
                .setName('add')
                .setDescription('Add a new product')
                .addStringOption(option =>
                    option.setName('name')
                        .setDescription('Product name')
                        .setRequired(true)
                )
                .addStringOption(option =>
                    option.setName('category')
                        .setDescription('Product category')
                        .setRequired(true)
                        .addChoices(
                            { name: 'Software', value: 'software' },
                            { name: 'Accounts', value: 'accounts' },
                            { name: 'Subscriptions', value: 'subscriptions' },
                            { name: 'Tools', value: 'tools' },
                            { name: 'Courses', value: 'courses' }
                        )
                )
                .addNumberOption(option =>
                    option.setName('price')
                        .setDescription('Product price (in USD)')
                        .setRequired(true)
                )
                .addStringOption(option =>
                    option.setName('description')
                        .setDescription('Product description')
                        .setRequired(true)
                )
                .addNumberOption(option =>
                    option.setName('original_price')
                        .setDescription('Original price (for sale badge)')
                        .setRequired(false)
                )
                .addStringOption(option =>
                    option.setName('badge')
                        .setDescription('Product badge')
                        .setRequired(false)
                        .addChoices(
                            { name: 'Hot', value: 'hot' },
                            { name: 'Sale', value: 'sale' }
                        )
                )
                .addIntegerOption(option =>
                    option.setName('stock')
                        .setDescription('Initial stock amount (default: 999)')
                        .setRequired(false)
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('delete')
                .setDescription('Delete a product')
                .addIntegerOption(option =>
                    option.setName('product_id')
                        .setDescription('Product ID to delete')
                        .setRequired(true)
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('list')
                .setDescription('List all products')
                .addStringOption(option =>
                    option.setName('category')
                        .setDescription('Filter by category')
                        .setRequired(false)
                        .addChoices(
                            { name: 'All', value: 'all' },
                            { name: 'Software', value: 'software' },
                            { name: 'Accounts', value: 'accounts' },
                            { name: 'Subscriptions', value: 'subscriptions' },
                            { name: 'Tools', value: 'tools' },
                            { name: 'Courses', value: 'courses' }
                        )
                )
        )
].map(command => command.toJSON());

// Register commands
const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

async function registerCommands() {
    try {
        console.log('📝 Registering slash commands...');
        await rest.put(
            Routes.applicationGuildCommands(client.user.id, process.env.DISCORD_GUILD_ID),
            { body: commands }
        );
        console.log('✓ Slash commands registered');
    } catch (error) {
        console.error('Error registering commands:', error);
    }
}

// Send order notification to Discord
async function sendOrderNotification(order) {
    try {
        const channel = await client.channels.fetch(process.env.DISCORD_ORDER_CHANNEL_ID);

        const itemsList = order.items.map(item =>
            `• **${item.name}** (ID: ${item.id}) (x${item.quantity}) - $${(item.price * item.quantity).toFixed(2)}`
        ).join('\n');

        const embed = new EmbedBuilder()
            .setColor('#4fc3f7')
            .setTitle('🛒 New Order Received!')
            .setDescription(`Order #${order.id}`)
            .addFields(
                { name: '📧 Customer Email', value: order.email, inline: false },
                { name: '📦 Items', value: itemsList || 'N/A', inline: false },
                { name: '💰 Total', value: `$${order.total.toFixed(2)}`, inline: true },
                { name: '💳 Payment', value: order.paymentMethod || 'crypto', inline: true },
                { name: '⏰ Time', value: new Date().toLocaleString(), inline: true }
            )
            .setFooter({ text: 'Silent Products • Pending Approval' })
            .setTimestamp();

        const row = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId(`approve_${order.id}`)
                    .setLabel('✅ Approve')
                    .setStyle(ButtonStyle.Success),
                new ButtonBuilder()
                    .setCustomId(`reject_${order.id}`)
                    .setLabel('❌ Reject')
                    .setStyle(ButtonStyle.Danger)
            );

        const message = await channel.send({ embeds: [embed], components: [row] });

        // Update order with Discord message ID
        await axios.put(`${API_URL}/api/orders/${order.id}/discord`, { messageId: message.id });

        console.log(`✓ Order notification sent for order #${order.id}`);
    } catch (error) {
        console.error('Error sending Discord notification:', error);
    }
}

// Check for new orders periodically
async function checkNewOrders() {
    try {
        const response = await axios.get(`${API_URL}/api/orders`);
        const orders = response.data;

        for (const order of orders) {
            if (order.status === 'pending' && !order.discordMessageId) {
                await sendOrderNotification(order);
                // Add small delay to avoid rate limits
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
        }
    } catch (error) {
        console.error('Error checking orders:', error.message);
    }
}

// Bot ready event
client.once('ready', async () => {
    console.log(`✓ Discord bot logged in as ${client.user.tag}`);
    console.log(`✓ Monitoring orders in channel: ${process.env.DISCORD_ORDER_CHANNEL_ID}`);

    await registerCommands();

    // Check for orders every 30 seconds
    setInterval(checkNewOrders, 30000);
    checkNewOrders(); // Initial check
});

// Handle slash commands
client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand()) return;

    // Check admin permissions
    if (!ADMIN_IDS.includes(interaction.user.id)) {
        return interaction.reply({ content: '❌ You do not have permission to use this command.', ephemeral: true });
    }

    if (interaction.commandName === 'stock') {
        const subcommand = interaction.options.getSubcommand();

        try {
            if (subcommand === 'list') {
                const response = await axios.get(`${API_URL}/api/products`);
                const products = response.data;

                const productList = products.map(p =>
                    `**#${p.id}** - ${p.name} | Stock: **${p.stock}** | Price: $${p.price}`
                ).join('\n');

                const embed = new EmbedBuilder()
                    .setColor('#4fc3f7')
                    .setTitle('📦 Product Stock Levels')
                    .setDescription(productList || 'No products found')
                    .setTimestamp();

                await interaction.reply({ embeds: [embed], ephemeral: true });

            } else if (subcommand === 'view') {
                const productId = interaction.options.getInteger('product_id');
                const response = await axios.get(`${API_URL}/api/products/${productId}`);
                const product = response.data;

                const embed = new EmbedBuilder()
                    .setColor('#4fc3f7')
                    .setTitle(product.name)
                    .addFields(
                        { name: 'ID', value: `#${product.id}`, inline: true },
                        { name: 'Category', value: product.category, inline: true },
                        { name: 'Price', value: `$${product.price}`, inline: true },
                        { name: 'Stock', value: `${product.stock} units`, inline: true },
                        { name: 'Description', value: product.description || 'N/A', inline: false }
                    )
                    .setTimestamp();

                await interaction.reply({ embeds: [embed], ephemeral: true });

            } else if (subcommand === 'set') {
                const productId = interaction.options.getInteger('product_id');
                const amount = interaction.options.getInteger('amount');

                await axios.put(`${API_URL}/api/products/${productId}/stock`, { stock: amount });

                await interaction.reply({
                    content: `✅ Set product #${productId} stock to **${amount}** units`,
                    ephemeral: true
                });

            } else if (subcommand === 'add') {
                const productId = interaction.options.getInteger('product_id');
                const amount = interaction.options.getInteger('amount');

                await axios.put(`${API_URL}/api/products/${productId}/stock`, {
                    stock: amount,
                    action: 'add'
                });

                await interaction.reply({
                    content: `✅ Added **${amount}** units to product #${productId}`,
                    ephemeral: true
                });
            }
        } catch (error) {
            console.error('Command error:', error);
            await interaction.reply({
                content: `❌ Error: ${error.response?.data?.error || error.message}`,
                ephemeral: true
            });
        }
    } else if (interaction.commandName === 'product') {
        const subcommand = interaction.options.getSubcommand();

        try {
            if (subcommand === 'add') {
                const name = interaction.options.getString('name');
                const category = interaction.options.getString('category');
                const price = interaction.options.getNumber('price');
                const description = interaction.options.getString('description');
                const originalPrice = interaction.options.getNumber('original_price');
                const badge = interaction.options.getString('badge');
                const stock = interaction.options.getInteger('stock') || 999;

                const productData = {
                    name,
                    category,
                    price,
                    description,
                    originalPrice,
                    badge,
                    stock
                };

                const response = await axios.post(`${API_URL}/api/products`, productData);

                const embed = new EmbedBuilder()
                    .setColor('#4caf50')
                    .setTitle('✅ Product Created')
                    .addFields(
                        { name: 'ID', value: `#${response.data.id}`, inline: true },
                        { name: 'Name', value: name, inline: true },
                        { name: 'Category', value: category, inline: true },
                        { name: 'Price', value: `$${price}`, inline: true },
                        { name: 'Stock', value: `${stock} units`, inline: true },
                        { name: 'Description', value: description, inline: false }
                    )
                    .setTimestamp();

                await interaction.reply({ embeds: [embed], ephemeral: true });

            } else if (subcommand === 'delete') {
                const productId = interaction.options.getInteger('product_id');

                // Get product info first
                const getResponse = await axios.get(`${API_URL}/api/products/${productId}`);
                const product = getResponse.data;

                // Delete product
                await axios.delete(`${API_URL}/api/products/${productId}`);

                const embed = new EmbedBuilder()
                    .setColor('#f44336')
                    .setTitle('🗑️ Product Deleted')
                    .setDescription(`Successfully deleted: **${product.name}**`)
                    .addFields(
                        { name: 'ID', value: `#${productId}`, inline: true },
                        { name: 'Category', value: product.category, inline: true }
                    )
                    .setTimestamp();

                await interaction.reply({ embeds: [embed], ephemeral: true });

            } else if (subcommand === 'list') {
                const category = interaction.options.getString('category') || 'all';

                const response = await axios.get(`${API_URL}/api/products`);
                let products = response.data;

                // Filter by category if not "all"
                if (category !== 'all') {
                    products = products.filter(p => p.category === category);
                }

                if (products.length === 0) {
                    return interaction.reply({
                        content: `📦 No products found${category !== 'all' ? ` in category **${category}**` : ''}.`,
                        ephemeral: true
                    });
                }

                // Group by category
                const grouped = {};
                products.forEach(p => {
                    if (!grouped[p.category]) grouped[p.category] = [];
                    grouped[p.category].push(p);
                });

                const embed = new EmbedBuilder()
                    .setColor('#4fc3f7')
                    .setTitle('📦 Product List')
                    .setDescription(category !== 'all' ? `Category: **${category}**` : 'All Products')
                    .setTimestamp();

                for (const [cat, items] of Object.entries(grouped)) {
                    const itemsList = items.map(p =>
                        `**#${p.id}** ${p.name} - $${p.price} (${p.stock} in stock)`
                    ).join('\n');

                    embed.addFields({
                        name: `${cat.charAt(0).toUpperCase() + cat.slice(1)} (${items.length})`,
                        value: itemsList,
                        inline: false
                    });
                }

                await interaction.reply({ embeds: [embed], ephemeral: true });
            }
        } catch (error) {
            console.error('Product command error:', error);
            await interaction.reply({
                content: `❌ Error: ${error.response?.data?.error || error.message}`,
                ephemeral: true
            });
        }
    }
});

// Handle button interactions (approve/reject orders)
client.on('interactionCreate', async interaction => {
    if (!interaction.isButton()) return;

    // Check admin permissions
    if (!ADMIN_IDS.includes(interaction.user.id)) {
        return interaction.reply({ content: '❌ You do not have permission to do this.', ephemeral: true });
    }

    const [action, orderId] = interaction.customId.split('_');

    try {
        if (action === 'approve' || action === 'reject') {
            const status = action === 'approve' ? 'approved' : 'rejected';

            await axios.put(`${API_URL}/api/orders/${orderId}/status`, { status });

            // Update the embed
            const embed = EmbedBuilder.from(interaction.message.embeds[0])
                .setColor(action === 'approve' ? '#4caf50' : '#f44336')
                .setFooter({ text: `Silent Products • ${status.toUpperCase()} by ${interaction.user.tag}` });

            await interaction.update({ embeds: [embed], components: [] });

            const emoji = action === 'approve' ? '✅' : '❌';
            await interaction.followUp({
                content: `${emoji} Order #${orderId} has been ${status}!`,
                ephemeral: true
            });
        }
    } catch (error) {
        console.error('Button interaction error:', error);
        await interaction.reply({
            content: `❌ Error: ${error.response?.data?.error || error.message}`,
            ephemeral: true
        });
    }
});

// Login
client.login(process.env.DISCORD_TOKEN);
