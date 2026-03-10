/**
 * Evaluation Metrics Service
 * Computes Precision@K and Recall@K for recommendation quality evaluation
 */

/**
 * Compute Precision@K
 * Fraction of recommended items in top-K that are relevant
 * @param {Array} recommended - list of recommended product IDs
 * @param {Array} relevant - list of truly relevant product IDs (ground truth)
 * @param {number} k
 * @returns {number} precision score between 0 and 1
 */
function precisionAtK(recommended, relevant, k = 5) {
    const topK = recommended.slice(0, k);
    const relevantSet = new Set(relevant.map(String));
    const hits = topK.filter(id => relevantSet.has(String(id))).length;
    return k > 0 ? hits / k : 0;
}

/**
 * Compute Recall@K
 * Fraction of all relevant items that appear in the top-K recommendations
 * @param {Array} recommended - list of recommended product IDs
 * @param {Array} relevant - list of truly relevant product IDs (ground truth)
 * @param {number} k
 * @returns {number} recall score between 0 and 1
 */
function recallAtK(recommended, relevant, k = 5) {
    if (!relevant || relevant.length === 0) return 0;
    const topK = recommended.slice(0, k);
    const relevantSet = new Set(relevant.map(String));
    const hits = topK.filter(id => relevantSet.has(String(id))).length;
    return hits / relevant.length;
}

/**
 * Compute both Precision@K and Recall@K
 * @param {Array} recommended
 * @param {Array} relevant
 * @param {number} k
 * @returns {{ precisionAtK: number, recallAtK: number, k: number }}
 */
function computeMetrics(recommended, relevant, k = 5) {
    return {
        precisionAtK: precisionAtK(recommended, relevant, k),
        recallAtK: recallAtK(recommended, relevant, k),
        k,
        recommendedCount: recommended.length,
        relevantCount: relevant.length,
    };
}

module.exports = { precisionAtK, recallAtK, computeMetrics };
