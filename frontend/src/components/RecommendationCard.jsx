import { Sparkles } from 'lucide-react';

const RANK_STYLES = ['text-gradient-gold', 'text-[#222831]', 'text-amber-600', 'text-[#222831]', 'text-slate-500'];
const RANK_LABELS = ['#1 Top Pick', '#2', '#3', '#4', '#5'];

export default function RecommendationCard({ recommendation, rank }) {
    const rankStyle = RANK_STYLES[rank - 1] || '';
    const rankLabel = RANK_LABELS[rank - 1] || `#${rank}`;

    const scorePercent = recommendation.vectorScore
        ? Math.round(recommendation.vectorScore * 100)
        : null;

    return (
        <div
            className={`glass-card-hover flex flex-col overflow-hidden opacity-0 animate-slide-up group ${rank === 1 ? 'neon-border-blue animate-border-glow' : ''
                }`}
            style={{
                animationDelay: `${(rank - 1) * 100}ms`,
                animationFillMode: 'forwards',
            }}
        >
            <div className="flex items-center justify-between px-5 pt-5 pb-2">
                <span className={`font-display font-bold text-2xl ${rankStyle} ${rank === 1 ? 'animate-scale-in' : ''}`}
                    style={{ animationDelay: `${(rank - 1) * 100 + 200}ms`, animationFillMode: 'forwards' }}>
                    {rankLabel}
                </span>
                {scorePercent && (
                    <span className="badge text-xs tabular-nums"
                        style={{
                            background: `linear-gradient(135deg, rgba(0, 173, 181,${scorePercent / 400}) 0%, rgba(0, 173, 181,${scorePercent / 500}) 100%)`,
                            color: '#00ADB5',
                            border: '1px solid rgba(0, 173, 181,0.25)',
                        }}>
                        {scorePercent}% match
                    </span>
                )}
            </div>

            {recommendation.image_url && (
                <div className="h-44 overflow-hidden mx-4 mt-2 rounded-xl bg-white border border-slate-100 flex items-center justify-center p-3">
                    <img
                        src={recommendation.image_url}
                        alt={recommendation.title}
                        className="w-full h-full object-contain mix-blend-multiply opacity-85 group-hover:opacity-100 transition-all duration-700 ease-out-expo"
                        onError={e => { e.target.style.display = 'none'; }}
                    />
                </div>
            )}

            <div className="p-5 flex flex-col flex-1">
                <h3 className="text-[#222831] font-semibold text-base leading-snug mb-2 line-clamp-2 group-hover:text-[#00ADB5] transition-colors duration-300">
                    {recommendation.title}
                </h3>
                <div className="flex items-center gap-2 mb-3">
                    <span className="badge-blue">{recommendation.category}</span>
                    <span className="text-[#00ADB5] font-bold tabular-nums">${parseFloat(recommendation.price || 0).toFixed(2)}</span>
                </div>

                <div className="flex-1 rounded-xl p-4 relative overflow-hidden bg-[#00ADB5]/5 border border-[#00ADB5]/10 mt-2">
                    <div className="flex items-center gap-1.5 mb-2">
                        <Sparkles size={12} className="text-[#00ADB5]" />
                        <span className="text-xs font-semibold text-[#00ADB5] uppercase tracking-wider">AI Reasoning</span>
                    </div>
                    <p className="text-[#222831] text-xs leading-relaxed">
                        {recommendation.explanation}
                    </p>
                </div>
            </div>
        </div>
    );
}
