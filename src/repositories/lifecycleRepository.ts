import { buildingService } from '../services/buildingService';
import { activityService } from '../services/activityService';
import type { LifecycleEvent } from '../types/building';
import type { ILifecycleRepository } from './types';

export const lifecycleRepository: ILifecycleRepository = {
  getByBuildingId(buildingId: string): LifecycleEvent[] {
    const building = buildingService.getById(buildingId);
    return building ? building.lifecycle : [];
  },

  addEvent(buildingId: string, event: Omit<LifecycleEvent, 'id'>): LifecycleEvent {
    const building = buildingService.getById(buildingId);
    if (!building) {
      throw new Error(`Building with ID ${buildingId} not found`);
    }

    const newEvent: LifecycleEvent = {
      ...event,
      id: `EVT-${Date.now().toString().slice(-4)}`
    };

    const updatedLifecycle = [...building.lifecycle, newEvent];
    buildingService.update(buildingId, { lifecycle: updatedLifecycle });

    activityService.log({
      type: 'building_updated',
      buildingId,
      buildingName: building.name,
      description: `Lifecycle event added: ${newEvent.event} (${newEvent.phase})`,
      actor: newEvent.inspectorOrAuthority || 'Municipal Officer'
    });

    return newEvent;
  },

  deleteEvent(buildingId: string, eventId: string): boolean {
    const building = buildingService.getById(buildingId);
    if (!building) return false;

    const remaining = building.lifecycle.filter(e => e.id !== eventId);
    buildingService.update(buildingId, { lifecycle: remaining });
    return true;
  }
};
