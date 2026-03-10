import { Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Home, ShoppingBag, LayoutDashboard, ShoppingCart, Sparkles, Bot } from 'lucide-react';

const navLinks = [
    { to: '/', label: 'Home', Icon: Home },
    { to: '/catalog', label: 'Products', Icon: ShoppingBag },
    { to: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
    { to: '/recommendations', label: 'AI Picks', Icon: Sparkles },
];

export default function Navbar({ activeUser, onOpenAuth, onLogout }) {
    const { pathname } = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handler = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handler, { passive: true });
        return () => window.removeEventListener('scroll', handler);
    }, []);

    return (
        <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-out-expo border-b ${scrolled
            ? 'bg-[#EEEEEE]/90 backdrop-blur-2xl border-black/[0.08] shadow-lg shadow-black/20'
            : 'bg-transparent border-transparent'
            }`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <Link to="/" className="flex items-center gap-2.5 group">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#00ADB5] to-[#00ADB5] flex items-center justify-center shadow-glow-blue group-hover:shadow-glow-purple transition-all duration-500 group-hover:scale-105">
                            <Bot size={18} className="text-[#222831]" />
                        </div>
                        <span className="font-display font-bold text-lg text-gradient-blue">
                            RecoAI
                        </span>
                    </Link>

                    <div className="hidden md:flex items-center gap-1">
                        {navLinks.map(link => (
                            <Link
                                key={link.to}
                                to={link.to}
                                className={`relative flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ease-out-expo ${pathname === link.to
                                    ? 'text-[#00ADB5]'
                                    : 'text-[#222831] hover:text-[#222831]'
                                    }`}
                            >
                                {pathname === link.to && (
                                    <span className="absolute inset-0 rounded-xl bg-[#00ADB5]/10 border border-[#00ADB5]/20 animate-fade-in" />
                                )}
                                <link.Icon size={15} className="relative z-10" />
                                <span className="relative z-10">{link.label}</span>
                            </Link>
                        ))}
                    </div>

                    <div className="hidden md:flex items-center gap-4">
                        {activeUser ? (
                            <button onClick={onLogout} className="text-[#222831] hover:text-[#222831] text-sm font-medium transition-colors">
                                Log Out
                            </button>
                        ) : (
                            <button onClick={onOpenAuth} className="btn-primary px-5 py-2 text-sm">
                                Log In / Sign Up
                            </button>
                        )}
                    </div>

                    <button
                        onClick={() => setMenuOpen(v => !v)}
                        className="md:hidden text-[#222831] hover:text-[#222831] p-2 transition-colors duration-200"
                        aria-label="Toggle menu"
                    >
                        <div className="relative w-5 h-5">
                            <span className={`absolute left-0 block w-5 h-0.5 bg-current transition-all duration-300 ease-out-expo ${menuOpen ? 'top-2 rotate-45' : 'top-0.5'
                                }`} />
                            <span className={`absolute left-0 top-2 block w-5 h-0.5 bg-current transition-all duration-300 ease-out-expo ${menuOpen ? 'opacity-0 scale-0' : 'opacity-100'
                                }`} />
                            <span className={`absolute left-0 block w-5 h-0.5 bg-current transition-all duration-300 ease-out-expo ${menuOpen ? 'top-2 -rotate-45' : 'top-3.5'
                                }`} />
                        </div>
                    </button>
                </div>

                <div className={`md:hidden overflow-hidden transition-all duration-400 ease-out-expo ${menuOpen ? 'max-h-80 opacity-100 pb-4' : 'max-h-0 opacity-0'
                    }`}>
                    <div className="space-y-1 pt-1">
                        {navLinks.map((link, i) => (
                            <Link
                                key={link.to}
                                to={link.to}
                                onClick={() => setMenuOpen(false)}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 ${pathname === link.to
                                    ? 'bg-[#00ADB5]/[0.12] text-[#00ADB5] border border-[#00ADB5]/20'
                                    : 'text-[#222831] hover:text-[#222831] hover:bg-black/[0.05]'
                                    }`}
                                style={{ transitionDelay: menuOpen ? `${i * 50}ms` : '0ms' }}
                            >
                                <link.Icon size={16} />
                                {link.label}
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </nav>
    );
}
