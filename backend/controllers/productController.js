const pool = require('../config/db');
const { getEmbedding } = require('../services/geminiService');
const { upsertEmbedding } = require('../services/pineconeService');
const { v4: uuidv4 } = require('uuid');

/**
 * POST /products — Manually add a product and auto-generate its embedding
 */
async function addProduct(req, res) {
    try {
        const { title, description, category, price, image_url } = req.body;
        if (!title || !category) {
            return res.status(400).json({ error: 'title and category are required' });
        }

        const product_id = `MANUAL-${uuidv4().slice(0, 8).toUpperCase()}`;
        const parsedPrice = parseFloat(price) || 0;

        // Insert into MySQL
        const [result] = await pool.execute(
            `INSERT INTO products (product_id, title, description, category, price, image_url, embedding_stored)
       VALUES (?, ?, ?, ?, ?, ?, FALSE)`,
            [product_id, title.trim(), (description || '').trim(), category.trim(), parsedPrice, (image_url || '').trim()]
        );
        const newId = result.insertId;

        // Auto-generate and store embedding immediately
        let embeddingGenerated = false;
        let embeddingError = null;
        try {
            const text = `${title}. ${description || ''}. Category: ${category}`;
            const vector = await getEmbedding(text);
            await upsertEmbedding(String(newId), vector, { title, category, price: parsedPrice, productId: newId });
            await pool.execute('UPDATE products SET embedding_stored = TRUE WHERE id = ?', [newId]);
            embeddingGenerated = true;
        } catch (embErr) {
            // Don't fail the whole request if embedding fails (e.g. no API key yet)
            embeddingError = embErr.message;
            console.error('Embedding generation failed for new product:', embErr.message);
        }

        const [rows] = await pool.execute('SELECT * FROM products WHERE id = ?', [newId]);

        res.status(201).json({
            success: true,
            product: rows[0],
            embeddingGenerated,
            embeddingError: embeddingError || undefined,
            message: embeddingGenerated
                ? '✅ Product added and embedding generated — recommendations will include this product immediately!'
                : '⚠️ Product added, but embedding generation failed. Run POST /generate-embeddings to index it.',
        });
    } catch (err) {
        console.error('addProduct error:', err);
        res.status(500).json({ error: 'Failed to add product', message: err.message });
    }
}

/**
 * GET /products — Return product catalog with optional category filter
 */
async function getProducts(req, res) {
    try {
        const { category, search, limit = 50, page = 1 } = req.query;
        const offset = (parseInt(page) - 1) * parseInt(limit);

        let query = 'SELECT * FROM products WHERE 1=1';
        const params = [];

        if (category && category !== 'all') {
            query += ' AND category = ?';
            params.push(category);
        }

        if (search) {
            query += ' AND (title LIKE ? OR description LIKE ?)';
            params.push(`%${search}%`, `%${search}%`);
        }

        // Get total count
        const countQuery = query.replace('SELECT *', 'SELECT COUNT(*) as total');
        const [countRows] = await pool.execute(countQuery, params);
        const total = countRows[0].total;

        query += ' ORDER BY id DESC LIMIT ? OFFSET ?';
        params.push(String(limit), String(offset));

        const [rows] = await pool.execute(query, params);

        // Get distinct categories
        const [catRows] = await pool.execute(
            'SELECT DISTINCT category FROM products ORDER BY category'
        );
        const categories = catRows.map(r => r.category).filter(Boolean);

        res.json({
            success: true,
            products: rows,
            categories,
            pagination: {
                total,
                page: parseInt(page),
                limit: parseInt(limit),
                totalPages: Math.ceil(total / parseInt(limit)),
            },
        });
    } catch (err) {
        console.error('getProducts error:', err);
        res.status(500).json({ error: 'Failed to fetch products', message: err.message });
    }
}

/**
 * GET /products/:id — Get single product
 */
async function getProductById(req, res) {
    try {
        const { id } = req.params;
        const [rows] = await pool.execute('SELECT * FROM products WHERE id = ?', [id]);
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }
        res.json({ success: true, product: rows[0] });
    } catch (err) {
        console.error('getProductById error:', err);
        res.status(500).json({ error: 'Failed to fetch product', message: err.message });
    }
}

/**
 * GET /products/popular — Get popular products by purchase count (cold start fallback)
 */
async function getPopularProducts(req, res) {
    try {
        const { limit = 10 } = req.query;
        const [rows] = await pool.execute(
            `SELECT p.*, COUNT(pu.id) as purchase_count 
       FROM products p
       LEFT JOIN purchases pu ON p.id = pu.product_id
       GROUP BY p.id
       ORDER BY purchase_count DESC, p.id ASC
       LIMIT ?`,
            [parseInt(limit)]
        );
        res.json({ success: true, products: rows });
    } catch (err) {
        console.error('getPopularProducts error:', err);
        res.status(500).json({ error: 'Failed to fetch popular products', message: err.message });
    }
}

module.exports = { getProducts, getProductById, getPopularProducts, addProduct };
