const pool = require('../config/db');
const bcrypt = require('bcrypt');

/**
 * POST /users — Create a new user
 */
async function createUser(req, res) {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ error: 'Name, email, and password are required' });
        }

        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        const [result] = await pool.execute(
            'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
            [name, email.toLowerCase().trim(), hashedPassword]
        );
        const [rows] = await pool.execute('SELECT id, name, email, created_at FROM users WHERE id = ?', [result.insertId]);
        res.status(201).json({ success: true, user: rows[0] });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'Email already exists' });
        }
        console.error('createUser error:', err);
        res.status(500).json({ error: 'Failed to create user', message: err.message });
    }
}

/**
 * GET /users — Get all users
 */
async function getUsers(req, res) {
    try {
        const [rows] = await pool.execute('SELECT * FROM users ORDER BY created_at DESC');
        res.json({ success: true, users: rows });
    } catch (err) {
        console.error('getUsers error:', err);
        res.status(500).json({ error: 'Failed to fetch users', message: err.message });
    }
}

/**
 * GET /users/:id — Get single user
 */
async function getUserById(req, res) {
    try {
        const { id } = req.params;
        const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [id]);
        if (rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.json({ success: true, user: rows[0] });
    } catch (err) {
        console.error('getUserById error:', err);
        res.status(500).json({ error: 'Failed to fetch user', message: err.message });
    }
}

/**
 * POST /login — Login a user by email
 */
async function loginUser(req, res) {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }
        const [rows] = await pool.execute('SELECT * FROM users WHERE email = ?', [email.toLowerCase().trim()]);
        if (rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        const user = rows[0];
        const match = await bcrypt.compare(password, user.password);

        if (!match) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Remove password from response
        const { password: _, ...userWithoutPassword } = user;
        res.json({ success: true, user: userWithoutPassword });
    } catch (err) {
        console.error('loginUser error:', err);
        res.status(500).json({ error: 'Failed to login', message: err.message });
    }
}

module.exports = { createUser, getUsers, getUserById, loginUser };
