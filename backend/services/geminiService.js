const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

// Ensure backward compatibility with existing .env if they paste a Gemini key into OPENAI_API_KEY, 
// but prefer explicitly named GEMINI_API_KEY.
const apiKey = process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey);

// Using Google's embedding model
const EMBEDDING_MODEL = 'gemini-embedding-001';
// This model returns 3072 dimensions
const EMBEDDING_DIMENSION = 3072;

// Using Gemini 3.0 Flash for superior performance and availability
const LLM_MODEL = 'gemini-3-flash-preview';

/**
 * Generate an embedding vector for a given text
 * @param {string} text
 * @returns {number[]} 768-dim embedding vector
 */
async function getEmbedding(text) {
    if (!text || text.trim() === '') {
        throw new Error('Text cannot be empty for embedding generation');
    }

    try {
        const model = genAI.getGenerativeModel({ model: EMBEDDING_MODEL });
        const result = await model.embedContent(text.slice(0, 8000));
        return result.embedding.values;
    } catch (err) {
        throw new Error(`Gemini Embedding Error: ${err.message}`);
    }
}

/**
 * Generate multiple embeddings in batch
 * @param {string[]} texts
 * @returns {number[][]}
 */
async function getEmbeddingsBatch(texts) {
    const validTexts = texts.map(t => (t || '').slice(0, 8000));

    // Google's sdk doesn't natively expose a batch API like OpenAI's in the standard package,
    // so we map over them concurrently with a small delay/throttle if needed.
    const model = genAI.getGenerativeModel({ model: EMBEDDING_MODEL });
    const embeddings = [];

    for (const text of validTexts) {
        const result = await model.embedContent(text);
        embeddings.push(result.embedding.values);
    }

    return embeddings;
}

/**
 * Send purchased products and candidate products to Gemini for ranked recommendations
 * @param {Array} purchasedProducts - products the user has already bought
 * @param {Array} candidateProducts - similar products from vector search
 * @returns {{ recommendations: Array, explanation: string }}
 */
async function getLLMRecommendations(purchasedProducts, candidateProducts) {
    const purchasedList = purchasedProducts
        .map((p, i) => `${i + 1}. ${p.title} (${p.category}, $${p.price})`)
        .join('\n');

    const candidateList = candidateProducts
        .map((p, i) => `${i + 1}. [ID:${p.id}] ${p.title} (${p.category}, $${p.price}) - ${(p.description || '').slice(0, 100)}...`)
        .join('\n');

    const prompt = `You are a personalized product recommendation AI assistant.

A user has previously purchased these products:
${purchasedList}

Based on their purchase history, here are candidate products (from vector similarity search):
${candidateList}

Your task:
1. Select the TOP 5 most relevant products from the candidate list for this user.
2. For each recommended product, provide a concise, personalized explanation (1-2 sentences) of why it matches their interests.
3. Return ONLY valid JSON in this exact format (no markdown, no extra text):

{
  "recommendations": [
    {
      "rank": 1,
      "productId": <ID from candidate list as number>,
      "title": "<exact title>",
      "category": "<category>",
      "price": <price as number>,
      "explanation": "<personalized explanation>"
    }
  ],
  "overallSummary": "<1-2 sentence summary of the user's interests and recommendation strategy>"
}`;

    const model = genAI.getGenerativeModel({ model: LLM_MODEL });

    try {
        const result = await model.generateContent({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: {
                temperature: 0.7,
                responseMimeType: "application/json",
            }
        });

        const content = result.response.text();
        return JSON.parse(content);
    } catch (err) {
        throw new Error(`Gemini LLM Error: ${err.message}`);
    }
}

module.exports = { getEmbedding, getEmbeddingsBatch, getLLMRecommendations, EMBEDDING_DIMENSION };
