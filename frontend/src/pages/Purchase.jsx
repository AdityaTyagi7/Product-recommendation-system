import { useState, useEffect, useRef } from 'react';
import { useOutletContext } from 'react-router-dom';
import { getProducts, addPurchase, getPurchaseHistory } from '../services/api';
import toast from 'react-hot-toast';
import { ShoppingCart, User, ShoppingBag, Check, Loader2, ChevronDown } from 'lucide-react';

export default function Purchase() {
    const { activeUserId, activeUser } = useOutletContext();
    const [products, setProducts] = useState([]);
    const [purchased, setPurchased] = useState(new Set());
    const [loading, setLoading] = useState(true);
    const [selectedProduct, setSelectedProduct] = useState('');
    const [buying, setBuying] = useState(false);
    const [search, setSearch] = useState('');
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);

    // Close dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const [prodRes, histRes] = await Promise.all([
                    getProducts({ limit: 100 }),
                    activeUserId ? getPurchaseHistory(activeUserId) : Promise.resolve({ data: { purchaseHistory: [] } }),
                ]);
                setProducts(prodRes.data.products || []);
                const ids = new Set((histRes.data.purchaseHistory || []).map(p => p.product_id));
                setPurchased(ids);
            } finally { setLoading(false); }
        };
        load();
    }, [activeUserId]);

    const handlePurchase = async (e) => {
        e.preventDefault();
        if (!selectedProduct) return toast.error('Select a product');
        if (!activeUserId) return toast.error('Select a user first');
        setBuying(true);
        try {
            const prod = products.find(p => p.id === parseInt(selectedProduct));
            await addPurchase({ userId: activeUserId, productId: parseInt(selectedProduct) });
            toast.success(`Purchased "${prod?.title?.slice(0, 35)}..."`);
            setPurchased(prev => new Set([...prev, parseInt(selectedProduct)]));
            setSelectedProduct('');
        } catch (err) {
            toast.error(err.response?.data?.error || 'Purchase failed');
        } finally { setBuying(false); }
    };

    const filtered = products.filter(p =>
        p.title.toLowerCase().includes(search.toLowerCase()) ||
        (p.category || '').toLowerCase().includes(search.toLowerCase())
    );

    const availableProducts = filtered.filter(p => !purchased.has(p.id));

    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-24 pb-16 page-enter">
            <h1 className="page-header mb-2">Purchase Simulator</h1>
            <p className="text-slate-500 mb-8">
                Simulate product purchases to build your profile and get personalized recommendations.
            </p>

            <div className="glass-card p-6 mb-8 relative"
                style={{
                    background: 'linear-gradient(145deg, rgba(238, 238, 238, 0.8) 0%, rgba(255, 255, 255, 0.5) 100%)',
                    border: '1px solid rgba(0, 173, 181, 0.1)',
                }}>
                <h2 className="section-title mb-5 flex items-center gap-2">
                    <ShoppingCart size={20} className="text-[#00ADB5]" /> Add a Purchase
                </h2>
                {!activeUserId ? (
                    <div className="text-center py-6">
                        <User size={36} className="text-slate-300 mx-auto mb-3" />
                        <p className="text-slate-500">Select a user from the sidebar first.</p>
                    </div>
                ) : (
                    <form onSubmit={handlePurchase} className="space-y-4">
                        <div>
                            <label className="text-[#222831] text-sm mb-2 block font-medium">Active User</label>
                            <div className="input-field flex items-center gap-2.5 text-sm py-2.5 cursor-default">
                                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#00ADB5]/20 to-[#00ADB5]/20 flex items-center justify-center border border-black/[0.06]">
                                    <User size={12} className="text-[#00ADB5]" />
                                </div>
                                <span className="text-[#222831] font-medium">{activeUser?.name} ({activeUser?.email})</span>
                            </div>
                        </div>

                        <div>
                            <label className="text-[#222831] text-sm mb-2 block font-medium">Search Products</label>
                            <input className="input-field text-sm" placeholder="Filter by name or category..." value={search} onChange={e => setSearch(e.target.value)} />
                        </div>

                        <div ref={dropdownRef} className="relative">
                            <label className="text-[#222831] text-sm mb-2 block font-medium">
                                Select Product <span className="text-slate-600">({availableProducts.length} available)</span>
                            </label>
                            {loading ? (
                                <div className="h-12 shimmer rounded-xl" />
                            ) : (
                                <>
                                    <button
                                        type="button"
                                        onClick={() => setDropdownOpen(v => !v)}
                                        className="select-field text-sm w-full flex items-center justify-between gap-2 text-left"
                                    >
                                        <span className={selectedProduct ? 'text-[#222831] truncate' : 'text-slate-500 truncate'}>
                                            {selectedProduct
                                                ? (() => {
                                                    const p = products.find(pr => pr.id === parseInt(selectedProduct));
                                                    return p ? `[${p.category}] ${p.title} — $${parseFloat(p.price).toFixed(2)}` : '-- Choose a product --';
                                                })()
                                                : '-- Choose a product --'}
                                        </span>
                                        <ChevronDown size={16} className={`text-slate-400 flex-shrink-0 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
                                    </button>

                                    {dropdownOpen && (
                                        <div className="absolute z-50 mt-2 w-full rounded-xl overflow-hidden"
                                            style={{
                                                background: 'rgba(255, 255, 255, 0.98)',
                                                border: '1px solid rgba(0, 0, 0, 0.08)',
                                                backdropFilter: 'blur(24px)',
                                                boxShadow: '0 16px 48px rgba(0,0,0,0.1), 0 0 0 1px rgba(0,0,0,0.02)',
                                            }}>
                                            <div className="max-h-96 overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
                                                {availableProducts.length === 0 ? (
                                                    <div className="px-4 py-6 text-center text-slate-500 text-sm">No products available</div>
                                                ) : (
                                                    availableProducts.map(p => (
                                                        <button
                                                            key={p.id}
                                                            type="button"
                                                            onClick={() => {
                                                                setSelectedProduct(String(p.id));
                                                                setDropdownOpen(false);
                                                            }}
                                                            className={`w-full text-left px-4 py-3 flex items-center gap-3 transition-all duration-150 group ${String(p.id) === selectedProduct
                                                                ? 'bg-[#00ADB5]/15 border-l-2 border-blue-400'
                                                                : 'border-l-2 border-transparent hover:bg-black/[0.06]'
                                                                }`}
                                                            style={{ borderBottom: '1px solid rgba(238, 238, 238,0.04)' }}
                                                        >
                                                            {p.image_url ? (
                                                                <img src={p.image_url} alt="" className="w-8 h-8 rounded-lg object-cover flex-shrink-0" />
                                                            ) : (
                                                                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                                                                    style={{ background: 'rgba(0, 0, 0, 0.04)', border: '1px solid rgba(0, 0, 0, 0.06)' }}>
                                                                    <ShoppingBag size={14} className="text-slate-600" />
                                                                </div>
                                                            )}
                                                            <div className="min-w-0 flex-1">
                                                                <p className="text-[#222831] text-sm font-medium truncate group-hover:text-[#00ADB5] transition-colors duration-200">{p.title}</p>
                                                                <div className="flex items-center gap-2 mt-0.5">
                                                                    <span className="text-slate-500 text-xs">{p.category}</span>
                                                                    <span className="text-[#00ADB5]/80 text-xs font-semibold tabular-nums">${parseFloat(p.price).toFixed(2)}</span>
                                                                </div>
                                                            </div>
                                                            {String(p.id) === selectedProduct && (
                                                                <Check size={14} className="text-[#00ADB5] flex-shrink-0" />
                                                            )}
                                                        </button>
                                                    ))
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>

                        <button type="submit" disabled={buying || !selectedProduct} className="btn-primary w-full py-3 font-bold flex items-center justify-center gap-2">
                            {buying ? (
                                <>
                                    <Loader2 size={14} className="animate-spin" />
                                    Processing...
                                </>
                            ) : (
                                <>
                                    <ShoppingCart size={14} /> Confirm Purchase
                                </>
                            )}
                        </button>
                    </form>
                )}
            </div>

            <h2 className="section-title mb-4">Quick Purchase</h2>
            <p className="text-slate-600 text-sm mb-5">Click any product below to instantly add it to your purchase history.</p>
            {loading ? (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {[...Array(6)].map((_, i) => (
                        <div key={i} className="h-16 shimmer rounded-xl"
                            style={{ animationDelay: `${i * 60}ms` }} />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {products.slice(0, 12).map((p, idx) => {
                        const alreadyPurchased = purchased.has(p.id);
                        return (
                            <button
                                key={p.id}
                                disabled={alreadyPurchased || buying || !activeUserId}
                                onClick={async () => {
                                    if (alreadyPurchased || !activeUserId) return;
                                    setBuying(true);
                                    try {
                                        await addPurchase({ userId: activeUserId, productId: p.id });
                                        toast.success('Purchased!');
                                        setPurchased(prev => new Set([...prev, p.id]));
                                    } catch (err) {
                                        toast.error(err.response?.data?.error || 'Failed');
                                    } finally { setBuying(false); }
                                }}
                                className={`glass-card p-3.5 text-left group opacity-0 animate-fade-in-up ${alreadyPurchased
                                    ? 'opacity-40 cursor-default'
                                    : 'hover:border-blue-500/20 active:scale-[0.98]'
                                    }`}
                                style={{ animationDelay: `${idx * 50}ms`, animationFillMode: 'forwards' }}
                            >
                                <div className="flex items-center gap-3">
                                    <span className={`flex-shrink-0 transition-transform duration-300 ${!alreadyPurchased ? 'group-hover:scale-110' : ''}`}>
                                        {alreadyPurchased ? <Check size={16} className="text-emerald-400" /> : <ShoppingBag size={16} className="text-[#222831]" />}
                                    </span>
                                    <div className="min-w-0">
                                        <p className={`text-xs font-medium truncate transition-colors duration-300 ${alreadyPurchased ? 'text-slate-500' : 'text-[#222831] group-hover:text-[#00ADB5]'}`}>
                                            {p.title}
                                        </p>
                                        <p className="text-slate-500 text-xs tabular-nums">{p.category} · ${parseFloat(p.price).toFixed(2)}</p>
                                    </div>
                                </div>
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
