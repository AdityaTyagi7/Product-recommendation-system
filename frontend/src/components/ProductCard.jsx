import { useState } from 'react';
import { addPurchase } from '../services/api';
import toast from 'react-hot-toast';
import { Package, Check, Loader2 } from 'lucide-react';

const CATEGORY_COLORS = {
    'Electronics': 'badge-blue',
    'Sports & Outdoors': 'badge-green',
    'Home & Kitchen': 'badge-purple',
    'Books': 'badge-amber',
    'Toys & Games': 'badge-green',
};

export default function ProductCard({ product, activeUserId, onPurchased, isPurchased = false, onClick }) {
    const [purchasing, setPurchasing] = useState(false);
    const [imageLoaded, setImageLoaded] = useState(false);

    const handlePurchase = async () => {
        if (!activeUserId) {
            toast.error('Select a user first!');
            return;
        }
        setPurchasing(true);
        try {
            await addPurchase({ userId: activeUserId, productId: product.id });
            toast.success(`Purchased "${product.title.slice(0, 30)}..."`);
            onPurchased && onPurchased(product.id);
        } catch (err) {
            const msg = err.response?.data?.error || 'Purchase failed';
            toast.error(msg);
        } finally {
            setPurchasing(false);
        }
    };

    const badgeClass = CATEGORY_COLORS[product.category] || 'badge-blue';

    return (
        <div
            onClick={() => onClick && onClick(product)}
            className="glass-card-hover flex flex-col overflow-hidden group opacity-0 animate-fade-in-up cursor-pointer bg-white"
            style={{ animationFillMode: 'forwards' }}>
            <div className="relative h-48 overflow-hidden bg-white border-b border-slate-100 flex items-center justify-center p-4">
                {product.image_url ? (
                    <>
                        {!imageLoaded && <div className="absolute inset-0 shimmer" />}
                        <img
                            src={product.image_url}
                            alt={product.title}
                            className={`w-full h-full object-contain mix-blend-multiply transition-all duration-700 ease-out-expo group-hover:scale-105 ${imageLoaded ? 'opacity-90 group-hover:opacity-100' : 'opacity-0'
                                }`}
                            onLoad={() => setImageLoaded(true)}
                            onError={e => { e.target.style.display = 'none'; }}
                        />
                    </>
                ) : (
                    <div className="w-full h-full flex items-center justify-center opacity-30">
                        <Package size={48} className="text-slate-400" />
                    </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                {isPurchased && (
                    <div className="absolute top-3 right-3 badge bg-emerald-500/80 text-[#222831] border-0 shadow-lg shadow-emerald-500/20 backdrop-blur-sm flex items-center gap-1">
                        <Check size={12} /> Purchased
                    </div>
                )}
            </div>

            <div className="p-5 flex flex-col flex-1">
                <div className="flex items-start justify-between gap-2 mb-3">
                    <span className={badgeClass}>{product.category}</span>
                    <span className="text-[#00ADB5] font-bold text-lg tabular-nums">${parseFloat(product.price).toFixed(2)}</span>
                </div>

                <h3 className="text-[#222831] font-semibold text-base leading-snug mb-2 line-clamp-2 flex-1 group-hover:text-[#00ADB5] transition-colors duration-300">
                    {product.title}
                </h3>

                {product.description && (
                    <p className="text-slate-500 text-xs line-clamp-2 mb-4 leading-relaxed">
                        {product.description}
                    </p>
                )}

                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        handlePurchase();
                    }}
                    disabled={purchasing || isPurchased || !activeUserId}
                    className={`mt-auto w-full py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 active:scale-95 ${isPurchased
                        ? 'bg-emerald-50 text-emerald-600 border border-emerald-200 cursor-default hover:bg-emerald-50'
                        : 'btn-primary text-center'
                        }`}
                >
                    {purchasing ? (
                        <span className="flex items-center justify-center gap-2">
                            <Loader2 size={14} className="animate-spin" />
                            Adding...
                        </span>
                    ) : isPurchased ? (
                        <span className="flex items-center justify-center gap-1.5">
                            <Check size={14} /> Already Purchased
                        </span>
                    ) : 'Add to Purchase History'}
                </button>
            </div>
        </div>
    );
}
