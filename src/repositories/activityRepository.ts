import type { ActivityItem } from '../types/building';
import type { IActivityRepository } from './types';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const ACTIVITIES_KEY = 'building_dna_activities_v2';

const INITIAL_ACTIVITIES: ActivityItem[] = [
  {
    id: 'ACT-001',
    timestamp: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    type: 'inspection_completed',
    buildingId: 'BLD-0001',
    buildingName: 'Apex Commercial Tower',
    description: 'Statutory structural audit completed with Passed status.',
    actor: 'Er. Sunil Kumar'
  },
  {
    id: 'ACT-002',
    timestamp: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
    type: 'sensor_completed',
    buildingId: 'BLD-0002',
    buildingName: 'Metro Health Memorial Wing',
    description: 'Portable Node PIN-001 telemetry session completed (15 min).',
    actor: 'Pooja Verma'
  },
  {
    id: 'ACT-003',
    timestamp: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
    type: 'notice_generated',
    buildingId: 'BLD-0004',
    buildingName: 'Surya Vihar Complex — Tower B',
    description: 'Compliance Notice NOT-2026-001 generated for Podia shear cracking.',
    actor: 'Automated Compliance Engine'
  },
  {
    id: 'ACT-004',
    timestamp: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    type: 'maintenance_added',
    buildingId: 'BLD-0003',
    buildingName: 'Heritage Cultural Center & Archives',
    description: 'HVAC chiller compressor preventative servicing recorded.',
    actor: 'Apex Facilities Management'
  }
];

export const activityRepository: IActivityRepository = {
  getAll(): ActivityItem[] {
    try {
      const data = localStorage.getItem(ACTIVITIES_KEY);
      if (!data) {
        localStorage.setItem(ACTIVITIES_KEY, JSON.stringify(INITIAL_ACTIVITIES));
        return INITIAL_ACTIVITIES;
      }
      return JSON.parse(data);
    } catch (err) {
      console.warn('Failed to load activities:', err);
      return INITIAL_ACTIVITIES;
    }
  },

  getRecent(limit: number = 8): ActivityItem[] {
    return this.getAll().slice(0, limit);
  },

  getByBuildingId(buildingId: string): ActivityItem[] {
    const norm = buildingId.trim().toUpperCase();
    return this.getAll().filter(a => a.buildingId.toUpperCase() === norm);
  },

  log(item: Omit<ActivityItem, 'id' | 'timestamp'>): ActivityItem {
    const list = this.getAll();
    const newActivity: ActivityItem = {
      ...item,
      id: `ACT-${Date.now().toString().slice(-4)}`,
      timestamp: new Date().toISOString()
    };
    list.unshift(newActivity);
    try {
      localStorage.setItem(ACTIVITIES_KEY, JSON.stringify(list.slice(0, 100)));
    } catch (err) {
      console.warn('Failed to save activity item:', err);
    }

    if (isSupabaseConfigured() && supabase) {
      supabase.from('activity_logs').insert({
        building_id: item.buildingId,
        action: item.type,
        actor: item.actor,
        notes: item.description
      }).then();
    }

    return newActivity;
  }
};
