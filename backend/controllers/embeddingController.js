const pool = require('../config/db');
const { getEmbeddingsBatch } = require('../services/geminiService');
const { upsertBatch: pineconeUpsertBatch } = require('../services/pineconeService');

/**
 * POST /generate-embeddings
 * Batch-generate embeddings for all products that don't have embeddings yet
 */
async function generateEmbeddings(req, res) {
    try {
        const { forceAll = false } = req.body;

        // Fetch products without embeddings (or all if forceAll)
        let query = 'SELECT id, product_id, title, description, category, price FROM products';
        if (!forceAll) {
            query += ' WHERE embedding_stored = FALSE';
        }
        query += ' ORDER BY id ASC';

        const [products] = await pool.execute(query);

        if (products.length === 0) {
            return res.json({
                success: true,
                message: 'All products already have embeddings',
                count: 0,
            });
        }

        console.log(`Generating embeddings for ${products.length} products...`);
        const batchSize = 20; // OpenAI batch limit
        let processed = 0;
        const vectors = [];

        for (let i = 0; i < products.length; i += batchSize) {
            const batch = products.slice(i, i + batchSize);
            const texts = batch.map(p =>
                `${p.title}. ${p.description || ''}. Category: ${p.category || 'General'}`
            );

            // Generate embeddings via OpenAI
            const { getEmbeddingsBatch: getEmbs } = require('../services/geminiService');
            const embeddings = await getEmbs(texts);

            // Prepare Pinecone vectors
            batch.forEach((product, idx) => {
                vectors.push({
                    id: String(product.id),
                    values: embeddings[idx],
                    metadata: {
                        title: product.title,
                        category: product.category || 'General',
                        price: parseFloat(product.price) || 0,
                        productId: product.id,
                    },
                });
            });

            // Update embedding_stored flag in MySQL
            const ids = batch.map(p => p.id);
            await pool.execute(
                `UPDATE products SET embedding_stored = TRUE WHERE id IN (${ids.map(() => '?').join(',')})`,
                ids
            );

            processed += batch.length;
            console.log(`  Progress: ${processed}/${products.length}`);

            // Small delay to respect rate limits
            if (i + batchSize < products.length) {
                await new Promise(resolve => setTimeout(resolve, 500));
            }
        }

        // Batch upsert all vectors to Pinecone
        await pineconeUpsertBatch(vectors);

        res.json({
            success: true,
            message: `Successfully generated and stored embeddings for ${processed} products`,
            count: processed,
        });
    } catch (err) {
        console.error('generateEmbeddings error:', err);
        res.status(500).json({ error: 'Failed to generate embeddings', message: err.message });
    }
}

module.exports = { generateEmbeddings };
