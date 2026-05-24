import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { collection, getDocs, query, limit, orderBy, getCountFromServer } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import type { Product, AdminUser } from '../../types';
import { ShoppingBag, Users, Eye, TrendingUp } from 'lucide-react';

export default function AdminDashboard({ admin }: { admin: AdminUser }) {
  const [stats, setStats] = useState({ products: 0, admins: 0, sales: 12400 }); // Sales is mocked for this refined demo
  const [recentProducts, setRecentProducts] = useState<Product[]>([]);

  useEffect(() => {
    const fetchStats = async () => {
      // Use getCountFromServer to avoid downloading large base64 data
      const prodCount = await getCountFromServer(collection(db, 'products'));
      const adminCount = await getCountFromServer(collection(db, 'admins'));
      
      setStats(prev => ({ 
        ...prev, 
        products: prodCount.data().count, 
        admins: adminCount.data().count 
      }));

      const recentQ = query(collection(db, 'products'), orderBy('createdAt', 'desc'), limit(5));
      const recentSnap = await getDocs(recentQ);
      setRecentProducts(recentSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
    };
    fetchStats();
  }, []);

  return (
    <div className="space-y-12">
      <header>
        <h1 className="text-4xl font-serif italic mb-2">Welcome, {admin.role}</h1>
        <p className="text-white/40 text-sm italic">A Js LuXE Curation Dashboard &bull; {new Date().toLocaleDateString()}</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={<ShoppingBag size={20} />} value={stats.products} label="Curated Items" trend="+12%" />
        <StatCard icon={<Users size={20} />} value={stats.admins} label="Authorized Personnel" trend="Active" />
        <StatCard icon={<TrendingUp size={20} />} value={`₦${stats.sales.toLocaleString()}`} label="Monthly Revenue" trend="+8.4%" />
        <StatCard icon={<Eye size={20} />} value="1.2k" label="Boutique Visitors" trend="+240" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-stone-900/40 border border-white/5 rounded-2xl p-8 hover:border-white/10 transition-colors">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-serif italic">Recent Acquisitions</h3>
            <button className="text-xs uppercase tracking-widest text-primary-gold hover:text-white transition-colors underline underline-offset-8">View All</button>
          </div>
          <div className="space-y-6">
            {recentProducts.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-white/30 italic text-sm">No recent products in archive.</p>
              </div>
            ) : recentProducts.map(p => (
              <div key={p.id} className="flex items-center justify-between group">
                <div className="flex items-center space-x-6">
                  <div className="relative overflow-hidden w-14 h-14 rounded-lg bg-stone-800">
                    <img src={p.imageUrls?.[0]} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" referrerPolicy="no-referrer" />
                  </div>
                  <div>
                    <p className="text-sm font-medium group-hover:text-primary-gold transition-colors">{p.name}</p>
                    <p className="text-xs uppercase tracking-[0.2em] text-white/30 mt-0.5">{p.category}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">₦{p.price.toLocaleString()}</p>
                  <p className="text-[11px] uppercase tracking-widest text-white/20 mt-0.5 italic">{new Date(p.createdAt?.toDate?.() || Date.now()).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-stone-900/40 border border-white/5 rounded-2xl p-8 flex flex-col justify-between">
          <div>
            <h3 className="text-xl font-serif italic mb-6">Archive Summary</h3>
            <div className="space-y-6">
              <SummaryItem label="Global Inventory" value={stats.products} />
              <SummaryItem label="Active Personnel" value={stats.admins} />
              <SummaryItem label="Curation Quality" value="High" />
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-white/5">
            <p className="text-xs uppercase tracking-widest text-white/30 leading-relaxed italic">
              "Excellence is not a skill, it is an attitude."
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, value, label, trend }: { icon: ReactNode, value: string | number, label: string, trend?: string }) {
  return (
    <div className="bg-stone-900/40 border border-white/5 p-8 rounded-2xl space-y-6 hover:border-primary-gold/30 transition-all group">
      <div className="flex justify-between items-start">
        <div className="p-3 bg-white/5 rounded-xl text-primary-gold group-hover:bg-primary-gold group-hover:text-black transition-colors">
          {icon}
        </div>
        <span className="text-[11px] uppercase tracking-widest text-emerald-500 font-bold">{trend}</span>
      </div>
      <div>
        <p className="text-3xl font-serif italic mb-1">{value}</p>
        <p className="text-xs uppercase tracking-[0.2em] text-white/30 font-bold">{label}</p>
      </div>
    </div>
  );
}

function SummaryItem({ label, value }: { label: string, value: string | number }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-xs uppercase tracking-widest text-white/40">{label}</span>
      <span className="font-serif italic text-lg">{value}</span>
    </div>
  );
}
