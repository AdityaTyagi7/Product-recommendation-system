import RecommendationCard from './RecommendationCard';
import { useEffect, useRef, useState } from 'react';
import { Bot, TrendingUp, Target, Search, Star, Loader2 } from 'lucide-react';

function AnimatedCounter({ value, suffix = '' }) {
    const [display, setDisplay] = useState(0);
    useEffect(() => {
        if (typeof value !== 'number') return;
        let start = 0;
        const end = value;
        const duration = 800;
        const startTime = performance.now();

        const step = (now) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplay(Math.round(start + (end - start) * eased));
            if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    }, [value]);

    return <span className="tabular-nums">{display}{suffix}</span>;
}

export default function RecommendationList({ recommendations, isLoading, coldStart, overallSummary, metrics }) {
    if (isLoading) {
        return (
            <div className="page-enter">
                {overallSummary === undefined && (
                    <div className="glass-card p-5 mb-6 text-center">
                        <div className="flex items-center justify-center gap-3">
                            <Loader2 size={18} className="text-[#00ADB5] animate-spin" />
                            <span className="text-[#222831] text-sm">Generating AI recommendations...</span>
                        </div>
                    </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
                    {[1, 2, 3, 4, 5].map(i => (
                        <div key={i} className="glass-card overflow-hidden" style={{ animationDelay: `${i * 100}ms` }}>
                            <div className="h-40 shimmer" />
                            <div className="p-5 space-y-3">
                                <div className="h-5 shimmer rounded-lg w-1/3" />
                                <div className="h-4 shimmer rounded-lg" />
                                <div className="h-3 shimmer rounded-lg w-2/3" />
                                <div className="h-16 shimmer rounded-xl mt-2" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (!recommendations || recommendations.length === 0) {
        return (
            <div className="glass-card p-14 text-center animate-fade-in">
                <Search size={40} className="text-slate-400 mx-auto mb-4" />
                <p className="text-[#222831] font-semibold text-lg">No recommendations yet</p>
                <p className="text-slate-500 mt-2 max-w-md mx-auto">Purchase some products first, then AI will suggest personalized picks!</p>
            </div>
        );
    }

    return (
        <div className="page-enter">
            {overallSummary && (
                <div className="glass-card p-5 mb-6 border-l-4 border-[#00ADB5] bg-white/70 animate-fade-in-up relative overflow-hidden">
                    <div className="absolute -left-4 top-0 bottom-0 w-32 bg-gradient-to-r from-[#00ADB5]/10 to-transparent pointer-events-none" />
                    <div className="flex items-start gap-3 relative">
                        <Bot size={20} className="text-[#00ADB5] mt-0.5 flex-shrink-0" />
                        <div>
                            <p className="text-[#00ADB5] font-semibold text-sm uppercase tracking-wider mb-1.5">AI Insight</p>
                            <p className="text-[#222831] text-sm leading-relaxed">{overallSummary}</p>
                        </div>
                    </div>
                </div>
            )}

            {coldStart && (
                <div className="glass-card p-4 mb-6 animate-fade-in"
                    style={{ borderColor: 'rgba(245, 158, 11, 0.3)', background: 'rgba(245, 158, 11, 0.1)' }}>
                    <div className="flex items-center gap-2.5">
                        <Star size={16} className="text-amber-500 flex-shrink-0" />
                        <p className="text-amber-700 text-sm">
                            <strong>Popular Picks:</strong> No purchase history found — showing our most popular products to get you started!
                        </p>
                    </div>
                </div>
            )}



            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
                {recommendations.map((rec, idx) => (
                    <RecommendationCard key={rec.productId || idx} recommendation={rec} rank={rec.rank || idx + 1} />
                ))}
            </div>
        </div>
    );
}
