import { Link, useOutletContext } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Brain, Search, Sparkles, BarChart3, ShoppingCart, LayoutDashboard, Cpu, Zap, LogIn, ChevronRight, ArrowRight } from 'lucide-react';
import { HeroHighlight, Highlight } from '../components/ui/hero-highlight';
import { ThreeDMarquee } from '../components/ui/3d-marquee';
import { TextGenerateEffect } from '../components/ui/text-generate-effect';
import Testimonials from '../components/Testimonials';

const PRODUCT_IMAGES = [
    '/assets/headphones.png',
    '/assets/laptop.png',
    '/assets/watch.png',
    '/assets/shoes.png',
    '/assets/vr.png',
];

const FEATURES = [
    { Icon: Brain, title: 'Vector Embeddings', desc: 'Gemini converts product descriptions into semantic vectors.', gradient: 'from-[#00ADB5]/20 via-blue-500/5 to-transparent', iconColor: 'text-[#00ADB5]' },
    { Icon: Search, title: 'Similarity Search', desc: 'Pinecone vector database finds the most semantically similar products to your purchase history.', gradient: 'from-purple-500/20 via-purple-500/5 to-transparent', iconColor: 'text-[#00ADB5]' },
    { Icon: Sparkles, title: 'Gemini Reasoning', desc: 'Gemini ranks candidates and generates personalized explanations for each recommendation.', gradient: 'from-emerald-500/20 via-emerald-500/5 to-transparent', iconColor: 'text-emerald-400' },
    { Icon: BarChart3, title: 'Evaluation Metrics', desc: 'Live Precision@5 and Recall@5 scores measure recommendation quality in real-time.', gradient: 'from-amber-500/20 via-amber-500/5 to-transparent', iconColor: 'text-amber-400' },
];

const STEPS = [
    { step: '01', label: 'Purchase Products', desc: 'Browse the catalog and simulate purchases to build your profile.' },
    { step: '02', label: 'Build Embeddings', desc: 'Product descriptions are vectorized by Gemini and stored in Pinecone.' },
    { step: '03', label: 'Compute Preference', desc: 'Your purchase history is averaged into a single preference vector.' },
    { step: '04', label: 'AI Recommendation', desc: 'Gemini selects top 5 products with personalized reasoning.' },
];

export default function Home() {
    const context = useOutletContext() || {};
    const openAuthModal = context.openAuthModal;
    const activeUser = context.activeUser;

    return (
        <div className="min-h-screen overflow-hidden">
            {/* Hero */}
            <HeroHighlight containerClassName="bg-[#EEEEEE] min-h-[85vh] pt-16">
                <div className="container mx-auto px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
                    <div className="mx-auto max-w-5xl">
                        {/* Badge */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="mx-auto mb-6 flex justify-center"
                        >
                            <div className="border-black/10 bg-[#EEEEEE]/80 inline-flex items-center rounded-full border px-3 py-1 text-sm backdrop-blur-sm">
                                <span className="bg-[#00ADB5] mr-2 rounded-full px-2 py-0.5 text-xs font-semibold text-white">
                                    New
                                </span>
                                <span className="text-slate-500">
                                    Powered by Gemini + Pinecone
                                </span>
                                <ChevronRight className="text-slate-500 ml-1 h-4 w-4" />
                            </div>
                        </motion.div>

                        {/* Heading */}
                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: [20, -5, 0] }}
                            transition={{ duration: 0.5, ease: [0.4, 0.0, 0.2, 1] }}
                            className="from-[#00ADB5]/10 via-[#222831]/85 to-[#222831]/50 bg-gradient-to-tl bg-clip-text text-center text-4xl tracking-tighter text-balance text-transparent sm:text-5xl md:text-6xl lg:text-7xl"
                        >
                            GenAI Product<br />
                            <Highlight className="text-[#222831]">
                                Recommendation Engine
                            </Highlight>
                        </motion.h1>

                        {/* Description */}
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            className="text-slate-500 mx-auto mt-6 max-w-2xl text-center text-lg"
                        >
                            Experience the future of e-commerce personalization. AI-powered recommendations tailored to your unique interests using vector embeddings and LLM reasoning.
                        </motion.p>

                        {/* CTA Buttons */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.3 }}
                            className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
                        >
                            {activeUser ? (
                                <>
                                    <Link
                                        to="/recommendations"
                                        className="group bg-[#00ADB5] text-white hover:shadow-[#00ADB5]/30 relative overflow-hidden rounded-full px-8 py-3.5 font-medium shadow-lg transition-all duration-300 inline-flex items-center"
                                    >
                                        <span className="relative z-10 flex items-center">
                                            Get Recommendations
                                            <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                                        </span>
                                        <span className="from-[#00ADB5] via-[#00ADB5]/90 to-[#00ADB5]/80 absolute inset-0 z-0 bg-gradient-to-r opacity-0 transition-opacity duration-300 group-hover:opacity-100"></span>
                                    </Link>

                                    <Link
                                        to="/catalog"
                                        className="border-black/10 bg-[#EEEEEE]/50 flex items-center gap-2 rounded-full backdrop-blur-sm border px-8 py-3.5 font-medium text-[#222831] hover:bg-black/5 transition-colors"
                                    >
                                        <ShoppingCart className="h-4 w-4" />
                                        Browse Catalog
                                    </Link>
                                </>
                            ) : (
                                <button
                                    onClick={openAuthModal}
                                    className="group bg-[#00ADB5] text-white hover:shadow-[#00ADB5]/30 relative overflow-hidden rounded-full px-8 py-3.5 font-medium shadow-lg transition-all duration-300 inline-flex items-center"
                                >
                                    <span className="relative z-10 flex items-center">
                                        Sign In to Start
                                        <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                                    </span>
                                    <span className="from-[#00ADB5] via-[#00ADB5]/90 to-[#00ADB5]/80 absolute inset-0 z-0 bg-gradient-to-r opacity-0 transition-opacity duration-300 group-hover:opacity-100"></span>
                                </button>
                            )}
                        </motion.div>

                    </div>
                </div>

                {/* 3D Product Marquee with Overlay Text */}
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                        duration: 0.8,
                        delay: 0.5,
                        type: 'spring',
                        stiffness: 50,
                    }}
                    className="relative w-full mt-16"
                >
                    {/* Background: 3D marquee */}
                    <ThreeDMarquee images={PRODUCT_IMAGES} />

                    {/* Foreground: Text overlay */}
                    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center text-center px-4 pointer-events-none">
                        <p className="text-sm font-semibold uppercase tracking-widest text-[#00ADB5] mb-4 drop-shadow">
                            Discover What's Popular
                        </p>
                        <TextGenerateEffect
                            words="AI-powered recommendations tailored to your style. Browse the catalog, make a purchase, and let Gemini find your next favorite product."
                            className="text-2xl md:text-4xl tracking-tighter font-bold text-[#222831] max-w-3xl mx-auto drop-shadow-md"
                            duration={0.6}
                        />
                    </div>
                </motion.div>
            </HeroHighlight>

            {/* Features */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
                <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ duration: 0.5 }}
                    className="section-title text-center mb-4">How It Works</motion.h2>
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="text-slate-500 text-center mb-14 max-w-xl mx-auto">The AI pipeline that powers intelligent, context-aware product recommendations</motion.p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {FEATURES.map((f, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "-50px" }}
                            transition={{ duration: 0.5, delay: i * 0.1 }}
                            className="glass-card-hover p-6 group"
                        >
                            <div className="relative mb-5">
                                <div className="w-12 h-12 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500"
                                    style={{ background: 'rgba(0, 173, 181, 0.1)', border: '1px solid rgba(0, 173, 181, 0.2)' }}>
                                    <f.Icon size={22} className={f.iconColor} />
                                </div>
                                <div className={`absolute -inset-2 rounded-full bg-gradient-to-r ${f.gradient} blur-xl opacity-0 group-hover:opacity-60 transition-opacity duration-500`} />
                            </div>
                            <h3 className="text-[#222831] font-display font-bold text-lg mb-2 tracking-tight group-hover:text-[#00ADB5] transition-colors duration-300">{f.title}</h3>
                            <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Pipeline steps */}
            <section className="max-w-5xl mx-auto px-4 sm:px-6 py-20">
                <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ duration: 0.5 }}
                    className="section-title text-center mb-4">The AI Pipeline</motion.h2>
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="text-slate-500 text-center mb-14 max-w-xl mx-auto">From user interaction to personalized AI picks in four steps</motion.p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {STEPS.map((s, i) => (
                        <motion.div key={i}
                            initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true, margin: "-50px" }}
                            transition={{ duration: 0.5, delay: i * 0.1 }}
                            className="glass-card-hover p-6 flex items-start gap-5 group"
                        >
                            <div className="font-display font-bold text-4xl text-gradient-blue flex-shrink-0 w-14 group-hover:scale-110 transition-transform duration-500 origin-center">{s.step}</div>
                            <div>
                                <h3 className="text-[#222831] font-display font-semibold tracking-tight mb-1.5 group-hover:text-[#00ADB5] transition-colors duration-300">{s.label}</h3>
                                <p className="text-slate-500 text-sm leading-relaxed">{s.desc}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Testimonials */}
            <Testimonials />

            {/* CTA */}
            <section className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 30 }}
                    whileInView={{ opacity: 1, scale: 1, y: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="glass-card p-12 relative overflow-hidden group bg-white/70"
                    style={{
                        border: '1px solid rgba(0, 173, 181, 0.15)',
                    }}>
                    <div className="absolute inset-0 bg-gradient-to-r from-[#00ADB5]/5 via-purple-500/5 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-1000"
                        style={{ backgroundSize: '200% 100%', animation: 'gradientShift 4s ease infinite' }} />

                    <h2 className="text-3xl md:text-4xl font-display font-bold text-[#222831] tracking-tight mb-4 relative">Ready to explore?</h2>
                    <p className="text-slate-500 mb-8 max-w-lg mx-auto relative">Start by browsing the product catalog and simulating purchases to get your personalized AI recommendations.</p>
                    <div className="flex justify-center gap-4 flex-wrap relative">
                        <Link to="/catalog" className="btn-primary px-8 py-3 flex items-center gap-2">
                            <ShoppingCart size={16} /> Browse Catalog
                        </Link>
                        <Link to="/dashboard" className="btn-secondary px-8 py-3 flex items-center gap-2">
                            <LayoutDashboard size={16} /> My Dashboard
                        </Link>
                    </div>
                </motion.div>
            </section>
        </div >
    );
}
