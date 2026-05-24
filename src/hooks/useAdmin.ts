import { useState, useEffect } from 'react';
import { auth, db } from '../lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import type { AdminUser } from '../types';

export function useAdmin() {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = auth.onAuthStateChanged(async (user) => {
      setLoading(true);
      setError(null);
      
      if (user) {
        try {
          // 1. Try UID Match
          const uidRef = doc(db, 'admins', user.uid);
          const uidSnap = await getDoc(uidRef);
          
          if (uidSnap.exists()) {
            setAdmin({ id: uidSnap.id, ...uidSnap.data() } as AdminUser);
          } else {
            // 2. Try Email Match (for workforce added without UID)
            const email = user.email?.toLowerCase();
            if (email) {
              const emailRef = doc(db, 'admins', email);
              const emailSnap = await getDoc(emailRef);

              if (emailSnap.exists()) {
                setAdmin({ id: emailSnap.id, ...emailSnap.data() } as AdminUser);
              } else if (email === 'onirinwamichael@gmail.com') {
                // OWNER EMERGENCY BYPASS
                const ownerAdmin: AdminUser = { id: user.uid, email: user.email, role: 'manager' };
                setAdmin(ownerAdmin);
                try {
                  await setDoc(uidRef, { email: user.email, role: 'manager' });
                } catch (e) {
                  console.warn('Auto-bootstrap failed:', e);
                }
              } else {
                setAdmin(null);
              }
            } else {
              setAdmin(null);
            }
          }
        } catch (err: any) {
          console.error('Handshake failure:', err);
          if (user.email?.toLowerCase() === 'onirinwamichael@gmail.com') {
            setAdmin({ id: user.uid, email: user.email, role: 'manager' });
          } else {
            setError(err.message || 'Database connection error');
            setAdmin(null);
          }
        }
      } else {
        setAdmin(null);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  return { admin, loading, error };
}
