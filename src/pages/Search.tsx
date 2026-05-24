import { useState, useEffect } from 'react';
import { collection, query, getDocs, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Product } from '../types';
import { Search as SearchIcon, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

export default function Search() {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setResults([]);
      return;
    }

    const delayDebounceSelector = setTimeout(async () => {
      setLoading(true);
      try {
        const q = query(
          collection(db, 'products'),
          where('isPublished', '==', true)
        );
        const snapshot = await getDocs(q);
        const allProducts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
        const filtered = allProducts.filter(p => 
          p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
          p.description.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setResults(filtered);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }, 500);

    return () => clearTimeout(delayDebounceSelector);
  }, [searchTerm]);

  return (
    <div className="pt-32 pb-24 px-6 max-w-7xl mx-auto min-h-screen">
      <div className="max-w-2xl mx-auto space-y-12">
        <div className="relative">
          <SearchIcon className="absolute left-6 top-1/2 -translate-y-1/2 text-white/30" size={24} />
          <input 
            autoFocus
            type="text" 
            placeholder="Search the collection..." 
            className="w-full bg-stone-900 border border-white/10 rounded-2xl p-6 pl-16 text-xl font-serif italic outline-none focus:border-primary-gold transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="space-y-8">
          {loading ? (
            <p className="text-center text-white/30 italic">Searching archives...</p>
          ) : results.length > 0 ? (
            <div className="grid grid-cols-1 gap-6">
              {results.map(p => (
                <Link to={`/shop/${p.category}`} key={p.id} className="group flex items-center space-x-6 p-4 bg-white/5 rounded-xl hover:bg-white/10 transition-colors">
                  <img src={p.imageUrls?.[0]} alt="" className="w-20 h-20 object-cover rounded bg-stone-800" referrerPolicy="no-referrer" />
                  <div className="flex-1">
                    <h4 className="font-serif italic text-lg">{p.name}</h4>
                    <p className="text-xs uppercase tracking-widest text-white/40">{p.category}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-primary-gold text-base">₦{p.price.toLocaleString()}</p>
                    <p className="text-xs uppercase tracking-widest text-white/20 mt-1 hover:text-white">View Collection &rarr;</p>
                  </div>
                </Link>
              ))}
            </div>
          ) : searchTerm && !loading ? (
            <p className="text-center text-white/30 italic">No models found Matching your inquiry.</p>
          ) : (
            <div className="text-center space-y-4 pt-12">
              <p className="text-xs uppercase tracking-[0.2em] text-white/20">Suggested Collections</p>
              <div className="flex justify-center space-x-8">
                <Link to="/shop/watches" className="text-xl font-serif italic hover:text-primary-gold transition-colors">Timepieces</Link>
                <Link to="/shop/shoes" className="text-xl font-serif italic hover:text-primary-gold transition-colors">Leather Goods</Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
