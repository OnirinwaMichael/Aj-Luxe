import { useState, useEffect, type FormEvent, type ChangeEvent, type DragEvent } from 'react';
import type { ReactNode } from 'react';
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import type { Product } from '../../types';
import { Plus, Trash2, ToggleLeft, ToggleRight, X, Image as ImageIcon, Upload, Pencil } from 'lucide-react';
import { motion } from 'motion/react';

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isUploadingEnabled, setIsUploadingEnabled] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [formState, setFormState] = useState({
    name: '',
    description: '',
    price: 0,
    deliveryFee: 0,
    category: 'watches',
    imageUrls: [] as string[],
    stock: 10,
    isPublished: true
  });

  const resetForm = () => {
    setFormState({
      name: '',
      description: '',
      price: 0,
      deliveryFee: 0,
      category: 'watches',
      imageUrls: [] as string[],
      stock: 10,
      isPublished: true
    });
    setEditingId(null);
  };

  const processFiles = async (files: FileList) => {
    const newImageUrls: string[] = [];
    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (!file.type.startsWith('image/')) continue;
        
        // Image compression logic
        const compressedBase64 = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
              const canvas = document.createElement('canvas');
              let width = img.width;
              let height = img.height;
              
              const MAX_WIDTH = 800;
              const MAX_HEIGHT = 800;
              
              if (width > height) {
                if (width > MAX_WIDTH) {
                  height *= MAX_WIDTH / width;
                  width = MAX_WIDTH;
                }
              } else {
                if (height > MAX_HEIGHT) {
                  width *= MAX_HEIGHT / height;
                  height = MAX_HEIGHT;
                }
              }
              
              canvas.width = width;
              canvas.height = height;
              const ctx = canvas.getContext('2d');
              ctx?.drawImage(img, 0, 0, width, height);
              resolve(canvas.toDataURL('image/jpeg', 0.5));
            };
            img.src = event.target?.result as string;
          };
          reader.readAsDataURL(file);
        });
        
        newImageUrls.push(compressedBase64);
    }

    setFormState(prev => ({
      ...prev,
      imageUrls: [...prev.imageUrls, ...newImageUrls]
    }));
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) await processFiles(files);
  };

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = async (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files) await processFiles(files);
  };

  const removeImage = (index: number) => {
    setFormState(prev => ({
      ...prev,
      imageUrls: prev.imageUrls.filter((_, i) => i !== index)
    }));
  };

  const fetchProducts = async () => {
    try {
      const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'products');
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isUploadingEnabled && !editingId) return alert('Acquisitions are currently suspended.');
    
    setIsSaving(true);
    try {
      const payload = {
        ...formState,
        updatedAt: serverTimestamp(),
      };

      // Check payload size (Firestore 1MB limit)
      const estimatedSize = JSON.stringify(payload).length;
      if (estimatedSize > 1000000) {
        throw new Error('Archive payload exceeds size limits. Please reduce the number or size of images.');
      }

      if (editingId) {
        await updateDoc(doc(db, 'products', editingId), payload);
      } else {
        await addDoc(collection(db, 'products'), {
          ...payload,
          createdAt: serverTimestamp(),
        });
      }
      setShowModal(false);
      resetForm();
      await fetchProducts();
    } catch (error) {
      handleFirestoreError(error, editingId ? OperationType.UPDATE : OperationType.CREATE, `products/${editingId || 'new'}`);
    } finally {
      setIsSaving(false);
    }
  };

  const startEdit = (product: Product) => {
    setFormState({
      name: product.name,
      description: product.description || '',
      price: product.price,
      deliveryFee: product.deliveryFee || 0,
      category: product.category,
      imageUrls: product.imageUrls || [],
      stock: product.stock,
      isPublished: product.isPublished
    });
    setEditingId(product.id);
    setShowModal(true);
  };

  const togglePublished = async (id: string, current: boolean) => {
    try {
      await updateDoc(doc(db, 'products', id), { isPublished: !current, updatedAt: serverTimestamp() });
      await fetchProducts();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `products/${id}`);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Deaccession this item permanently?')) {
      try {
        await deleteDoc(doc(db, 'products', id));
        await fetchProducts();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `products/${id}`);
      }
    }
  };

  return (
    <div className="space-y-12">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-serif italic mb-2">Collection Management</h1>
          <p className="text-white/40 text-sm italic">Manage inventory and visibility status.</p>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
          <div className="flex items-center space-x-3 bg-stone-900 border border-white/5 py-2 px-4 rounded-full w-full sm:w-auto justify-between">
            <span className="text-xs uppercase tracking-widest text-white/50">Acquisition Portal</span>
            <button onClick={() => setIsUploadingEnabled(!isUploadingEnabled)} className="text-white/70 hover:text-white">
              {isUploadingEnabled ? <ToggleRight className="text-emerald-500" size={28} /> : <ToggleLeft className="text-white/30" size={28} />}
            </button>
          </div>
          <button 
            disabled={!isUploadingEnabled}
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
            className="flex items-center justify-center space-x-2 bg-white text-black px-6 py-3 text-xs uppercase tracking-[0.2em] font-bold rounded-lg disabled:opacity-30 w-full sm:w-auto"
          >
            <Plus size={16} />
            <span>Add Model</span>
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products.map(p => (
          <motion.div 
            layout
            key={p.id} 
            className="bg-stone-900/40 border border-white/5 rounded-2xl overflow-hidden group hover:border-white/10 transition-colors"
          >
            <div className="relative aspect-[3/4] overflow-hidden">
              <img 
                src={p.imageUrls?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=2000&auto=format&fit=crop'} 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                alt={p.name} 
                referrerPolicy="no-referrer" 
              />
              <div className="absolute top-4 left-4 flex gap-2">
                <span className={`text-[11px] uppercase tracking-widest px-2 py-1 rounded-full backdrop-blur-md border ${p.isPublished ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-white/5 border-white/10 text-white/40'}`}>
                  {p.isPublished ? 'Public' : 'Archive'}
                </span>
                {p.stock <= 5 && (
                  <span className="text-[11px] uppercase tracking-widest px-2 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 backdrop-blur-md">
                    Low Stock
                  </span>
                )}
              </div>
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-4">
                <button 
                  onClick={() => startEdit(p)}
                  className="bg-white text-black p-3 rounded-full hover:scale-110 transition-transform"
                  title="Edit Product"
                >
                  <Pencil size={18} />
                </button>
                <button 
                  onClick={() => togglePublished(p.id, p.isPublished)}
                  className="bg-stone-800 text-white p-3 rounded-full hover:scale-110 transition-transform"
                >
                  {p.isPublished ? <ToggleRight className="text-emerald-500" /> : <ToggleLeft />}
                </button>
                <button 
                  onClick={() => handleDelete(p.id)} 
                  className="bg-red-500 text-white p-3 rounded-full hover:scale-110 transition-transform"
                  title="Delete Product"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h4 className="font-serif italic text-xl">{p.name}</h4>
                  <p className="text-xs uppercase tracking-[0.2em] text-white/30">{p.category}</p>
                </div>
                <p className="font-medium text-lg">₦{p.price.toLocaleString()}</p>
              </div>
              
              <div className="mt-4 pt-4 border-t border-white/5 flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <div className={`w-1.5 h-1.5 rounded-full ${p.stock > 0 ? 'bg-emerald-500' : 'bg-red-500'}`} />
                  <span className="text-xs uppercase tracking-widest text-white/40">{p.stock} Available</span>
                </div>
                <p className="text-[11px] uppercase tracking-widest text-white/20 italic">
                  Ref: {p.id.slice(0, 8)}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="bg-stone-900 border border-white/10 p-12 rounded-2xl max-w-2xl w-full relative max-h-[90vh] overflow-y-auto"
          >
            <button onClick={() => setShowModal(false)} className="absolute top-8 right-8 text-white/30 hover:text-white"><X size={24} /></button>
            <h2 className="text-3xl font-serif italic mb-8">{editingId ? 'Edit Archive' : 'New Acquisition'}</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <InputGroup label="Name" value={formState.name} onChange={v => setFormState({...formState, name: v})} />
                <InputGroup label="Price (NGN)" type="number" value={String(formState.price)} onChange={v => setFormState({...formState, price: Number(v)})} />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <InputGroup label="Delivery Fee (NGN)" type="number" value={String(formState.deliveryFee)} onChange={v => setFormState({...formState, deliveryFee: Number(v)})} />
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest text-white/40">Category</label>
                  <select 
                    className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-sm focus:border-primary-gold outline-none font-serif italic"
                    value={formState.category}
                    onChange={e => setFormState({...formState, category: e.target.value})}
                  >
                    <option value="watches">Watches</option>
                    <option value="shoes">Shoes</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <InputGroup label="Quantity in Stock" type="number" value={String(formState.stock)} onChange={v => setFormState({...formState, stock: Number(v)})} />
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest text-white/40 font-bold">Product Imagery</label>
                  <div className="flex items-center space-x-2">
                    <label 
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      className={`flex-1 flex flex-col items-center justify-center space-y-2 bg-black/50 border-2 rounded-lg p-3 text-white/40 cursor-pointer transition-all ${isDragging ? 'border-primary-gold bg-primary-gold/5 text-primary-gold' : 'border-white/10 border-dashed hover:border-primary-gold hover:text-white'}`}
                    >
                      <Upload size={14} className={isDragging ? 'animate-bounce' : ''} />
                      <span className="text-xs uppercase tracking-widest text-center">
                        {isDragging ? 'Drop to Add' : 'Upload or Drag Media'}
                      </span>
                      <input type="file" multiple accept="image/*" className="hidden" onChange={handleFileChange} />
                    </label>
                  </div>
                </div>
              </div>

              {formState.imageUrls.length > 0 && (
                <div className="grid grid-cols-4 gap-4 p-4 bg-black/30 rounded-xl border border-white/5">
                  {formState.imageUrls.map((url, idx) => (
                    <div key={idx} className="relative aspect-square group">
                      <img src={url} className="w-full h-full object-cover rounded-md shadow-lg" alt="" />
                      <button 
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-xl hover:scale-110 transition-transform"
                      >
                        <X size={10} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-white/40">Description</label>
                <textarea 
                  className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-sm focus:border-primary-gold outline-none h-32 resize-none italic"
                  value={formState.description}
                  onChange={e => setFormState({...formState, description: e.target.value})}
                />
              </div>
              <button 
                type="submit" 
                disabled={isSaving}
                className="w-full py-4 bg-white text-black text-xs uppercase tracking-widest font-bold hover:bg-stone-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? 'Processing...' : (editingId ? 'Update Archive' : 'Commence Archive')}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}

function InputGroup({ label, value, onChange, type = 'text' }: { label: string, value: string, onChange: (v: string) => void, type?: string }) {
  return (
    <div className="space-y-2">
      <label className="text-xs uppercase tracking-widest text-white/40">{label}</label>
      <input 
        type={type}
        className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-sm focus:border-primary-gold outline-none italic"
        value={value}
        onChange={e => onChange(e.target.value)}
        required
      />
    </div>
  );
}
