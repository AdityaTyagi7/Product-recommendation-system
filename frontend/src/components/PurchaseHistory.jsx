import { Package, ShoppingCart } from 'lucide-react';

export default function PurchaseHistory({ purchases, isLoading }) {
    if (isLoading) {
        return (
            <div className="space-y-3">
                {[1, 2, 3].map(i => (
                    <div key={i} className="glass-card p-4 flex items-center gap-4 opacity-0 animate-fade-in"
                        style={{ animationDelay: `${i * 80}ms`, animationFillMode: 'forwards' }}>
                        <div className="w-12 h-12 rounded-xl shimmer flex-shrink-0" />
                        <div className="flex-1 space-y-2">
                            <div className="h-4 shimmer rounded-lg w-3/4" />
                            <div className="h-3 shimmer rounded-lg w-1/2" />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (!purchases || purchases.length === 0) {
        return (
            <div className="glass-card p-10 text-center animate-fade-in shadow-sm">
                <ShoppingCart size={40} className="text-slate-300 mx-auto mb-3" />
                <p className="text-slate-800 font-semibold">No purchase history yet</p>
                <p className="text-slate-500 text-sm mt-1">Browse the Catalog to add products!</p>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            {purchases.map((item, idx) => (
                <div
                    key={item.purchase_id || idx}
                    className="glass-card p-4 flex items-center gap-4 opacity-0 animate-fade-in-up group cursor-default"
                    style={{ animationDelay: `${idx * 60}ms`, animationFillMode: 'forwards' }}
                >
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#EEEEEE] flex-shrink-0 group-hover:scale-105 transition-transform duration-300">
                        {item.image_url ? (
                            <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center bg-slate-100">
                                <Package size={20} className="text-slate-400" />
                            </div>
                        )}
                    </div>

                    <div className="flex-1 min-w-0">
                        <p className="text-slate-800 font-medium text-sm truncate group-hover:text-[#00ADB5] transition-colors duration-300">{item.title}</p>
                        <div className="flex items-center gap-2 mt-1.5">
                            <span className="badge-blue text-xs">{item.category}</span>
                            <span className="text-[#00ADB5] text-xs font-semibold tabular-nums">${parseFloat(item.price).toFixed(2)}</span>
                        </div>
                    </div>

                    <div className="text-right flex-shrink-0">
                        <p className="text-slate-500 text-xs">
                            {new Date(item.purchased_at).toLocaleDateString('en-US', {
                                month: 'short', day: 'numeric', year: 'numeric'
                            })}
                        </p>
                    </div>
                </div>
            ))}
        </div>
    );
}
