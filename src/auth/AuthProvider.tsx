import React, { createContext, useContext, useState, useEffect } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { activityService } from '../services/activityService';

export type UserRole = 'Administrator' | 'Inspector' | 'Manager';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  organization: string;
  role: UserRole;
  createdAt?: string;
  lastLoginAt?: string;
}

export interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  isAuthenticated: boolean;
  isDemoMode: boolean;
  login: (email: string, password: string) => Promise<{ error?: string }>;
  signup: (data: {
    fullName: string;
    email: string;
    password: string;
    organization: string;
    role: UserRole;
  }) => Promise<{ error?: string }>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error?: string }>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEMO_USER_KEY = 'building_dna_demo_session';

const DEFAULT_DEMO_USER: UserProfile = {
  id: 'usr-001',
  email: 'inspector@buildingdna.gov',
  fullName: 'Vikram Sethi',
  organization: 'Municipal Directorate of Building Safety',
  role: 'Administrator',
  createdAt: '2025-01-15T09:00:00Z',
  lastLoginAt: new Date().toISOString()
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(false);

  useEffect(() => {
    const initAuth = async () => {
      const cloudConfigured = isSupabaseConfigured() && supabase !== null;
      setIsDemoMode(!cloudConfigured);

      if (cloudConfigured && supabase) {
        const sbClient = supabase;
        try {
          const { data: { session } } = await sbClient.auth.getSession();
          if (session?.user) {
            // Fetch profile
            const { data: profile } = await sbClient
              .from('profiles')
              .select('*')
              .eq('id', session.user.id)
              .single();

            setUser({
              id: session.user.id,
              email: session.user.email || '',
              fullName: profile?.full_name || session.user.user_metadata?.full_name || 'Inspector Officer',
              organization: profile?.organization || session.user.user_metadata?.organization || 'Municipal Authority',
              role: (profile?.role || session.user.user_metadata?.role || 'Inspector') as UserRole,
              createdAt: session.user.created_at,
              lastLoginAt: new Date().toISOString()
            });
          } else {
            setUser(null);
          }
        } catch (err) {
          console.error('Supabase session load error:', err);
          setUser(null);
        }

        // Listen for auth changes
        const { data: { subscription } } = sbClient.auth.onAuthStateChange(async (_event, session) => {
          if (session?.user) {
            const { data: profile } = await sbClient
              .from('profiles')
              .select('*')
              .eq('id', session.user.id)
              .single();

            setUser({
              id: session.user.id,
              email: session.user.email || '',
              fullName: profile?.full_name || session.user.user_metadata?.full_name || 'Inspector Officer',
              organization: profile?.organization || session.user.user_metadata?.organization || 'Municipal Authority',
              role: (profile?.role || session.user.user_metadata?.role || 'Inspector') as UserRole,
              createdAt: session.user.created_at,
              lastLoginAt: new Date().toISOString()
            });
          } else {
            setUser(null);
          }
          setLoading(false);
        });

        setLoading(false);
        return () => subscription.unsubscribe();
      } else {
        // Fallback Demo Mode with simulated session persistence (no passwords stored)
        try {
          const saved = localStorage.getItem(DEMO_USER_KEY);
          if (saved) {
            setUser(JSON.parse(saved));
          } else {
            // Pre-seed default demo admin account
            setUser(DEFAULT_DEMO_USER);
            localStorage.setItem(DEMO_USER_KEY, JSON.stringify(DEFAULT_DEMO_USER));
          }
        } catch {
          setUser(DEFAULT_DEMO_USER);
        }
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string): Promise<{ error?: string }> => {
    if (!email.trim() || !password.trim()) {
      return { error: 'Please provide both email and password.' };
    }

    if (!isDemoMode && supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: password.trim()
        });

        if (error) return { error: error.message };

        if (data.user) {
          activityService.log({
            type: 'user_login',
            buildingId: 'SYSTEM',
            buildingName: 'Security Session',
            description: `User signed in: ${data.user.email}`,
            actor: data.user.email || 'Staff'
          });
        }
        return {};
      } catch (err: any) {
        return { error: err.message || 'Authentication error occurred.' };
      }
    } else {
      // Demo mode simulated login
      const demoUser: UserProfile = {
        id: `usr-${Date.now().toString().slice(-4)}`,
        email: email.trim().toLowerCase(),
        fullName: email.includes('admin') ? 'Vikram Sethi (Admin)' : 'Pooja Verma (Inspector)',
        organization: 'Municipal Directorate of Building Safety',
        role: email.includes('admin') ? 'Administrator' : 'Inspector',
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString()
      };

      setUser(demoUser);
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(demoUser));

      activityService.log({
        type: 'user_login',
        buildingId: 'SYSTEM',
        buildingName: 'Security Session',
        description: `Staff signed in: ${demoUser.fullName} (${demoUser.role})`,
        actor: demoUser.fullName
      });

      return {};
    }
  };

  const signup = async (data: {
    fullName: string;
    email: string;
    password: string;
    organization: string;
    role: UserRole;
  }): Promise<{ error?: string }> => {
    if (!data.fullName.trim() || !data.email.trim() || !data.password.trim()) {
      return { error: 'All fields are required.' };
    }

    if (!isDemoMode && supabase) {
      try {
        const { data: authData, error } = await supabase.auth.signUp({
          email: data.email.trim(),
          password: data.password.trim(),
          options: {
            data: {
              full_name: data.fullName.trim(),
              organization: data.organization.trim(),
              role: data.role
            }
          }
        });

        if (error) return { error: error.message };
        return {};
      } catch (err: any) {
        return { error: err.message || 'Failed to create account.' };
      }
    } else {
      // Demo mode signup
      const newUser: UserProfile = {
        id: `usr-${Date.now().toString().slice(-4)}`,
        email: data.email.trim().toLowerCase(),
        fullName: data.fullName.trim(),
        organization: data.organization.trim() || 'Municipal Authority',
        role: data.role,
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString()
      };

      setUser(newUser);
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(newUser));
      return {};
    }
  };

  const logout = async (): Promise<void> => {
    if (!isDemoMode && supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    localStorage.removeItem(DEMO_USER_KEY);
  };

  const resetPassword = async (email: string): Promise<{ error?: string }> => {
    if (!email.trim()) return { error: 'Please enter your email.' };

    if (!isDemoMode && supabase) {
      try {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`
        });
        if (error) return { error: error.message };
        return {};
      } catch (err: any) {
        return { error: err.message };
      }
    }
    return {};
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        isDemoMode,
        login,
        signup,
        logout,
        resetPassword
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
