import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { db } from '../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import type { SiteContent } from '../types';
import { MessageCircle, Instagram, Music2 } from 'lucide-react';

export default function Footer() {
  const [contact, setContact] = useState<SiteContent | null>(null);

  useEffect(() => {
    const fetchContact = async () => {
      const contactDoc = await getDoc(doc(db, 'siteContent', 'contact'));
      if (contactDoc.exists()) setContact(contactDoc.data() as SiteContent);
    };
    fetchContact();
  }, []);

  return (
    <footer className="bg-stone-950 border-t border-white/5 py-24 px-6 mt-24">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="space-y-6">
          <h2 className="text-2xl font-serif uppercase tracking-widest">A Js LuXE</h2>
          <p className="text-sm text-white/50 leading-loose max-w-xs">
            Crafting the extraordinary for those who demand the incomparable. A tradition of excellence since 1863.
          </p>
          <div className="flex items-center space-x-6 pt-4">
            {contact?.whatsapp && (
              <a 
                href={`https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-white/30 hover:text-emerald-500 transition-colors"
              >
                <MessageCircle size={20} />
              </a>
            )}
            {contact?.instagram && (
              <a 
                href={`https://instagram.com/${contact.instagram.replace('@', '')}`} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-white/30 hover:text-pink-500 transition-colors"
              >
                <Instagram size={20} />
              </a>
            )}
            {contact?.tiktok && (
              <a 
                href={`https://tiktok.com/@${contact.tiktok.replace('@', '')}`} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-white/30 hover:text-white transition-colors"
              >
                <Music2 size={20} />
              </a>
            )}
          </div>
        </div>
        
        <div>
          <h3 className="text-xs uppercase tracking-widest font-semibold mb-6">Collections</h3>
          <ul className="space-y-4 text-sm text-white/50">
            <li><Link to="/shop/watches" className="hover:text-white transition-colors">Heritage Timepieces</Link></li>
            <li><Link to="/shop/shoes" className="hover:text-white transition-colors">Artisanal Footwear</Link></li>
            <li><Link to="/shop/watches" className="hover:text-white transition-colors">Limited Editions</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs uppercase tracking-widest font-semibold mb-6">Experience</h3>
          <ul className="space-y-4 text-sm text-white/50">
            <li><Link to="/heritage" className="hover:text-white transition-colors">Our Story</Link></li>
            <li><Link to="/heritage" className="hover:text-white transition-colors">Find a Boutique</Link></li>
            <li><Link to="/admin" className="hover:text-white transition-colors">Admin Portal</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs uppercase tracking-widest font-semibold mb-6">Boutique News</h3>
          <form className="flex border-b border-white/20 pb-2">
            <input 
              type="email" 
              placeholder="Your email" 
              className="bg-transparent border-none outline-none text-sm w-full"
            />
            <button className="text-xs uppercase tracking-widest font-bold">Join</button>
          </form>
        </div>
      </div>
      <div className="max-w-7xl mx-auto pt-24 flex flex-col md:flex-row justify-between items-center text-xs uppercase tracking-widest text-white/30">
        <p>&copy; 2026 A Js LuXE & Co. All rights reserved.</p>
        <div className="flex space-x-8 mt-4 md:mt-0">
          <Link to="#">Privacy Policy</Link>
          <Link to="#">Terms of Service</Link>
        </div>
      </div>
    </footer>
  );
}
