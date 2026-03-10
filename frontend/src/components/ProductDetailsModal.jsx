import { motion, AnimatePresence } from 'framer-motion';
import { Package, X, Check, Loader2, ShoppingCart, Tag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

const CATEGORY_COLORS = {
    'Electronics': 'badge-blue',
    'Sports & Outdoors': 'badge-green',
    'Home & Kitchen': 'badge-purple',
    'Books': 'badge-amber',
    'Toys & Games': 'badge-green',
};

export default function ProductDetailsModal({
    product,
    isOpen,
    onClose,
    onPurchase,
    isPurchased,
    purchasing,
    activeUserId
}) {
    const [cachedProduct, setCachedProduct] = useState(product);

    useEffect(() => {
        if (product) setCachedProduct(product);
    }, [product]);

    // Prevent scrolling behind modal
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    const displayProduct = product || cachedProduct;

    if (!displayProduct) return null;

    const badgeClass = CATEGORY_COLORS[displayProduct.category] || 'badge-blue';

    const modalContent = (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6" style={{ perspective: '1000px' }}>

                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                    />

                    {/* Modal Content */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20, rotateX: 5 }}
                        animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20, rotateX: -5 }}
                        transition={{
                            type: 'spring',
                            damping: 25,
                            stiffness: 300,
                            mass: 0.8
                        }}
                        className="relative w-full max-w-4xl max-h-[90vh] md:overflow-hidden overflow-y-auto glass-card bg-white rounded-2xl shadow-2xl flex flex-col md:flex-row"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Image Section */}
                        <div className="md:w-5/12 relative min-h-[300px] md:min-h-0 md:max-h-[90vh] flex-shrink-0 bg-white flex items-center justify-center overflow-hidden rounded-t-2xl md:rounded-l-2xl md:rounded-tr-none border-b md:border-b-0 md:border-r border-slate-100 p-8">
                            {displayProduct.image_url ? (
                                <img
                                    src={displayProduct.image_url}
                                    alt={displayProduct.title}
                                    className="w-full h-full object-contain mix-blend-multiply drop-shadow-sm"
                                    onError={(e) => {
                                        e.target.style.display = 'none';
                                        e.target.parentElement.classList.add('flex', 'items-center', 'justify-center');
                                        e.target.parentElement.innerHTML = '<div class="text-slate-400 flex flex-col items-center gap-2"><svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-package"><line x1="16.5" x2="7.5" y1="9.4" y2="4.21"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.29 7 12 12 20.71 7"/><polyline points="12 22 12 12"/></svg><span>Image Not Available</span></div>';
                                    }}
                                />
                            ) : (
                                <Package size={64} className="text-slate-300 opacity-50" />
                            )}

                            {isPurchased && (
                                <div className="absolute top-4 left-4 badge bg-emerald-500/90 text-white border-0 shadow-lg shadow-emerald-500/30 backdrop-blur-md flex items-center gap-1.5 px-3 py-1.5 text-sm z-10">
                                    <Check size={14} /> Purchased
                                </div>
                            )}
                        </div>

                        {/* Details Section */}
                        <div className="relative md:w-7/12 flex flex-col md:max-h-[90vh] bg-slate-50/40">
                            {/* Close Button */}
                            <button
                                onClick={onClose}
                                className="absolute top-4 right-4 z-20 w-8 h-8 flex items-center justify-center rounded-full bg-slate-200/50 hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition-colors"
                            >
                                <X size={18} />
                            </button>

                            {/* Scrollable Content */}
                            <div className="p-6 pt-12 md:p-8 flex-1 overflow-y-auto">
                                <div className="flex flex-wrap items-center justify-between gap-3 mb-6 md:pr-8">
                                    <span className={`${badgeClass} px-3 py-1 flex items-center gap-1.5`}>
                                        <Tag size={12} /> {displayProduct.category}
                                    </span>
                                    <span className="text-[#00ADB5] font-bold text-3xl tabular-nums">
                                        ${parseFloat(displayProduct.price).toFixed(2)}
                                    </span>
                                </div>

                                <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 mb-6 leading-snug pr-4">
                                    {displayProduct.title}
                                </h2>

                                <div className="prose prose-sm sm:prose-base prose-slate max-w-none text-slate-600 mb-2">
                                    <p className="whitespace-pre-wrap leading-relaxed">
                                        {displayProduct.description || "No description available for this product."}
                                    </p>
                                </div>
                            </div>

                            {/* Sticky Footer */}
                            <div className="p-6 pt-0 md:p-8 md:pt-0 mt-auto flex-shrink-0 bg-transparent">
                                <div className="pt-6 border-t border-slate-200">
                                    <button
                                        onClick={() => onPurchase(displayProduct)}
                                        disabled={purchasing || isPurchased || !activeUserId}
                                        className={`w-full py-4 rounded-xl text-base font-semibold transition-all duration-300 active:scale-[0.98] flex items-center justify-center gap-2 ${isPurchased
                                            ? 'bg-emerald-50 text-emerald-600 border border-emerald-200 cursor-default hover:bg-emerald-50'
                                            : !activeUserId
                                                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                                : 'btn-primary shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40'
                                            }`}
                                    >
                                        {purchasing ? (
                                            <>
                                                <Loader2 size={18} className="animate-spin" />
                                                Adding to History...
                                            </>
                                        ) : isPurchased ? (
                                            <>
                                                <Check size={18} />
                                                Already in Purchase History
                                            </>
                                        ) : (
                                            <>
                                                <ShoppingCart size={18} />
                                                Simulate Purchase
                                            </>
                                        )}
                                    </button>

                                    {!activeUserId && (
                                        <p className="text-center text-xs text-amber-600 mt-3 font-medium bg-amber-50 py-2 rounded-lg border border-amber-100">
                                            Please select a user profile to simulate purchases.
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );

    return createPortal(modalContent, document.body);
}
