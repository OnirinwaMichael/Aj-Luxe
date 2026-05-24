import { useParams, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Product } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingBag, ChevronLeft, ChevronRight, ArrowLeft } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function ProductDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const docRef = doc(db, 'products', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProduct({ id: docSnap.id, ...docSnap.data() } as Product);
        } else {
          navigate('/shop/watches');
        }
      } catch (error) {
        console.error('Error fetching product details:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen pt-32 flex items-center justify-center">
        <div className="w-12 h-12 border-t-2 border-primary-gold rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) return null;

  const images = product.imageUrls && product.imageUrls.length > 0 
    ? product.imageUrls 
    : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=2000&auto=format&fit=crop'];

  return (
    <div className="pt-32 pb-24 px-6 max-w-7xl mx-auto">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center space-x-2 text-xs uppercase tracking-widest text-white/50 hover:text-white transition-colors mb-12"
      >
        <ArrowLeft size={14} />
        <span>Back to Collection</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-start">
        {/* Product Images */}
        <div className="space-y-6 max-w-xl mx-auto lg:mx-0 w-full">
          <div className="relative aspect-[3/4] bg-stone-900 border border-white/5 rounded-2xl overflow-hidden group">
            <AnimatePresence mode="wait">
              <motion.img
                key={images[currentImageIndex]}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                src={images[currentImageIndex]}
                alt={product.name}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </AnimatePresence>

            {images.length > 1 && (
              <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 flex justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => setCurrentImageIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1))}
                  className="bg-black/50 text-white p-3 rounded-full hover:bg-white hover:text-black transition-all"
                >
                  <ChevronLeft size={20} />
                </button>
                <button 
                  onClick={() => setCurrentImageIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0))}
                  className="bg-black/50 text-white p-3 rounded-full hover:bg-white hover:text-black transition-all"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentImageIndex(idx)}
                  className={`relative flex-shrink-0 w-20 aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                    currentImageIndex === idx ? 'border-primary-gold' : 'border-transparent opacity-50 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Details */}
        <div className="space-y-12">
          <div className="space-y-4">
            <div className="flex items-center space-x-3 text-xs uppercase tracking-widest text-primary-gold font-bold">
              <span>{product.category}</span>
              <span className="w-1 h-1 rounded-full bg-white/20" />
              <span className="text-white/40">Ref: {product.id.slice(-8).toUpperCase()}</span>
            </div>
            <h1 className="text-5xl lg:text-6xl font-serif italic">{product.name}</h1>
            <p className="text-3xl font-mono text-primary-gold">₦{product.price.toLocaleString()}</p>
          </div>

          <div className="space-y-6">
            <h3 className="text-xs uppercase tracking-[0.3em] text-white/30 font-black">Curation Summary</h3>
            <p className="text-lg text-white/70 leading-relaxed font-light italic">
              {product.description || "A masterfully crafted piece for the discerning individual who appreciates the convergence of tradition and modern excellence."}
            </p>
          </div>

          <div className="space-y-8 pt-8 border-t border-white/5">
            <div className="grid grid-cols-2 gap-8 text-xs uppercase tracking-widest">
              <div>
                <p className="text-white/20 mb-2">Availability</p>
                <p className={product.stock > 0 ? 'text-emerald-500' : 'text-red-500 font-bold'}>
                  {product.stock > 0 ? `In Stock (${product.stock} Units)` : 'Temporarily Unavailable'}
                </p>
              </div>
              <div>
                <p className="text-white/20 mb-2">Delivery Service</p>
                <p className="text-white/60">{product.deliveryFee && product.deliveryFee > 0 ? `₦${product.deliveryFee.toLocaleString()} Shipping` : 'Complimentary Shipping'}</p>
              </div>
            </div>

            <button 
              onClick={() => addToCart(product)}
              disabled={product.stock <= 0}
              className="w-full py-6 bg-white text-black text-sm uppercase tracking-[0.3em] font-black hover:bg-primary-gold transition-all flex items-center justify-center space-x-4 disabled:bg-stone-800 disabled:text-white/20"
            >
              <ShoppingBag size={20} />
              <span>{product.stock > 0 ? 'Add to Private Collection' : 'Sold Out'}</span>
            </button>

            <div className="p-6 bg-stone-900/40 border border-white/5 rounded-2xl">
              <p className="text-xs uppercase tracking-[0.2em] text-white/30 italic leading-relaxed">
                "Every acquisition from A Js LuXE is accompanied by our Certificate of Authenticity and a lifetime guarantee of excellence."
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
