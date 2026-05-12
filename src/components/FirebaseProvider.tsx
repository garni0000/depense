import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { UserProfile } from '../types';
import { storage } from '../lib/storage';

interface FirebaseContextType {
  user: { uid: string; displayName: string; email: string } | null;
  profile: UserProfile | null;
  loading: boolean;
}

const FirebaseContext = createContext<FirebaseContextType>({
  user: null,
  profile: null,
  loading: true,
});

export function FirebaseProvider({ children }: { children: ReactNode }) {
  const [user] = useState<any>({
    uid: 'local_user_id',
    displayName: 'Utilisateur Local',
    email: 'local@example.com'
  });
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load local profile
    const savedProfile = storage.getProfile();
    setProfile(savedProfile);
    setLoading(false);
  }, []);

  return (
    <FirebaseContext.Provider value={{ user, profile, loading }}>
      {children}
    </FirebaseContext.Provider>
  );
}

export const useFirebase = () => useContext(FirebaseContext);
