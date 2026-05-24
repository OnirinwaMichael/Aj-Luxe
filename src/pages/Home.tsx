import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { db } from '../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import type { SiteContent } from '../types';
import { MessageCircle, Instagram, Music2 } from 'lucide-react';

export default function Home() {
  const [hero, setHero] = useState<SiteContent | null>(null);
  const [about, setAbout] = useState<SiteContent | null>(null);
  const [contact, setContact] = useState<SiteContent | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const heroDoc = await getDoc(doc(db, 'siteContent', 'hero'));
        const aboutDoc = await getDoc(doc(db, 'siteContent', 'about'));
        const contactDoc = await getDoc(doc(db, 'siteContent', 'contact'));
        
        if (heroDoc.exists()) setHero(heroDoc.data() as SiteContent);
        if (aboutDoc.exists()) setAbout(aboutDoc.data() as SiteContent);
        if (contactDoc.exists()) setContact(contactDoc.data() as SiteContent);
      } catch (error) {
        console.error("Archive Fetch Error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchContent();
  }, []);

  useEffect(() => {
    if (hero?.imageUrls && hero.imageUrls.length > 1) {
      const interval = setInterval(() => {
        // Only advance if tab is visible
        if (document.visibilityState === 'visible') {
          setCurrentImageIndex((prev) => (prev + 1) % hero.imageUrls!.length);
        }
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [hero?.imageUrls]);

  const heroImages = hero?.imageUrls && hero.imageUrls.length > 0 
    ? hero.imageUrls 
    : [];

  if (loading) {
    return (
      <div className="h-screen bg-stone-950 flex items-center justify-center">
        <div className="w-12 h-12 border-t-2 border-primary-gold rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-32">
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-stone-950">
          {heroImages.length > 0 ? heroImages.map((img, idx) => (
            <motion.img 
              key={img}
              initial={{ opacity: 0 }}
              animate={{ 
                opacity: idx === currentImageIndex ? 0.5 : 0,
                scale: idx === currentImageIndex ? 1.05 : 1
              }}
              transition={{ duration: 2 }}
              src={img} 
              alt="Luxury Heritage"
              className="absolute inset-0 w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          )) : (
            <div className="absolute inset-0 bg-stone-900 flex items-center justify-center">
              <p className="text-xs uppercase tracking-widest text-white/10 italic">Archive Pending</p>
            </div>
          )}
        </div>
        <div className="relative z-10 text-center max-w-4xl px-6">
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm uppercase tracking-[1em] mb-6 text-primary-gold"
          >
            Traditional Watchmaker
          </motion.p>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-6xl md:text-8xl font-serif mb-8 leading-tight"
          >
            {hero?.title || "Incomparable Timepieces"}
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-lg text-white/60 mb-12 italic leading-loose"
          >
            {hero?.subtitle || "A Js LuXE watches exceed the standard. They are not mediocre, common, or antiquated. They are testaments to exceptional craftsmanship."}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6 }}
          >
            <Link to="/shop" className="inline-block border border-white/30 px-12 py-5 text-sm uppercase tracking-widest hover:bg-white hover:text-black transition-all duration-500">
              Enter The Boutique &rarr;
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
