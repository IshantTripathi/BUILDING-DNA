import type { ActivityItem } from '../types/building';
import { storageService } from './storage';

export const activityService = {
  getRecent(limit = 10): ActivityItem[] {
    const list = storageService.getActivities();
    return list.slice(0, limit);
  },

  log(activity: Omit<ActivityItem, 'id' | 'timestamp'>): void {
    storageService.addActivity(activity);
  }
};
