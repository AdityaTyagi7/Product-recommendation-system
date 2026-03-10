import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { getRecommendations } from '../services/api';
import RecommendationList from '../components/RecommendationList';
import { Sparkles, Loader2, User, AlertTriangle, Bot } from 'lucide-react';

export default function Recommendations() {
    const { activeUserId, activeUser } = useOutletContext();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [category, setCategory] = useState('');

    const fetchRecommendations = async () => {
        if (!activeUserId) return;
        setLoading(true); setError(null); setData(null);
        try {
            const params = category ? { category } : {};
            const res = await getRecommendations(activeUserId, params);
            setData(res.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to generate recommendations');
        } finally { setLoading(false); }
    };

    useEffect(() => { fetchRecommendations(); }, [activeUserId]);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-16 page-enter">
            <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
                <div>
                    <h1 className="page-header mb-1">AI Recommendations</h1>
                    {activeUser && (
                        <p className="text-slate-500">
                            Personalized picks for <span className="text-[#00ADB5] font-semibold">{activeUser.name}</span>
                        </p>
                    )}
                </div>

                <div className="flex items-center gap-3 flex-wrap">
                    <select
                        className="select-field text-sm max-w-[180px] py-2.5"
                        value={category}
                        onChange={e => setCategory(e.target.value)}
                    >
                        <option value="">All Categories</option>
                        <option value="Electronics">Electronics</option>
                        <option value="Sports & Outdoors">Sports & Outdoors</option>
                        <option value="Home & Kitchen">Home & Kitchen</option>
                        <option value="Books">Books</option>
                        <option value="Toys & Games">Toys & Games</option>
                    </select>

                    <button
                        onClick={fetchRecommendations}
                        disabled={loading || !activeUserId}
                        className="btn-primary flex items-center gap-2"
                    >
                        {loading ? (
                            <>
                                <Loader2 size={14} className="animate-spin" />
                                Generating...
                            </>
                        ) : (
                            <>
                                <Sparkles size={14} /> Regenerate
                            </>
                        )}
                    </button>
                </div>
            </div>

            {!activeUserId && (
                <div className="glass-card p-12 text-center animate-fade-in">
                    <User size={40} className="text-slate-300 mx-auto mb-4" />
                    <p className="text-slate-500">Select a user from the sidebar to see their personalized recommendations.</p>
                </div>
            )}

            {error && (
                <div className="glass-card p-6 mb-6 text-center animate-fade-in"
                    style={{ borderColor: 'rgba(239,68,68,0.2)' }}>
                    <AlertTriangle size={28} className="text-red-400 mx-auto mb-2" />
                    <p className="text-red-400 font-medium">Error</p>
                    <p className="text-slate-600 text-sm mt-1">{error}</p>
                    <p className="text-slate-600 text-xs mt-2">Make sure embeddings are generated and the backend is running.</p>
                </div>
            )}

            {activeUserId && (
                <RecommendationList
                    recommendations={data?.recommendations}
                    isLoading={loading}
                    coldStart={data?.coldStart}
                    overallSummary={data?.overallSummary}
                    metrics={data?.metrics}
                />
            )}

            {!loading && data && !error && (
                <div className="mt-10 text-center animate-fade-in flex items-center justify-center gap-1.5" style={{ animationDelay: '0.5s', animationFillMode: 'forwards' }}>
                    <Bot size={12} className="text-slate-600" />
                    <p className="text-slate-600 text-xs">
                        Recommendations powered by OpenAI GPT-4o-mini + Pinecone vector similarity search
                    </p>
                </div>
            )}
        </div>
    );
}
