import { useEffect, useState } from 'react';
import React from 'react';
import { motion } from 'motion/react';
import { db } from '../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import type { SiteContent } from '../types';
import { MessageCircle, Instagram, Music2, History, MapPin, Sparkles } from 'lucide-react';

export default function Heritage() {
  const [about, setAbout] = useState<SiteContent | null>(null);
  const [contact, setContact] = useState<SiteContent | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const aboutDoc = await getDoc(doc(db, 'siteContent', 'about'));
        const contactDoc = await getDoc(doc(db, 'siteContent', 'contact'));
        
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

  if (loading) {
    return (
      <div className="h-screen bg-stone-950 flex items-center justify-center">
        <div className="w-12 h-12 border-t-2 border-primary-gold rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="pt-32 pb-24 space-y-32">
      {/* Header */}
      <section className="px-6 max-w-4xl mx-auto text-center space-y-8">
        <motion.div
           initial={{ opacity: 0, scale: 0.9 }}
           animate={{ opacity: 1, scale: 1 }}
           className="w-20 h-20 mx-auto bg-primary-gold/10 rounded-full flex items-center justify-center text-primary-gold mb-12"
        >
          <History size={32} />
        </motion.div>
        <p className="text-xs uppercase tracking-[1em] text-primary-gold">The Legacy</p>
        <h1 className="text-5xl md:text-7xl font-serif italic">{about?.title || "Heritage & Origin"}</h1>
      </section>

      {/* Main Story */}
      <section className="px-6 max-w-3xl mx-auto">
        <div className="text-xl md:text-2xl text-white/60 leading-relaxed space-y-12 font-light italic text-center md:text-left">
          {about?.content ? about.content.split('\n').map((p, i) => (
             <motion.p 
               key={i}
               initial={{ opacity: 0, y: 20 }}
               whileInView={{ opacity: 1, y: 0 }}
               viewport={{ once: true }}
               transition={{ delay: i * 0.1 }}
             >
               {p}
             </motion.p>
          )) : (
            <>
              <p>
                The tale begins with our namesake's profession: the ambassador. Like all envoys, the original ambassador's job was to be the manifestation of his homeland on foreign soils.
              </p>
              <p>
                He stood out and became renowned for his refined taste for everything vintage, establishing a standard of excellence that defines us to this day.
              </p>
            </>
          )}
        </div>
      </section>

      {/* Philosophy Grid */}
      <section className="px-6 max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
        <PhilosophyCard 
          icon={<Sparkles className="text-primary-gold" />}
          title="Excellence"
          description="We do not accept mediocrity. Every piece is a testament to the highest standards of craftsmanship."
        />
        <PhilosophyCard 
          icon={<History className="text-primary-gold" />}
          title="Timelessness"
          description="Design that transcends trends, focusing on the enduring beauty of classical proportions."
        />
        <PhilosophyCard 
          icon={<MapPin className="text-primary-gold" />}
          title="Presence"
          description="Available in exclusive boutiques across the globe for the discerning collector."
        />
      </section>

      {/* Contact / Visit Section */}
      <section className="relative min-h-[70vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 grayscale opacity-20">
          <img 
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=2670&auto=format&fit=crop" 
            alt="Store" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="relative z-10 text-center max-w-2xl px-6 py-24">
          <h2 className="text-4xl md:text-5xl font-serif mb-8 italic">{contact?.title || "The Adventure Continues"}</h2>
          <p className="text-lg text-white/60 mb-12 leading-relaxed italic">
            {contact?.content || "Visit our flagship stores worldwide or connect with our concierge team for a private consultation."}
          </p>
          
          <div className="flex flex-wrap justify-center gap-6 mb-16">
            {contact?.whatsapp && (
              <a 
                href={`https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center space-x-4 px-8 py-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full hover:bg-emerald-500 hover:text-white transition-all group"
              >
                <MessageCircle size={20} />
                <span className="text-xs uppercase tracking-[0.2em] font-bold">WhatsApp Concierge</span>
              </a>
            )}
            {contact?.instagram && (
              <a 
                href={`https://instagram.com/${contact.instagram.replace('@', '')}`} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center space-x-4 px-8 py-4 bg-pink-500/10 border border-pink-500/20 text-pink-400 rounded-full hover:bg-pink-500 hover:text-white transition-all group"
              >
                <Instagram size={20} />
                <span className="text-xs uppercase tracking-[0.2em] font-bold">Instagram</span>
              </a>
            )}
            {contact?.tiktok && (
              <a 
                href={`https://tiktok.com/@${contact.tiktok.replace('@', '')}`} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center space-x-4 px-8 py-4 bg-white/5 border border-white/10 text-white/80 rounded-full hover:bg-white hover:text-black transition-all group"
              >
                <Music2 size={20} />
                <span className="text-xs uppercase tracking-[0.2em] font-bold">TikTok</span>
              </a>
            )}
          </div>

          <div className="space-y-4">
            <p className="text-xs uppercase tracking-widest text-white/30 italic">Locate A Js LuXE</p>
            <button className="border border-white/20 px-16 py-5 text-sm uppercase tracking-[0.3em] hover:bg-white hover:text-black transition-all duration-700">
              Our Boutiques
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

function PhilosophyCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="p-12 bg-stone-900/40 border border-white/5 rounded-3xl text-center space-y-6 hover:border-primary-gold/30 transition-colors group"
    >
      <div className="w-12 h-12 mx-auto flex items-center justify-center bg-white/5 rounded-2xl group-hover:bg-primary-gold/10 transition-colors">
        {icon}
      </div>
      <h4 className="text-2xl font-serif italic">{title}</h4>
      <p className="text-white/40 leading-relaxed font-light">{description}</p>
    </motion.div>
  );
}
