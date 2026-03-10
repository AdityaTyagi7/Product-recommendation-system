const pool = require('../config/db');
const { getEmbedding, getLLMRecommendations } = require('../services/geminiService');
const { querySimilar, getEmbeddingById } = require('../services/pineconeService');
const { computeMetrics } = require('../services/metricsService');

/**
 * GET /recommendations/:userId
 * Core recommendation engine:
 * 1. Fetch user's purchase history
 * 2. Get embeddings of purchased products
 * 3. Average the embeddings → user preference vector
 * 4. Query Pinecone for similar products
 * 5. Filter already purchased
 * 6. Send top 10 candidates to GPT → get top 5 with explanations
 */
async function getRecommendations(req, res) {
    try {
        const { userId } = req.params;
        const { category } = req.query;

        // Verify user exists
        const [users] = await pool.execute('SELECT * FROM users WHERE id = ?', [userId]);
        if (users.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }
        const user = users[0];

        // Step 1: Get purchase history
        const [purchases] = await pool.execute(
            `SELECT p.* FROM purchases pu
       JOIN products p ON pu.product_id = p.id
       WHERE pu.user_id = ?
       ORDER BY pu.purchased_at DESC`,
            [userId]
        );

        // ── Cold Start Fallback ──────────────────────────────────────────────────
        if (purchases.length === 0) {
            console.log(`Cold start: user ${userId} has no purchases, returning popular products`);
            const [popular] = await pool.execute(
                `SELECT p.*, COUNT(pu.id) as purchase_count 
         FROM products p
         LEFT JOIN purchases pu ON p.id = pu.product_id
         GROUP BY p.id
         ORDER BY purchase_count DESC, p.id ASC
         LIMIT 5`
            );

            return res.json({
                success: true,
                user,
                coldStart: true,
                recommendations: popular.map((p, i) => ({
                    rank: i + 1,
                    productId: p.id,
                    title: p.title,
                    category: p.category,
                    price: p.price,
                    image_url: p.image_url,
                    explanation: 'This is a popular product among our users — a great place to start!',
                    score: null,
                })),
                overallSummary: 'We don\'t have your purchase history yet. Here are our most popular products to get you started!',
                metrics: null,
                purchasedProductIds: [],
            });
        }

        // Step 2: Fetch embeddings for purchased products from Pinecone
        const purchasedIds = purchases.map(p => String(p.id));
        const embeddingPromises = purchasedIds.map(id => getEmbeddingById(id));
        const embeddings = await Promise.all(embeddingPromises);

        // Filter out nulls (products without embeddings yet)
        const validEmbeddings = embeddings.filter(e => e !== null);
        let queryVector;

        if (validEmbeddings.length === 0) {
            // Fallback: generate fresh embedding from the most recent purchase description
            const latestProduct = purchases[0];
            const text = `${latestProduct.title}. ${latestProduct.description || ''}. Category: ${latestProduct.category || ''}`;
            queryVector = await getEmbedding(text);
        } else {
            // Step 3: Average the embeddings → user preference vector
            const dimension = validEmbeddings[0].length;
            queryVector = new Array(dimension).fill(0);
            validEmbeddings.forEach(emb => {
                emb.forEach((val, i) => { queryVector[i] += val; });
            });
            queryVector = queryVector.map(v => v / validEmbeddings.length);
        }

        // Step 4: Similarity search in Pinecone
        const similarResults = await querySimilar(queryVector, 15, category || null);

        // Step 5: Filter already purchased products
        const purchasedSet = new Set(purchasedIds);
        const candidates = similarResults
            .filter(r => !purchasedSet.has(r.productId))
            .slice(0, 10);

        if (candidates.length === 0) {
            return res.json({
                success: true,
                user,
                coldStart: false,
                recommendations: [],
                overallSummary: 'You\'ve explored a lot! No new similar products found right now.',
                metrics: null,
                purchasedProductIds: purchasedIds,
            });
        }

        // Fetch full product details for candidates from MySQL
        const candidateIds = candidates.map(c => parseInt(c.productId));
        const [candidateProducts] = await pool.execute(
            `SELECT * FROM products WHERE id IN (${candidateIds.map(() => '?').join(',')})`,
            candidateIds
        );

        // Merge score into products
        const candidatesWithScore = candidateProducts.map(p => {
            const match = candidates.find(c => parseInt(c.productId) === p.id);
            return { ...p, vectorScore: match ? match.score : 0 };
        });

        // Step 6: Send to LLM for ranking + personalized explanations
        let llmResult;
        try {
            llmResult = await getLLMRecommendations(purchases, candidatesWithScore);
        } catch (llmErr) {
            console.error('LLM error, falling back to vector score ranking:', llmErr.message);
            // Graceful fallback: return top 5 by vector score
            const top5 = candidatesWithScore.sort((a, b) => b.vectorScore - a.vectorScore).slice(0, 5);
            llmResult = {
                recommendations: top5.map((p, i) => ({
                    rank: i + 1,
                    productId: p.id,
                    title: p.title,
                    category: p.category,
                    price: p.price,
                    explanation: `This product is highly similar to your previous purchases based on AI vector analysis.`,
                })),
                overallSummary: 'AI-powered recommendations based on your purchase history.',
            };
        }

        // Enrich recommendations with full product data (image, etc.)
        const enrichedRecs = llmResult.recommendations.map(rec => {
            const fullProduct = candidateProducts.find(p => p.id === parseInt(rec.productId));
            return {
                ...rec,
                image_url: fullProduct ? fullProduct.image_url : null,
                description: fullProduct ? fullProduct.description : null,
                vectorScore: fullProduct
                    ? (candidates.find(c => parseInt(c.productId) === fullProduct.id) || {}).score
                    : null,
            };
        });

        // Compute evaluation metrics
        const recommendedIds = enrichedRecs.map(r => r.productId);
        const relevantIds = candidateIds; // All candidates are "relevant" by vector similarity
        const metrics = computeMetrics(recommendedIds, relevantIds, 5);

        res.json({
            success: true,
            user,
            coldStart: false,
            recommendations: enrichedRecs,
            overallSummary: llmResult.overallSummary,
            metrics,
            purchasedProductIds: purchasedIds.map(Number),
            purchaseHistory: purchases.slice(0, 5), // Include recent history for UI
        });
    } catch (err) {
        console.error('getRecommendations error:', err);
        res.status(500).json({ error: 'Failed to generate recommendations', message: err.message });
    }
}

module.exports = { getRecommendations };
