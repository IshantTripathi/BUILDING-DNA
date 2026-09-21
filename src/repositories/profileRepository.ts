import type { UserProfileRecord, IProfileRepository } from './types';

const PROFILES_KEY = 'building_dna_profiles_v2';

const INITIAL_PROFILES: UserProfileRecord[] = [
  {
    id: 'usr-admin',
    fullName: 'Vikram Sethi',
    email: 'vikram.sethi@municipal.gov',
    organization: 'Municipal Directorate of Building Safety',
    role: 'Administrator',
    createdAt: '2025-01-10T08:00:00.000Z'
  },
  {
    id: 'usr-insp-1',
    fullName: 'Pooja Verma',
    email: 'pooja.verma@inspections.gov',
    organization: 'Structural Engineering Field Division',
    role: 'Inspector',
    createdAt: '2025-02-15T09:30:00.000Z'
  },
  {
    id: 'usr-insp-2',
    fullName: 'Rahul Sharma',
    email: 'rahul.sharma@inspections.gov',
    organization: 'Municipal Audit Bureau',
    role: 'Inspector',
    createdAt: '2025-03-01T10:00:00.000Z'
  },
  {
    id: 'usr-mgr-1',
    fullName: 'Neha Gupta',
    email: 'neha.gupta@facility.gov',
    organization: 'Directorate of Public Works',
    role: 'Manager',
    createdAt: '2025-03-12T11:15:00.000Z'
  }
];

export const profileRepository: IProfileRepository = {
  getAll(): UserProfileRecord[] {
    try {
      const saved = localStorage.getItem(PROFILES_KEY);
      if (!saved) {
        localStorage.setItem(PROFILES_KEY, JSON.stringify(INITIAL_PROFILES));
        return INITIAL_PROFILES;
      }
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : INITIAL_PROFILES;
    } catch {
      return INITIAL_PROFILES;
    }
  },

  getById(id: string): UserProfileRecord | undefined {
    return this.getAll().find(p => p.id === id || p.email.toLowerCase() === id.toLowerCase());
  },

  getInspectors(): UserProfileRecord[] {
    return this.getAll().filter(p => p.role === 'Inspector');
  },

  create(profile: UserProfileRecord): UserProfileRecord {
    const list = this.getAll();
    list.push(profile);
    localStorage.setItem(PROFILES_KEY, JSON.stringify(list));
    return profile;
  },

  update(id: string, updates: Partial<UserProfileRecord>): UserProfileRecord | null {
    const list = this.getAll();
    const idx = list.findIndex(p => p.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...updates, updatedAt: new Date().toISOString() };
    localStorage.setItem(PROFILES_KEY, JSON.stringify(list));
    return list[idx];
  }
};
