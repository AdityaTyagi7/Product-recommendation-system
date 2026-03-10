import { useState } from 'react';
import { Mail, User, ShieldCheck, X, ArrowRight, Loader, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { loginUser, createUser } from '../services/api';

export default function AuthModal({ isOpen, onClose, onAuthSuccess }) {
    const [isLogin, setIsLogin] = useState(true);
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({ name: '', email: '', password: '' });

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.email || (!isLogin && !form.name) || !form.password) {
            toast.error('Please fill in all required fields');
            return;
        }

        setLoading(true);
        try {
            if (isLogin) {
                const res = await loginUser({ email: form.email, password: form.password });
                toast.success('Successfully logged in!');
                onAuthSuccess(res.data.user);
            } else {
                const res = await createUser(form);
                toast.success('Account created successfully!');
                onAuthSuccess(res.data.user);
            }
            onClose();
        } catch (err) {
            toast.error(err.response?.data?.error || 'Authentication failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <motion.div
                        key="backdrop"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        onClick={onClose}
                    />

                    {/* Modal Card */}
                    <motion.div
                        key="modal"
                        initial={{ opacity: 0, scale: 0.92, y: 24 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.92, y: 24 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 28, duration: 0.4 }}
                        className="relative w-full max-w-md overflow-hidden rounded-2xl glass-card"
                        style={{
                            background: 'linear-gradient(180deg, rgba(255, 255, 255,0.95) 0%, rgba(238, 238, 238,0.98) 100%)',
                            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(238, 238, 238,0.1) inset'
                        }}
                    >
                        {/* Decorative elements */}
                        <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#00ADB5]/20 rounded-full blur-3xl" />
                        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-[#00ADB5]/20 rounded-full blur-3xl" />

                        <button
                            onClick={onClose}
                            className="absolute top-4 right-4 z-10 p-2 rounded-full text-[#222831] hover:bg-black/10 transition-colors duration-200"
                        >
                            <X size={20} />
                        </button>

                        <div className="p-8 relative">
                            <div className="mb-8 text-center">
                                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#00ADB5]/10 to-[#00ADB5]/10 border border-[#FFFFFF]/20 flex items-center justify-center shadow-inner">
                                    <ShieldCheck size={32} className="text-[#00ADB5]" />
                                </div>
                                <h2 className="text-2xl font-display font-bold text-[#222831] mb-2">
                                    {isLogin ? 'Welcome Back' : 'Create Account'}
                                </h2>
                                <p className="text-[#222831] text-sm">
                                    {isLogin ? 'Enter your email and password to access your personalized GenAI recommendations.' : 'Sign up to start receiving AI-powered product recommendations.'}
                                </p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                {!isLogin && (
                                    <div className="space-y-1.5 animate-fade-in-up" style={{ animationDuration: '300ms' }}>
                                        <label className="text-xs font-semibold text-[#222831] uppercase tracking-wider ml-1">Full Name</label>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                                <User size={18} className="text-slate-400" />
                                            </div>
                                            <input
                                                type="text"
                                                placeholder="John Doe"
                                                className="input-field pl-11 py-3 text-sm transition-all focus:border-[#00ADB5]/50"
                                                value={form.name}
                                                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                                            />
                                        </div>
                                    </div>
                                )}

                                <div className="space-y-1.5 animate-fade-in-up" style={{ animationDuration: isLogin ? '300ms' : '400ms' }}>
                                    <label className="text-xs font-semibold text-[#222831] uppercase tracking-wider ml-1">Email Address</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                            <Mail size={18} className="text-slate-400" />
                                        </div>
                                        <input
                                            type="email"
                                            placeholder="johndoe@example.com"
                                            className="input-field pl-11 py-3 text-sm transition-all focus:border-[#00ADB5]/50"
                                            value={form.email}
                                            onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5 animate-fade-in-up" style={{ animationDuration: isLogin ? '400ms' : '500ms' }}>
                                    <label className="text-xs font-semibold text-[#222831] uppercase tracking-wider ml-1">Password</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                            <Lock size={18} className="text-slate-400" />
                                        </div>
                                        <input
                                            type="password"
                                            placeholder="••••••••"
                                            className="input-field pl-11 py-3 text-sm transition-all focus:border-[#00ADB5]/50"
                                            value={form.password}
                                            onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="btn-primary w-full py-3.5 flex justify-center items-center gap-2 mt-6 text-sm font-semibold tracking-wide"
                                >
                                    {loading ? (
                                        <Loader size={18} className="animate-spin" />
                                    ) : (
                                        <>
                                            {isLogin ? 'Sign In' : 'Create Account'}
                                            <ArrowRight size={18} />
                                        </>
                                    )}
                                </button>
                            </form>

                            <div className="mt-8 text-center pt-6 border-t border-black/[0.06]">
                                <p className="text-[#222831] text-sm">
                                    {isLogin ? "Don't have an account?" : "Already have an account?"}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsLogin(!isLogin);
                                            setForm({ name: '', email: '' });
                                        }}
                                        className="ml-2 text-[#00ADB5] hover:text-[#00ADB5] font-medium transition-colors duration-200"
                                    >
                                        {isLogin ? 'Sign Up' : 'Sign In'}
                                    </button>
                                </p>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
