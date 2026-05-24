import { useState, useEffect, type FormEvent } from 'react';
import type { ReactNode } from 'react';
import { collection, setDoc, getDoc, getDocs, deleteDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import type { AdminUser, AdminRole } from '../../types';
import { Shield, Plus, Trash2, X } from 'lucide-react';
import { motion } from 'motion/react';

export default function AdminAdmins({ role }: { role: string }) {
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [newAdmin, setNewAdmin] = useState({ email: '', role: 'staff' as AdminRole });

  const fetchAdmins = async () => {
    try {
      const snapshot = await getDocs(collection(db, 'admins'));
      setAdmins(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AdminUser)));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'admins');
    }
  };

  useEffect(() => { fetchAdmins(); }, []);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    const email = newAdmin.email.toLowerCase().trim();
    if (!email) return;
    
    setIsProcessing(true);
    try {
      const docRef = doc(db, 'admins', email);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        alert('This email is already registered in the archives.');
        setIsProcessing(false);
        return;
      }

      await setDoc(docRef, {
        email: email,
        role: newAdmin.role,
        createdAt: serverTimestamp()
      });
      setShowAdd(false);
      setNewAdmin({ email: '', role: 'staff' });
      await fetchAdmins();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `admins/${email}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Revoke all administrative privileges for this user?')) {
      try {
        await deleteDoc(doc(db, 'admins', id));
        await fetchAdmins();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `admins/${id}`);
      }
    }
  };

  return (
    <div className="space-y-12">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-serif italic mb-2">Personnel & RBAC</h1>
          <p className="text-white/40 text-sm italic">Manage authorized administrators and their roles.</p>
        </div>
        <button 
          onClick={() => setShowAdd(true)}
          className="flex items-center space-x-2 bg-white text-black px-6 py-3 text-xs uppercase tracking-[0.2em] font-bold rounded-lg"
        >
          <Plus size={16} />
          <span>Appoint Admin</span>
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {admins.map(a => (
          <motion.div 
            layout
            key={a.id} 
            className="bg-stone-900/40 border border-white/5 p-6 rounded-2xl flex items-center justify-between group hover:border-white/10 transition-colors"
          >
            <div className="flex items-center space-x-5">
              <div className={`p-4 rounded-xl ${
                a.role === 'manager' ? 'bg-primary-gold/10 text-primary-gold' : 
                a.role === 'editor' ? 'bg-blue-500/10 text-blue-400' : 'bg-white/5 text-white/40'
              }`}>
                <Shield size={24} />
              </div>
              <div className="space-y-1">
                <div className="flex items-center space-x-3">
                  <h4 className="font-serif italic text-lg">{a.email}</h4>
                  <span className={`px-2 py-0.5 rounded-full text-[11px] uppercase tracking-widest font-black border ${
                    a.role === 'manager' ? 'border-primary-gold/30 bg-primary-gold/10 text-primary-gold' : 
                    a.role === 'editor' ? 'border-blue-500/30 bg-blue-500/10 text-blue-400' : 'border-white/10 bg-white/5 text-white/40'
                  }`}>
                    {a.role}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs uppercase tracking-widest text-white/20">ID:</span>
                  <span className="font-mono text-[11px] text-white/40">{a.id}</span>
                </div>
              </div>
            </div>
            
            <button 
              onClick={() => handleDelete(a.id)} 
              className="p-3 text-white/10 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all opacity-0 group-hover:opacity-100"
              title="Revoke Privileges"
            >
              <Trash2 size={18} />
            </button>
          </motion.div>
        ))}
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="bg-stone-900 border border-white/10 p-12 rounded-2xl max-w-md w-full relative">
            <button onClick={() => setShowAdd(false)} className="absolute top-8 right-8 text-white/30 hover:text-white"><X size={24} /></button>
            <h2 className="text-3xl font-serif italic mb-8">Appoint Personnel</h2>
            <form onSubmit={handleAdd} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-white/40">Email Address</label>
                <input 
                  type="email"
                  className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-sm focus:border-primary-gold outline-none italic"
                  value={newAdmin.email}
                  onChange={e => setNewAdmin({...newAdmin, email: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-white/40">Role Delegation</label>
                <select 
                  className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-sm focus:border-primary-gold outline-none"
                  value={newAdmin.role}
                  onChange={e => setNewAdmin({...newAdmin, role: e.target.value as AdminRole})}
                >
                  <option value="manager">Manager (Global Access)</option>
                  <option value="editor">Editor (Product/Content)</option>
                  <option value="staff">Staff (Observer)</option>
                </select>
              </div>
              <button 
                type="submit" 
                disabled={isProcessing}
                className="w-full py-4 bg-white text-black text-xs uppercase tracking-widest font-bold hover:bg-stone-200 transition-colors disabled:opacity-50"
              >
                {isProcessing ? 'Processing...' : 'Confirm Appointment'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
