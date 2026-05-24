import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function ShopIndex() {
  return (
    <div className="pt-32 pb-24 px-6 max-w-7xl mx-auto">
      <header className="mb-20 text-center space-y-4">
        <p className="text-xs uppercase tracking-[1em] text-primary-gold">The Collections</p>
        <h1 className="text-5xl md:text-7xl font-serif italic">Online Boutique</h1>
        <p className="text-lg text-white/40 italic max-w-2xl mx-auto">
          Explore our meticulously curated selections of heritage timepieces and artisanal footwear.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <motion.div
           initial={{ opacity: 0, x: -20 }}
           animate={{ opacity: 1, x: 0 }}
           transition={{ duration: 0.8 }}
        >
          <Link to="/shop/watches" className="group block space-y-8">
            <div className="relative aspect-[4/5] bg-stone-900 overflow-hidden rounded-2xl border border-white/5">
              <img 
                src="https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?q=80&w=2574&auto=format&fit=crop" 
                className="w-full h-full object-cover opacity-60 group-hover:scale-110 transition-transform duration-1000" 
                alt="Heritage Watches"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors duration-500" />
            </div>
            <div className="flex justify-between items-end">
              <div>
                <h3 className="text-3xl font-serif mb-2">Heritage Watches</h3>
                <p className="text-sm uppercase tracking-widest text-white/40">The Curation of Precision</p>
              </div>
              <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center group-hover:bg-primary-gold group-hover:border-primary-gold group-hover:text-black transition-all">
                <ChevronRight size={20} />
              </div>
            </div>
          </Link>
        </motion.div>

        <motion.div
           initial={{ opacity: 0, x: 20 }}
           animate={{ opacity: 1, x: 0 }}
           transition={{ duration: 0.8, delay: 0.2 }}
        >
          <Link to="/shop/shoes" className="group block space-y-8">
            <div className="relative aspect-[4/5] bg-stone-900 overflow-hidden rounded-2xl border border-white/5">
              <img 
                src="https://images.unsplash.com/photo-1543163521-1bf539c55dd2?q=80&w=2600&auto=format&fit=crop" 
                className="w-full h-full object-cover opacity-60 group-hover:scale-110 transition-transform duration-1000" 
                alt="Artisanal Shoes"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors duration-500" />
            </div>
            <div className="flex justify-between items-end">
              <div>
                <h3 className="text-3xl font-serif mb-2">Artisanal Shoes</h3>
                <p className="text-sm uppercase tracking-widest text-white/40">The Craft of Walking</p>
              </div>
              <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center group-hover:bg-primary-gold group-hover:border-primary-gold group-hover:text-black transition-all">
                <ChevronRight size={20} />
              </div>
            </div>
          </Link>
        </motion.div>
      </div>

      <section className="mt-32 pt-24 border-t border-white/5 grid grid-cols-1 md:grid-cols-3 gap-12 text-center italic">
        <div className="space-y-4">
          <h4 className="text-xl font-serif">Worldwide Delivery</h4>
          <p className="text-sm text-white/40 leading-relaxed">
            Insured and tracked shipping to our clientele across all continents.
          </p>
        </div>
        <div className="space-y-4">
          <h4 className="text-xl font-serif">Private Concierge</h4>
          <p className="text-sm text-white/40 leading-relaxed">
            Complimentary consultation for custom requests and sizing advice.
          </p>
        </div>
        <div className="space-y-4">
          <h4 className="text-xl font-serif">Lifetime Guarantee</h4>
          <p className="text-sm text-white/40 leading-relaxed">
            Every acquisition is backed by our promise of enduring quality.
          </p>
        </div>
      </section>
    </div>
  );
}
