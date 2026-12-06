import React, { createContext, useContext, useState } from 'react';
import { UserProfile } from '../types';

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  login: (role?: 'farmer' | 'expert' | 'admin') => void;
  logout: () => void;
  updateLocation: (village: string, district: string, state: string, name?: string) => void;
  switchDemoUser: (userType: 'farmer' | 'expert' | 'admin') => void;
}

const LEGACY_DEMO_NAMES = new Set([
  'Gurpreet Singh',
  'Dr. Anita Sharma',
  'Rajesh Verma (District Officer)',
  'Rajesh Verma',
]);

const DEMO_FARMER: UserProfile = {
  id: 'usr_farmer_01',
  name: 'Shivam Kumar Singh',
  phone: '+91 98765 43210',
  role: 'farmer',
  farmLocation: {
    village: 'Nurpur Bedi',
    district: 'Jalandhar',
    state: 'Punjab',
  },
  preferredLanguage: 'pa',
  kisanId: 'PB-JAL-2024-8841',
};

const DEMO_EXPERT: UserProfile = {
  id: 'usr_expert_01',
  name: 'Shivam Kumar Singh',
  phone: '+91 94172 11223',
  role: 'expert',
  farmLocation: {
    village: 'PAU Campus',
    district: 'Ludhiana',
    state: 'Punjab',
  },
  preferredLanguage: 'en',
  kisanId: 'PAU-EXT-992',
};

const DEMO_ADMIN: UserProfile = {
  id: 'usr_admin_01',
  name: 'Shivam Kumar Singh',
  phone: '+91 99881 77665',
  role: 'admin',
  farmLocation: {
    village: 'Civil Secretariat',
    district: 'Jalandhar',
    state: 'Punjab',
  },
  preferredLanguage: 'en',
  kisanId: 'GOV-PB-ADM-04',
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('agronexa_user');
    if (saved) {
      try {
        const parsed: UserProfile = JSON.parse(saved);
        if (!parsed.name || LEGACY_DEMO_NAMES.has(parsed.name)) {
          const migrated = { ...parsed, name: 'Shivam Kumar Singh' };
          localStorage.setItem('agronexa_user', JSON.stringify(migrated));
          return migrated;
        }
        return parsed;
      } catch {
        return DEMO_FARMER;
      }
    }
    return DEMO_FARMER;
  });

  const login = (role: 'farmer' | 'expert' | 'admin' = 'farmer') => {
    let selected = DEMO_FARMER;
    if (role === 'expert') selected = DEMO_EXPERT;
    if (role === 'admin') selected = DEMO_ADMIN;
    setUser(selected);
    localStorage.setItem('agronexa_user', JSON.stringify(selected));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('agronexa_user');
  };

  const updateLocation = (village: string, district: string, state: string, name?: string) => {
    if (!user) return;
    const updated = {
      ...user,
      ...(name && name.trim() ? { name: name.trim() } : {}),
      farmLocation: { village, district, state },
    };
    setUser(updated);
    localStorage.setItem('agronexa_user', JSON.stringify(updated));
  };

  const switchDemoUser = (userType: 'farmer' | 'expert' | 'admin') => {
    login(userType);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        logout,
        updateLocation,
        switchDemoUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
