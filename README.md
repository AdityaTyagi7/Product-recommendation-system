# GenAI Product Recommendation Engine 🤖

A full-stack AI application that generates **personalized product recommendations** using vector embeddings + LLM reasoning.

**Stack:** React + Vite + TailwindCSS | Node.js + Express | MySQL | Pinecone | OpenAI GPT-4o-mini

---

## Architecture

```
User Purchase History
        ↓
Average Embedding Vector (OpenAI text-embedding-3-small)
        ↓
Similarity Search (Pinecone)
        ↓
Top 10 Candidates
        ↓
GPT-4o-mini Ranking + Personalized Explanations
        ↓
Top 5 Recommendations (with Precision@5 / Recall@5 metrics)
```

---

## Prerequisites

| Tool | Version |
|------|---------|
| Node.js | ≥ 18 |
| npm | ≥ 9 |
| MySQL | ≥ 8 |
| Python | ≥ 3.9 (optional, for Kaggle dataset) |

**API Keys required:**
- [OpenAI API Key](https://platform.openai.com/api-keys) — for embeddings + GPT
- [Pinecone API Key](https://app.pinecone.io) — free tier is sufficient (1 index, 1536 dimensions, cosine metric)

---

## Quick Start

### 1. Database Setup

```sql
mysql -u root -p < database/schema.sql
```

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MySQL credentials, OpenAI key, and Pinecone key
```

**`.env` file:**
```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=genai_recommendations
OPENAI_API_KEY=sk-...
PINECONE_API_KEY=your-pinecone-key
PINECONE_INDEX_NAME=product-recommendations
```

```bash
# Seed sample products (20 Amazon-style products)
node scripts/seedProducts.js

# Start backend
npm run dev
```

Backend runs at: `http://localhost:5000`

### 3. Generate Embeddings

```bash
curl -X POST http://localhost:5000/generate-embeddings
```

This vectorizes all product descriptions via OpenAI and stores them in Pinecone. **Do this once** (or whenever new products are added).

### 4. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: `http://localhost:5173`

---

## Using the App

1. **Create a user** — use the sidebar UserSelector → "+ New User"
2. **Browse products** — visit the Products page, optionally filter by category
3. **Add purchases** — use the Purchase page to simulate buying products
4. **Get recommendations** — visit the AI Picks page for personalized recommendations with GPT explanations

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/users` | Create a new user |
| `GET`  | `/users` | List all users |
| `GET`  | `/products` | Get products (supports `?category=&search=&page=&limit=`) |
| `GET`  | `/products/popular` | Get most-purchased products (cold-start fallback) |
| `POST` | `/purchase` | Add a purchase `{ userId, productId }` |
| `GET`  | `/purchases/:userId` | Get purchase history |
| `GET`  | `/recommendations/:userId` | Get AI recommendations (supports `?category=`) |
| `POST` | `/generate-embeddings` | Generate & store product embeddings in Pinecone |

---

## Dataset Pipeline (Optional — Amazon Reviews)

To use the real Amazon Reviews dataset from Kaggle:

1. Download from: [Amazon Sales Dataset](https://www.kaggle.com/datasets/karkavelrajaj/amazon-sales-dataset)
2. Place CSV at: `dataset/amazon_products.csv`
3. Install Python dependencies:
   ```bash
   pip install -r dataset/requirements.txt
   ```
4. Run preprocessing:
   ```bash
   python dataset/preprocess.py --limit 1000
   ```
   This inserts products into MySQL and auto-triggers embedding generation.

---

## Project Structure

```
GenAI app/
├── backend/
│   ├── config/
│   │   └── db.js               # MySQL pool
│   ├── controllers/
│   │   ├── userController.js
│   │   ├── productController.js
│   │   ├── purchaseController.js
│   │   ├── recommendationController.js  ← core AI engine
│   │   └── embeddingController.js
│   ├── routes/
│   │   └── index.js
│   ├── services/
│   │   ├── openaiService.js    # embeddings + GPT-4o-mini
│   │   ├── pineconeService.js  # vector DB operations
│   │   └── metricsService.js   # Precision@K / Recall@K
│   ├── scripts/
│   │   └── seedProducts.js     # 20 sample products
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProductCard.jsx
│   │   │   ├── RecommendationCard.jsx
│   │   │   ├── PurchaseHistory.jsx
│   │   │   ├── UserSelector.jsx
│   │   │   └── RecommendationList.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Recommendations.jsx
│   │   │   ├── ProductCatalog.jsx
│   │   │   └── Purchase.jsx
│   │   ├── services/
│   │   │   └── api.js          # Axios API client
│   │   ├── App.jsx
│   │   └── index.css           # Tailwind + design system
│   ├── tailwind.config.js
│   └── package.json
│
├── dataset/
│   ├── preprocess.py           # Amazon Reviews pipeline
│   └── requirements.txt
│
└── database/
    └── schema.sql              # MySQL schema
```

---

## Evaluation Metrics

The system computes **Precision@5** and **Recall@5** for each recommendation response:

- **Precision@5**: Fraction of top-5 recommendations that are "relevant" (from Pinecone candidates)
- **Recall@5**: Fraction of all relevant candidates that appear in the top-5 recommendations

These are displayed live in the Recommendations page UI.

---

## Cold Start Handling

If a user has **no purchase history**, the system automatically falls back to returning the **most popular products** (by purchase count across all users), with a friendly notice in the UI.

---

## Key Design Decisions

| Decision | Choice | Reason |
|----------|--------|--------|
| Backend language | Node.js | Native JSON, great OpenAI/Pinecone SDK support |
| Vector DB | Pinecone | Managed, production-ready, generous free tier |
| Embedding model | `text-embedding-3-small` | Cost-efficient, 1536 dims, great quality |
| LLM | `gpt-4o-mini` | Fast, cheap, structured JSON output |
| Similarity metric | Cosine | Best for semantic text embeddings |
| Batch size | 20 | OpenAI embedding API rate limit safety |

---

## License

MIT
