import { useParams, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Product } from '../types';
import { motion } from 'motion/react';
import { ChevronRight, Filter, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function Shop() {
  const { category } = useParams<{ category: string }>();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const q = query(
          collection(db, 'products'),
          where('category', '==', category),
          where('isPublished', '==', true),
          orderBy('createdAt', 'desc')
        );
        const snapshot = await getDocs(q);
        setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [category]);

  return (
    <div className="pt-32 pb-24 px-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-white/10 pb-12 mb-12">
        <div className="space-y-4">
          <p className="text-xs uppercase tracking-widest text-primary-gold flex items-center">
            Online Boutique <ChevronRight size={12} className="mx-2" /> {category}
          </p>
          <h1 className="text-6xl font-serif capitalize">{(category === 'watches' ? 'Heritage Timepieces' : 'Artisanal Footwear')}</h1>
        </div>
        <div className="mt-8 md:mt-0 flex items-center space-x-8 text-xs uppercase tracking-widest text-white/50">
          <button className="flex items-center hover:text-white transition-colors">
            <Filter size={14} className="mr-2" /> Filter
          </button>
          <span>{products.length} Models</span>
        </div>
      </div>

      {loading ? (
        <div className="h-64 flex items-center justify-center font-serif italic text-xl">Curating models...</div>
      ) : products.length === 0 ? (
        <div className="h-64 flex flex-col items-center justify-center space-y-6">
          <p className="text-white/40 italic">No models currently available in this collection.</p>
          <button className="text-xs uppercase tracking-widest border border-white/20 px-8 py-3">Inquire for custom work</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-12">
          {products.map((product, index) => (
            <motion.div 
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="group"
            >
              <Link to={`/product/${product.id}`} className="block">
                <div className="relative aspect-[3/4] bg-stone-900 border border-white/5 overflow-hidden mb-6">
                  <img 
                    src={product.imageUrls?.[0]} 
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-8 space-y-4">
                    <div className="w-full py-4 bg-white text-black text-xs uppercase tracking-widest font-bold translate-y-4 group-hover:translate-y-0 transition-transform text-center">
                      View Details
                    </div>
                    <button 
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        addToCart(product);
                      }}
                      className="w-full py-4 bg-primary-gold text-black text-xs uppercase tracking-widest font-bold translate-y-4 group-hover:translate-y-0 transition-transform flex items-center justify-center space-x-2"
                    >
                      <ShoppingBag size={14} />
                      <span>Add to Bag</span>
                    </button>
                  </div>
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-serif">{product.name}</h3>
                  <p className="text-xs uppercase tracking-widest text-white/40">{category?.slice(0, -1)} Model</p>
                  <div className="flex justify-between items-center mt-3">
                    <p className="text-primary-gold text-base font-mono font-semibold">₦{product.price.toLocaleString()}</p>
                    {product.deliveryFee && product.deliveryFee > 0 && (
                      <p className="text-[11px] text-white/30 uppercase tracking-[0.1em] italic">Delivery: ₦{product.deliveryFee.toLocaleString()}</p>
                    )}
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
