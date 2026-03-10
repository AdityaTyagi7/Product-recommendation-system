import { useState, useEffect, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import { getProducts, addPurchase } from '../services/api';
import ProductCard from '../components/ProductCard';
import ProductDetailsModal from '../components/ProductDetailsModal';
import { Search } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProductCatalog() {
    const { activeUserId, purchasedIds } = useOutletContext();
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedCat, setSelectedCat] = useState('all');
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
    const [localPurchased, setLocalPurchased] = useState(new Set());
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [purchasingModal, setPurchasingModal] = useState(false);

    useEffect(() => {
        const t = setTimeout(() => setDebouncedSearch(search), 400);
        return () => clearTimeout(t);
    }, [search]);

    const load = useCallback(async (page = 1) => {
        setLoading(true); setError(null);
        try {
            const params = { page, limit: 12, category: selectedCat === 'all' ? undefined : selectedCat, search: debouncedSearch || undefined };
            const res = await getProducts(params);
            setProducts(res.data.products || []);
            setCategories(res.data.categories || []);
            setPagination(res.data.pagination || { page: 1, totalPages: 1, total: 0 });
        } catch { setError('Failed to load products'); }
        finally { setLoading(false); }
    }, [selectedCat, debouncedSearch]);

    useEffect(() => { load(1); }, [selectedCat, debouncedSearch]);

    const allPurchased = new Set([...(purchasedIds || []), ...localPurchased].map(Number));

    const handleModalPurchase = async (product) => {
        if (!activeUserId) {
            toast.error('Select a user first!');
            return;
        }
        setPurchasingModal(true);
        try {
            await addPurchase({ userId: activeUserId, productId: product.id });
            toast.success(`Purchased "${product.title.slice(0, 30)}..."`);
            setLocalPurchased(prev => new Set([...prev, product.id]));
        } catch (err) {
            const msg = err.response?.data?.error || 'Purchase failed';
            toast.error(msg);
        } finally {
            setPurchasingModal(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-16 page-enter">
            <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
                <div>
                    <h1 className="page-header mb-2">Product Catalog</h1>
                    <p className="text-slate-500">
                        <span className="text-[#00ADB5] font-semibold tabular-nums">{pagination.total}</span> products available
                    </p>
                </div>
            </div>

            <div className="glass-card p-4 mb-8 bg-white/70">
                <div className="flex flex-wrap items-center gap-3">
                    <div className="relative flex-shrink-0">
                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                        <input
                            className="input-field text-sm py-2.5 pl-9 max-w-xs bg-white"
                            placeholder="Search products..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={() => setSelectedCat('all')}
                            className={`badge cursor-pointer transition-all duration-300 ${selectedCat === 'all'
                                ? 'bg-[#00ADB5] text-white shadow-md shadow-[#00ADB5]/20 scale-105'
                                : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200 hover:text-slate-900'
                                }`}
                        >
                            All
                        </button>
                        {categories.map(cat => (
                            <button
                                key={cat}
                                onClick={() => setSelectedCat(cat)}
                                className={`badge cursor-pointer transition-all duration-300 ${selectedCat === cat
                                    ? 'bg-[#00ADB5] text-white shadow-md shadow-[#00ADB5]/20 scale-105'
                                    : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200 hover:text-slate-900'
                                    }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {error && (
                <div className="glass-card p-4 mb-6 text-red-400 text-center animate-fade-in"
                    style={{ borderColor: 'rgba(239,68,68,0.2)' }}>{error}</div>
            )}

            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {[...Array(8)].map((_, i) => (
                        <div key={i} className="glass-card overflow-hidden opacity-0 animate-fade-in"
                            style={{ animationDelay: `${i * 60}ms`, animationFillMode: 'forwards' }}>
                            <div className="h-48 shimmer" />
                            <div className="p-5 space-y-3">
                                <div className="h-3 shimmer rounded-full w-1/3" />
                                <div className="h-4 shimmer rounded-lg" />
                                <div className="h-3 shimmer rounded-lg w-2/3" />
                                <div className="h-10 shimmer rounded-xl mt-3" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : products.length === 0 ? (
                <div className="glass-card p-14 text-center animate-fade-in shadow-sm bg-white/70">
                    <Search size={40} className="text-slate-300 mx-auto mb-4" />
                    <p className="text-slate-800 font-semibold mb-2">No products found.</p>
                    <p className="text-slate-500 text-sm mb-4">Try a different search or category.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {products.map((p, i) => (
                        <div key={p.id} style={{ animationDelay: `${i * 60}ms` }}>
                            <ProductCard
                                product={p}
                                activeUserId={activeUserId}
                                isPurchased={allPurchased.has(p.id)}
                                onPurchased={id => setLocalPurchased(prev => new Set([...prev, id]))}
                                onClick={(prod) => setSelectedProduct(prod)}
                            />
                        </div>
                    ))}
                </div>
            )}

            {pagination.totalPages > 1 && (
                <div className="flex justify-center items-center gap-3 mt-12 mb-8">
                    <button onClick={() => load(pagination.page - 1)} disabled={pagination.page <= 1} className="btn-secondary bg-white text-sm px-5 py-2.5">← Prev</button>
                    <span className="text-slate-500 text-sm tabular-nums">
                        Page <span className="text-[#222831] font-semibold">{pagination.page}</span> of <span className="text-[#222831] font-semibold">{pagination.totalPages}</span>
                    </span>
                    <button onClick={() => load(pagination.page + 1)} disabled={pagination.page >= pagination.totalPages} className="btn-secondary bg-white text-sm px-5 py-2.5">Next →</button>
                </div>
            )}

            <ProductDetailsModal
                product={selectedProduct}
                isOpen={!!selectedProduct}
                onClose={() => setSelectedProduct(null)}
                isPurchased={selectedProduct ? allPurchased.has(selectedProduct.id) : false}
                purchasing={purchasingModal}
                activeUserId={activeUserId}
                onPurchase={handleModalPurchase}
            />

        </div>
    );
}
