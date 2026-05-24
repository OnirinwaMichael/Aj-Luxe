import { useState, useEffect, type ChangeEvent } from 'react';
import type { ReactNode } from 'react';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import type { SiteContent } from '../../types';
import { Save, Image as ImageIcon, Upload, X } from 'lucide-react';

export default function AdminContent() {
  const [sections, setSections] = useState<Record<string, SiteContent>>({
    hero: { id: 'hero', title: '', subtitle: '', imageUrls: [], updatedAt: null },
    about: { id: 'about', title: '', content: '', updatedAt: null } as SiteContent,
    contact: { id: 'contact', title: '', content: '', updatedAt: null } as SiteContent,
  });
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const hero = await getDoc(doc(db, 'siteContent', 'hero'));
        const about = await getDoc(doc(db, 'siteContent', 'about'));
        const contact = await getDoc(doc(db, 'siteContent', 'contact'));
        
        setSections({
          hero: hero.exists() ? hero.data() as SiteContent : sections.hero,
          about: about.exists() ? about.data() as SiteContent : sections.about,
          contact: contact.exists() ? contact.data() as SiteContent : sections.contact,
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'siteContent');
      } finally {
        setLoading(false);
      }
    };
    fetchContent();
  }, []);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>, sectionId: string) => {
    const files = e.target.files;
    if (!files) return;

    const newImageUrls: string[] = [];
    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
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

    setSections(prev => ({
      ...prev,
      [sectionId]: {
        ...prev[sectionId],
        imageUrls: [...(prev[sectionId].imageUrls || []), ...newImageUrls]
      }
    }));
  };

  const removeImage = (sectionId: string, index: number) => {
    setSections(prev => ({
      ...prev,
      [sectionId]: {
        ...prev[sectionId],
        imageUrls: (prev[sectionId].imageUrls || []).filter((_, i) => i !== index)
      }
    }));
  };

  const handleSave = async (id: string) => {
    setSavingId(id);
    try {
      const payload = {
        ...sections[id],
        updatedAt: serverTimestamp(),
      };

      // Size check
      const estimatedSize = JSON.stringify(payload).length;
      if (estimatedSize > 1000000) {
        throw new Error('Archive payload is too large. Please remove some images.');
      }

      await setDoc(doc(db, 'siteContent', id), payload);
      alert(`Archives updated for ${id} section.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `siteContent/${id}`);
    } finally {
      setSavingId(null);
    }
  };

  if (loading) return <div className="text-white/40 italic">Loading archives...</div>;

  return (
    <div className="space-y-16">
      <header>
        <h1 className="text-4xl font-serif italic mb-2">Boutique Curation</h1>
        <p className="text-white/40 text-sm italic">Edit the narrative and visual identity of the store.</p>
      </header>

      {/* Hero */}
      <ContentSection 
        title="Hero Page" 
        onSave={() => handleSave('hero')}
        saving={savingId === 'hero'}
      >
        <div className="space-y-6">
          <InputGroup label="Main Heading" value={sections.hero.title} onChange={v => setSections({...sections, hero: {...sections.hero, title: v}})} />
          <InputGroup label="Subtitle / Tagline" value={sections.hero.subtitle} onChange={v => setSections({...sections, hero: {...sections.hero, subtitle: v}})} />
          
          <div className="space-y-4">
            <label className="text-xs uppercase tracking-widest text-white/40 font-bold">Hero Images</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {sections.hero.imageUrls?.map((url, idx) => (
                <div key={idx} className="relative aspect-video group rounded-xl overflow-hidden border border-white/5">
                  <img src={url} className="w-full h-full object-cover" alt="" />
                  <button 
                    type="button"
                    onClick={() => removeImage('hero', idx)}
                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
              <label className="aspect-video flex flex-col items-center justify-center space-y-2 bg-black/50 border border-white/10 border-dashed rounded-xl text-white/40 cursor-pointer hover:border-primary-gold hover:text-white transition-all">
                <Upload size={20} />
                <span className="text-xs uppercase tracking-widest">Add Image</span>
                <input type="file" multiple accept="image/*" className="hidden" onChange={(e) => handleFileChange(e, 'hero')} />
              </label>
            </div>
          </div>
        </div>
      </ContentSection>

      {/* About */}
      <ContentSection 
        title="About / Heritage" 
        onSave={() => handleSave('about')}
        saving={savingId === 'about'}
      >
        <div className="space-y-6">
          <InputGroup label="Section Title" value={sections.about.title} onChange={v => setSections({...sections, about: {...sections.about, title: v}})} />
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-white/40">Heritage Content (Markdown supported)</label>
            <textarea 
              className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-base focus:border-primary-gold outline-none h-48 resize-none italic"
              value={sections.about.content}
              onChange={e => setSections({...sections, about: {...sections.about, content: e.target.value}})}
            />
          </div>
        </div>
      </ContentSection>

      {/* Contact */}
      <ContentSection 
        title="Contact / Concierge" 
        onSave={() => handleSave('contact')}
        saving={savingId === 'contact'}
      >
        <div className="space-y-6">
          <InputGroup label="Section Title" value={sections.contact.title} onChange={v => setSections({...sections, contact: {...sections.contact, title: v}})} />
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-white/40">Concierge Information</label>
            <textarea 
              className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-base focus:border-primary-gold outline-none h-32 resize-none italic"
              value={sections.contact.content}
              onChange={e => setSections({...sections, contact: {...sections.contact, content: e.target.value}})}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-white/5">
            <InputGroup 
              label="WhatsApp (Phone Number)" 
              value={sections.contact.whatsapp || ''} 
              onChange={v => setSections({...sections, contact: {...sections.contact, whatsapp: v}})} 
            />
            <InputGroup 
              label="Instagram (Username)" 
              value={sections.contact.instagram || ''} 
              onChange={v => setSections({...sections, contact: {...sections.contact, instagram: v}})} 
            />
            <InputGroup 
              label="TikTok (Username)" 
              value={sections.contact.tiktok || ''} 
              onChange={v => setSections({...sections, contact: {...sections.contact, tiktok: v}})} 
            />
          </div>
        </div>
      </ContentSection>
    </div>
  );
}

function ContentSection({ title, children, onSave, saving }: { title: string, children: ReactNode, onSave: () => void, saving: boolean }) {
  return (
    <div className="bg-stone-900/30 border border-white/5 rounded-2xl overflow-hidden">
      <div className="px-8 py-4 border-b border-white/5 flex justify-between items-center bg-white/5">
        <h3 className="font-serif italic">{title}</h3>
        <button 
          onClick={onSave}
          disabled={saving}
          className="flex items-center space-x-2 text-xs uppercase tracking-widest font-bold text-primary-gold hover:text-white transition-colors disabled:opacity-30"
        >
          <Save size={14} />
          <span>Commit Changes</span>
        </button>
      </div>
      <div className="p-8">
        {children}
      </div>
    </div>
  );
}

function InputGroup({ label, value, onChange }: { label: string, value: string, onChange: (v: string) => void }) {
  return (
    <div className="space-y-2">
      <label className="text-xs uppercase tracking-widest text-white/40">{label}</label>
      <input 
        className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-base focus:border-primary-gold outline-none italic"
        value={value}
        onChange={e => onChange(e.target.value)}
      />
    </div>
  );
}
