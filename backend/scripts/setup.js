/**
 * Setup script — Creates the database, runs schema, and seeds products
 * Run: node scripts/setup.js
 */
require('dotenv').config();
const mysql = require('mysql2/promise');

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id VARCHAR(100) UNIQUE NOT NULL,
  title VARCHAR(500) NOT NULL,
  description TEXT,
  category VARCHAR(100),
  price DECIMAL(10, 2) DEFAULT 0.00,
  image_url VARCHAR(500),
  embedding_stored BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS purchases (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  purchased_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  UNIQUE KEY unique_purchase (user_id, product_id)
);
`;

const SAMPLE_PRODUCTS = [
    { product_id: 'B001', title: 'Sony WH-1000XM5 Wireless Noise Canceling Headphones', description: 'Industry-leading noise canceling with Dual Noise Sensor technology. Next-level music with Integrated Processor V1. Up to 30-hour battery life with quick charging.', category: 'Electronics', price: 349.99, image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400' },
    { product_id: 'B002', title: 'Apple AirPods Pro (2nd Generation)', description: 'Active Noise Cancellation for immersive sound. Transparency mode lets you hear the world around you. Adaptive Audio seamlessly blends modes.', category: 'Electronics', price: 249.00, image_url: 'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=400' },
    { product_id: 'B003', title: 'Kindle Paperwhite (16 GB)', description: 'The thinnest, lightest Kindle Paperwhite yet with a flush-front design and 300 ppi glare-free display. 16 GB storage so you can hold thousands of books.', category: 'Electronics', price: 149.99, image_url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400' },
    { product_id: 'B004', title: 'Nike Air Zoom Pegasus 40 Running Shoes', description: 'The Nike Air Zoom Pegasus 40 returns with a familiar fit and feel. Zoom Air unit in the forefoot keeps your stride light and quick.', category: 'Sports & Outdoors', price: 130.00, image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400' },
    { product_id: 'B005', title: 'Manduka PRO Yoga Mat — Premium 6mm', description: 'Ultra-dense cushioning protects joints during any pose. Unparalleled stability and support with a non-slip surface. Made for any yoga style.', category: 'Sports & Outdoors', price: 108.00, image_url: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400' },
    { product_id: 'B006', title: 'Instant Pot Duo 7-in-1 Electric Pressure Cooker', description: 'Pressure cooker, slow cooker, rice cooker, steamer, saute pan, yogurt maker, and warmer combined in one appliance. 1000W of power.', category: 'Home & Kitchen', price: 89.95, image_url: 'https://images.unsplash.com/photo-1585515320310-259814833e62?w=400' },
    { product_id: 'B007', title: 'Vitamix 5200 Blender — Professional Grade', description: 'Variable Speed Control allows you to refine every texture with culinary precision. Self-cleaning in 30 to 60 seconds.', category: 'Home & Kitchen', price: 449.95, image_url: 'https://images.unsplash.com/photo-1570197788417-0e82375c9371?w=400' },
    { product_id: 'B008', title: 'The Midnight Library — Matt Haig', description: 'Between life and death there is a library. Its shelves go on forever. Every book provides a chance to try another life you could have lived.', category: 'Books', price: 15.99, image_url: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400' },
    { product_id: 'B009', title: 'Atomic Habits — James Clear', description: 'An Easy and Proven Way to Build Good Habits and Break Bad Ones. Tiny Changes, Remarkable Results.', category: 'Books', price: 18.99, image_url: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=400' },
    { product_id: 'B010', title: 'Anker 65W USB-C Charging Station', description: 'Compact charging station with 4 USB-C ports and 2 USB-A ports. 65W total output to charge multiple devices simultaneously.', category: 'Electronics', price: 45.99, image_url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400' },
    { product_id: 'B011', title: 'Under Armour HOVR Phantom 3 Running Shoe', description: 'UA HOVR technology provides energy return that helps eliminate impact. Connected running tracks and analyzes metrics to improve your runs.', category: 'Sports & Outdoors', price: 140.00, image_url: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=400' },
    { product_id: 'B012', title: 'Smart Resistance Bands Set — 11 Piece', description: 'Complete exercise band set with 5 stackable resistance bands from 10 to 50 lbs, foam handles, ankle straps, and door anchor.', category: 'Sports & Outdoors', price: 39.99, image_url: 'https://images.unsplash.com/photo-1608245449230-4ac19066d2d0?w=400' },
    { product_id: 'B013', title: 'Nespresso Vertuo Next Coffee and Espresso Machine', description: 'Intelligent Extraction Technology with one touch brewing and barcode reading. Five cup sizes from espresso to Alto XL.', category: 'Home & Kitchen', price: 179.00, image_url: 'https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?w=400' },
    { product_id: 'B014', title: 'The Power of Now — Eckhart Tolle', description: 'A guide to spiritual enlightenment. Leave your analytical mind and its false created self behind to make the journey into the Now.', category: 'Books', price: 14.39, image_url: 'https://images.unsplash.com/photo-1553729459-efe14ef6055d?w=400' },
    { product_id: 'B015', title: 'Samsung 27" 4K UHD IPS Monitor', description: '4K UHD (3840x2160) resolution for crystal-clear detail. IPS panel with 178 degree wide viewing angle. HDR10 support.', category: 'Electronics', price: 399.99, image_url: 'https://images.unsplash.com/photo-1527443224154-c4a573d5f022?w=400' },
    { product_id: 'B016', title: 'LEGO Technic Land Rover Defender', description: 'Expert model featuring working steering, a detailed V6 engine with moving pistons, and opening doors.', category: 'Toys & Games', price: 199.99, image_url: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=400' },
    { product_id: 'B017', title: 'Withings Body+ Smart Scale — Wi-Fi Body Composition', description: 'Full body composition including weight, body fat, water percentage, muscle and bone mass. Recognizes up to 8 users.', category: 'Sports & Outdoors', price: 99.95, image_url: 'https://images.unsplash.com/photo-1523395243481-163f8f6155ab?w=400' },
    { product_id: 'B018', title: 'Lodge Cast Iron Skillet — 12 Inch', description: 'Pre-seasoned and ready to use. Perfect for searing, sauteing, simmering, baking, broiling, braising, and grilling.', category: 'Home & Kitchen', price: 34.25, image_url: 'https://images.unsplash.com/photo-1585515656973-48a3e50b3bc8?w=400' },
    { product_id: 'B019', title: 'Python Crash Course — Eric Matthes', description: 'A fast-paced introduction to Python that will have you writing programs, solving problems, and making things that work in no time.', category: 'Books', price: 29.49, image_url: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=400' },
    { product_id: 'B020', title: 'Logitech MX Master 3S Performance Wireless Mouse', description: 'Super-quiet clicks. MagSpeed electromagnetic scrolling. Any Surface glass tracking. Customizable buttons for productivity.', category: 'Electronics', price: 99.99, image_url: 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=400' },
];

async function setup() {
    // Step 1: Connect without DB to create it
    const rootConn = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
    });

    console.log('✅ MySQL connected!');
    const dbName = process.env.DB_NAME || 'genai_recommendations';

    await rootConn.execute(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
    console.log(`✅ Database "${dbName}" ready`);
    await rootConn.end();

    // Step 2: Connect to the DB and create tables
    const conn = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: dbName,
        multipleStatements: true,
    });

    await conn.query(SCHEMA);
    console.log('✅ Tables created (users, products, purchases)');

    // Step 3: Seed products
    let inserted = 0;
    for (const p of SAMPLE_PRODUCTS) {
        const [result] = await conn.execute(
            `INSERT IGNORE INTO products (product_id, title, description, category, price, image_url)
       VALUES (?, ?, ?, ?, ?, ?)`,
            [p.product_id, p.title, p.description, p.category, p.price, p.image_url]
        );
        if (result.affectedRows > 0) inserted++;
    }
    console.log(`✅ Seeded ${inserted} products (${SAMPLE_PRODUCTS.length - inserted} already existed)`);

    await conn.end();

    console.log('\n🎉 Setup complete! Everything is ready.');
    console.log('   Backend API: http://localhost:5000');
    console.log('   Frontend:    http://localhost:5173');
    console.log('\n   Next (optional): POST http://localhost:5000/generate-embeddings');
    console.log('   (requires valid OPENAI_API_KEY and PINECONE_API_KEY in .env)');
}

setup().catch(err => {
    console.error('\n❌ Setup failed:', err.message);
    if (err.code === 'ER_ACCESS_DENIED_ERROR') {
        console.error('   Wrong MySQL password. Check DB_PASSWORD in backend/.env');
    }
    process.exit(1);
});
