import axios from 'axios';

const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
    timeout: 30000,
    headers: { 'Content-Type': 'application/json' },
});

// ── Users ─────────────────────────────────────────────────────────────────
export const createUser = (data) => API.post('/users', data);
export const getUsers = () => API.get('/users');
export const getUserById = (id) => API.get(`/users/${id}`);
export const loginUser = (data) => API.post('/login', data);

// ── Products ──────────────────────────────────────────────────────────────
export const getProducts = (params) => API.get('/products', { params });
export const addProduct = (data) => API.post('/products', data);
export const getPopularProducts = (limit = 10) => API.get('/products/popular', { params: { limit } });
export const getProductById = (id) => API.get(`/products/${id}`);

// ── Purchases ─────────────────────────────────────────────────────────────
export const addPurchase = (data) => API.post('/purchase', data);
export const getPurchaseHistory = (userId) => API.get(`/purchases/${userId}`);

// ── Recommendations ───────────────────────────────────────────────────────
export const getRecommendations = (userId, params) =>
    API.get(`/recommendations/${userId}`, { params });

// ── Embeddings ────────────────────────────────────────────────────────────
export const generateEmbeddings = (data = {}) => API.post('/generate-embeddings', data);

export default API;
