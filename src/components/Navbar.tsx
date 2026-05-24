import { Link } from 'react-router-dom';
import { ShoppingBag, Search, Menu, User, X } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { itemCount } = useCart();

  return (
    <nav className="fixed top-0 left-0 w-full z-50 bg-black/80 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link to="/" className="text-2xl font-serif tracking-widest uppercase">A Js LuXE</Link>
        
        <div className="hidden md:flex items-center space-x-12 text-sm uppercase tracking-[0.2em] font-medium text-white/70">
          <Link to="/shop" className="hover:text-white transition-colors text-primary-gold">Shop</Link>
          <Link to="/shop/watches" className="hover:text-white transition-colors">Watches</Link>
          <Link to="/shop/shoes" className="hover:text-white transition-colors">Shoes</Link>
          <Link to="/heritage" className="hover:text-white transition-colors font-light italic opacity-50 lowercase tracking-widest px-4">Heritage</Link>
        </div>

        <div className="flex items-center space-x-6">
          <Link to="/search" className="hidden sm:block text-white/70 hover:text-white transition-colors">
            <Search size={20} />
          </Link>
          <Link to="/admin" className="text-white/70 hover:text-white transition-colors">
            <User size={20} />
          </Link>
          <Link to="/checkout" className="relative text-white/70 hover:text-white transition-colors">
            <ShoppingBag size={20} />
            {itemCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-primary-gold text-black text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </Link>
          <button className="md:hidden text-white" onClick={() => setIsOpen(true)}>
            <Menu size={24} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 bg-black z-[60] flex flex-col items-center justify-center space-y-8"
          >
            <button className="absolute top-8 right-8 text-white" onClick={() => setIsOpen(false)}>
              <X size={32} />
            </button>
            <Link to="/shop" className="text-5xl font-serif italic text-primary-gold" onClick={() => setIsOpen(false)}>The Shop</Link>
            <div className="flex flex-col items-center space-y-4 pt-4">
              <Link to="/shop/watches" className="text-2xl font-serif italic opacity-70" onClick={() => setIsOpen(false)}>Watches</Link>
              <Link to="/shop/shoes" className="text-2xl font-serif italic opacity-70" onClick={() => setIsOpen(false)}>Shoes</Link>
            </div>
            <Link to="/heritage" className="text-xl uppercase tracking-widest pt-8" onClick={() => setIsOpen(false)}>Heritage</Link>
            <Link to="/#contact" className="text-2xl uppercase tracking-widest" onClick={() => setIsOpen(false)}>Visit Us</Link>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
