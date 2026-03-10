/**
 * Seed Script — Populates MySQL with 20 sample Amazon-style products
 * Run: node scripts/seedProducts.js
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const mysql = require('mysql2/promise');

const SAMPLE_PRODUCTS = [
    {
        product_id: 'B001',
        title: 'Sony WH-1000XM5 Wireless Noise Canceling Headphones',
        description: 'Industry-leading noise canceling with Dual Noise Sensor technology. Next-level music with Integrated Processor V1. Up to 30-hour battery life with quick charging.',
        category: 'Electronics',
        price: 349.99,
        image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
    },
    {
        product_id: 'B002',
        title: 'Apple AirPods Pro (2nd Generation)',
        description: 'Active Noise Cancellation for immersive sound. Transparency mode lets you hear the world around you. Adaptive Audio seamlessly blends Transparency and Active Noise Cancellation.',
        category: 'Electronics',
        price: 249.00,
        image_url: 'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=400',
    },
    {
        product_id: 'B003',
        title: 'Kindle Paperwhite (16 GB) — With Ads',
        description: 'The thinnest, lightest Kindle Paperwhite yet—with a flush-front design and 300 ppi glare-free display that reads like real paper. 16 GB storage so you can hold thousands of books.',
        category: 'Electronics',
        price: 149.99,
        image_url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400',
    },
    {
        product_id: 'B004',
        title: 'Nike Air Zoom Pegasus 40 Running Shoes',
        description: 'The Nike Air Zoom Pegasus 40 returns with a familiar fit and feel. The Zoom Air unit in the forefoot keeps your stride feeling light and quick.',
        category: 'Sports & Outdoors',
        price: 130.00,
        image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
    },
    {
        product_id: 'B005',
        title: 'Manduka PRO Yoga Mat — Premium 6mm Thick Mat',
        description: 'Ultra-dense cushioning protects joints during any pose. Unparalleled stability and support with a non-slip surface. Made for any yoga style.',
        category: 'Sports & Outdoors',
        price: 108.00,
        image_url: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400',
    },
    {
        product_id: 'B006',
        title: 'Instant Pot Duo 7-in-1 Electric Pressure Cooker',
        description: 'Pressure cooker, slow cooker, rice cooker, steamer, sauté pan, yogurt maker, and warmer combined in one appliance. 1000W of power.',
        category: 'Home & Kitchen',
        price: 89.95,
        image_url: 'https://images.unsplash.com/photo-1585515320310-259814833e62?w=400',
    },
    {
        product_id: 'B007',
        title: 'Vitamix 5200 Blender — Professional Grade',
        description: 'Variable Speed Control allows you to refine every texture with culinary precision. Self-cleaning cycle cleans the container in 30 to 60 seconds.',
        category: 'Home & Kitchen',
        price: 449.95,
        image_url: 'https://images.unsplash.com/photo-1570197788417-0e82375c9371?w=400',
    },
    {
        product_id: 'B008',
        title: 'The Midnight Library — Matt Haig',
        description: 'Between life and death there is a library. Its shelves go on forever. Every book provides a chance to try another life you could have lived.',
        category: 'Books',
        price: 15.99,
        image_url: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400',
    },
    {
        product_id: 'B009',
        title: 'Atomic Habits — James Clear',
        description: 'An Easy & Proven Way to Build Good Habits & Break Bad Ones. Tiny Changes, Remarkable Results. The most comprehensive guide on how habits work.',
        category: 'Books',
        price: 18.99,
        image_url: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=400',
    },
    {
        product_id: 'B010',
        title: 'Anker 65W USB-C Charging Station',
        description: 'Compact charging station with 4 USB-C ports and 2 USB-A ports. 65W total output to charge multiple devices simultaneously.',
        category: 'Electronics',
        price: 45.99,
        image_url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400',
    },
    {
        product_id: 'B011',
        title: 'Under Armour HOVR Phantom 3 Running Shoe',
        description: 'UA HOVR technology provides energy return that helps eliminate impact and return your energy. Connected running tracks and analyzes metrics to improve your runs.',
        category: 'Sports & Outdoors',
        price: 140.00,
        image_url: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=400',
    },
    {
        product_id: 'B012',
        title: 'Smart Resistance Bands Set — 11 Piece',
        description: 'Complete exercise band set with 5 stackable resistance bands from 10 to 50 lbs, foam handles, ankle straps, and door anchor for full-body workouts.',
        category: 'Sports & Outdoors',
        price: 39.99,
        image_url: 'https://images.unsplash.com/photo-1608245449230-4ac19066d2d0?w=400',
    },
    {
        product_id: 'B013',
        title: 'Nespresso Vertuo Next Coffee and Espresso Machine',
        description: 'Intelligent Extraction Technology — one touch brewing, barcode reading technology to precisely brew each coffee blend. Five cup sizes from single espresso to Alto XL.',
        category: 'Home & Kitchen',
        price: 179.00,
        image_url: 'https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?w=400',
    },
    {
        product_id: 'B014',
        title: 'The Power of Now — Eckhart Tolle',
        description: 'A guide to spiritual enlightenment. To make the journey into the Now we will need to leave our analytical mind and its false created self, the ego, behind.',
        category: 'Books',
        price: 14.39,
        image_url: 'https://images.unsplash.com/photo-1553729459-efe14ef6055d?w=400',
    },
    {
        product_id: 'B015',
        title: 'Samsung 27" 4K UHD IPS Monitor',
        description: '4K UHD (3840x2160) resolution for crystal-clear detail. IPS panel with 178° wide viewing angle. HDR10 support for outstanding picture quality.',
        category: 'Electronics',
        price: 399.99,
        image_url: 'https://images.unsplash.com/photo-1527443224154-c4a573d5f022?w=400',
    },
    {
        product_id: 'B016',
        title: 'LEGO Technic Land Rover Defender',
        description: 'Uncover the story of a Land Rover icon. This expert model features working steering, a detailed V6 engine with moving pistons, and opening doors.',
        category: 'Toys & Games',
        price: 199.99,
        image_url: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=400',
    },
    {
        product_id: 'B017',
        title: 'Withings Body+ Smart Scale — Body Composition Wi-Fi Scale',
        description: 'Full body composition including weight, body fat, water percentage, muscle & bone mass. Automatic recognition of up to 8 users.',
        category: 'Sports & Outdoors',
        price: 99.95,
        image_url: 'https://images.unsplash.com/photo-1523395243481-163f8f6155ab?w=400',
    },
    {
        product_id: 'B018',
        title: 'Lodge Cast Iron Skillet — 12 Inch',
        description: 'Pre-seasoned and ready to use. Cast iron is perfect for searing, sautéing, simmering, baking, broiling, braising, and grilling.',
        category: 'Home & Kitchen',
        price: 34.25,
        image_url: 'https://images.unsplash.com/photo-1585515656973-48a3e50b3bc8?w=400',
    },
    {
        product_id: 'B019',
        title: 'Python Crash Course — Eric Matthes',
        description: 'A fast-paced, thorough introduction to Python that will have you writing programs, solving problems, and making things that work in no time.',
        category: 'Books',
        price: 29.49,
        image_url: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=400',
    },
    {
        product_id: 'B020',
        title: 'Logitech MX Master 3S Performance Wireless Mouse',
        description: 'Super-quiet clicks. MagSpeed electromagnetic scrolling. Any Surface glass tracking. Customizable buttons for productivity-enhancing shortcuts.',
        category: 'Electronics',
        price: 99.99,
        image_url: 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=400',
    },
];

async function seedProducts() {
    const pool = mysql.createPool({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'genai_recommendations',
    });

    console.log('🌱 Seeding products into MySQL...');

    try {
        for (const product of SAMPLE_PRODUCTS) {
            await pool.execute(
                `INSERT IGNORE INTO products (product_id, title, description, category, price, image_url)
         VALUES (?, ?, ?, ?, ?, ?)`,
                [product.product_id, product.title, product.description, product.category, product.price, product.image_url]
            );
        }
        console.log(`✅ Successfully seeded ${SAMPLE_PRODUCTS.length} products!`);
        console.log('\nNext steps:');
        console.log('1. Start the server: npm run dev');
        console.log('2. Generate embeddings: POST http://localhost:5000/generate-embeddings');
        console.log('3. Create users and purchases via the API or frontend');
    } catch (err) {
        console.error('❌ Seed error:', err.message);
    } finally {
        await pool.end();
    }
}

seedProducts();
