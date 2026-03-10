const { Pinecone } = require('@pinecone-database/pinecone');
require('dotenv').config();

let pineconeIndex = null;

/**
 * Get or initialize the Pinecone index
 */
async function getIndex() {
    if (pineconeIndex) return pineconeIndex;

    const pc = new Pinecone({
        apiKey: process.env.PINECONE_API_KEY,
    });

    const indexName = process.env.PINECONE_INDEX_NAME || 'product-recommendations';

    // Check if index exists, create if not
    const list = await pc.listIndexes();
    if (!list.indexes || !list.indexes.some(idx => idx.name === indexName)) {
        console.log(`🌲 Pinecone index "${indexName}" not found. Creating it... (this takes ~1 min)`);
        await pc.createIndex({
            name: indexName,
            dimension: 3072, // Gemini gemini-embedding-001 dimension
            metric: 'cosine',
            spec: {
                serverless: {
                    cloud: 'aws',
                    region: 'us-east-1',
                },
            },
        });
        // Wait for index to be ready
        await new Promise(resolve => setTimeout(resolve, 10000));
    }

    pineconeIndex = pc.index(indexName);
    console.log('✅ Pinecone connected to index:', indexName);
    return pineconeIndex;
}

/**
 * Upsert a product embedding into Pinecone
 * @param {string} productId
 * @param {number[]} vector
 * @param {object} metadata
 */
async function upsertEmbedding(productId, vector, metadata) {
    const index = await getIndex();
    await index.upsert([
        {
            id: String(productId),
            values: vector,
            metadata: {
                title: metadata.title || '',
                category: metadata.category || '',
                price: parseFloat(metadata.price) || 0,
                productId: parseInt(productId),
            },
        },
    ]);
}

/**
 * Batch upsert multiple product embeddings
 * @param {Array<{id, values, metadata}>} vectors
 */
async function upsertBatch(vectors) {
    const index = await getIndex();
    // Pinecone recommends batches of 100
    const batchSize = 100;
    for (let i = 0; i < vectors.length; i += batchSize) {
        const batch = vectors.slice(i, i + batchSize);
        await index.upsert(batch);
    }
}

/**
 * Query for the most similar product vectors
 * @param {number[]} vector - query vector
 * @param {number} topK - number of results to return
 * @param {string} [filterCategory] - optional category filter
 * @returns {Array<{productId: string, score: number, metadata: object}>}
 */
async function querySimilar(vector, topK = 15, filterCategory = null) {
    const index = await getIndex();
    const queryOptions = {
        vector,
        topK,
        includeMetadata: true,
    };

    if (filterCategory) {
        queryOptions.filter = { category: { $eq: filterCategory } };
    }

    const response = await index.query(queryOptions);
    return (response.matches || []).map(match => ({
        productId: match.id,
        score: match.score,
        metadata: match.metadata,
    }));
}

/**
 * Fetch a single vector by product ID
 * @param {string} productId
 * @returns {number[]|null}
 */
async function getEmbeddingById(productId) {
    const index = await getIndex();
    const response = await index.fetch([String(productId)]);
    const record = response.records && response.records[String(productId)];
    return record ? record.values : null;
}

/**
 * Delete a vector by product ID
 * @param {string} productId
 */
async function deleteEmbedding(productId) {
    const index = await getIndex();
    await index.deleteOne(String(productId));
}

module.exports = {
    getIndex,
    upsertEmbedding,
    upsertBatch,
    querySimilar,
    getEmbeddingById,
    deleteEmbedding,
};
