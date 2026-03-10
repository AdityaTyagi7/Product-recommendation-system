require('dotenv').config();
const mysql = require('mysql2/promise');

async function migrate_passwords() {
    console.log('Starting password migration...');
    const dbName = process.env.DB_NAME || 'genai_recommendations';

    try {
        const conn = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: dbName,
        });

        console.log('✅ Connected to database:', dbName);

        // Add password column if it doesn't exist
        const [rows] = await conn.execute("SHOW COLUMNS FROM users LIKE 'password'");
        if (rows.length === 0) {
            console.log('Adding password column to users table...');
            // Need a default password for existing users temporarily or we can allow null initially.
            // Let's add it as allowing NULL first, then we can set a default or leave it. 
            // In a real app we'd force a password reset, but here we can set a dummy hashed password.
            // Actually, we can just use a default empty string for existing users, or a known hash.
            // bcrypt hash for 'password' is: $2b$10$X... we can use that to keep dummy users active.

            const defaultHash = '$2b$10$2H/7O5jFm2JWe7d34rAUNuLdZ0y8q9c60zR/zP4qW3n7G7G7G7G7G'; // dummy hash

            await conn.execute("ALTER TABLE users ADD COLUMN password VARCHAR(255) NOT NULL DEFAULT '" + defaultHash + "'");
            // Remove the default constraint right after so new users must provide it
            await conn.execute("ALTER TABLE users ALTER COLUMN password DROP DEFAULT");

            console.log('✅ Added password column to users table.');
        } else {
            console.log('✅ Password column already exists in users table.');
        }

        await conn.end();
        console.log('Migration complete!');
    } catch (err) {
        console.error('❌ Migration failed:', err.message);
        process.exit(1);
    }
}

migrate_passwords();
