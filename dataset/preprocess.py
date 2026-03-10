#!/usr/bin/env python3
"""
Amazon Product Reviews Dataset Preprocessing Pipeline
============================================================
Downloads/reads the Amazon Reviews dataset CSV and:
1. Extracts product metadata
2. Cleans product descriptions  
3. Stores products in MySQL
4. Triggers embedding generation via the backend API

Expected input file: dataset/amazon_products.csv
Required CSV columns: asin, title, description (or 'about_product'), 
                      category (or 'main_category'), price, imgUrl (or 'img_link')

Usage:
    python dataset/preprocess.py --limit 500

Install deps:
    pip install -r dataset/requirements.txt
"""

import argparse
import csv
import re
import os
import sys
import json
import requests
import mysql.connector
from pathlib import Path

# ── Config (reads from .env or environment) ──────────────────────────────────

def get_env(key, default=''):
    """Read from environment or from backend/.env file."""
    if key in os.environ:
        return os.environ[key]
    env_path = Path(__file__).parent.parent / 'backend' / '.env'
    if env_path.exists():
        with open(env_path) as f:
            for line in f:
                line = line.strip()
                if line.startswith(f'{key}='):
                    return line.split('=', 1)[1].strip().strip('"').strip("'")
    return default


DB_CONFIG = {
    'host':     get_env('DB_HOST', 'localhost'),
    'user':     get_env('DB_USER', 'root'),
    'password': get_env('DB_PASSWORD', ''),
    'database': get_env('DB_NAME', 'genai_recommendations'),
}
BACKEND_URL = get_env('BACKEND_URL', 'http://localhost:5000')


# ── Text cleaning ────────────────────────────────────────────────────────────

def clean_text(text):
    """Remove HTML tags, excessive whitespace, and special chars."""
    if not text or not isinstance(text, str):
        return ''
    text = re.sub(r'<[^>]+>', ' ', text)           # strip HTML
    text = re.sub(r'[^\w\s.,!?$%-]', ' ', text)    # keep safe chars
    text = re.sub(r'\s+', ' ', text).strip()        # collapse whitespace
    return text[:2000]  # truncate to 2000 chars


def parse_price(price_str):
    """Extract numeric price from string like '$24.99' or '24,99'."""
    if not price_str:
        return 0.0
    try:
        cleaned = re.sub(r'[^0-9.]', '', str(price_str).replace(',', '.'))
        return round(float(cleaned), 2) if cleaned else 0.0
    except (ValueError, TypeError):
        return 0.0


def normalize_category(cat):
    """Map Amazon category names to simpler labels."""
    if not cat:
        return 'General'
    mappings = {
        'electronics': 'Electronics',
        'computers': 'Electronics',
        'camera': 'Electronics',
        'sports': 'Sports & Outdoors',
        'outdoor': 'Sports & Outdoors',
        'fitness': 'Sports & Outdoors',
        'home': 'Home & Kitchen',
        'kitchen': 'Home & Kitchen',
        'garden': 'Home & Kitchen',
        'book': 'Books',
        'toy': 'Toys & Games',
        'game': 'Toys & Games',
        'clothing': 'Clothing',
        'fashion': 'Clothing',
        'beauty': 'Beauty & Personal Care',
        'health': 'Health & Personal Care',
    }
    cat_lower = cat.lower()
    for key, value in mappings.items():
        if key in cat_lower:
            return value
    return cat.strip()[:100]


# ── Database ────────────────────────────────────────────────────────────────

def get_db_connection():
    return mysql.connector.connect(**DB_CONFIG)


def insert_products(products, conn):
    """Batch-insert products into MySQL, skipping duplicates."""
    cursor = conn.cursor()
    inserted = 0
    skipped = 0
    for p in products:
        try:
            cursor.execute(
                """INSERT IGNORE INTO products (product_id, title, description, category, price, image_url)
                   VALUES (%s, %s, %s, %s, %s, %s)""",
                (p['product_id'], p['title'], p['description'], p['category'], p['price'], p['image_url'])
            )
            if cursor.rowcount > 0:
                inserted += 1
            else:
                skipped += 1
        except mysql.connector.Error as e:
            print(f"  ⚠️  Insert error for {p['product_id']}: {e}")
            skipped += 1
    conn.commit()
    cursor.close()
    return inserted, skipped


# ── CSV Processing ───────────────────────────────────────────────────────────

COLUMN_ALIASES = {
    'product_id': ['asin', 'product_id', 'id', 'uniq_id'],
    'title':      ['product_name', 'title', 'name'],
    'description':['about_product', 'description', 'product_description', 'technical_details'],
    'category':   ['main_category', 'category', 'product_category'],
    'price':      ['discounted_price', 'selling_price', 'actual_price', 'price'],
    'image_url':  ['img_link', 'image', 'image_url', 'imgUrl'],
}


def get_col(row, aliases):
    """Get the first matching column value from a row dict."""
    for alias in aliases:
        if alias in row and row[alias]:
            return str(row[alias]).strip()
    return ''


def load_csv(filepath, limit):
    """Load and parse the Amazon Reviews CSV."""
    products = []
    seen_ids = set()

    with open(filepath, encoding='utf-8', errors='replace') as f:
        reader = csv.DictReader(f)
        print(f"CSV columns: {reader.fieldnames}")

        for i, row in enumerate(reader):
            if len(products) >= limit:
                break

            product_id = get_col(row, COLUMN_ALIASES['product_id']) or f'P{i+1:05d}'
            title = clean_text(get_col(row, COLUMN_ALIASES['title']))
            if not title or len(title) < 5:
                continue

            if product_id in seen_ids:
                continue
            seen_ids.add(product_id)

            products.append({
                'product_id':  product_id[:100],
                'title':       title[:500],
                'description': clean_text(get_col(row, COLUMN_ALIASES['description'])),
                'category':    normalize_category(get_col(row, COLUMN_ALIASES['category'])),
                'price':       parse_price(get_col(row, COLUMN_ALIASES['price'])),
                'image_url':   get_col(row, COLUMN_ALIASES['image_url'])[:500],
            })

            if (i + 1) % 100 == 0:
                print(f"  Processed {i+1} rows, collected {len(products)} valid products...")

    return products


# ── Main ────────────────────────────────────────────────────────────────────

def main():
    parser = argparse.ArgumentParser(description='Preprocess Amazon Reviews dataset for GenAI Recommendation Engine')
    parser.add_argument('--file',   default='dataset/amazon_products.csv', help='Path to CSV file')
    parser.add_argument('--limit',  type=int, default=500,                 help='Max products to import')
    parser.add_argument('--skip-embeddings', action='store_true',          help='Skip generateEmbeddings API call')
    args = parser.parse_args()

    csv_path = Path(args.file)
    if not csv_path.exists():
        print(f"❌ CSV file not found: {csv_path}")
        print("   Download the Amazon Reviews dataset from Kaggle:")
        print("   https://www.kaggle.com/datasets/karkavelrajaj/amazon-sales-dataset")
        print("   Place it at: dataset/amazon_products.csv")
        sys.exit(1)

    print(f"\n🔍 Loading CSV from: {csv_path}")
    print(f"   Limit: {args.limit} products\n")

    # Step 1: Parse CSV
    products = load_csv(csv_path, args.limit)
    print(f"\n✅ Parsed {len(products)} valid products from CSV")

    # Step 2: Insert into MySQL
    print(f"\n💾 Connecting to MySQL ({DB_CONFIG['host']}/{DB_CONFIG['database']})...")
    try:
        conn = get_db_connection()
        inserted, skipped = insert_products(products, conn)
        conn.close()
        print(f"   ✅ Inserted: {inserted} | Skipped (duplicates): {skipped}")
    except mysql.connector.Error as e:
        print(f"   ❌ MySQL error: {e}")
        sys.exit(1)

    if inserted == 0:
        print("\n⚠️  No new products were inserted. They may already be in the database.")

    # Step 3: Generate embeddings
    if not args.skip_embeddings and inserted > 0:
        print(f"\n🧠 Triggering embedding generation via backend API...")
        print(f"   POST {BACKEND_URL}/generate-embeddings")
        try:
            resp = requests.post(f'{BACKEND_URL}/generate-embeddings', json={}, timeout=300)
            if resp.ok:
                data = resp.json()
                print(f"   ✅ {data.get('message', 'Embeddings generated')}")
            else:
                print(f"   ⚠️  Backend returned {resp.status_code}: {resp.text[:200]}")
                print("   You can trigger embeddings manually: POST /generate-embeddings")
        except requests.exceptions.ConnectionError:
            print(f"   ⚠️  Backend not reachable at {BACKEND_URL}")
            print("   Start the backend first, then run: POST /generate-embeddings")
    elif args.skip_embeddings:
        print("\n⏭️  Skipped embedding generation (--skip-embeddings flag)")

    print("\n🎉 Preprocessing complete!")
    print(f"   Products in DB: {len(products)}")
    print(f"\nNext: Start the backend server and visit http://localhost:5173")


if __name__ == '__main__':
    main()
