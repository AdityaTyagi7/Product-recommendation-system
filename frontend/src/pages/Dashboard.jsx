import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { getPurchaseHistory } from '../services/api';
import PurchaseHistory from '../components/PurchaseHistory';
import { Link } from 'react-router-dom';
import { ShoppingCart, DollarSign, FolderOpen, Plus, User, RefreshCw, Sparkles } from 'lucide-react';

function AnimatedStat({ value, prefix = '', suffix = '', color, Icon, label, delay = 0 }) {
    const [display, setDisplay] = useState(0);
    const numericValue = typeof value === 'number' ? value : parseFloat(value) || 0;

    useEffect(() => {
        const duration = 1000;
        const startTime = performance.now();
        const step = (now) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplay(numericValue * eased);
            if (progress < 1) requestAnimationFrame(step);
        };
        if (numericValue > 0) {
            const timer = setTimeout(() => requestAnimationFrame(step), delay);
            return () => clearTimeout(timer);
        }
    }, [numericValue, delay]);

    const formatted = suffix === '%' ? display.toFixed(0) : Number.isInteger(numericValue) ? Math.round(display) : display.toFixed(2);

    return (
        <div className="glass-card p-6 text-center opacity-0 stat-pop group"
            style={{ animationDelay: `${delay}ms`, animationFillMode: 'forwards' }}>
            <div className="w-10 h-10 rounded-xl mx-auto mb-3 flex items-center justify-center group-hover:scale-110 transition-transform duration-300"
                style={{ background: 'rgba(0, 173, 181, 0.1)', border: '1px solid rgba(0, 173, 181, 0.2)' }}>
                <Icon size={18} className="text-[#00ADB5]" />
            </div>
            <div className={`text-2xl font-display font-bold ${color} tabular-nums`}>
                {prefix}{formatted}{suffix}
            </div>
            <div className="text-slate-500 text-xs mt-1.5 font-medium">{label}</div>
        </div>
    );
}

export default function Dashboard() {
    const { activeUserId, activeUser } = useOutletContext();
    const [purchases, setPurchases] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const loadHistory = async () => {
        if (!activeUserId) return;
        setLoading(true); setError(null);
        try {
            const res = await getPurchaseHistory(activeUserId);
            setPurchases(res.data.purchaseHistory || []);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to load purchase history');
        } finally { setLoading(false); }
    };

    useEffect(() => { loadHistory(); }, [activeUserId]);

    const categories = [...new Set(purchases.map(p => p.category).filter(Boolean))];
    const totalSpent = purchases.reduce((s, p) => s + parseFloat(p.price || 0), 0);

    return (
        <div className="w-full max-w-full px-4 sm:px-6 lg:px-8 pt-24 pb-16 page-enter overflow-hidden">
            <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
                <div>
                    <h1 className="page-header mb-1">Dashboard</h1>
                    {activeUser && (
                        <p className="text-slate-500">
                            Purchase history for <span className="text-[#00ADB5] font-semibold">{activeUser.name}</span>
                        </p>
                    )}
                </div>
                <Link to="/catalog" className="btn-primary flex items-center gap-1.5">
                    <Plus size={14} /> Buy Products
                </Link>
            </div>

            {!activeUserId ? (
                <div className="glass-card p-12 text-center animate-fade-in">
                    <User size={40} className="text-slate-300 mx-auto mb-4" />
                    <p className="text-slate-500">Select a user from the sidebar to view their dashboard.</p>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
                        <AnimatedStat Icon={ShoppingCart} label="Total Purchases" value={loading ? 0 : purchases.length} color="text-[#222831]" delay={0} />
                        <AnimatedStat Icon={DollarSign} label="Total Spent" value={loading ? 0 : totalSpent} prefix="$" color="text-[#222831]" delay={100} />
                        <AnimatedStat Icon={FolderOpen} label="Categories" value={loading ? 0 : categories.length} color="text-[#222831]" delay={200} />
                    </div>

                    {categories.length > 0 && (
                        <div className="mb-6 animate-fade-in" style={{ animationDelay: '0.3s', animationFillMode: 'forwards' }}>
                            <p className="text-[#222831] text-sm mb-3 font-medium flex items-center gap-1.5">
                                <FolderOpen size={13} /> Your Categories
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {categories.map(cat => <span key={cat} className="badge-blue">{cat}</span>)}
                            </div>
                        </div>
                    )}

                    {error && (
                        <div className="glass-card p-4 mb-6 text-red-400 text-sm animate-fade-in"
                            style={{ borderColor: 'rgba(239,68,68,0.2)' }}>{error}</div>
                    )}

                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="section-title">Purchase History</h2>
                        <button onClick={loadHistory} className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5">
                            <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
                            Refresh
                        </button>
                    </div>
                    <PurchaseHistory purchases={purchases} isLoading={loading} />

                    {!loading && purchases.length > 0 && (
                        <div className="mt-8 text-center animate-fade-in" style={{ animationDelay: '0.5s', animationFillMode: 'forwards' }}>
                            <Link to="/recommendations" className="btn-primary px-8 py-3 inline-flex items-center gap-2">
                                <Sparkles size={16} /> Get AI Recommendations
                            </Link>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
