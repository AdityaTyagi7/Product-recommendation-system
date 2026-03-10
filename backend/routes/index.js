const express = require('express');
const router = express.Router();

const { createUser, getUsers, getUserById, loginUser } = require('../controllers/userController');
const { getProducts, getProductById, getPopularProducts, addProduct } = require('../controllers/productController');
const { addPurchase, getPurchaseHistory } = require('../controllers/purchaseController');
const { getRecommendations } = require('../controllers/recommendationController');
const { generateEmbeddings } = require('../controllers/embeddingController');

// ── User Routes ──────────────────────────────────────────────────────────────
router.post('/users', createUser);
router.get('/users', getUsers);
router.get('/users/:id', getUserById);
router.post('/login', loginUser);

// ── Product Routes ───────────────────────────────────────────────────────────
router.post('/products', addProduct);
router.get('/products', getProducts);
router.get('/products/popular', getPopularProducts);
router.get('/products/:id', getProductById);

// ── Purchase Routes ──────────────────────────────────────────────────────────
router.post('/purchase', addPurchase);
router.get('/purchases/:userId', getPurchaseHistory);

// ── Recommendation Routes ────────────────────────────────────────────────────
router.get('/recommendations/:userId', getRecommendations);

// ── Embedding Routes ─────────────────────────────────────────────────────────
router.post('/generate-embeddings', generateEmbeddings);

module.exports = router;
