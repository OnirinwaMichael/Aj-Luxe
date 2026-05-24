import { useState, useEffect } from 'react';
import { signInWithGoogle, signInWithGoogleRedirect, getRedirectLoginResult, signOut } from '../lib/firebase';
import { useAdmin } from '../hooks/useAdmin';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { LayoutDashboard, Package, Users, FileText, LogOut, ExternalLink } from 'lucide-react';

// Sub-pages
import AdminDashboard from './admin/Dashboard';
import AdminProducts from './admin/Products';
import AdminAdmins from './admin/Admins';
import AdminContent from './admin/Content';

import type { ReactNode } from 'react';

export default function Admin() {
  const { admin, loading, error: adminError } = useAdmin();
  const location = useLocation();
  const [authError, setAuthError] = useState<string | null>(null);
  const [isTakingTooLong, setIsTakingTooLong] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (loading) setIsTakingTooLong(true);
    }, 5000);
    
    const handleRedirect = async () => {
      try {
        const result = await getRedirectLoginResult();
        if (result) {
          console.log('Successfully logged in via redirect');
        }
      } catch (error: any) {
        setAuthError(error.message);
      }
    };
    handleRedirect();
    return () => clearTimeout(timer);
  }, [loading]);

  if (loading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center space-y-6 px-6 text-center bg-stone-950">
        <div className="font-serif italic text-2xl animate-pulse text-white">Establishing Credentials...</div>
        {isTakingTooLong && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 max-w-sm">
            <p className="text-white/30 text-xs italic">Initial handshake is taking longer than expected. This often happens if 3rd-party cookies are disabled in your browser.</p>
            <div className="flex flex-col space-y-4">
              <a href={window.location.href} target="_blank" rel="noopener noreferrer" className="text-xs uppercase tracking-widest text-primary-gold underline">Open in New Tab (Permanent Fix)</a>
              <button onClick={() => window.location.reload()} className="text-xs uppercase tracking-widest text-white/20">Refresh Page</button>
            </div>
          </motion.div>
        )}
      </div>
    );
  }

  if (adminError) {
    return (
      <div className="h-screen flex flex-col items-center justify-center px-6 bg-stone-950 text-center">
        <div className="max-w-md w-full space-y-8">
          <h1 className="text-2xl font-serif italic text-red-400">Database Handshake Failed</h1>
          <p className="text-white/40 text-sm italic">{adminError}</p>
          <button onClick={() => signOut()} className="px-8 py-3 bg-white text-black text-xs uppercase tracking-widest font-bold rounded-xl">Reset Session</button>
        </div>
      </div>
    );
  }

  if (!admin) {
    return (
      <div className="h-screen flex flex-col items-center justify-center px-6 bg-stone-950">
        <div className="max-w-md w-full text-center space-y-12 text-white">
          <div className="space-y-4">
            <h1 className="text-4xl font-serif italic text-white">Restricted Access</h1>
            <p className="text-white/40 italic leading-loose text-sm">The A Js LuXE administrative portal is secured by Google Authentication.</p>
          </div>
          
          <div className="space-y-8">
            {authError && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400">
                {authError}
              </div>
            )}
            
            <div className="space-y-4">
              <button 
                onClick={async () => {
                  setAuthError(null);
                  try {
                    await signInWithGoogle();
                  } catch (error: any) {
                    if (error.code === 'auth/popup-blocked') {
                      setAuthError('Your browser blocked the popup. Please use the button below or open in a new tab.');
                    } else {
                      setAuthError(error.message);
                    }
                  }
                }}
                className="w-full py-5 bg-white text-black text-xs uppercase tracking-widest font-bold hover:bg-stone-200 transition-all active:scale-95 shadow-xl shadow-white/5 rounded-xl"
              >
                Authenticate with Google
              </button>

              <button 
                onClick={() => {
                  setAuthError(null);
                  signInWithGoogleRedirect();
                }}
                className="w-full py-5 border border-white/20 text-white text-xs uppercase tracking-widest font-bold hover:bg-white/5 transition-all text-center flex items-center justify-center rounded-xl"
              >
                Direct Login (Try this if Popup fails)
              </button>
            </div>

            <div className="pt-8 space-y-6 border-t border-white/10">
              <p className="text-xs text-white/30 italic uppercase tracking-widest">Recommended for this environment</p>
              <a 
                href={window.location.href} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center justify-center space-x-3 w-full py-4 bg-primary-gold/10 border border-primary-gold/20 text-primary-gold text-xs uppercase tracking-[0.2em] font-bold hover:bg-primary-gold hover:text-black transition-all rounded-xl"
              >
                <ExternalLink size={14} />
                <span>Fix Login: Open in New Tab</span>
              </a>
            </div>
          </div>
          <Link to="/" className="block text-xs uppercase tracking-widest text-white/30 hover:text-white transition-colors">Return to Boutique</Link>
        </div>
      </div>
    );
  }

  const navLinks = [
    { to: "/admin", icon: <LayoutDashboard size={18} />, label: "Overview" },
    { to: "/admin/products", icon: <Package size={18} />, label: "Products" },
    ...(admin.role === 'manager' ? [{ to: "/admin/admins", icon: <Users size={18} />, label: "Personnel" }] : []),
    { to: "/admin/content", icon: <FileText size={18} />, label: "Curation" },
  ];

  return (
    <div className="flex min-h-screen bg-stone-950 pt-20">
      {/* Mobile Sidebar Toggle/Menu (Bottom Navigation for better reach) */}
      <div className="md:hidden fixed bottom-0 left-0 w-full bg-black/90 backdrop-blur-xl border-t border-white/10 z-50 flex justify-around items-center p-4">
        {navLinks.map(link => (
          <Link 
            key={link.to} 
            to={link.to} 
            className={`flex flex-col items-center space-y-1 ${location.pathname === link.to ? 'text-primary-gold' : 'text-white/40'}`}
          >
            {link.icon}
            <span className="text-[11px] uppercase tracking-widest font-black">{link.label}</span>
          </Link>
        ))}
      </div>

      {/* Sidebar */}
      <aside className="w-72 border-r border-white/5 h-[calc(100vh-80px)] sticky top-20 p-8 space-y-12 hidden md:block overflow-y-auto">
        <div className="space-y-8">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-white/20 mb-6 font-bold">Portal Access</p>
            <nav className="space-y-2">
              {navLinks.map(link => (
                <AdminNavLink 
                  key={link.to}
                  to={link.to} 
                  icon={link.icon} 
                  label={link.label} 
                  active={location.pathname === link.to}
                />
              ))}
            </nav>
          </div>
        </div>

        <div className="pt-8 border-t border-white/5">
          <button 
            onClick={() => signOut()}
            className="w-full flex items-center space-x-3 p-4 rounded-xl text-xs uppercase tracking-widest text-white/40 hover:bg-red-500/10 hover:text-red-400 transition-all border border-transparent hover:border-red-500/20"
          >
            <LogOut size={18} />
            <span className="font-bold">Terminate Session</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 lg:p-12 pb-32 md:pb-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto">
          <Routes>
            <Route index element={<AdminDashboard admin={admin} />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="admins" element={<AdminAdmins role={admin.role} />} />
            <Route path="content" element={<AdminContent />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

function AdminNavLink({ to, icon, label, active }: { to: string, icon: ReactNode, label: string, active: boolean, [key: string]: any }) {
  return (
    <Link 
      to={to} 
      className={`flex items-center space-x-4 p-4 rounded-xl transition-all border ${
        active 
          ? 'bg-primary-gold/10 border-primary-gold/20 text-primary-gold' 
          : 'border-transparent text-white/40 hover:bg-white/5 hover:text-white'
      }`}
    >
      <span className={`${active ? 'scale-110' : ''} transition-transform`}>{icon}</span>
      <span className="uppercase tracking-[0.2em] text-xs font-bold">{label}</span>
    </Link>
  );
}
