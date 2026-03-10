const pool = require('../config/db');

/**
 * POST /purchase — Add a purchase for a user
 */
async function addPurchase(req, res) {
    try {
        const { userId, productId } = req.body;
        console.log('--- addPurchase ---', { userId, productId });
        if (userId === undefined || productId === undefined) {
            return res.status(400).json({ error: 'userId and productId are required' });
        }

        // Verify user exists
        const [users] = await pool.execute('SELECT id FROM users WHERE id = ?', [userId]);
        if (users.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Verify product exists
        const [products] = await pool.execute('SELECT id, title FROM products WHERE id = ?', [productId]);
        if (products.length === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }

        const [result] = await pool.execute(
            'INSERT IGNORE INTO purchases (user_id, product_id) VALUES (?, ?)',
            [userId, productId]
        );

        if (result.affectedRows === 0) {
            return res.status(409).json({
                error: 'Purchase already exists',
                message: 'This product has already been purchased by the user'
            });
        }

        res.status(201).json({
            success: true,
            message: `Successfully purchased "${products[0].title}"`,
            purchaseId: result.insertId,
        });
    } catch (err) {
        console.error('addPurchase error:', err);
        res.status(500).json({ error: 'Failed to add purchase', message: err.message });
    }
}

/**
 * GET /purchases/:userId — Get purchase history for a user
 */
async function getPurchaseHistory(req, res) {
    try {
        const { userId } = req.params;

        // Verify user exists
        const [users] = await pool.execute('SELECT * FROM users WHERE id = ?', [userId]);
        if (users.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        const [rows] = await pool.execute(
            `SELECT pu.id as purchase_id, pu.purchased_at, 
              p.id as product_id, p.title, p.description, p.category, p.price, p.image_url
       FROM purchases pu
       JOIN products p ON pu.product_id = p.id
       WHERE pu.user_id = ?
       ORDER BY pu.purchased_at DESC`,
            [userId]
        );

        res.json({
            success: true,
            user: users[0],
            purchaseHistory: rows,
            count: rows.length,
        });
    } catch (err) {
        console.error('getPurchaseHistory error:', err);
        res.status(500).json({ error: 'Failed to fetch purchase history', message: err.message });
    }
}

module.exports = { addPurchase, getPurchaseHistory };
