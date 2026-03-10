import { BrowserRouter, Routes, Route, Outlet, useOutletContext } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { getPurchaseHistory } from './services/api';
import { ShoppingBag, ShoppingCart, Sparkles, Rocket } from 'lucide-react';

import Navbar from './components/Navbar';
import UserSelector from './components/UserSelector';
import AuthModal from './components/AuthModal';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Recommendations from './pages/Recommendations';
import ProductCatalog from './pages/ProductCatalog';
import ScrollToTop from './components/ScrollToTop';

const QUICK_LINKS = [
  { to: '/catalog', Icon: ShoppingBag, label: 'Browse Products' },
  { to: '/recommendations', Icon: Sparkles, label: 'AI Picks' },
];

function GlobalStateLayout() {
  const [activeUserId, setActiveUserId] = useState(() => {
    return localStorage.getItem('activeUserId') || null;
  });
  const [activeUser, setActiveUser] = useState(null);
  const [purchasedIds, setPurchasedIds] = useState([]);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  useEffect(() => {
    if (!activeUserId) {
      setPurchasedIds([]);
      setActiveUser(null);
      localStorage.removeItem('activeUserId');
      return;
    }
    localStorage.setItem('activeUserId', activeUserId);
    getPurchaseHistory(activeUserId)
      .then(res => {
        setPurchasedIds((res.data.purchaseHistory || []).map(p => p.product_id));
        setActiveUser(res.data.user);
      })
      .catch((err) => {
        if (err.response?.status === 404) {
          // User deleted or invalid session, clear it out.
          setActiveUserId(null);
        }
      });
  }, [activeUserId]);

  const handleUserChange = (id) => {
    setActiveUserId(id);
  };

  const handleAuthSuccess = (user) => {
    setActiveUserId(user.id);
    setActiveUser(user);
    // Modal closes automatically inside itself
  };

  const handleLogout = () => {
    setActiveUserId(null);
  };

  return (
    <>
      <Outlet context={{
        activeUserId,
        activeUser,
        purchasedIds,
        onUserChange: handleUserChange,
        openAuthModal: () => setIsAuthModalOpen(true),
        onLogout: handleLogout
      }} />
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />
    </>
  );
}

function Layout() {
  const { activeUserId, activeUser, purchasedIds, onUserChange, openAuthModal, onLogout } = useOutletContext();

  return (
    <div className="min-h-screen relative">
      <div className="mesh-bg" />
      <Navbar activeUser={activeUser} onOpenAuth={openAuthModal} onLogout={onLogout} />
      <div className="flex">
        <aside className="hidden lg:block fixed left-0 top-16 h-[calc(100vh-4rem)] w-72 px-4 py-6 overflow-y-auto"
          style={{
            borderRight: '1px solid rgba(238, 238, 238,0.04)',
            background: 'linear-gradient(180deg, rgba(238, 238, 238,0.8) 0%, rgba(238, 238, 238,0.95) 100%)',
            backdropFilter: 'blur(16px)',
          }}>

          {/* User Profile Area */}
          {activeUser ? (
            <div className="glass-card p-4 animate-fade-in relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-[#00ADB5]/5 to-[#00ADB5]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00ADB5] to-[#00ADB5] flex items-center justify-center text-[#222831] font-bold shadow-glow-blue">
                  {activeUser.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[#222831] font-semibold text-sm truncate">{activeUser.name}</p>
                  <p className="text-[#222831] text-xs truncate">{activeUser.email}</p>
                </div>
              </div>
              <button onClick={onLogout} className="btn-secondary w-full py-1.5 text-xs">
                Log Out
              </button>
            </div>
          ) : (
            <div className="glass-card p-4 text-center">
              <p className="text-[#222831] text-xs mb-3">Sign in to get personalized recommendations</p>
              <button onClick={openAuthModal} className="btn-primary w-full py-2 text-sm">
                Log In
              </button>
            </div>
          )}

          <div className="mt-4 glass-card p-3.5">
            <p className="text-slate-500 text-xs mb-2.5 font-medium flex items-center gap-1.5">
              <Rocket size={11} /> Quick Links
            </p>
            <div className="space-y-0.5">
              {QUICK_LINKS.map(({ to, Icon, label }) => (
                <a key={to} href={to}
                  className="flex items-center gap-2.5 text-[#222831] text-xs hover:text-[#00ADB5] transition-all duration-300 py-1.5 px-2 rounded-lg hover:bg-black/[0.04] group"
                >
                  <Icon size={13} className="group-hover:scale-110 transition-transform duration-300" />
                  {label}
                </a>
              ))}
            </div>
          </div>
        </aside>

        <main className="flex-1 lg:ml-72 min-w-0 overflow-hidden">
          <Outlet context={{ activeUserId, activeUser, purchasedIds, onUserChange, openAuthModal, onLogout }} />
        </main>
      </div>
    </div>
  );
}

function HomeLayout() {
  const { activeUser, openAuthModal, onLogout } = useOutletContext();
  return (
    <div className="min-h-screen relative">
      <div className="mesh-bg" />
      <Navbar activeUser={activeUser} onOpenAuth={openAuthModal} onLogout={onLogout} />
      <Outlet context={{ activeUser, openAuthModal }} />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'rgba(20,20,42,0.95)',
            color: '#222831',
            border: '1px solid rgba(238, 238, 238,0.08)',
            backdropFilter: 'blur(12px)',
            borderRadius: '12px',
            fontSize: '14px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
          },
          duration: 3500,
        }}
      />
      <Routes>
        <Route element={<GlobalStateLayout />}>
          <Route element={<HomeLayout />}>
            <Route path="/" element={<Home />} />
          </Route>
          <Route element={<Layout />}>
            <Route path="/catalog" element={<ProductCatalog />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/recommendations" element={<Recommendations />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
